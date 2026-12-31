import type { Piece } from '../../chess/rules'

export const names = { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' }

// Original ChessNerd playing pieces. Each shape uses a 64-unit grid.
const shapes = {
  p: <path d="M24 26a11 11 0 1 1 16 0q-3 3 1 7l3 3-1 3H21l-1-3 3-3q4-4 1-7Z" />,
  r: <path d="M18 38V25l-6-5V7h9v8h7V7h8v8h7V7h9v13l-6 5v13Z" />,
  b: <path d="M22 38Q10 29 22 18l8-7a4 4 0 1 1 4 0l6 5-11 11 3 3 11-11q10 11-1 19Z" />,
  n: <path d="M14 51q0-9 14-18l5-10-13 12-8 2-6-8 15-16 1-9 9 6 7-5 1 7q17 8 14 39Z" />,
  q: <path d="M19 38 9 17l14 10 9-17 9 17 14-10-10 21Z" />,
  k: <path d="M29 4h6v5h6v5h-6v7q9-8 16 0 7 8-7 18H20Q6 29 13 21q7-8 16 0v-7h-6V9h6Z" />,
}

const details = {
  p: <path d="M24 30h16" />,
  r: <path d="M19 26h26M21 33h22" />,
  b: <path d="M24 34h16" />,
  n: <path d="M40 20q9 10 2 28M22 20l5-2-3 4M12 30l2-2" />,
  q: <path d="M20 34q12-5 24 0" />,
  k: <path d="M32 23v10m-10-7 5 6m15-6-5 6" />,
}

export function ChessPiece({ piece: { type, color } }: { piece: Piece }) {
  return <svg className={'playing-piece ' + color} viewBox="0 0 64 64"
    aria-hidden="true" stroke="#182522" strokeWidth="2.6" strokeLinejoin="round"
    strokeLinecap="round" fill={color === 'w' ? '#fff' : '#24322f'}>
    {type !== 'n' && <path d="M21 37h22q-1 8 6 14H15q7-6 6-14Z" />}
    {shapes[type]}
    {type === 'q' && [9, 32, 55].map(x =>
      <circle key={x} cx={x} cy={x === 32 ? 9 : 16} r="4" />)}
    <path d="M15 51h34l4 6v2H11v-2Z" />
    <g fill="none" stroke={color === 'w' ? '#182522' : '#e9f1eb'} strokeWidth="2">
      {details[type]}
      {color === 'b' && <path d="M17 51h30" />}
      {color === 'b' && type !== 'n' && <path d="M22 38h20" />}
    </g>
  </svg>
}
