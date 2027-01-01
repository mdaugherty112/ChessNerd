import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Icon, Landscape, Piece } from './Artwork'
import { library, movement, pathFor, type Topic } from './library'
import './style.css'
import { LessonPage } from './pages/LessonPage'
import { pieceLessons } from './lessons/fundamentals'
import { readPreferences, savePreferences, type Preferences } from './appearance'
import { AppearanceSettings } from './components/AppearanceSettings'

type NavProps = { path: Topic[], onNavigate?: () => void }

function Branch({ topic, path, onNavigate, root }: NavProps & { topic: Topic, root?: boolean }) {
  const current = path.at(-1) === topic
  const ancestor = !current && path.includes(topic)
  const [expanded, setExpanded] = useState(ancestor)
  useEffect(() => { if (ancestor) setExpanded(true) }, [ancestor])

  return <li>
    <div className="nav-row">
      <a href={'#' + topic.id} onClick={onNavigate} aria-current={current ? 'page' : undefined}>
        {root && <Icon name={topic.id} />}{topic.title}
      </a>
      {topic.children && <button aria-label={'Toggle ' + topic.title}
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <Icon name="chevron" />
      </button>}
    </div>
    {expanded && topic.children && <ul>
      {topic.children.map(child =>
        <Branch key={child.id} topic={child} path={path} onNavigate={onNavigate} />)}
    </ul>}
  </li>
}

function Navigation(props: NavProps) {
  return <nav aria-label="Study library">
    <h2 className="eyebrow">Study library</h2>
    <ul>{library.map(topic => <Branch key={topic.id} topic={topic} root {...props} />)}</ul>
  </nav>
}

function Overview({ topic }: { topic: Topic }) {
  const isMovement = topic === movement
  return <>
    <section className="banner">
      <div>
        <span className="eyebrow">{isMovement ? 'Chess fundamentals' : 'Study library'}</span>
        <h1>{topic.title}</h1>
        {isMovement && <p>Get to know all six chess pieces and discover how each one moves and captures.</p>}
      </div>
      <Landscape />
    </section>
    <h2>{isMovement ? 'Choose a piece' : 'Explore topics'}</h2>
    <div className="cards">
      {topic.children?.map(child => <a key={child.id} href={'#' + child.id}>
        {isMovement && <span className="portrait"><Piece id={child.id} /></span>}
        <Icon name="arrow" />
        <h3>{child.title}</h3>
        {child.summary && <p>{child.summary}</p>}
      </a>)}
    </div>
  </>
}

function Preview({ topic }: { topic: Topic }) {
  return <section className="preview">
    {topic.summary && <span className="portrait"><Piece id={topic.id} /></span>}
    <h1>{topic.title}</h1>
    {topic.summary && <p>{topic.summary}</p>}
    <p>Interactive lesson coming soon.</p>
    <a href="#piece-movement">Explore all pieces <Icon name="arrow" /></a>
  </section>
}

function App() {
  const [hash, setHash] = useState(location.hash)
  const [preferences, setPreferences] = useState(() => readPreferences())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [storageNotice, setStorageNotice] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)
  const path = pathFor(hash)
  const topic = path[path.length - 1]
  const lesson = pieceLessons[topic.id]

  useEffect(() => {
    const navigate = () => {
      setHash(location.hash)
      window.scrollTo(0, 0)
      main.current?.focus()
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => { document.title = topic.title + ' · ChessNerd' }, [topic])
  useEffect(() => {
    document.documentElement.dataset.theme = preferences.appearance.theme
  }, [preferences.appearance.theme])

  function applyPreferences(next: Preferences) {
    setPreferences(next)
    setStorageNotice(!savePreferences(next))
    setSettingsOpen(false)
  }

  return <>
    <a className="skip" href="#content" onClick={e => {
      e.preventDefault()
      main.current?.focus()
    }}>Skip to content</a>
    <header>
      <button className="mobile" aria-label="Open navigation" onClick={() => drawer.current?.showModal()}>
        <Icon name="menu" />
      </button>
      <a className="brand" href="#piece-movement"><Piece id="knight" />Chess<span>Nerd</span></a>
      <button className="desktop" aria-label="Toggle navigation" aria-expanded={!collapsed}
        onClick={() => setCollapsed(!collapsed)}><Icon name="panel" /></button>
      <button className="settings" onClick={() => setSettingsOpen(true)}>
        <Icon name="settings" />Settings
      </button>
    </header>
    {storageNotice && <p className="storage-notice" role="status">Appearance applied for this session. Browser storage is unavailable.</p>}
    <div className="layout">
      {!collapsed && <aside className="desktop"><Navigation path={path} /></aside>}
      <main id="content" tabIndex={-1} ref={main}>
        <div className="crumbs">
          {path.map(item => item === topic ? <span key={item.id}>{item.title}</span>
            : <a key={item.id} href={'#' + item.id}>{item.title}<Icon name="chevron" /></a>)}
        </div>
        {topic.children ? <Overview topic={topic} /> : lesson
          ? <LessonPage key={topic.id} lesson={lesson} lessonId={topic.id} portrait={topic.id} appearance={preferences.appearance} /> : <Preview topic={topic} />}
        <footer><a href="https://github.com/mdaugherty112/ChessNerd">GitHub</a>
          <a href="./notices.txt">Third-party notices</a></footer>
      </main>
    </div>
    <dialog ref={drawer} className="drawer" aria-label="Navigation">
      <button aria-label="Close navigation" onClick={() => drawer.current?.close()}><Icon name="close" /></button>
      <Navigation path={path} onNavigate={() => drawer.current?.close()} />
    </dialog>
    {settingsOpen && <AppearanceSettings preferences={preferences} onSave={applyPreferences}
      onClose={() => setSettingsOpen(false)} />}
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
