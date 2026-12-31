type Props = {
  cursor: number
  count: number
  onSeek?: (cursor: number) => void
  onReset: () => void
  onFlip: () => void
}

export function PlaybackControls({ cursor, count, onSeek, onReset, onFlip }: Props) {
  const controls = [
    { name: 'First move', path: 'M5 5v14M18 5l-8 7 8 7', target: 0 },
    { name: 'Previous move', path: 'M15 5l-8 7 8 7', target: cursor - 1 },
    { name: 'Next move', path: 'M9 5l8 7-8 7', target: cursor + 1 },
    { name: 'Last move', path: 'M19 5v14M6 5l8 7-8 7', target: count },
  ]
  return <div className="playback" role="group" aria-label="Board controls">
    {onSeek && controls.map(({ name, path, target }) => <button key={name} title={name} aria-label={name}
      disabled={target < 0 || target > count || target === cursor} onClick={() => onSeek(target)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
    </button>)}
    <button onClick={onFlip} title="Flip board" aria-label="Flip board">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h17l-5-5M21 16H4l5 5" /></svg>
    </button>
    <button onClick={onReset} title="Reset board" aria-label="Reset board">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7" /></svg>
    </button>
  </div>
}
