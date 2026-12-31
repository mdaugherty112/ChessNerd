import { useEffect, useRef } from 'react'
import type { Move } from '../../chess/rules'
import { ChessPiece, names } from './ChessPiece'

export function PromotionDialog({ choices, onChoose, onCancel }: {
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
      {choices.map(move => move.promotion && <button key={move.uci}
        aria-label={'Promote to ' + names[move.promotion]} onClick={() => { dialog.current?.close(); onChoose(move) }}>
        <ChessPiece piece={{ type: move.promotion, color: move.color }} />
      </button>)}
    </div>
    <footer><button onClick={() => { dialog.current?.close(); onCancel() }}>Cancel</button></footer>
  </dialog>
}
