import { expect, test, type Page } from '@playwright/test'
import { pieces } from '../site/src/library'
import { pieceLessons } from '../site/src/lessons/fundamentals'
import { positionFromFen, type Square } from '../site/src/chess/rules'

function square(page: Page, name: string) {
  return page.locator('[data-square="' + name + '"]')
}

async function clickMove(page: Page, uci: string) {
  await square(page, uci.slice(0, 2)).click()
  await square(page, uci.slice(2, 4)).click()
}

const newPieces = pieces.filter(piece => piece.id !== 'pawn')

for (const piece of newPieces) {
  const lesson = pieceLessons[piece.id]!
  if (!('sections' in lesson)) throw new Error('Expected section-based lesson')

  test(piece.title + ' Learn and Practice from start to finish', async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 960 })
    await page.goto('./#' + piece.id)
    const guide = page.getByRole('region', { name: 'Lesson guide' })
    const action = (name: string) => guide.getByRole('button', { name, exact: true })
    const progress = page.getByRole('progressbar')
    const history = page.getByRole('table')
    const arrow = page.locator('.arrows')
    const yellow = page.locator('.previous-square')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(piece.title)
    await expect(page.getByRole('progressbar')).toHaveAccessibleName('Sections completed')

    for (const [index, section] of lesson.sections.entries()) {
      await expect(guide.locator('.section-title')).toHaveText(section.title)
      await expect(yellow).toHaveCount(0)
      await expect(history.getByRole('button')).toHaveCount(0)
      for (const step of section.steps) {
        for (const [frameIndex, frame] of step.explanations.entries()) {
          await expect(guide.getByRole('heading', { level: 2 })).toHaveText(frame.title)
          if (frame.annotations?.arrows?.length) {
            await expect(arrow).toHaveAccessibleName(frame.annotations.arrows.map(a => a.color + ' arrow from ' + a.from + ' to ' + a.to).join(', '))
          }
          if (frameIndex < step.explanations.length - 1) {
            await action('Next Explanation').click()
            await expect(yellow).toHaveCount(0)
          }
        }
        await action('Next Move').click()
        await expect(yellow).toHaveCount(2)
        await expect(arrow).toHaveCount(0)
        await expect(square(page, step.uci.slice(2, 4))).toHaveAccessibleName(/last move/)
      }
      await expect(progress).toHaveAttribute('value', String(index + 1))
      if (index === 0) {
        await page.getByRole('button', { name: 'First move' }).click()
        await expect(yellow).toHaveCount(0)
        await expect(arrow).toBeVisible()
        await page.getByRole('button', { name: 'Last move', exact: true }).click()
        await expect(yellow).toHaveCount(2)
      }
      if (index < lesson.sections.length - 1) {
        await action('Next Section').click()
        await action('Previous Step').click()
        await expect(guide.locator('.section-title')).toHaveText(section.title)
        await expect(yellow).toHaveCount(2)
        await action('Next Section').click()
      }
    }

    await expect(guide).toContainText(piece.id === 'king' ? 'Course complete' : 'Lesson complete')
    await action('Replay Lesson').click()
    await expect(progress).toHaveAttribute('value', '0')
    // Complete Learn again using guide controls and enter Practice from the conclusion.
    for (const [index, section] of lesson.sections.entries()) {
      for (const step of section.steps) {
        for (let i = 1; i < step.explanations.length; i++) await action('Next Explanation').click()
        await action('Next Move').click()
      }
      if (index < lesson.sections.length - 1) await action('Next Section').click()
    }
    await action('Start Practice').click()
    await expect(progress).toHaveAccessibleName('Exercises completed')

    for (const [index, exercise] of lesson.exercises.entries()) {
      await expect(guide.getByRole('heading', { level: 2 })).toHaveText(exercise.objective)
      await expect(progress).toHaveAttribute('value', String(index))
      await expect(yellow).toHaveCount(0)
      await expect(arrow).toHaveCount(0)
      await expect(action('Next Exercise')).toHaveCount(0)

      if (index === 0) {
        const position = positionFromFen(exercise.startingFen)
        const origin = exercise.acceptedMoves[0].slice(0, 2)
        const wrong = position.legal.find(m => m.from === origin && !exercise.acceptedMoves.includes(m.uci))!
        const target = [...'abcdefgh'].flatMap(f => [...'12345678'].map(r => f + r)).find(s =>
          s !== origin && !position.pieces.has(s as Square) &&
          !position.legal.some(m => m.from === origin && m.to === s))!
        await clickMove(page, origin + target)
        await expect(guide).toContainText('illegal')
        await clickMove(page, wrong.uci)
        await expect(guide).toContainText('misses the goal')
        await expect(progress).toHaveAttribute('value', '0')
        await expect(yellow).toHaveCount(0)
        await expect(history.getByRole('row')).toHaveCount(1)
      }
      await action('Show Hint').click()
      await expect(guide).toContainText(exercise.hint)
      await expect(arrow).toBeVisible()
      if (index === 2) {
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.screenshot({ path: info.outputPath(piece.id + '-practice.png'), fullPage: true })
      }
      await action('Hide Hint').click()
      await expect(arrow).toHaveCount(0)
      // Exercise alternate answers rather than replaying the first listed move.
      await clickMove(page, exercise.acceptedMoves.at(-1)!)
      if (index < lesson.exercises.length - 1) await expect(guide).toContainText(exercise.success)
      else await expect(guide).toContainText(piece.id === 'king' ? 'Course complete' : 'Practice complete')
      await expect(progress).toHaveAttribute('value', String(index + 1))
      await expect(yellow).toHaveCount(2)
      await expect(arrow).toHaveCount(0)
      await expect(history.getByRole('button')).toHaveCount(0)
      await expect(page.locator('.square.movable')).toHaveCount(0)
      if (index < lesson.exercises.length - 1) await action('Next Exercise').click()
    }
    await expect(guide).toContainText(piece.id === 'king' ? 'Course complete' : 'Practice complete')
    page.once('dialog', dialog => dialog.accept())
    await action('Restart Practice').click()
    await expect(progress).toHaveAttribute('value', '0')
    await expect(yellow).toHaveCount(0)
    await action('Back to Learn').click()
    await expect(progress).toHaveAccessibleName('Sections completed')
  })

  for (const width of [320, 390, 820]) {
    test.describe(piece.title + ' at ' + width + ' px', () => {
      test.use({ hasTouch: true, viewport: { width, height: 880 }, colorScheme: 'dark' })
      test('touch practice and board layout', async ({ page }, info) => {
        await page.goto('./#' + piece.id)
        const guide = page.getByRole('region', { name: 'Lesson guide' })
        await guide.getByRole('button', { name: 'Start Practice' }).tap()
        await guide.getByRole('button', { name: 'Show Hint' }).tap()
        const board = (await page.locator('.chessboard').boundingBox())!
        const header = (await page.getByRole('banner').boundingBox())!
        expect(board.y).toBeGreaterThanOrEqual(header.height)
        expect(board.y + board.height).toBeLessThanOrEqual(880)
        const answer = lesson.exercises[0].acceptedMoves[0]
        await square(page, answer.slice(0, 2)).tap()
        await square(page, answer.slice(2, 4)).tap()
        await expect(guide).toContainText('Correct!')
        await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1')
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        const titleLines = await page.getByRole('heading', { level: 1 }).evaluate(heading => {
          const range = document.createRange()
          range.selectNodeContents(heading)
          return range.getClientRects().length
        })
        expect(titleLines).toBe(1)
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.screenshot({ path: info.outputPath(piece.id + '-practice-' + width + '.png'), fullPage: true })
        await guide.getByRole('button', { name: 'Next Exercise' }).tap()
        await expect(page.locator('.previous-square')).toHaveCount(0)
        await expect(guide).not.toContainText('Correct!')
      })
    })
  }
}

