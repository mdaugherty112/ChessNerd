import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type CSSProperties } from 'react'
import { squareAt, squareCoordinates } from '../../chess/coordinates'
import type { Move, Piece, Position, Square } from '../../chess/rules'
import type { InstructionalDiagram } from '../../chess/diagram'
import { ChessPiece, names } from './ChessPiece'
import { PromotionDialog } from './PromotionDialog'
import { BoardOverlay } from './BoardOverlay'
import type { Annotations, ArrowColor, SquareMark } from './InstructionalOverlay'
import { ManualAnnotationControls, useManualAnnotations } from './manualAnnotations'
import { InstructionalOverlay } from './InstructionalOverlay'
import { AnimatedInstructionalOverlay } from './AnimatedInstructionalOverlay'
import { useBoardMotion, type DragCommit } from './useBoardMotion'
import { useAnimationDuration } from '../../useAnimationDuration'
import { coordinateColor, defaultAppearance, type Appearance } from '../../appearance'
import './board.css'

type Props = {
  position: Position | InstructionalDiagram
  appearance?: Appearance
  label?: string
  last?: Move
  flipped: boolean
  motionScope?: string
  onMove?: (uci: string) => void
  onIllegalMove?: () => void
  instructional?: Annotations
  assessment?: Pick<Annotations, 'squares' | 'squareLabels'>
  manual?: ReactNode
  allowAnnotations?: boolean
  showCoordinates?: boolean
  onSquareSelect?: (square: Square) => void
  selectedSquares?: readonly Square[]
  renderPiece?: (piece: Piece) => ReactNode
}

type Press = { id: number, from: Square, x: number, y: number }
type Drag = { from: Square, x: number, y: number }

