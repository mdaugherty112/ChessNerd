import { expect, test } from '@playwright/test'

test('glossary search, category, demonstration and related links', async ({ page }, info) => {
  await page.goto('./#glossary')
  await expect(page.getByRole('status')).toContainText('50 terms')
  await page.getByLabel('Search terminology').fill('centre control')
  await expect(page.getByRole('link', { name: /Center Control/ })).toBeVisible()
  await page.getByLabel('Search terminology').fill('')
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Opening Concepts')
  await expect(page.getByRole('status')).toContainText('6 terms')
  await page.getByRole('link', { name: /Fianchetto/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fianchetto')
  await page.getByRole('button', { name: 'Last move' }).click()
  await expect(page.locator('[data-square="g2"]')).toHaveAttribute('aria-label', /White bishop/)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: info.outputPath('glossary-fianchetto.png'), fullPage: true })
  await page.getByRole('link', { name: 'Development', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Development')
})

test('contextual definition returns to the same lesson frame', async ({ page }, info) => {
  await page.goto('./#promotion')
  const guide = page.getByRole('region', { name: 'Lesson guide' })
  const term = guide.getByRole('button', { name: 'underpromotion', exact: true })
  for (let i = 0; i < 30 && !(await term.isVisible()); i++) {
    await guide.getByRole('button', { name: /Next Move|Next Section|Next Explanation/ }).click()
  }
  await expect(term).toBeVisible()
  const before = await page.locator('.chessboard [data-square]').evaluateAll(squares => squares.map(square => square.getAttribute('aria-label')))
  await term.click()
  await expect(page.getByRole('dialog')).toContainText('Promoting a pawn')
  await page.getByRole('button', { name: 'Explore full glossary entry' }).click()
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: info.outputPath('contextual-glossary.png'), fullPage: true })
  await page.getByRole('button', { name: 'Close glossary' }).click()
  await expect(term).toBeFocused()
  expect(await page.locator('.chessboard [data-square]').evaluateAll(squares => squares.map(square => square.getAttribute('aria-label')))).toEqual(before)
  await expect(page).toHaveURL(/#promotion$/)
})
