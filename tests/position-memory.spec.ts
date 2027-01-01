import { expect, test } from '@playwright/test'
import { squareAt } from '../site/src/chess/coordinates'

test.use({ viewport: { width: 1440, height: 1000 } })

test('timed memorization hides all original pieces, unrestricted palette drag and click reconstruction produces isolated feedback', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.clock.install()
  await page.goto('./#vision-memory')
  await page.getByLabel('Piece count', { exact: true }).fill('4')
  await page.getByLabel('Memorization seconds').fill('3')
  await page.getByLabel('Board orientation').selectOption('Black')
  await page.getByLabel('Show coordinates').uncheck()
  await page.getByRole('button', { name: 'Start memorization' }).click()
  const study = page.getByRole('group', { name: 'Position to memorize' })
  await expect(study.locator('.playing-piece')).toHaveCount(4)
  await expect(study.locator('.rank,.file')).toHaveCount(0)
  await expect(study.locator('[data-square]').first()).toHaveAttribute('data-square','h1')
  const original = await study.locator('[data-square]').evaluateAll(elements => elements.flatMap(el => {
    const label = el.getAttribute('aria-label')!
    return label.includes('empty') ? [] : [{ square: el.getAttribute('data-square')!, piece: label.split(', ')[1] }]
  }))
  await page.clock.fastForward(3100)
  await expect(study).toHaveCount(0)
  const board = page.getByRole('group', { name: 'Reconstruction board' })
  await expect(board.locator('.playing-piece')).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'All twelve pieces' }).getByRole('button')).toHaveCount(12)
  const target = original[0], palette = page.getByRole('button', { name: 'Place ' + target.piece, exact:true })
  const firstSquare = board.locator('[data-square="' + target.square + '"]')
  await board.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}))
  const start = (await palette.boundingBox())!, end = (await firstSquare.boundingBox())!
  await page.mouse.move(start.x + start.width/2,start.y + start.height/2)
  await page.mouse.down()
  await page.mouse.move(end.x + end.width/2,end.y + end.height/2,{steps:10})
  await page.mouse.up()
  await expect(firstSquare).toHaveAttribute('aria-label',new RegExp(target.piece))
  await expect(board.locator('.teaching-square.highlight')).toHaveCount(0)
  const wrong = original[1], wrongPiece = wrong.piece === 'White queen' ? 'Black queen' : 'White queen'
  await page.getByRole('button', { name: 'Place ' + wrongPiece, exact:true }).click()
  await board.locator('[data-square="' + wrong.square + '"]').click()
  const vacant = Array.from({length:64},(_,i) => squareAt(Math.floor(i/8),i%8,false)!).find(square => !original.some(item => item.square === square))!
  const empty = board.locator('[data-square="' + vacant + '"]')
  // Reposition by dragging a placed piece away and back.
  async function dragBetween(from: typeof firstSquare, to: typeof firstSquare) {
    await board.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}))
    const source = (await from.boundingBox())!, destination = (await to.boundingBox())!
    await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2)
    await page.mouse.down()
    await page.mouse.move(destination.x + destination.width / 2, destination.y + destination.height / 2, { steps: 8 })
    await page.mouse.up()
  }
  await dragBetween(firstSquare, empty)
  await expect(empty).toHaveAttribute('aria-label', new RegExp(target.piece))
  await expect(firstSquare).toHaveAttribute('aria-label', /empty/)
  await dragBetween(empty, firstSquare)
  await expect(firstSquare).toHaveAttribute('aria-label', new RegExp(target.piece))
  // Keyboard controls use the same unrestricted editor state.
  await page.getByRole('button', { name: 'Place White pawn',exact:true }).press('Enter')
  await empty.press('Enter')
  await page.getByRole('button',{name:'Remove piece',exact:true}).click()
  await board.locator('[data-square="' + vacant + '"]').click()
  await expect(board.locator('.playing-piece')).toHaveCount(2)
  await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
  await page.screenshot({path:info.outputPath('memory-reconstruct.png'),fullPage:true})
  await page.getByRole('button', { name: 'Submit reconstruction' }).click()
  const submitted = page.getByRole('group', { name: 'Submitted reconstruction' })
  await expect(submitted.locator('.teaching-square.green.highlight')).toHaveCount(1)
  await expect(submitted.locator('.teaching-square.red.highlight')).toHaveCount(1)
  await expect(submitted.locator('.teaching-square.yellow.highlight')).toHaveCount(2)
  await expect(page.getByRole('group', { name: 'Original position', exact:true }).locator('.playing-piece')).toHaveCount(4)
  await expect(page.getByText(/25% accuracy/)).toBeVisible()
  await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
  await page.screenshot({path:info.outputPath('memory-compare.png'),fullPage:true})
  await page.getByRole('button', {name:'Retry same position'}).click()
  await expect(page.getByRole('group',{name:'Position to memorize'}).locator('[data-square="' + target.square + '"]')).toHaveAttribute('aria-label',new RegExp(target.piece))
  await page.reload()
  await page.getByLabel('Memorization seconds').fill('3')
  await page.getByLabel('Board orientation').selectOption('Black')
  await page.getByLabel('Show coordinates').uncheck()
  await expect(page.getByText('25%', {exact:true}).first()).toBeVisible()
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('chessnerd.vision-progress')!))
  expect(Object.keys(stored.memory)).toHaveLength(1)
  page.on('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Reset position memory progress' }).click()
  await expect(page.getByText('No completed reconstructions yet.')).toBeVisible()
  expect(errors).toEqual([])
})

