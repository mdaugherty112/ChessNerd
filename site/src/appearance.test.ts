import { expect, test } from 'vitest'
import { boardThemes, coordinateColor, decodePreferences, defaults, luminance, parsePreferences,
  preferenceKey, readPreferences, savePreferences, type Preferences } from './appearance'
import { availableCollection, classicAssets, pieceAsset, pieceCollections } from './components/board/pieceCollections'
import { knightBend } from './components/board/InstructionalOverlay'

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
  }
}

test('preserves the deployed Forest board and migrates a legacy app theme on save', () => {
  const storage = memoryStorage({ 'chessnerd.theme': 'dark' })
  const loaded = readPreferences(storage)
  expect(loaded.appearance.theme).toBe('dark')
  expect(loaded.appearance.board).toEqual(boardThemes.find(theme => theme.name === 'Forest')?.board)
  expect(savePreferences(loaded, storage)).toBe(true)
  storage.setItem('chessnerd.theme', 'light')
  expect(readPreferences(storage)).toEqual(loaded)
})

test('round trips settings and full named presets without carrying unknown data', () => {
  const settings = defaults()
  settings.appearance = {
    ...settings.appearance, theme: 'light', board: { light: '#AABBCC', dark: '#123456', texture: 'linen' },
    labels: true, annotations: { lastMove: false, protection: true, attacks: false, arrows: true, knightArrows: 'straight' },
  }
  settings.presets.push({ name: '__proto__', appearance: structuredClone(settings.appearance) })
  const storage = memoryStorage()
  expect(savePreferences(settings, storage)).toBe(true)
  const result = readPreferences(storage)
  expect(result.appearance.board.light).toBe('#aabbcc')
  expect(result.presets[0].name).toBe('__proto__')
  expect(result.presets[0].appearance).toEqual(result.appearance)
  expect(parsePreferences(JSON.stringify({ ...settings, unexpected: 'ignored' }))).toEqual(result)
})

test('invalid, missing, unavailable and future-version preferences fall back safely', () => {
  for (const value of ['no json', 'null', '{}', JSON.stringify({ ...defaults(), version: 9 })]) {
    expect(readPreferences(memoryStorage({ [preferenceKey]: value }))).toEqual(defaults())
  }
  const invalid = [
    { board: { ...defaults().appearance.board, light: 'url(https://example.com)' } },
    { collection: 'empires' }, { collection: 'https://example.com' },
    { annotations: { ...defaults().appearance.annotations, knightArrows: 'curve' } },
    { theme: 'blue' }, { labels: 'true' },
  ]
  for (const patch of invalid) {
    expect(decodePreferences({ ...defaults(), appearance: { ...defaults().appearance, ...patch } })).toBeUndefined()
  }
  expect(decodePreferences({ ...defaults(), presets: [
    { name: 'Example', appearance: defaults().appearance },
    { name: ' example ', appearance: defaults().appearance },
  ] })).toBeUndefined()
  expect(readPreferences({ getItem() { throw Error('blocked') } })).toEqual(defaults())
  expect(savePreferences(defaults(), { setItem() { throw Error('blocked') } })).toBe(false)
})

test('every theme is valid and its base square coordinate color meets 4.5:1 contrast', () => {
  expect(boardThemes.map(theme => theme.name)).toEqual(['Classic', 'Forest', 'Ocean', 'Slate', 'Walnut', 'Royal Purple'])
  for (const { board } of boardThemes) {
    const settings: Preferences = { ...defaults(), appearance: { ...defaults().appearance, board } }
    expect(decodePreferences(settings)).toEqual(settings)
    for (const hex of [board.light, board.dark, '#000000', '#ffffff']) {
      const a = luminance(hex)
      const b = luminance(coordinateColor(hex))
      expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5)
    }
  }
})

test('Classic contains twelve distinct assets and unavailable collections resolve to the matching Classic piece', () => {
  expect(Object.keys(classicAssets)).toHaveLength(12)
  expect(new Set(Object.values(classicAssets)).size).toBe(12)
  expect(pieceCollections.map(collection => collection.name)).toEqual(['ChessNerd Classic', 'Empires of Stone', 'Brains vs. Brawn'])
  expect(availableCollection('classic')).toBe(true)
  expect(availableCollection('empires')).toBe(false)
  expect(pieceAsset('empires', { color: 'b', type: 'q' })).toBe(classicAssets['b-q'])
})

test('angular geometry takes the long leg first in all eight directions and flips exactly', () => {
  const origin: [number, number] = [350, 450]
  for (const dx of [-200, -100, 100, 200]) {
    for (const sign of [-1, 1]) {
      const dy = (Math.abs(dx) === 200 ? 100 : 200) * sign
      const destination: [number, number] = [origin[0] + dx, origin[1] + dy]
      const expected: [number, number] = Math.abs(dx) === 200
        ? [destination[0], origin[1]] : [origin[0], destination[1]]
      expect(knightBend(origin, destination)).toEqual(expected)
      const flip = ([x, y]: [number, number]): [number, number] => [800 - x, 800 - y]
      expect(knightBend(flip(origin), flip(destination))).toEqual(flip(expected))
    }
  }
  expect(knightBend(origin, [350, 250])).toBeUndefined()
})

test('animation speeds survive storage and older version 1 settings and presets migrate', async () => {
  const { animationDuration } = await import('./useAnimationDuration')
  const old = defaults()
  const { animation: _animation, ...legacyAppearance } = old.appearance
  const migrated = decodePreferences({ version: 1, appearance: { ...legacyAppearance, theme: 'dark' },
    presets: [{ name: 'Old', appearance: legacyAppearance }] })!
  expect(migrated.appearance.theme).toBe('dark')
  expect(migrated.appearance.animation).toEqual({ enabled: true, speed: 'normal' })
  expect(migrated.presets[0].appearance.animation).toEqual(migrated.appearance.animation)
  for (const [speed, duration] of [['instant', 0], ['fast', 120], ['normal', 200], ['slow', 350]] as const) {
    const settings = defaults()
    settings.appearance.animation = { enabled: true, speed }
    settings.presets.push({ name: 'Motion', appearance: structuredClone(settings.appearance) })
    expect(decodePreferences(settings)).toEqual(settings)
    expect(animationDuration(settings.appearance.animation, false)).toBe(duration)
    expect(animationDuration(settings.appearance.animation, true)).toBe(0)
    expect(animationDuration({ enabled: false, speed }, false)).toBe(0)
  }
  for (const animation of [{ enabled: 'yes', speed: 'normal' }, { enabled: true, speed: 'warp' }, null]) {
    expect(decodePreferences({ ...old, appearance: { ...old.appearance, animation } })).toBeUndefined()
  }
})
