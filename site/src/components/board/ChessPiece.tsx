import type { Piece } from '../../chess/rules'
import { pieceAsset } from './pieceCollections'

export const names = { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' }

export function ChessPiece({ piece, collection = 'classic', labels = false }: {
  piece: Piece
  collection?: string
  labels?: boolean
}) {
  return <span className={'playing-piece ' + piece.color} aria-hidden="true">
    <img src={pieceAsset(collection, piece)} alt="" draggable={false} />
    {labels && <span className="piece-id">{piece.type.toUpperCase()}</span>}
  </span>
}