test.describe('untimed curated memory on touch devices', () => {
  test.use({ hasTouch:true, viewport:{width:390,height:850}, colorScheme:'dark' })
  test('touch placement, moving pieces, full accuracy and fresh position', async ({page},info) => {
    await page.goto('./#vision-memory')
    await page.getByLabel('Position source').selectOption('curated')
    await page.getByLabel('Untimed learning').check()
    await page.getByRole('button',{name:'Start memorization'}).tap()
    const position = page.getByRole('group',{name:'Position to memorize'})
    const original = await position.locator('[data-square]').evaluateAll(elements => elements.flatMap(el => {
      const label = el.getAttribute('aria-label')!
      return label.includes('empty') ? [] : [{square:el.getAttribute('data-square')!,piece:label.split(', ')[1]}]
    }))
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
    await page.screenshot({path:info.outputPath('memory-memorize-mobile.png'),fullPage:true})
    await page.getByRole('button',{name:'Hide position and reconstruct'}).tap()
    const board = page.getByRole('group',{name:'Reconstruction board'})
    const vacant = Array.from({length:64},(_,i) => squareAt(Math.floor(i/8),i%8,false)!).find(square => !original.some(item => item.square === square))!
    const first = original[0]
    await page.getByRole('button',{name:'Place ' + first.piece,exact:true}).tap()
    await board.locator('[data-square="' + vacant + '"]').tap()
    await page.getByRole('button',{name:'Move piece',exact:true}).tap()
    await board.locator('[data-square="' + vacant + '"]').tap()
    await board.locator('[data-square="' + first.square + '"]').tap()
    for (const item of original.slice(1)) {
      await page.getByRole('button',{name:'Place ' + item.piece,exact:true}).tap()
      await board.locator('[data-square="' + item.square + '"]').tap()
    }
    await page.getByRole('button',{name:'Submit reconstruction'}).tap()
    await expect(page.getByText(/100% accuracy/)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
    await page.screenshot({path:info.outputPath('memory-mobile-dark.png'),fullPage:true})
    await page.getByRole('button',{name:'Generate new position'}).tap()
    const fresh = await page.getByRole('group',{name:'Position to memorize'}).locator('[data-square]').evaluateAll(elements => elements.flatMap(el => {
      const label = el.getAttribute('aria-label')!
      return label.includes('empty') ? [] : [{square:el.getAttribute('data-square')!,piece:label.split(', ')[1]}]
    }))
    expect(fresh).not.toEqual(original)
  })
})
