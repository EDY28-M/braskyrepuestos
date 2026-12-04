import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test.describe(`Ficha pública a ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const [source, path] of [['Inicio', '/'], ['Catálogo', '/repuestos']]) {
      test(`abre desde ${source} al inicio de la ficha`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto(path);
        const card = page.locator('.pf-product').last();
        await card.scrollIntoViewIfNeeded();
        const href = await card.locator('.pf-product__image-link').getAttribute('href');
        const stableCard = page.locator('.pf-product').filter({ has: page.locator(`.pf-product__image-link[href="${href}"]`) }).first();
        await expect(stableCard).not.toHaveAttribute('data-reveal', '');
        const title = await stableCard.locator('.pf-product__title').innerText();
        expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
        await stableCard.locator('.pf-product__image-link').click();
        await expect(page.locator('.pf-detail__title')).toHaveText(title);
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
        await expect(page.locator('.pf-detail__breadcrumb')).toBeInViewport();
        await expect(page.locator('.pf-detail__mainimg')).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
        expect(errors).toEqual([]);

        // El enlace del nombre usa el mismo destino y la misma corrección de scroll.
        await page.goto(path);
        const titleLink = page.locator('.pf-product__title').first();
        await titleLink.scrollIntoViewIfNeeded();
        const titleFromLink = await titleLink.innerText();
        await titleLink.click();
        await expect(page.locator('.pf-detail__title')).toHaveText(titleFromLink);
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      });
    }

    test('cantidad, cotización y ampliación de foto funcionan', async ({ page }) => {
      await page.goto('/repuestos');
      await expect(page.locator('.pf-product__image-link').nth(1)).toBeAttached();
      const links = await page.locator('.pf-product__image-link').evaluateAll((nodes) => nodes.slice(0, 2).map((node) => node.getAttribute('href')));
      await page.locator('.pf-product__image-link').first().click();
      await expect(page.locator('.pf-detail__title')).toBeVisible();
      await expect(page.locator('.pf-detail__code')).not.toContainText('Ref.');
      await expect(page.locator('.pf-detail__seller')).toHaveText('Vendido por BRAKSY Repuestos');
      await expect(page.locator('.pf-detail__category')).toContainText('Categoría:');
      const minus = page.getByRole('button', { name: 'Quitar una unidad' });
      await expect(minus).toBeDisabled();
      await page.getByRole('button', { name: 'Agregar una unidad' }).click();
      await expect(page.locator('.pf-qty [role="status"]')).toHaveText('2');
      const href = await page.locator('.pf-detail__actions a').first().getAttribute('href');
      const message = new URL(href).searchParams.get('text');
      expect(message).toContain('Cantidad: 2');
      expect(message).toContain(await page.locator('.pf-detail__code b').innerText());
      await minus.click();
      await expect(minus).toBeDisabled();

      const zoom = page.getByRole('button', { name: /^Ampliar imagen de/ });
      await zoom.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.getByRole('dialog').locator('img')).toHaveAttribute('src', await page.locator('.pf-detail__mainimg img').getAttribute('src'));
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).not.toBeVisible();
      await expect(zoom).toBeFocused();
      await zoom.click();
      await page.getByRole('button', { name: 'Cerrar imagen ampliada' }).click();
      await expect(page.getByRole('dialog')).not.toBeVisible();

      await page.getByRole('button', { name: 'Agregar una unidad' }).click();
      // Una ficha diferente empieza con una unidad y su propia foto.
      await page.locator('.pf-detail__back').click();
      await page.locator(`.pf-product__image-link[href="${links[1]}"]`).click();
      await expect(page.locator('.pf-qty [role="status"]')).toHaveText('1');
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    });
  });
}
