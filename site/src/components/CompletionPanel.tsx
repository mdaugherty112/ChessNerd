import type { ReactNode } from 'react'

export function CompletionPanel({ title, summary, children }: { title: string, summary: string, children: ReactNode }) {
  return <section className="completion-panel" aria-label="Lesson completion" aria-labelledby="completion-title">
    <span className="completion-mark" aria-hidden="true">✓</span>
    <h2 id="completion-title">{title}</h2>
    <p>{summary}</p>
    <div className="completion-actions">{children}</div>
  </section>
}
