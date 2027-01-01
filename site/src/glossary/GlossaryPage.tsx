import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Appearance } from '../appearance'
import { Chessboard } from '../components/board/Chessboard'
import { PlaybackControls } from '../components/PlaybackControls'
import { MoveHistory } from '../components/MoveHistory'
import { play, seek, start } from '../chess/session'
import { categories, findTerms, glossary, glossaryById, type GlossaryDemo, type GlossaryTerm } from './data'
import { pathFor } from '../library'
import './glossary.css'

export function GlossaryBoard({ demonstration, appearance }: { demonstration: GlossaryDemo, appearance: Appearance }) {
  const line = useMemo(() => demonstration.moves.reduce(play, start(demonstration.fen)), [demonstration])
  const [cursor, setCursor] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const session = useMemo(() => seek(line, cursor), [line, cursor])
  const last = session.moves[cursor - 1]
  const marks = cursor === 0 ? demonstration.before : cursor === line.moves.length ? demonstration.after : undefined
  return <div className="glossary-demo">
    <Chessboard position={session.position} appearance={appearance} last={last} flipped={flipped} instructional={marks}
      motionScope={demonstration.fen} label="Glossary demonstration board" />
    <PlaybackControls cursor={cursor} count={line.moves.length} onSeek={setCursor} onReset={() => setCursor(0)} onFlip={() => setFlipped(value => !value)} />
    {line.moves.length > 0 && <MoveHistory moves={line.moves} cursor={cursor} onSeek={setCursor} />}
    <p>{demonstration.caption}</p>
  </div>
}

export function GlossaryEntry({ term, appearance, onRelated }: { term: GlossaryTerm, appearance: Appearance, onRelated?: (id: string) => void }) {
  const [index, setIndex] = useState(0)
  const demonstration = term.demos[index]
  const relatedLessons = term.lessons.filter(id => pathFor('#' + id).at(-1)?.id === id)
  return <section className="glossary-entry">
    <div className="glossary-meta">{term.category} · {term.difficulty}</div>
    <h2>{term.definition}</h2>
    <p>{term.explanation}</p>
    {!!term.aliases.length && <p>Also known as {term.aliases.join(', ')}.</p>}
    <div className="workspace">
      <div>
        {!!demonstration && <GlossaryBoard key={term.id + ':' + index} demonstration={demonstration} appearance={appearance} />}
        {term.demos.length > 1 && <div className="training-controls" role="group" aria-label="Demonstrations">
          {term.demos.map((_, i) => <button key={i} aria-pressed={index === i} onClick={() => setIndex(i)}>Example {i + 1}</button>)}
        </div>}
      </div>
      <div className="panel glossary-details">
        <h3>Why it matters</h3><p>{term.matters}</p>
        <h3>When to use it</h3><p>{term.useful}</p>
        <h3>Related terms</h3>
        <ul>{term.related.map(id => <li key={id}>{onRelated
          ? <button className="term-link" onClick={() => onRelated(id)}>{glossaryById.get(id)?.name}</button>
          : <a href={'#glossary-' + id}>{glossaryById.get(id)?.name}</a>}</li>)}</ul>
        {!!relatedLessons.length && <><h3>Related lessons</h3><ul>{relatedLessons.map(id => <li key={id}>
          <a href={'#' + id}>{pathFor('#' + id).at(-1)?.title === 'Piece Movement' ? glossaryById.get(id)?.name ?? id : pathFor('#' + id).at(-1)?.title}</a>
        </li>)}</ul></>}
      </div>
    </div>
  </section>
}

export function GlossaryPage({ id, appearance }: { id?: string, appearance: Appearance }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const term = id ? glossaryById.get(id) : undefined
  if (term) return <article className="glossary">
    <a href="#glossary">Back to Chess Glossary</a><h1>{term.name}</h1>
    <GlossaryEntry key={term.id} term={term} appearance={appearance} />
  </article>
  const entries = findTerms(query, category)
  return <article className="glossary">
    <h1>Chess Glossary</h1><a className="secondary" href="#terminology-training">Study flashcards and quizzes</a>
    <div className="training-controls">
      <label>Search terminology <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search terms or definitions" /></label>
      <label>Category <select value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>
        {categories.map(item => <option key={item}>{item}</option>)}</select></label>
    </div>
    <p role="status">{entries.length} terms</p>
    <div className="glossary-list">{entries.map(entry => <a className="panel" key={entry.id} href={'#glossary-' + entry.id}>
      <h2>{entry.name}</h2><span className="glossary-meta">{entry.category}</span><p>{entry.definition}</p>
    </a>)}</div>
    {!entries.length && <p>Try another term or category.</p>}
  </article>
}

const termPattern = new RegExp('\\b(' + glossary.flatMap(term => [term.name, ...term.aliases])
  .sort((a, b) => b.length - a.length).join('|') + ')\\b', 'gi')
const byName = new Map(glossary.flatMap(term => [term.name, ...term.aliases].map(name => [name.toLowerCase(), term])))

export function ContextualText({ text, appearance }: { text: string, appearance: Appearance }) {
  const [entry, setEntry] = useState<GlossaryTerm>()
  const [expanded, setExpanded] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    if (entry && !dialog.current?.open) dialog.current?.showModal()
  }, [entry])
  function close() { dialog.current?.close(); setEntry(undefined); setExpanded(false); trigger.current?.focus() }
  const seen = new Set<string>()
  const parts = text.split(termPattern)
  return <>
    {parts.map((part, index) => {
      const term = index % 2 ? byName.get(part.toLowerCase()) : undefined
      if (!term || seen.has(term.id) || seen.size >= 2) return part
      seen.add(term.id)
      return <button className="term-link" key={index} onClick={event => {
        event.stopPropagation(); trigger.current = event.currentTarget; setEntry(term)
      }}>{part}</button>
    })}
    {entry && createPortal(<dialog className="glossary-dialog" ref={dialog} aria-label={entry.name + ' definition'} onClick={event => event.stopPropagation()} onCancel={event => { event.preventDefault(); close() }}>
      <div className="glossary-dialog-heading"><h2>{entry.name}</h2><button onClick={close}>Close glossary</button></div>
      {expanded ? <GlossaryEntry key={entry.id} term={entry} appearance={appearance} onRelated={id => setEntry(glossaryById.get(id))} /> :
        <><p>{entry.definition}</p><button onClick={() => setExpanded(true)}>Explore full glossary entry</button></>}
      <p><a href={'#glossary-' + entry.id} target="_blank" rel="noopener">Open shareable entry in a new tab</a></p>
    </dialog>, document.body)}
  </>
}
