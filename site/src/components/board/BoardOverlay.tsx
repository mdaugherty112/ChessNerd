// Square-local game indicators. Lesson and user overlays are separate board slots.
export function BoardOverlay({ last, check, target }: {
  last: boolean
  check: boolean
  target?: 'move' | 'capture'
}) {
  return <>
    <span className={last ? "last-marker previous-square" : "last-marker"} />
    {check && <span className="in-check" />}
    {target && <span className={'destination ' + target} />}
  </>
}
