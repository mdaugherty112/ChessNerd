import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { InstructionalDiagram } from '../../chess/diagram'
import type { Position, Square } from '../../chess/rules'
import { moveTransition, type MoveTransition } from '../../chess/transition'

type DisplayPosition = Position | InstructionalDiagram
type BoardFrame = { position: DisplayPosition, flipped: boolean, scope: string, duration: number }
export type DragCommit = { position: DisplayPosition, from: Square, to: Square }
type ActiveMotion = BoardFrame & MoveTransition & { id: number }

export function useBoardMotion(frame: BoardFrame, dragCommit: RefObject<DragCommit | undefined>) {
  const { position, flipped, scope, duration } = frame
  const previous = useRef(frame)
  const sequence = useRef(0)
  const [active, setActive] = useState<ActiveMotion>()

  useLayoutEffect(() => {
    const prior = previous.current
    previous.current = { position, flipped, scope, duration }
    const drag = dragCommit.current
    dragCommit.current = undefined
    setActive(undefined)
    if (!duration || prior.scope !== scope || prior.flipped !== flipped ||
        prior.duration !== duration) return
    let transition: MoveTransition | undefined
    if ('fen' in prior.position && 'fen' in position) transition = moveTransition(prior.position, position)
    else if ('kind' in prior.position && 'kind' in position && position.movement) {
      const { from, to } = position.movement
      const before = prior.position.pieces.get(from), after = position.pieces.get(to)
      if (before && after && before.type === after.type && before.color === after.color &&
          prior.position.pieces.size === 1 && position.pieces.size === 1)
        transition = { movements: [{ from, to, before, after }] }
    }
    if (!transition) return
    // A dropped piece has already followed the pointer. Animate any other
    // relocating piece (the rook when castling) and the capture as usual.
    const movements = transition.movements.filter(move =>
      !(drag?.position === prior.position && drag.from === move.from && drag.to === move.to))
    if (!movements.length && !transition.captured && !transition.restored) return
    const id = ++sequence.current
    setActive({ ...transition, movements, position, flipped, scope, duration, id })
    const timeout = window.setTimeout(() => {
      setActive(current => current?.id === id ? undefined : current)
    }, duration)
    return () => window.clearTimeout(timeout)
  }, [position, flipped, scope, duration, dragCommit])

  // A new authoritative frame never displays the previous move's visual layer.
  return active?.position === position && active.flipped === flipped &&
    active.scope === scope && active.duration === duration ? active : undefined
}
