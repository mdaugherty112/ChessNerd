import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type KeyboardEvent } from 'react'
import { Icon } from '../Artwork'
import { boardThemes, decodePreferences, defaults, isHex, luminance, parsePreferences,
  textures, themes, animationSpeeds, type Appearance, type BoardAppearance, type Preferences } from '../appearance'
import { startingPosition } from '../chess/rules'
import { play, seek, start } from '../chess/session'
import { Chessboard } from './board/Chessboard'
import { ChessPiece } from './board/ChessPiece'
import { pieceCollections } from './board/pieceCollections'
import './appearance.css'

const tabs = ['Boards', 'Pieces', 'Annotations', 'Animation', 'Presets', 'Learning'] as const
type Tab = typeof tabs[number]
const sample = play(play(start(startingPosition), 'e2e4'), 'd7d5')
const sampleBefore = seek(sample, 1)

function BoardSwatch({ board }: { board: BoardAppearance }) {
  return <span aria-hidden="true" className="board-swatch" data-texture={board.texture}
    style={{ '--swatch-light': board.light, '--swatch-dark': board.dark } as CSSProperties}>
    {Array.from({ length: 8 }, (_, index) => <span key={index} className={(Math.floor(index / 4) + index % 4) % 2 ? 'dark' : ''} />)}
  </span>
}

