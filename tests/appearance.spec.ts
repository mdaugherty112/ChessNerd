import { expect, test, type Locator, type Page } from '@playwright/test'
import { pieces } from '../site/src/library'

async function checkContrast(button: Locator) {
  const { background, contrast } = await button.evaluate(element => {
    function luminance(rgb: string) {
      const [r, g, b] = rgb.match(/\d+/g)!.map(channel => {
        const c = Number(channel) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const { color, backgroundColor } = getComputedStyle(element)
    const a = luminance(color)
    const b = luminance(backgroundColor)
    return { background: backgroundColor, contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) }
  })
  expect(background).toMatch(/^rgb\(/)
  expect(contrast).toBeGreaterThanOrEqual(4.5)
  return background
}

async function checkStates(page: Page, action: Locator) {
  await page.mouse.move(0, 0)
  const normal = await checkContrast(action)
  await action.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(action).toHaveCSS('outline-style', 'solid')
  expect(await checkContrast(action)).toBe(normal)
  await action.hover()
  const hover = await checkContrast(action)
  expect(hover).not.toBe(normal)
  await page.mouse.down()
  expect(await checkContrast(action)).not.toBe(hover)
  await page.mouse.move(0, 0)
  await page.mouse.up()
  await action.evaluate((button: HTMLButtonElement) => { button.disabled = true })
  const disabled = await checkContrast(action)
  await action.hover()
  expect(await checkContrast(action)).toBe(disabled)
  await action.evaluate((button: HTMLButtonElement) => { button.disabled = false })
}

for (const piece of pieces) {
  for (const theme of ['light', 'dark', 'system']) {
    test(piece.title + ' Learn and Practice action contrast in ' + theme, async ({ page }, info) => {
      await page.addInitScript(value => localStorage.setItem('chessnerd.theme', value), theme)
      const action = page.locator('.guide .action')
      const guide = page.getByRole('region', { name: 'Lesson guide' })
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 960 })
        await page.goto('./#' + piece.id)
        for (const scheme of ['light', 'dark'] as const) {
          await page.emulateMedia({ colorScheme: scheme })
          await expect(page.locator('html')).toHaveCSS('color-scheme', theme === 'system' ? scheme : theme)
          await checkStates(page, action)
          if (theme === 'system' && width === 1440) {
            await action.hover()
            await page.screenshot({ path: info.outputPath(piece.id + '-learn-' + scheme + '.png'), fullPage: true })
          }
          await guide.getByRole('button', { name: 'Start Practice' }).click()
          await checkStates(page, action)
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
          await guide.getByRole('button', { name: 'Back to Learn' }).click()
        }
      }
    })
  }
}
