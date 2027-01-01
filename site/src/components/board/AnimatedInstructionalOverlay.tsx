import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { AnnotationAppearance } from '../../appearance'
import type { Piece, Square } from '../../chess/rules'
import { InstructionalOverlay, type InstructionalArrow } from './InstructionalOverlay'

type Frame = {
  key: string
  arrows: InstructionalArrow[]
  pieces: ReadonlyMap<Square, Piece>
  flipped: boolean
  knightArrows: AnnotationAppearance['knightArrows']
}
type Transition = {
  key: string
  departing?: Frame
  exitOpacity: number
  started: number
  delay: number
}

export function AnimatedInstructionalOverlay({ arrows, pieces, flipped, appearance, scope, duration, moving }: {
  arrows: InstructionalArrow[]
  pieces: ReadonlyMap<Square, Piece>
  flipped: boolean
  appearance: AnnotationAppearance
  scope: string
  duration: number
  moving: boolean
}) {
  const key = JSON.stringify(arrows.map(arrow => [arrow.from, arrow.to, arrow.color, arrow.shape, arrow.offset, pieces.has(arrow.to)]))
  const frame: Frame = { key, arrows, pieces, flipped, knightArrows: appearance.knightArrows }
  const previous = useRef({ frame, scope, duration, appearance })
  const [transition, setTransition] = useState<Transition>()
  const fade = Math.min(duration, 110)

  useLayoutEffect(() => {
    const prior = previous.current
    previous.current = { frame, scope, duration, appearance }
    if (!duration || prior.scope !== scope || prior.duration !== duration ||
        prior.frame.flipped !== flipped || prior.appearance !== appearance) {
      setTransition(undefined)
      return
    }
    if (prior.frame.key === key) return

    // If a rapid navigation interrupts an entering arrow, only fade the portion
    // that was actually visible. At most one old frame is drawn.
    const now = performance.now()
    const exitOpacity = transition?.key === prior.frame.key
      ? Math.max(0, Math.min(1, (now - transition.started - transition.delay) / fade))
      : 1
    const departing = exitOpacity > 0 && prior.frame.arrows.length ? prior.frame : undefined
    setTransition({ key, departing, exitOpacity, started: now, delay: departing ? fade : 0 })
  }, [key, scope, flipped, appearance, duration, fade])

  // A move and its new teaching frame are committed together. The parent
  // publishes the motion in the same layout pass, before anything is painted.
  useLayoutEffect(() => {
    if (moving && transition?.key === key && transition.delay < duration) {
      setTransition({ ...transition, delay: duration })
    }
  }, [moving, transition, key, duration])

  useEffect(() => {
    if (!transition) return
    const timeout = window.setTimeout(() => {
      setTransition(current => current === transition ? undefined : current)
    }, transition.delay + fade)
    return () => window.clearTimeout(timeout)
  }, [transition, fade])

  const active = duration > 0 && transition?.key === key ? transition : undefined
  return <>
    {active?.departing && <InstructionalOverlay key={'departing-' + active.departing.key}
      arrows={active.departing.arrows} pieces={active.departing.pieces} flipped={active.departing.flipped}
      knightArrows={active.departing.knightArrows} phase="exit"
      style={{ '--exit-opacity': active.exitOpacity } as CSSProperties} />}
    {!!arrows.length && <InstructionalOverlay key={key} arrows={arrows} pieces={pieces}
      flipped={flipped} knightArrows={appearance.knightArrows}
      phase={active ? 'enter' : undefined}
      style={{ '--arrow-delay': (active?.delay ?? 0) + 'ms' } as CSSProperties} />}
  </>
}