function exportPreferences(preferences: Preferences, parent: HTMLElement) {
  const blob = new Blob([JSON.stringify(preferences, null, 2) + '\n'], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'chessnerd-preferences.json'
  link.hidden = true
  parent.appendChild(link)
  link.click()
  window.setTimeout(() => { link.remove(); URL.revokeObjectURL(url) }, 30000)
}

export function AppearanceSettings({ preferences, onSave, onClose, onResetLearningProgress }: {
  preferences: Preferences
  onSave: (next: Preferences) => void
  onClose: () => void
  onResetLearningProgress: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(() => structuredClone(preferences))
  const [tab, setTab] = useState<Tab>('Boards')
  const [presetName, setPresetName] = useState('')
  const [message, setMessage] = useState('')
  const [samplePly, setSamplePly] = useState(2)
  const previewSession = samplePly === 2 ? sample : sampleBefore
  const appearance = draft.appearance
  const validated = decodePreferences(draft)
  const preview: Appearance = {
    ...appearance,
    board: {
      ...appearance.board,
      light: isHex(appearance.board.light) ? appearance.board.light : preferences.appearance.board.light,
      dark: isHex(appearance.board.dark) ? appearance.board.dark : preferences.appearance.board.dark,
    },
  }

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  function close() {
    dialog.current?.close()
    onClose()
  }

  function changeAppearance(patch: Partial<Appearance>) {
    setDraft(current => ({ ...current, appearance: { ...current.appearance, ...patch } }))
    setMessage('')
  }

  function changeBoard(patch: Partial<BoardAppearance>) {
    changeAppearance({ board: { ...appearance.board, ...patch } })
  }

  function openTab(next: Tab) {
    setTab(next)
    if (next !== 'Animation') setSamplePly(2)
    setMessage('')
  }

  function selectTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    openTab(tabs[next])
    dialog.current?.querySelector<HTMLButtonElement>('#appearance-tab-' + tabs[next])?.focus()
  }

  const existing = draft.presets.find(preset => preset.name.toLowerCase() === presetName.trim().toLowerCase())

  function savePreset() {
    const name = presetName.trim()
    if (!validated || !name || name.length > 60) return
    const preset = { name, appearance: structuredClone(validated.appearance) }
    setDraft(current => ({
      ...current, presets: existing
        ? current.presets.map(item => item.name === existing.name ? preset : item)
        : [...current.presets, preset],
    }))
    setPresetName('')
    setMessage('Preset stored in the draft. Save changes to keep it.')
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    try {
      if (file.size > 256 * 1024) {
        setMessage('That preference file is too large (maximum 256 KB).')
        return
      }
      const imported = parsePreferences(await file.text())
      if (!imported) {
        setMessage('Could not import this file. Choose a valid ChessNerd version 1 preferences file with available collections.')
        return
      }
      setDraft(imported)
      setMessage('Imported into the draft. Save changes to replace your preferences and presets.')
    } catch {
      setMessage('Could not read the preference file.')
    }
  }

  const lightness = luminance(preview.board.light)
  const darkness = luminance(preview.board.dark)
  const squareContrast = (Math.max(lightness, darkness) + 0.05) / (Math.min(lightness, darkness) + 0.05)

  return <dialog ref={dialog} className="appearance-dialog" aria-labelledby="settings-heading" onCancel={event => {
    event.preventDefault()
    close()
  }}>
    <div className="appearance-header">
      <h2 id="settings-heading">Settings</h2>
      <button aria-label="Close settings" onClick={close}><Icon name="close" /></button>
    </div>
    <div className="appearance-layout">
      <section className="appearance-preview" data-preview-theme={appearance.theme} aria-label="Live appearance preview">
        <h3>Live preview</h3>
        <Chessboard allowAnnotations={false} position={previewSession.position} last={previewSession.moves[previewSession.cursor - 1]} flipped={false} appearance={preview}
          label="Appearance preview board" instructional={samplePly === 2 ? {
            squares: { f3: 'green', e4: 'red' },
            arrows: [{ from: 'g1', to: 'f3', color: 'green', shape: 'knight' }, { from: 'd5', to: 'e4', color: 'red' }],
          } : undefined} />
        <p>Changes preview here until you save.</p>
      </section>
      <div className="appearance-controls">
        <fieldset className="site-theme">
          <legend>Site appearance</legend>
          {themes.map(theme => <label key={theme}>
            <input type="radio" name="appearance" checked={appearance.theme === theme}
              onChange={() => changeAppearance({ theme })} />{theme}
          </label>)}
        </fieldset>
        <div className="appearance-tabs" role="tablist" aria-label="Appearance categories">
          {tabs.map((name, index) => <button key={name} role="tab" id={'appearance-tab-' + name}
            aria-selected={tab === name} aria-controls="appearance-panel" tabIndex={tab === name ? 0 : -1}
            onKeyDown={event => selectTab(event, index)} onClick={() => openTab(name)}>{name}</button>)}
        </div>
        <section role="tabpanel" id="appearance-panel" aria-labelledby={'appearance-tab-' + tab} className="appearance-panel">
          {tab === 'Boards' && <>
            <h3>Board themes</h3>
            <div className="board-options">
              {boardThemes.map(({ name, board }) => <button key={name} className="appearance-option"
                aria-pressed={appearance.board.light === board.light && appearance.board.dark === board.dark && appearance.board.texture === board.texture}
                onClick={() => changeBoard(board)}>
                <BoardSwatch board={board} /><span>{name}</span>
              </button>)}
            </div>
            <h3>Custom square colors</h3>
            <div className="color-options">
              {(['light', 'dark'] as const).map(key => {
                const name = key === 'light' ? 'Light squares' : 'Dark squares'
                return <div className="color-row" key={key}>
                  <label>{name}<input type="color" aria-label={name} value={preview.board[key]}
                    onChange={event => changeBoard({ [key]: event.target.value })} /></label>
                  <label>Hex<input className="hex-input" aria-label={name + ' hex'} value={appearance.board[key]} maxLength={7}
                    spellCheck={false} aria-invalid={!isHex(appearance.board[key])} placeholder="#123456"
                    onChange={event => changeBoard({ [key]: event.target.value })} /></label>
                </div>
              })}
            </div>
            {(!isHex(appearance.board.light) || !isHex(appearance.board.dark)) &&
              <p className="appearance-error" role="status">Enter six hexadecimal digits after # for both colors to save.</p>}
            {squareContrast < 1.4 && <p className="appearance-note">These square colors are similar. More contrast can make the board easier to read.</p>}
            <h3>Texture</h3>
            <div className="texture-options">
              {textures.map(texture => <button className="appearance-option" key={texture.id}
                aria-pressed={appearance.board.texture === texture.id} onClick={() => changeBoard({ texture: texture.id })}>
                <BoardSwatch board={{ ...preview.board, texture: texture.id }} /><span>{texture.name}</span>
              </button>)}
            </div>
          </>}
          {tab === 'Pieces' && <>
            <h3>Piece collections</h3>
            <div className="collection-options">
              {pieceCollections.map(collection => <button key={collection.id} className="appearance-option collection-option"
                disabled={!collection.assets} aria-pressed={appearance.collection === collection.id}
                onClick={() => changeAppearance({ collection: collection.id })}>
                {collection.assets && <span className="collection-sample" aria-hidden="true">
                  <ChessPiece piece={{ color: 'w', type: 'n' }} collection={collection.id} />
                  <ChessPiece piece={{ color: 'b', type: 'q' }} collection={collection.id} />
                </span>}
                <span className="collection-text"><strong>{collection.name}</strong><span>{collection.description}</span>
                  {!collection.assets && <span>Coming soon</span>}</span>
              </button>)}
            </div>
            <label className="preference-check"><input type="checkbox" checked={appearance.labels}
              onChange={event => changeAppearance({ labels: event.target.checked })} />Show piece identification labels</label>
            <p className="appearance-note">Labels use the conventional P, N, B, R, Q and K letters. Board themes are independent of piece collections.</p>
          </>}
          {tab === 'Annotations' && <>
            <h3>Visual teaching</h3>
            {([
              ['lastMove', 'Yellow · previous move'],
              ['protection', 'Green · useful squares and movement'],
              ['attacks', 'Red · threats and capture opportunities'],
              ['arrows', 'Instructional arrows'],
            ] as const).map(([key, text]) => <label key={key} className="preference-check">
              <input type="checkbox" checked={appearance.annotations[key]}
                onChange={event => changeAppearance({ annotations: { ...appearance.annotations, [key]: event.target.checked } })} />{text}
            </label>)}
            <fieldset className="arrow-style">
              <legend>Knight arrows</legend>
              {(['angular', 'straight'] as const).map(style => <label key={style}>
                <input type="radio" name="knight-arrows" checked={appearance.annotations.knightArrows === style}
                  onChange={() => changeAppearance({ annotations: { ...appearance.annotations, knightArrows: style } })} />{style}
              </label>)}
            </fieldset>
            <p className="appearance-note">The blue rook track in castling follows the green movement preference. Angular arrows illustrate the L shape. Knights jump directly to their destinations. Check, legal-move indicators and manual marks are independent of teaching overlays.</p>
          </>}
          {tab === 'Animation' && <>
            <div className="motion-heading">
              <h3>Motion</h3>
              <button className="settings-secondary" onClick={() => setSamplePly(ply => ply === 2 ? 1 : 2)}>
                Preview move
              </button>
            </div>
            <label className="preference-check">
              <input type="checkbox" checked={appearance.animation.enabled}
                onChange={event => changeAppearance({ animation: { ...appearance.animation, enabled: event.target.checked } })} />
              Enable animations
            </label>
            <fieldset className="arrow-style animation-speeds" disabled={!appearance.animation.enabled}>
              <legend>Animation speed</legend>
              {(Object.keys(animationSpeeds) as (keyof typeof animationSpeeds)[]).map(speed => <label key={speed}>
                <input type="radio" name="animation-speed" checked={appearance.animation.speed === speed}
                  onChange={() => changeAppearance({ animation: { ...appearance.animation, speed } })} />
                {speed[0].toUpperCase() + speed.slice(1)}
              </label>)}
            </fieldset>
            <p className="appearance-note">Your device’s reduced-motion preference always takes priority.</p>
          </>}
          {tab === 'Presets' && <>
            <h3>Named presets</h3>
            <label className="preset-name">Preset name<input type="text" value={presetName} maxLength={60}
              onChange={event => setPresetName(event.target.value)} placeholder="My study board" /></label>
            <button className="settings-secondary" disabled={!validated || !presetName.trim()} onClick={savePreset}>
              {existing ? 'Update preset' : 'Save current as preset'}
            </button>
            {!draft.presets.length && <p className="appearance-note">No saved presets.</p>}
            <ul className="preset-list">
              {draft.presets.map(preset => <li key={preset.name}>
                <BoardSwatch board={preset.appearance.board} /><strong>{preset.name}</strong>
                <div className="preset-actions">
                  <button aria-label={'Apply ' + preset.name} onClick={() => {
                    changeAppearance(structuredClone(preset.appearance))
                    setMessage('Preset applied to the draft.')
                  }}>Apply</button>
                  <button aria-label={'Apply board from ' + preset.name} onClick={() => {
                    changeBoard(structuredClone(preset.appearance.board))
                    setMessage('Board applied to the draft.')
                  }}>Board only</button>
                  <button aria-label={'Delete ' + preset.name} onClick={() =>
                    setDraft(current => ({ ...current, presets: current.presets.filter(p => p.name !== preset.name) }))}>Delete</button>
                </div>
              </li>)}
            </ul>
            <h3>Transfer preferences</h3>
            <p className="appearance-note">Export saved settings or import a JSON file into this draft. Saving an import replaces your saved presets.</p>
            <button className="settings-secondary transfer" onClick={() => exportPreferences(preferences, dialog.current!)}>Export saved preferences</button>
            <label className="import-label">Import preferences<input type="file" accept=".json,application/json" onChange={importFile} /></label>
          </>}
          {tab === 'Learning' && <>
            <h3>Learning progress</h3>
            <p className="appearance-note">Course and lesson completion is saved in this browser, separately from your appearance settings.</p>
            <button className="settings-secondary" onClick={() => {
              if (window.confirm('Reset all saved learning progress? This cannot be undone.')) {
                onResetLearningProgress()
                setMessage('Learning progress reset.')
              }
            }}>Reset Learning Progress</button>
          </>}
        </section>
      </div>
    </div>
    {message && <p className="appearance-message" role="status">{message}</p>}
    <div className="appearance-footer">
      <button className="settings-secondary reset-appearance" onClick={() => {
        setDraft(current => ({ ...defaults(), presets: current.presets }))
        setMessage('Defaults loaded into the draft. Saved presets are retained.')
      }}>Restore defaults</button>
      <button className="settings-secondary" onClick={close}>Cancel</button>
      <button className="action" disabled={!validated} onClick={() => { if (validated) { dialog.current?.close(); onSave(validated) } }}>Save changes</button>
    </div>
  </dialog>
}
