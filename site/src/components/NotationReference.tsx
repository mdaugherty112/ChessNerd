import type { Appearance } from '../appearance'
import type { Piece } from '../chess/rules'
import { ChessPiece } from './board/ChessPiece'

export type NotationPart = { token: string, meaning: string }
export type NotationReferenceData = {
  pieces?: boolean
  examples?: { notation: string, parts: NotationPart[] }[]
}

const pieces: { name: string, type: Piece['type'], identifier: string, example: string }[] = [
  { name: 'King', type: 'k', identifier: 'K', example: 'Ke2' },
  { name: 'Queen', type: 'q', identifier: 'Q', example: 'Qd4' },
  { name: 'Rook', type: 'r', identifier: 'R', example: 'Ra5' },
  { name: 'Bishop', type: 'b', identifier: 'B', example: 'Bc4' },
  { name: 'Knight', type: 'n', identifier: 'N', example: 'Nf3' },
  { name: 'Pawn', type: 'p', identifier: 'No letter', example: 'e4' },
]

export function NotationReference({ reference, appearance }: { reference: NotationReferenceData, appearance: Appearance }) {
  return <div className="notation-reference">
    {reference.pieces && <table className="notation-pieces" aria-label="Chess piece identifiers">
      <thead><tr><th scope="col">Piece</th><th scope="col">Identifier</th><th scope="col">Example</th></tr></thead>
      <tbody>{pieces.map(piece => <tr key={piece.type}>
        <th scope="row"><span className="notation-piece">
          <ChessPiece piece={{ type: piece.type, color: 'w' }} collection={appearance.collection} labels={appearance.labels} />
          {piece.name}
        </span></th>
        <td>{piece.identifier}</td><td><code>{piece.example}</code></td>
      </tr>)}</tbody>
    </table>}
    {reference.examples?.map(example => <div className="notation-breakdown" key={example.notation}>
      <strong><code>{example.notation}</code></strong>
      <dl aria-label={'Breakdown of ' + example.notation} style={{ gridTemplateColumns: `repeat(${example.parts.length === 4 ? 2 : Math.min(3, example.parts.length)}, minmax(0, 1fr))` }}>
        {example.parts.map((part, index) => <div key={index}>
          <dt><code>{part.token}</code></dt><dd>{part.meaning}</dd>
        </div>)}
      </dl>
    </div>)}
  </div>
}
