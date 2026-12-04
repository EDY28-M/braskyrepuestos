import { test, expect } from '@playwright/test'

test('al abrir productos espera la respuesta sin mostrar que no existen', async ({ page }) => {
  await page.goto('/repuestos')
  await expect(page.locator('.pf-product__title').first()).toBeVisible()

  for (let index = 0; index < 2; index++) {
    const link = page.locator('.pf-product__title').nth(index)
    const title = await link.innerText()
    let release
    const gate = new Promise(resolve => { release = resolve })
    let finishHandler
    let handlerStarted = false
    const handlerFinished = new Promise(resolve => { finishHandler = resolve })
    const detailRequest = /\/api\/products\/public\/\d+$/
    const handler = async route => {
      handlerStarted = true
      try {
        await gate
        await route.continue()
      } finally {
        finishHandler()
      }
    }
    await page.route(detailRequest, handler)
    try {
      const requested = page.waitForRequest(detailRequest)
      await link.click()
      await requested
      await expect(page.locator('.pf-detail .pf-skeleton').first()).toBeVisible()
      await expect(page.getByRole('status', { name: 'Cargando ficha del producto' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Repuesto no encontrado' })).toHaveCount(0)
      release()
      await expect(page.locator('.pf-detail__title')).toHaveText(title)
      await expect(page.getByRole('heading', { name: 'Repuesto no encontrado' })).toHaveCount(0)
    } finally {
      release()
      if (handlerStarted) await handlerFinished
      await page.unroute(detailRequest, handler)
    }
    if (index === 0) {
      await page.goBack()
      await expect(page.locator('.pf-product__title').first()).toBeVisible()
    }
  }
})

test('una respuesta 404 muestra el mensaje de producto no encontrado', async ({ page }) => {
  await page.goto('/productos/99999999')
  await expect(page.getByRole('heading', { name: 'Repuesto no encontrado' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver catálogo', exact: true })).toBeVisible()
})

test('un error de servicio ofrece reintentar y puede recuperar la ficha', async ({ page }) => {
  let fail = true
  await page.route('**/api/products/public/1', route => fail
    ? route.fulfill({ status: 503, contentType: 'application/json', body: '{"message":"No disponible"}' })
    : route.continue())
  await page.goto('/productos/1')
  await expect(page.getByRole('heading', { name: 'No pudimos cargar la ficha' })).toBeVisible({ timeout: 20000 })
  await expect(page.getByRole('heading', { name: 'Repuesto no encontrado' })).toHaveCount(0)
  fail = false
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.locator('.pf-detail__title')).toBeVisible()
})
