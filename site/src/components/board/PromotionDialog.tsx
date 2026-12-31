import { useEffect, useRef, type ReactNode } from 'react'
import type { Move, Piece } from '../../chess/rules'
import { names } from './ChessPiece'

export function PromotionDialog({ choices, onChoose, onCancel, renderPiece, squareColor }: {
  renderPiece: (piece: Piece) => ReactNode
  squareColor: string
  choices: Move[]
  onChoose: (move: Move) => void
  onCancel: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return <dialog ref={dialog} className="promotion" aria-label="Promote pawn" onCancel={event => {
    event.preventDefault()
    dialog.current?.close()
    onCancel()
  }}>
    <h2>Promote pawn</h2>
    <div>
      {choices.map(move => move.promotion && <button key={move.uci} style={{ background: squareColor }}
        aria-label={'Promote to ' + names[move.promotion]} onClick={() => { dialog.current?.close(); onChoose(move) }}>
        {renderPiece({ type: move.promotion, color: move.color })}
      </button>)}
    </div>
    <footer><button onClick={() => { dialog.current?.close(); onCancel() }}>Cancel</button></footer>
  </dialog>
}
