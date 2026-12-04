import { test, expect } from '@playwright/test'

for (const width of [1440, 390]) {
  test.describe(`Caché y primer frame a ${width}px`, () => {
    test.use({ viewport: { width, height: 1000 } })

    test('warm reload shows cached content at the saved point and cold reload never flashes the top', async ({ page }) => {
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(() => {
        if (sessionStorage.getItem('qa:discard-public-cache')) {
          sessionStorage.removeItem('brasky:public-query-cache:v1:real')
          sessionStorage.removeItem('qa:discard-public-cache')
        }
        window.__visibleReloadFrames = []
        const inspect = () => {
          const site = document.querySelector('.pf-site')
          const splash = document.getElementById('boot-splash')
          if (site && getComputedStyle(site).visibility === 'visible'
            && (!splash || getComputedStyle(splash).visibility === 'hidden')) {
            window.__visibleReloadFrames.push({
              y: scrollY,
              animations: document.getAnimations().filter(animation => animation.playState === 'running' && animation.effect?.getTiming().duration === 1200).length,
              opacities: [...document.querySelectorAll('.pf-product')].filter(element => {
                const rect = element.getBoundingClientRect()
                return rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth
              }).map(element => Number(getComputedStyle(element).opacity)),
            })
          }
          if (window.__visibleReloadFrames.length < 180) requestAnimationFrame(inspect)
        }
        requestAnimationFrame(inspect)
      })
      await page.goto('/', { waitUntil: 'networkidle' })
      const section = page.locator('section[aria-labelledby="pf-buscados"]')
      await expect(section.locator('.pf-product').first()).toBeVisible()
      await expect.poll(() => page.evaluate(() => sessionStorage.getItem('brasky:public-query-cache:v1:real'))).not.toBeNull()
      await section.scrollIntoViewIfNeeded()
      await expect(section.locator('.pf-product').first()).toHaveClass(/is-revealed/)
      await expect(section.locator('.pf-product').first()).not.toHaveAttribute('data-reveal')
      const before = await page.evaluate(() => scrollY)
      expect(before).toBeGreaterThan(500)

      let hold = true
      const waiting = []
      await page.route('**/api/products/public**', async route => {
        if (hold) await new Promise(resolve => waiting.push(resolve))
        await route.continue()
      })
      await page.reload({ waitUntil: 'domcontentloaded' })
      // La API sigue detenida: esta vista solo puede proceder del caché persistido.
      await expect.poll(() => page.evaluate(() => window.__visibleReloadFrames.length), { timeout: 5000 }).toBeGreaterThan(0)
      expect(hold).toBe(true)
      await expect(section.locator('.pf-product').first()).toBeVisible()
      const warm = await page.evaluate(() => window.__visibleReloadFrames)
      expect(warm.every(frame => Math.abs(frame.y - before) <= 2)).toBe(true)
      expect(warm[0].animations).toBeGreaterThan(0)
      expect(warm[0].opacities.every(opacity => opacity === 1)).toBe(true)
      hold = false
      waiting.splice(0).forEach(resolve => resolve())
      await page.waitForLoadState('networkidle')

      // Sin copia local, el contenido permanece cubierto hasta recuperar el layout.
      await page.mouse.wheel(0, 1)
      await page.evaluate(() => sessionStorage.setItem('qa:discard-public-cache', '1'))
      hold = true
      const coldPosition = await page.evaluate(() => scrollY)
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(350)
      expect(await page.evaluate(() => window.__visibleReloadFrames.length)).toBe(0)
      hold = false
      waiting.splice(0).forEach(resolve => resolve())
      await page.waitForLoadState('networkidle')
      await expect.poll(() => page.evaluate(() => window.__visibleReloadFrames.length)).toBeGreaterThan(0)
      const cold = await page.evaluate(() => window.__visibleReloadFrames)
      expect(cold.every(frame => Math.abs(frame.y - coldPosition) <= 2)).toBe(true)
      expect(cold[0].animations).toBeGreaterThan(0)
      expect(errors).toEqual([])
    })
  })
}
