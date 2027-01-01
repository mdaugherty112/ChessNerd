import { useState } from 'react'
import type { Appearance } from '../appearance'
import { glossary } from '../glossary/data'
import { TerminologyPage, type Review } from './TerminologyPage'
import { emptyMastery, readMastery, recordReview, saveMastery, summarize, type Mastery } from './mastery'

export function MasteryPage({ appearance }: { appearance: Appearance }) {
  const [progress, setProgress] = useState(readMastery)
  const [notice, setNotice] = useState('')
  const terms = glossary.map(term => ({ term, ...summarize(progress.reviews[term.id] ?? []) }))
  const studied = terms.filter(term => term.studied)
  const difficult = new Set(studied.filter(term => term.difficult).map(term => term.term.id))
  const due = new Set(studied.filter(term => term.needsReview).map(term => term.term.id))
  const mastered = studied.filter(term => term.mastered).length
  const correct = studied.reduce((count, term) => count + term.correct, 0)
  const attempts = studied.reduce((count, term) => count + term.attempts, 0)

  function save(next: Mastery) {
    setProgress(next)
    setNotice(saveMastery(next) ? '' : 'Progress is available for this session. Browser storage is unavailable.')
  }
  function review({ term, correct, rating }: Review) {
    save(recordReview(progress, term.id, { at: Date.now(), rating, correct }))
  }
  return <TerminologyPage appearance={appearance} onReview={review} difficult={difficult} due={due} progressPanel={
    <section className="panel training-result">
      <h2>Terminology mastery</h2>
      <p>{studied.length} / {glossary.length} terms studied · {mastered} mastered · {due.size} due</p>
      <progress aria-label="Mastered terms" value={mastered} max={glossary.length} />
      <p>First-attempt accuracy {attempts ? Math.round(correct / attempts * 100) + '%' : '—'} ({correct}/{attempts})</p>
      {notice && <p role="status">{notice}</p>}
      <p>Again schedules a review in ten minutes, Hard in one day, Good and Easy advance review intervals. Mastery requires three successful review days, a seven-day interval and an independently correct answer.</p>
      {!!studied.length && <div className="mastery-list">{studied.map(item => <details key={item.term.id}>
        <summary>{item.term.name} · {item.mastered ? 'Mastered' : item.needsReview ? 'Due' : 'Learning'} · {item.studied} reviews</summary>
        <p>Correct {item.correct}, incorrect {item.incorrect}. Next review {new Date(item.due).toLocaleString()}.</p>
        <ul>{(progress.reviews[item.term.id] ?? []).slice().reverse().map((event, i) => <li key={i}>
          {new Date(event.at).toLocaleDateString()} – {event.rating}{event.correct === undefined ? ' (recall)' : event.correct ? ' (correct)' : ' (incorrect)'}</li>)}</ul>
      </details>)}</div>}
      <button onClick={() => { if (window.confirm('Reset all terminology mastery and review history?')) save(emptyMastery()) }}>Reset terminology progress</button>
    </section>
  } />
}