test('routes reset lesson state, including browser history and direct navigation', async ({ page }) => {
  await page.goto('./#knight')
  const guide = page.getByRole('region', { name: 'Lesson guide' })
  await guide.getByRole('button', { name: 'Start Practice' }).click()
  await clickMove(page, 'e5c6')
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1')
  for (const piece of [...pieces.filter(p => p.id !== 'knight'), pieces.find(p => p.id === 'knight')!]) {
    await page.getByRole('navigation').getByRole('link', { name: piece.title, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(piece.title)
    await expect(guide).toContainText('Learn')
    await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0')
    await expect(page.locator('.previous-square')).toHaveCount(0)
  }
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('King')
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0')
})

test('free play and king safety preserve the active section', async ({ page }) => {
  await page.goto('./#king')
  const guide = page.getByRole('region', { name: 'Lesson guide' })
  const action = (name: string) => guide.getByRole('button', { name, exact: true })
  await action('Next Explanation').click()
  await action('Next Move').click()
  await action('Next Section').click()
  await action('Next Move').click()
  await action('Next Section').click()
  await expect(guide.locator('.section-title')).toHaveText('Attacked squares')
  await square(page, 'd4').click()
  await expect(square(page, 'e4')).not.toHaveAccessibleName(/legal destination/)
  await square(page, 'e4').click()
  await expect(square(page, 'd4')).toHaveAccessibleName(/White king/)
  await square(page, 'd5').click()
  await expect(guide).toContainText('Free play')
  await expect(page.locator('.arrows')).toHaveCount(0)
  await action('Return to example').click()
  await expect(square(page, 'd4')).toHaveAccessibleName(/White king/)
  await expect(page.locator('.arrows')).toHaveAccessibleName('red arrow from e8 to e4')
  await page.getByRole('button', { name: 'Flip board' }).click()
  await expect(page.locator('.arrows path')).toHaveAttribute('transform', 'translate(350 750) rotate(-90)')
  await page.getByRole('button', { name: 'Reset board' }).click()
  await expect(guide.locator('.section-title')).toHaveText('One square in any direction')
})
