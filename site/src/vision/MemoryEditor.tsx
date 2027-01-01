import { useMemo, useRef, useState, type PointerEvent } from 'react'
import type { Appearance } from '../appearance'
import { squareAt } from '../chess/coordinates'
import type { Piece, Square } from '../chess/rules'
import { Chessboard } from '../components/board/Chessboard'
import { ChessPiece, names } from '../components/board/ChessPiece'
import { palette, placePiece, removePiece, type Layout } from './memory'

type Tool = Piece | 'move' | 'remove'
type Gesture = { id: number, x: number, y: number, piece: Piece, from?: Square, dragged: boolean }
export function MemoryEditor({ layout, onChange, appearance, flipped, coordinates }: {
  layout: Layout, onChange: (layout: Layout) => void, appearance: Appearance, flipped: boolean, coordinates: boolean
}) {
  const [tool, setTool] = useState<Tool>('move')
  const [origin, setOrigin] = useState<Square>()
  const [ghost, setGhost] = useState<{ piece: Piece, x: number, y: number }>()
  const editor = useRef<HTMLDivElement>(null)
  const removeTarget = useRef<HTMLButtonElement>(null)
  const gesture = useRef<Gesture | undefined>(undefined)
  const suppressClick = useRef(false)
  const board = useMemo(() => ({ kind: 'diagram' as const, pieces: layout }), [layout])
  const name = (piece: Piece) => (piece.color === 'w' ? 'White ' : 'Black ') + names[piece.type]

  function choose(value: Tool) { setTool(value); setOrigin(undefined) }
  function select(square: Square) {
    if (suppressClick.current) return
    if (tool === 'remove') { onChange(removePiece(layout, square)); return }
    if (typeof tool !== 'string') { onChange(placePiece(layout, tool, square)); return }
    if (origin && layout.has(origin)) {
      if (origin !== square) onChange(placePiece(layout, layout.get(origin)!, square, origin))
      setOrigin(undefined)
    } else if (layout.has(square)) setOrigin(square)
  }
  function press(event: PointerEvent, element: HTMLElement, piece: Piece, from?: Square) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, piece, from, dragged: false }
    element.setPointerCapture(event.pointerId)
  }
  function boardPress(event: PointerEvent<HTMLDivElement>) {
    suppressClick.current = false
    const square = (event.target as Element).closest<HTMLElement>('[data-square]')
    if (!square) return
    const from = square.dataset.square as Square
    const piece = layout.get(from)
    if (piece) press(event, square, piece, from)
  }
  function move(event: PointerEvent) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    if (!start.dragged && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) return
    start.dragged = true
    setGhost({ piece: start.piece, x: event.clientX, y: event.clientY })
  }
  function cancel() { gesture.current = undefined; setGhost(undefined) }
  function release(event: PointerEvent) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    cancel()
    if (!start.dragged) return
    suppressClick.current = true
    window.setTimeout(() => { suppressClick.current = false }, 0)
    const rect = editor.current?.querySelector('.chessboard')?.getBoundingClientRect()
    if (rect) {
      const target = squareAt(Math.floor(8 * (event.clientY - rect.top) / rect.height), Math.floor(8 * (event.clientX - rect.left) / rect.width), flipped)
      if (target) {
        onChange(placePiece(layout, start.piece, target, start.from))
        setOrigin(undefined)
        if (!start.from) choose(start.piece)
        return
      }
    }
    const trash = removeTarget.current?.getBoundingClientRect()
    if (start.from && trash && event.clientX >= trash.left && event.clientX <= trash.right &&
        event.clientY >= trash.top && event.clientY <= trash.bottom) {
      onChange(removePiece(layout, start.from)); setOrigin(undefined)
    }
  }

  return <div ref={editor} className="memory-editor" onPointerDown={boardPress}
    onPointerMove={move} onPointerUp={release} onPointerCancel={cancel} onLostPointerCapture={cancel}
    onKeyDown={event => { if (event.key === 'Escape') { setOrigin(undefined); cancel() } }}>
    <div className="memory-editor-board">
      <Chessboard position={board} appearance={appearance} flipped={flipped} showCoordinates={coordinates}
        allowAnnotations={false} onSquareSelect={select} selectedSquares={origin ? [origin] : []} label="Reconstruction board" />
      <p role="status">{layout.size} pieces placed{origin ? ' · Choose destination for ' + origin : ''}.</p>
    </div>
    <section className="memory-tools" aria-label="Position editor">
      <h3>Piece palette</h3>
      <p>Drag pieces onto the board, or select a piece and choose a square.</p>
      <div className="memory-palette" role="group" aria-label="All twelve pieces">
        {palette.map(piece => <button key={piece.color + piece.type} type="button" aria-label={'Place ' + name(piece)}
          aria-pressed={typeof tool !== 'string' && tool.color === piece.color && tool.type === piece.type}
          title={'Place ' + name(piece)} onPointerDown={event => press(event, event.currentTarget, piece)}
          onClick={() => { if (!suppressClick.current) choose(piece) }}>
          <ChessPiece piece={piece} collection={appearance.collection} labels={appearance.labels} />
        </button>)}
      </div>
      <div className="training-controls">
        <button aria-pressed={tool === 'move'} onClick={() => choose('move')}>Move piece</button>
        <button ref={removeTarget} aria-pressed={tool === 'remove'} onClick={() => { if (!suppressClick.current) choose('remove') }}>Remove piece</button>
        <button disabled={!layout.size} onClick={() => { onChange(new Map()); setOrigin(undefined) }}>Clear board</button>
      </div>
      <p>{tool === 'move' ? 'Select an occupied square, then a destination. You can also drag a piece directly.' :
        tool === 'remove' ? 'Select a piece to remove it, or drag it onto the Remove piece control.' : 'Selected ' + name(tool) + '. Choose a square to place it.'}</p>
    </section>
    {ghost && <div className="memory-drag-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
      <ChessPiece piece={ghost.piece} collection={appearance.collection} labels={appearance.labels} />
    </div>}
  </div>
}
