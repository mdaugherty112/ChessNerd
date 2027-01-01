import { useMemo, useState, type ReactNode } from 'react'
import { categories, type GlossaryTerm } from '../glossary/data'
import { Chessboard } from '../components/board/Chessboard'
import { positionFromFen, type Position } from '../chess/rules'
import type { Appearance } from '../appearance'
import { createQuestions, formats, type Format, type Question } from './questions'
import './training.css'

export type Rating = 'Again' | 'Hard' | 'Good' | 'Easy'
export type Review = { term: GlossaryTerm, correct?: boolean, rating: Rating }
type Props = {
  appearance: Appearance
  onReview?: (review: Review) => void
  difficult?: Set<string>
  due?: Set<string>
  progressPanel?: ReactNode
}
type Result = { question: Question, correct?: boolean, rating: Rating }

export function TerminologyPage({ appearance, onReview, difficult, due, progressPanel }: Props) {
  const [mode, setMode] = useState<'Flashcards' | 'Quiz'>('Flashcards')
  const [category, setCategory] = useState('')
  const [format, setFormat] = useState<Format | 'Mixed'>('Mixed')
  const [questions, setQuestions] = useState<Question[]>([])
  const [results, setResults] = useState<Result[]>([])
  const [active, setActive] = useState(false)
  const [notice, setNotice] = useState('')
  const current = questions[results.length]
  function begin(list: Question[]) {
    setQuestions(list); setResults([]); setActive(!!list.length)
    setNotice(list.length ? '' : 'No matching questions. Choose another format or category.')
  }
  function complete(question: Question, rating: Rating, correct?: boolean) {
    onReview?.({ term: question.term, rating, correct })
    setResults(previous => [...previous, { question, rating, correct }])
  }
  const wrong = results.filter(result => result.correct === false || result.rating === 'Again')
  const correct = results.filter(result => result.correct === true)
  const scored = results.filter(result => result.correct !== undefined)
  return <article className="training-page">
    <a href="#glossary">Chess Glossary</a>
    <h1>Terminology Training</h1>
    {!active && <>
      <div className="training-controls">
        {(['Flashcards','Quiz'] as const).map(value => <button key={value} aria-pressed={mode === value} onClick={() => setMode(value)}>{value}</button>)}
        <label>Category <select aria-label="Training category" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All categories</option>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Format <select aria-label="Question format" value={format} onChange={e => setFormat(e.target.value as Format | 'Mixed')}>
          <option>Mixed</option>{formats.map(value => <option key={value}>{value}</option>)}</select></label>
      </div>
      <div className="training-controls">
        <button className="action" onClick={() => begin(createQuestions(category, format).slice(0, 12))}>Start session</button>
        {difficult && <button onClick={() => begin(createQuestions(category, format, difficult).slice(0, 12))}>Review difficult terms ({difficult.size})</button>}
        {due && <button onClick={() => begin(createQuestions(category, format, due).slice(0, 12))}>Review due terms ({due.size})</button>}
      </div>
      {notice && <p role="status">{notice}</p>}
      {progressPanel}
    </>}
    {active && current && <>
      <div className="training-controls"><progress aria-label="Session progress" value={results.length} max={questions.length} />
        <span>{results.length + 1} / {questions.length}</span><button onClick={() => setActive(false)}>End session</button></div>
      <TerminologyQuestion key={current.id + ':' + results.length} question={current} mode={mode} appearance={appearance}
        onNext={(rating, correct) => complete(current, rating, correct)} />
    </>}
    {active && !current && <section className="panel training-result">
      <h2>Session complete</h2>
      <p>{results.length} cards studied. {scored.length ? correct.length + ' of ' + scored.length + ' first attempts correct.' : 'Self-rated recall session.'}</p>
      <ul>{results.map(result => <li key={result.question.id}>{result.question.term.name} · {result.correct === undefined ? result.rating : result.correct ? 'Correct' : 'Incorrect'}</li>)}</ul>
      <div className="training-controls"><button onClick={() => setActive(false)}>New session</button>
        {!!wrong.length && <button onClick={() => begin(wrong.map(result => result.question))}>Review incorrect answers ({wrong.length})</button>}
      </div>
    </section>}
  </article>
}

function TerminologyQuestion({ question, mode, appearance, onNext }: { question: Question, mode: 'Flashcards' | 'Quiz',
  appearance: Appearance, onNext: (rating: Rating, correct?: boolean) => void }) {
  const initial = useMemo(() => question.fen ? positionFromFen(question.fen) : undefined, [question])
  const [position, setPosition] = useState<Position | undefined>(initial)
  const [revealed, setRevealed] = useState(false)
  const [correct, setCorrect] = useState<boolean>()
  const [rating, setRating] = useState<Rating>()
  const [flipped, setFlipped] = useState(false)
  const moveBased = !!question.acceptedMoves
  function answer(value: boolean) { setCorrect(value); setRevealed(true) }
  function move(uci: string) {
    if (revealed || !position) return
    const chosen = position.legal.find(item => item.uci === uci)
    if (!chosen) return
    setPosition(positionFromFen(chosen.after))
    answer(!!question.acceptedMoves?.includes(uci))
  }
  return <section className="panel training-question">
    <div className={position ? 'workspace' : ''}>
      {position && <div className="training-board">
        <Chessboard position={position} flipped={flipped} appearance={appearance} onMove={moveBased && !revealed ? move : undefined}
          instructional={revealed ? question.annotations : undefined} onIllegalMove={moveBased && !revealed ? () => answer(false) : undefined} label="Terminology exercise board" />
        <button onClick={() => setFlipped(value => !value)}>Flip board</button>
        {revealed && moveBased && correct === false && <button onClick={() => {
          const solution = initial?.legal.find(item => item.uci === question.acceptedMoves![0])
          if (solution) setPosition(positionFromFen(solution.after))
        }}>Show solution move</button>}
      </div>}
      <div>
        <span className="glossary-meta">{question.format}</span><h2>{question.prompt}</h2>
        {!revealed && !moveBased && (mode === 'Quiz' ? <div className="training-options">
          {question.options.map(option => <button key={option} onClick={() => answer(option === question.answer)}>{option}</button>)}
        </div> : <button className="action" onClick={() => setRevealed(true)}>Reveal answer</button>)}
        {!revealed && moveBased && <button onClick={() => answer(false)}>Reveal answer</button>}
        {revealed && <div className="training-feedback" role="status">
          {correct !== undefined && <strong>{correct ? 'Correct!' : 'Incorrect'}</strong>}
          <h3>{question.term.name}</h3><p>{question.term.definition}</p>
          {moveBased && <p>Accepted move{question.acceptedMoves!.length > 1 ? 's' : ''} {question.acceptedMoves!.map(uci => initial?.legal.find(move => move.uci === uci)?.san ?? uci).join(' or ')}</p>}
          <p>{question.term.explanation}</p>
          <a href={'#glossary-' + question.term.id} target="_blank" rel="noopener">Review glossary entry</a>
        </div>}
        {revealed && mode === 'Flashcards' && <div className="training-controls" role="group" aria-label="Rate recall">
          {(['Again','Hard','Good','Easy'] as const).map(value => <button key={value} aria-pressed={rating === value} onClick={() => setRating(value)}>{value}</button>)}</div>}
        {revealed && <button className="action" disabled={mode === 'Flashcards' && !rating} onClick={() => onNext(rating ?? (correct ? 'Good' : 'Again'), correct)}>Next card</button>}
      </div>
    </div>
  </section>
}