export function Chessboard({ position, last, flipped, onMove, onIllegalMove, instructional, assessment, manual,
  allowAnnotations = true, showCoordinates = true, onSquareSelect, selectedSquares = [],
  appearance = defaultAppearance, label = 'Chessboard', motionScope = '',
  renderPiece = piece => <ChessPiece piece={piece} collection={appearance.collection} labels={appearance.labels} /> }: Props) {
  const [selected, select] = useState<Square>()
  const [focus, setFocus] = useState<Square>('e2')
  const [promotion, promote] = useState<Move[]>()
  const [drag, setDrag] = useState<Drag>()
  const press = useRef<Press | null>(null)
  const dragged = useRef(false)
  const board = useRef<HTMLDivElement>(null)
  const dragCommit = useRef<DragCommit | undefined>(undefined)
  const annotations = useManualAnnotations(position, motionScope, flipped, allowAnnotations)
  const duration = useAnimationDuration(appearance.animation)
  const motion = useBoardMotion({ position, flipped, scope: motionScope, duration }, dragCommit)
  const moving = !!motion?.movements.length
  const teachingDuration = Math.min(duration, 110)
  const markerScope = motionScope + ':' + flipped
  const game = 'fen' in position ? position : undefined
  const targets = annotations.active || onSquareSelect ? [] : game?.legal.filter(move => move.from === selected) ?? []
  const annotationStyle = appearance.annotations
  const visibleColor = (color: ArrowColor | SquareMark) => color === 'green' || color === 'blue' ? annotationStyle.protection : annotationStyle.attacks
  const arrows = annotationStyle.arrows ? instructional?.arrows?.filter(arrow => visibleColor(arrow.color)) ?? [] : []
  const boardStyle = {
    '--light-square': appearance.board.light,
    '--dark-square': appearance.board.dark,
    '--light-coordinate': coordinateColor(appearance.board.light),
    '--dark-coordinate': coordinateColor(appearance.board.dark),
    '--movement-duration': duration + 'ms',
    '--teaching-duration': teachingDuration + 'ms',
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

  useEffect(() => { if (annotations.active) { select(undefined); cancelDrag() } }, [annotations.active])

  function focusSquare(square: Square) {
    board.current?.querySelector<HTMLButtonElement>('[data-square="' + square + '"]')?.focus({ preventScroll: true })
  }

  function commit(move: Move, fromDrag = false) {
    dragCommit.current = fromDrag ? { position, from: move.from, to: move.to } : undefined
    promote(undefined)
    select(undefined)
    focusSquare(move.to)
    onMove?.(move.uci)
  }

  function attempt(from: Square, to: Square, fromDrag = false) {
    if (!game || !onMove) return
    const choices = game.legal.filter(move => move.from === from && move.to === to)
    if (choices.length > 1) promote(choices)
    else if (choices.length) commit(choices[0], fromDrag)
    else if (onIllegalMove && from !== to) {
      select(undefined)
      onIllegalMove()
    }
  }

  function begin(event: PointerEvent<HTMLButtonElement>, from: Square, movable: boolean) {
    if (annotations.begin(event, from)) { cancelDrag(); select(undefined); return }
    if (annotations.active || onSquareSelect || !event.isPrimary || event.button !== 0) return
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
    if (annotations.release(event, board.current)) return
    const start = press.current
    if (!start || start.id !== event.pointerId) return
    cancelDrag()
    if (!dragged.current) return
    const rect = board.current!.getBoundingClientRect()
    const target = squareAt(Math.floor(8 * (event.clientY - rect.top) / rect.height),
      Math.floor(8 * (event.clientX - rect.left) / rect.width), flipped)
    if (target) attempt(start.from, target, true)
  }

  return <>
    <div ref={board} className="chessboard" role="group" aria-label={label}
      data-texture={appearance.board.texture} data-motion={moving ? 'moving' : 'settled'} style={boardStyle}
      onPointerMove={movePointer} onPointerUp={release} onPointerCancel={() => { cancelDrag(); annotations.cancel() }}
      onLostPointerCapture={() => { cancelDrag(); annotations.cancel() }}
      onContextMenu={event => { if (allowAnnotations) event.preventDefault() }}>
      {Array.from({ length: 64 }, (_, index) => {
        const row = Math.floor(index / 8)
        const column = index % 8
        const square = squareAt(row, column, flipped)!
        const piece = position.pieces.get(square)
        const movement = motion?.movements.find(move => move.to === square)
        const restored = motion?.restored?.square === square
        const origin = movement && squareCoordinates(movement.from, flipped)
        const movementStyle = origin && {
          '--move-x': (origin.column - column) * 100 + '%',
          '--move-y': (origin.row - row) * 100 + '%',
        } as CSSProperties
        const promotes = movement && movement.before.type !== movement.after.type
        const movable = !annotations.active && !onSquareSelect && !!onMove && !!game && piece?.color === game.turn && game.legal.length > 0
        const target = targets.find(move => move.to === square)
        const recent = !!game && (last?.from === square || last?.to === square)
        const check = !!game?.check && piece?.type === 'k' && piece.color === game.turn
        const mark = instructional?.squares?.[square]
        const highlight = assessment?.squares?.[square] ?? (mark && visibleColor(mark) ? mark : undefined)
        const label = [
          square, piece ? (piece.color === 'w' ? 'White ' : 'Black ') + names[piece.type] : 'empty',
          recent && 'last move', check && 'in check', highlight && (highlight === 'occupied' ? 'occupied by friendly piece' : 'highlighted ' + highlight),
          highlight && (assessment?.squareLabels?.[square] ?? instructional?.squareLabels?.[square]),
          annotations.highlights[square] && 'manual ' + annotations.highlights[square] + ' highlight',
          target && (target.capture ? 'legal capture' : 'legal destination'),
        ].filter(Boolean).join(', ')
        const classes = ['square', (row + column) % 2 && 'dark', movable && 'movable',
          target && 'target', drag?.from === square && 'dragging'].filter(Boolean).join(' ')
        return <button key={square} data-square={square} className={classes}
          aria-label={label} aria-pressed={selected === square || annotations.origin === square || selectedSquares.includes(square)}
          tabIndex={focus === square ? 0 : -1} onFocus={() => setFocus(square)}
          onPointerDown={event => begin(event, square, movable)}
          onClick={event => {
            if (annotations.active) { annotations.select(square); return }
            if (onSquareSelect) { onSquareSelect(square); return }
            // Pointer capture also sends a click to the source after a drag.
            if (event.detail && dragged.current) return
            if (movable) select(selected === square ? undefined : square)
            else if (selected) attempt(selected, square)
            else if (game && piece) onIllegalMove?.()
          }}
          onKeyDown={event => {
            if (event.key === 'Escape') { select(undefined); cancelDrag(); annotations.exit(); return }
            const offsets: Record<string, number[]> = {
              ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0],
            }
            const offset = offsets[event.key]
            if (!offset) return
            event.preventDefault()
            const next = squareAt(row + offset[0], column + offset[1], flipped)
            if (next) focusSquare(next)
          }}>
          <BoardOverlay key={markerScope} last={recent && annotationStyle.lastMove} check={check} target={target && (target.capture ? 'capture' : 'move')} />
          {(['green', 'red', 'yellow', 'occupied'] as const).map(color => <span key={markerScope + color}
            className={'teaching-square ' + color + (highlight === color ? ' highlight' : '')} />)}
          {piece && <span key={movement || restored ? motion?.id : 'piece'}
            className={['piece-slot', movement && 'piece-moving', restored && 'piece-restored'].filter(Boolean).join(' ')}
            data-motion-from={movement?.from} style={movementStyle}>
            {promotes ? <>
              <span className="promotion-start" aria-hidden="true">{renderPiece(movement.before)}</span>
              <span className="promotion-finish">{renderPiece(piece)}</span>
            </> : renderPiece(piece)}
          </span>}
          {showCoordinates && column === 0 && <span className="rank">{square[1]}</span>}
          {showCoordinates && row === 7 && <span className="file">{square[0]}</span>}
        </button>
      })}
      <AnimatedInstructionalOverlay arrows={arrows} flipped={flipped} pieces={position.pieces}
        appearance={annotationStyle} scope={motionScope} duration={duration} moving={moving} />
      {motion?.captured && <div key={motion.id} className="capture-ghost" aria-hidden="true"
        style={{
          left: squareCoordinates(motion.captured.square, flipped).column * 12.5 + '%',
          top: squareCoordinates(motion.captured.square, flipped).row * 12.5 + '%',
        }}>
        {renderPiece(motion.captured.piece)}
      </div>}
      <div className="manual-highlights board-layer" aria-hidden="true">
        {Object.entries(annotations.highlights).map(([square, color]) => {
          const { row, column } = squareCoordinates(square as Square, flipped)
          return <span key={square} className={'manual-highlight ' + color} style={{ left: column * 12.5 + '%', top: row * 12.5 + '%' }} />
        })}
      </div>
      {!!annotations.arrows.length && <InstructionalOverlay manual arrows={annotations.arrows} pieces={position.pieces}
        flipped={flipped} knightArrows={annotationStyle.knightArrows} />}
      {manual && <div className="board-layer">{manual}</div>}
      {drag && <div className="drag-piece" style={{ left: drag.x, top: drag.y }}>
        {renderPiece(position.pieces.get(drag.from)!)}
      </div>}
    </div>
    {allowAnnotations && <ManualAnnotationControls controller={annotations} />}
    {promotion && <PromotionDialog choices={promotion} onChoose={move => commit(move)} renderPiece={renderPiece}
      squareColor={appearance.board.light}
      onCancel={() => { promote(undefined); focusSquare(promotion[0].from) }} />}
  </>
}
