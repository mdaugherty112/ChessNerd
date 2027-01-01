import { availableCollection } from './components/board/pieceCollections'

export type Theme = 'system' | 'light' | 'dark'
export type Texture = 'smooth' | 'wood' | 'linen'
export type BoardAppearance = { light: string, dark: string, texture: Texture }
export type AnnotationAppearance = {
  lastMove: boolean
  protection: boolean
  attacks: boolean
  arrows: boolean
  knightArrows: 'angular' | 'straight'
}
export const animationSpeeds = { instant: 0, fast: 120, normal: 200, slow: 350 } as const
export type AnimationAppearance = { enabled: boolean, speed: keyof typeof animationSpeeds }
export type Appearance = {
  theme: Theme
  board: BoardAppearance
  collection: string
  labels: boolean
  annotations: AnnotationAppearance
  animation: AnimationAppearance
}
export type Preset = { name: string, appearance: Appearance }
export type Preferences = { version: 1, appearance: Appearance, presets: Preset[] }

export const themes = ['system', 'light', 'dark'] as const
export const textures = [
  { id: 'smooth', name: 'Smooth' },
  { id: 'wood', name: 'Wood grain' },
  { id: 'linen', name: 'Linen' },
] as const
export const boardThemes: { name: string, board: BoardAppearance }[] = [
  { name: 'Classic', board: { light: '#f0d9b5', dark: '#b58863', texture: 'smooth' } },
  { name: 'Forest', board: { light: '#eeeed2', dark: '#769656', texture: 'smooth' } },
  { name: 'Ocean', board: { light: '#dee3e6', dark: '#7893a4', texture: 'smooth' } },
  { name: 'Slate', board: { light: '#e3e3e3', dark: '#68727e', texture: 'smooth' } },
  { name: 'Walnut', board: { light: '#e4c9a5', dark: '#825638', texture: 'wood' } },
  { name: 'Royal Purple', board: { light: '#e8dbf2', dark: '#8063a3', texture: 'smooth' } },
]

export const defaultAppearance: Appearance = {
  theme: 'system',
  board: { light: '#eeeed2', dark: '#769656', texture: 'smooth' },
  collection: 'classic',
  labels: false,
  annotations: { lastMove: true, protection: true, attacks: true, arrows: true, knightArrows: 'angular' },
  animation: { enabled: true, speed: 'normal' },
}

export const preferenceKey = 'chessnerd.preferences'
const legacyKey = 'chessnerd.theme'

export function defaults(): Preferences {
  return { version: 1, appearance: structuredClone(defaultAppearance), presets: [] }
}

export function isHex(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function isTheme(value: unknown): value is Theme {
  return value === 'system' || value === 'light' || value === 'dark'
}

function isTexture(value: unknown): value is Texture {
  return textures.some(texture => texture.id === value)
}

function decodeAppearance(value: unknown): Appearance | undefined {
  if (!object(value) || !isTheme(value.theme) || typeof value.collection !== 'string' ||
      !availableCollection(value.collection) || typeof value.labels !== 'boolean') return
  const { board, annotations, animation } = value
  if (!object(board) || !isHex(board.light) || !isHex(board.dark) || !isTexture(board.texture)) return
  if (!object(annotations) || typeof annotations.lastMove !== 'boolean' ||
      typeof annotations.protection !== 'boolean' || typeof annotations.attacks !== 'boolean' ||
      typeof annotations.arrows !== 'boolean' ||
      (annotations.knightArrows !== 'angular' && annotations.knightArrows !== 'straight')) return
  // Version 1 files predating animation keep every saved selection and get the default.
  const motion = animation === undefined ? defaultAppearance.animation : animation
  if (!object(motion) || typeof motion.enabled !== 'boolean' || typeof motion.speed !== 'string' ||
      !Object.hasOwn(animationSpeeds, motion.speed)) return
  return {
    theme: value.theme,
    board: { light: board.light.toLowerCase(), dark: board.dark.toLowerCase(), texture: board.texture },
    collection: value.collection, labels: value.labels,
    animation: { enabled: motion.enabled, speed: motion.speed as AnimationAppearance['speed'] },
    annotations: {
      lastMove: annotations.lastMove, protection: annotations.protection, attacks: annotations.attacks,
      arrows: annotations.arrows, knightArrows: annotations.knightArrows,
    },
  }
}

// Decode only known fields. Imports never supply image URLs or become executable markup.
export function decodePreferences(value: unknown): Preferences | undefined {
  if (!object(value) || value.version !== 1 || !Array.isArray(value.presets)) return
  const appearance = decodeAppearance(value.appearance)
  if (!appearance) return
  const presets: Preset[] = []
  const names = new Set<string>()
  for (const preset of value.presets) {
    if (!object(preset) || typeof preset.name !== 'string') return
    const name = preset.name.trim()
    const key = name.toLowerCase()
    const saved = decodeAppearance(preset.appearance)
    if (!name || name.length > 60 || names.has(key) || !saved) return
    names.add(key)
    presets.push({ name, appearance: saved })
  }
  return { version: 1, appearance, presets }
}

export function parsePreferences(text: string): Preferences | undefined {
  try {
    return decodePreferences(JSON.parse(text))
  } catch {
    return undefined
  }
}

type StorageReader = Pick<Storage, 'getItem'>
type StorageWriter = Pick<Storage, 'setItem'>

export function readPreferences(storage?: StorageReader): Preferences {
  const fallback = defaults()
  try {
    const source = storage ?? localStorage
    const stored = source.getItem(preferenceKey)
    const valid = stored === null ? undefined : parsePreferences(stored)
    if (valid) return valid
    const legacy = source.getItem(legacyKey)
    if (isTheme(legacy)) fallback.appearance.theme = legacy
  } catch { /* Private browsing and blocked storage still allow session settings. */ }
  return fallback
}

export function savePreferences(preferences: Preferences, storage?: StorageWriter): boolean {
  try {
    const target = storage ?? localStorage
    target.setItem(preferenceKey, JSON.stringify(preferences))
    return true
  } catch {
    return false
  }
}

export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(index => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function coordinateColor(hex: string): '#000000' | '#ffffff' {
  return luminance(hex) > 0.179 ? '#000000' : '#ffffff'
}
