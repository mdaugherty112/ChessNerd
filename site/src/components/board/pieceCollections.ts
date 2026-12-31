import type { Piece } from '../../chess/rules'

export type PieceKey = `${Piece['color']}-${Piece['type']}`
export type PieceAssets = Record<PieceKey, string>

type Collection = {
  id: string
  name: string
  description: string
  assets?: PieceAssets
}

// Paths are bundled locally. Each color/type pair can have entirely distinct artwork.
export const classicAssets: PieceAssets = {
  'w-p': new URL('./pieces/classic/w-p.svg', import.meta.url).href,
  'w-n': new URL('./pieces/classic/w-n.svg', import.meta.url).href,
  'w-b': new URL('./pieces/classic/w-b.svg', import.meta.url).href,
  'w-r': new URL('./pieces/classic/w-r.svg', import.meta.url).href,
  'w-q': new URL('./pieces/classic/w-q.svg', import.meta.url).href,
  'w-k': new URL('./pieces/classic/w-k.svg', import.meta.url).href,
  'b-p': new URL('./pieces/classic/b-p.svg', import.meta.url).href,
  'b-n': new URL('./pieces/classic/b-n.svg', import.meta.url).href,
  'b-b': new URL('./pieces/classic/b-b.svg', import.meta.url).href,
  'b-r': new URL('./pieces/classic/b-r.svg', import.meta.url).href,
  'b-q': new URL('./pieces/classic/b-q.svg', import.meta.url).href,
  'b-k': new URL('./pieces/classic/b-k.svg', import.meta.url).href,
}

export const pieceCollections: Collection[] = [
  { id: 'classic', name: 'ChessNerd Classic', description: 'Original traditional pieces', assets: classicAssets },
  { id: 'empires', name: 'Empires of Stone', description: 'Maya versus Spanish · limestone and volcanic stone' },
  { id: 'brains-brawn', name: 'Brains vs. Brawn', description: 'Nerds versus Jocks · retro school theme' },
]

export function availableCollection(id: unknown): boolean {
  return pieceCollections.some(collection => collection.id === id && !!collection.assets)
}

export function pieceAsset(collection: string, piece: Piece): string {
  const key: PieceKey = `${piece.color}-${piece.type}`
  return (pieceCollections.find(item => item.id === collection)?.assets ?? classicAssets)[key]
}
