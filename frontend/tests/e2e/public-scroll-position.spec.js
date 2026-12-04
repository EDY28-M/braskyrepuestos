import { test, expect } from '@playwright/test'

for (const width of [1440, 390]) {
  test.describe(`Posición al recargar a ${width}px`, () => {
    test.use({ viewport: { width, height: 1000 } })

    for (const path of ['/', '/#categorias']) {
      test(`conserva el scroll de ${path} con productos que cargan después`, async ({ page }) => {
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        await page.route('**/api/products/public**', async route => {
          await new Promise(resolve => setTimeout(resolve, 800))
          await route.continue()
        })
        await page.goto(path, { waitUntil: 'networkidle' })
        if (path.includes('#')) await expect(page.locator('#categorias')).toBeInViewport()
        await page.locator('#contacto').scrollIntoViewIfNeeded()
        await page.waitForTimeout(500)
        const before = await page.evaluate(() => scrollY)
        expect(before).toBeGreaterThan(1000)

        await page.reload({ waitUntil: 'networkidle' })
        await expect.poll(() => page.evaluate(y => Math.abs(scrollY - y), before)).toBeLessThanOrEqual(2)
        await expect(page.locator('#contacto')).toBeInViewport()

        // Un desplazamiento del usuario cancela los reintentos de restauración.
        await page.mouse.wheel(0, -250)
        await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(before - 50)

        // Abrir otra ficha sigue iniciando arriba, sin heredar el scroll del Home.
        await page.locator('.pf-product__image-link').first().click()
        await expect(page.locator('.pf-detail__title')).toBeVisible()
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
        expect(errors).toEqual([])
      })
    }
  })
}
