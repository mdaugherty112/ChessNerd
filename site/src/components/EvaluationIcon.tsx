import type { Classification } from '../lessons/expansion/evaluation'

export function EvaluationIcon({ classification }: { classification: Classification }) {
  const { title, symbol, color, ink = '#fff', definition } = classification
  return <svg className="evaluation-icon" viewBox="0 0 36 36" role="img" aria-label={title}>
    <title>{title} — {definition}</title>
    <circle cx="18" cy="18" r="17" fill={color} />
    <circle cx="18" cy="18" r="15" fill="none" stroke={ink} strokeOpacity=".22" />
    <g stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {symbol === 'star' ? <path fill={ink} stroke="none" d="m18 7 3.3 7 7.7 1-5.5 5.5 1.3 7.5-6.8-3.6-6.8 3.6 1.3-7.5L7 15l7.7-1z" />
        : symbol === 'check' ? <path d="m10 18 5 5 11-12" />
        : symbol === 'book' ? <path d="M18 12c-4-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V10c-3-1-6-1-10 2v15" />
        : symbol === 'tricky' ? <path d="M9 25v-7l7-7 6 6 5-5m-6 0h6v6" />
        : symbol === 'cross' ? <path d="m12 12 12 12m0-12L12 24" />
        : <text x="18" y="24" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="19" fontWeight="850" fill={ink} stroke="none">{symbol}</text>}
    </g>
  </svg>
}
