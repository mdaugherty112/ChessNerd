import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type CSSProperties } from 'react'
import { squareAt } from '../../chess/coordinates'
import type { Move, Piece, Position, Square } from '../../chess/rules'
import type { InstructionalDiagram } from '../../chess/diagram'
import { ChessPiece, names } from './ChessPiece'
import { PromotionDialog } from './PromotionDialog'
import { BoardOverlay } from './BoardOverlay'
import { InstructionalOverlay, type Annotations } from './InstructionalOverlay'
import { coordinateColor, defaultAppearance, type Appearance } from '../../appearance'
import './board.css'

type Props = {
  position: Position | InstructionalDiagram
  appearance?: Appearance
  label?: string
  last?: Move
  flipped: boolean
  onMove?: (uci: string) => void
  onIllegalMove?: () => void
  instructional?: Annotations
  manual?: ReactNode
  renderPiece?: (piece: Piece) => ReactNode
}

type Press = { id: number, from: Square, x: number, y: number }
type Drag = { from: Square, x: number, y: number }

export function Chessboard({ position, last, flipped, onMove, onIllegalMove, instructional, manual,
  appearance = defaultAppearance, label = 'Chessboard',
  renderPiece = piece => <ChessPiece piece={piece} collection={appearance.collection} labels={appearance.labels} /> }: Props) {
  const [selected, select] = useState<Square>()
  const [focus, setFocus] = useState<Square>('e2')
  const [promotion, promote] = useState<Move[]>()
  const [drag, setDrag] = useState<Drag>()
  const press = useRef<Press | null>(null)
  const dragged = useRef(false)
  const board = useRef<HTMLDivElement>(null)
  const game = 'fen' in position ? position : undefined
  const targets = game?.legal.filter(move => move.from === selected) ?? []
  const annotationStyle = appearance.annotations
  const visibleColor = (color: 'green' | 'red') => color === 'green' ? annotationStyle.protection : annotationStyle.attacks
  const arrows = annotationStyle.arrows ? instructional?.arrows?.filter(arrow => visibleColor(arrow.color)) ?? [] : []
  const boardStyle = {
    '--light-square': appearance.board.light,
    '--dark-square': appearance.board.dark,
    '--light-coordinate': coordinateColor(appearance.board.light),
    '--dark-coordinate': coordinateColor(appearance.board.dark),
  } as CSSProperties

  function cancelDrag() {
    press.current = null
    setDrag(undefined)
  }
  useEffect(() => {
    cancelDrag()
    select(undefined)
    promote(undefined)
  }, [position, flipped])

  function focusSquare(square: Square) {
    board.current?.querySelector<HTMLButtonElement>('[data-square="' + square + '"]')?.focus({ preventScroll: true })
  }

  function commit(move: Move) {
    promote(undefined)
    select(undefined)
    focusSquare(move.to)
    onMove?.(move.uci)
  }

  function attempt(from: Square, to: Square) {
    if (!game || !onMove) return
    const choices = game.legal.filter(move => move.from === from && move.to === to)
    if (choices.length > 1) promote(choices)
    else if (choices.length) commit(choices[0])
    else if (onIllegalMove && from !== to) {
      select(undefined)
      onIllegalMove()
    }
  }

  function begin(event: PointerEvent<HTMLButtonElement>, from: Square, movable: boolean) {
    if (!event.isPrimary || event.button !== 0) return
    dragged.current = false
    if (!movable) return
    press.current = { id: event.pointerId, from, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function movePointer(event: PointerEvent) {
    const start = press.current
    if (!start || start.id !== event.pointerId) return
    if (!dragged.current && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) return
    dragged.current = true
    const rect = board.current!.getBoundingClientRect()
    select(start.from)
    setDrag({ from: start.from, x: event.clientX - rect.left, y: event.clientY - rect.top })
  }

  function release(event: PointerEvent) {
    const start = press.current
    if (!start || start.id !== event.pointerId) return
    cancelDrag()
    if (!dragged.current) return
    const rect = board.current!.getBoundingClientRect()
    const target = squareAt(Math.floor(8 * (event.clientY - rect.top) / rect.height),
      Math.floor(8 * (event.clientX - rect.left) / rect.width), flipped)
    if (target) attempt(start.from, target)
  }

  return <>
    <div ref={board} className="chessboard" role="group" aria-label={label}
      data-texture={appearance.board.texture} style={boardStyle}
      onPointerMove={movePointer} onPointerUp={release} onPointerCancel={cancelDrag}
      onLostPointerCapture={cancelDrag}>
      {Array.from({ length: 64 }, (_, index) => {
        const row = Math.floor(index / 8)
        const column = index % 8
        const square = squareAt(row, column, flipped)!
        const piece = position.pieces.get(square)
        const movable = !!onMove && !!game && piece?.color === game.turn && game.legal.length > 0
        const target = targets.find(move => move.to === square)
        const recent = !!game && (last?.from === square || last?.to === square)
        const check = !!game?.check && piece?.type === 'k' && piece.color === game.turn
        const mark = instructional?.squares?.[square]
        const highlight = mark && visibleColor(mark) ? mark : undefined
        const label = [
          square, piece ? (piece.color === 'w' ? 'White ' : 'Black ') + names[piece.type] : 'empty',
          recent && 'last move', check && 'in check', highlight && 'highlighted ' + highlight,
          target && (target.capture ? 'legal capture' : 'legal destination'),
        ].filter(Boolean).join(', ')
        const classes = ['square', (row + column) % 2 && 'dark', movable && 'movable',
          target && 'target', drag?.from === square && 'dragging'].filter(Boolean).join(' ')
        return <button key={square} data-square={square} className={classes}
          aria-label={label} aria-pressed={selected === square}
          tabIndex={focus === square ? 0 : -1} onFocus={() => setFocus(square)}
          onPointerDown={event => begin(event, square, movable)}
          onClick={event => {
            // Pointer capture also sends a click to the source after a drag.
            if (event.detail && dragged.current) return
            if (movable) select(selected === square ? undefined : square)
            else if (selected) attempt(selected, square)
            else if (game && piece) onIllegalMove?.()
          }}
          onKeyDown={event => {
            if (event.key === 'Escape') { select(undefined); cancelDrag(); return }
            const offsets: Record<string, number[]> = {
              ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0],
            }
            const offset = offsets[event.key]
            if (!offset) return
            event.preventDefault()
            const next = squareAt(row + offset[0], column + offset[1], flipped)
            if (next) focusSquare(next)
          }}>
          <BoardOverlay last={recent && annotationStyle.lastMove} check={check} target={target && (target.capture ? 'capture' : 'move')} />
          {highlight && <span className={'highlight ' + highlight} />}
          {piece && renderPiece(piece)}
          {column === 0 && <span className="rank">{square[1]}</span>}
          {row === 7 && <span className="file">{square[0]}</span>}
        </button>
      })}
      {!!arrows.length &&
        <InstructionalOverlay arrows={arrows} flipped={flipped} pieces={position.pieces} knightArrows={annotationStyle.knightArrows} />}
      {manual && <div className="board-layer">{manual}</div>}
      {drag && <div className="drag-piece" style={{ left: drag.x, top: drag.y }}>
        {renderPiece(position.pieces.get(drag.from)!)}
      </div>}
    </div>
    {promotion && <PromotionDialog choices={promotion} onChoose={commit} renderPiece={renderPiece}
      squareColor={appearance.board.light}
      onCancel={() => { promote(undefined); focusSquare(promotion[0].from) }} />}
  </>
}
