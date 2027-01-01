// Original geometric silhouettes. All piece art uses the same 64-unit grid.
const silhouettes: Record<string, string> = {
  pawn: 'M25 26a12 12 0 1 1 14 0l5 5v4H20v-4z M24 38h16q0 7 8 12H16q8-5 8-12',
  rook: 'M12 9h10v8h6V9h8v8h6V9h10v14l-6 6H18l-6-6z M20 32h24l2 13 4 5H14l4-5z',
  bishop: 'M29 11a5 5 0 1 1 6 0q4 3 7 7L30 31l3 3 12-12q9 13-3 18H22q-15-9 7-29 M23 43h18l7 7H16z',
  queen: 'M11 21a4 4 0 1 1-3-1l11 11 10-17a5 5 0 1 1 6 0l10 17 11-11a4 4 0 1 1-3 1L45 40H19z M20 43h24l5 7H15z',
  king: 'M30 3h4v5h6v4h-6v6h-4v-6h-6V8h6z M32 22Q20 11 12 23q-5 8 8 17h10l-4-13 6 5 6-5-4 13h10q13-9 8-17-8-12-20-1 M20 43h24l5 7H15z',
  knight: 'M14 50Q17 41 28 34L35 23 21 34 13 36 6 29 22 13 21 4 31 10 38 5 38 11Q56 15 53 50H46Q51 27 39 20 46 31 39 50Z M23 18l6-2-4 6-4-1Z',
}

export function Piece({ id }: { id: string }) {
  return <svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor">
    <path fillRule="evenodd" d={silhouettes[id]} />
    <path d="M13 53h38l3 6H10z" />
  </svg>
}

const icons: Record<string, string> = {
  menu: 'M3 5h18M3 12h18M3 19h18',
  close: 'M5 5l14 14M19 5 5 19',
  panel: 'M3 4h18v16H3zM9 4v16',
  settings: 'M3 6h5m4 0h9M3 17h11m4 0h3M8 3v6h4V3zM14 14v6h4v-6z',
  chevron: 'm9 6 6 6-6 6',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  fundamentals: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  openings: 'M4 20V4h15l-3 5 3 5H4',
  middlegame: 'M3 3h18v18H3zM12 3v18M3 12h18M7 7h1v1H7zm9 9h1v1h-1z',
  tactics: 'M14 2 4 14h7l-1 8 10-12h-7z',
  endgames: 'M4 21h16M6 17h12l3-11-6 5-3-8-3 8-6-5z',
  vision: 'M2 12q10-15 20 0-10 15-20 0M12 9a3 3 0 1 0 .01 0',
  glossary: 'M4 3h13l3 3v15H4zM8 8h8M8 12h8M8 16h5',
  practice: 'M12 3a9 9 0 1 0 .01 0M12 7a5 5 0 1 0 .01 0M12 11v2',
}

export function Icon({ name }: { name: string }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={icons[name]} />
  </svg>
}

export function Landscape() {
  return <svg className="landscape" aria-hidden="true" viewBox="0 0 440 240">
    <circle cx="275" cy="133" r="107" fill="#93c9a2"/>
    <circle cx="275" cy="133" r="122" stroke="#93c9a2" strokeOpacity=".38" fill="none"/>
    <path d="m0 200 105-70 56 18 68-47 84 32 96-54 50 30v131H0" fill="#467c69"/>
    <path d="m0 220 142-48 73 19 107-48 28 8 90-36v125H0" fill="#24584e"/>
    <g fill="#f6df97">
      <path d="M119 42q1 15 14 16-13 1-14 16-1-15-14-16 13-1 14-16M387 24q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11"/>
      <circle cx="69" cy="111" r="3"/><circle cx="143" cy="21" r="2"/>
    </g>
    <g transform="translate(158 23) scale(3.15)" fill="#fff5d9">
      <path fillRule="evenodd" d={silhouettes.knight}/>
      <path d="M13 53h38l3 6H10z"/>
    </g>
    <path fill="#112f2c" d="M0 240 206 209h234v31Z"/>
    <path fill="#7db599" d="M0 240 206 209h38L110 240h95l73-31h37l-8 31h100l-56-31h38l51 15v16Z"/>
  </svg>
}
