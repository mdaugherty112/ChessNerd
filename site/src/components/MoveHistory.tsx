import { useEffect, useRef, type ReactNode } from 'react'
import type { Session } from '../chess/session'

export function MoveHistory({ moves, cursor, onSeek, renderMark }: Pick<Session, 'moves' | 'cursor'> & {
  onSeek?: (cursor: number) => void
  renderMark?: (ply: number) => ReactNode
}) {
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const panel = list.current!
    const active = panel.querySelector<HTMLElement>('[aria-current]')
    if (!active) { panel.scrollTop = 0; return }
    const top = active.offsetTop
    if (top < panel.scrollTop || top + active.offsetHeight > panel.scrollTop + panel.clientHeight) {
      panel.scrollTop = top - panel.clientHeight / 2
    }
  }, [cursor])

  // A FEN can start with Black to move or with a fullmove number other than one.
  const rows = new Map<number, { w?: number, b?: number }>()
  moves.forEach((move, index) => {
    const row = rows.get(move.number) ?? {}
    row[move.color] = index + 1
    rows.set(move.number, row)
  })
  function cell(ply?: number) {
    if (!ply) return <td />
    const move = moves[ply - 1]
    if (!onSeek) return <td aria-current={ply === cursor ? 'step' : undefined}>{move.san}{renderMark?.(ply)}</td>
    return <td><button aria-current={ply === cursor ? 'step' : undefined}
      aria-label={move.number + (move.color === 'w' ? '. ' : '... ') + move.san}
      onClick={() => onSeek(ply)}>{move.san}{renderMark?.(ply)}</button></td>
  }

  return <section className="history panel">
    <h2>Move history</h2>
    <div ref={list}>
      <table aria-label="Move history">
        <thead><tr><th scope="col">#</th><th scope="col">White</th><th scope="col">Black</th></tr></thead>
        <tbody>{Array.from(rows, ([number, row]) =>
          <tr key={number}><th scope="row">{number}.</th>{cell(row.w)}{cell(row.b)}</tr>)}</tbody>
      </table>
      {!moves.length && <p>Your moves will appear here.</p>}
    </div>
  </section>
}
