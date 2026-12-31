import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Icon, Landscape, Piece } from './Artwork'
import { library, movement, pathFor, type Topic } from './library'
import './style.css'
import { LessonPage } from './pages/LessonPage'
import { pieceLessons } from './lessons/fundamentals'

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

const preferenceKey = 'chessnerd.theme'
type Theme = 'system' | 'light' | 'dark'

function readTheme(): Theme {
  try {
    const value = localStorage.getItem(preferenceKey)
    if (value === 'light' || value === 'dark') return value
  } catch { /* Keep defaults in private browsing contexts. */ }
  return 'system'
}

function App() {
  const [hash, setHash] = useState(location.hash)
  const [theme, setTheme] = useState(readTheme)
  const [collapsed, setCollapsed] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const settings = useRef<HTMLDialogElement>(null)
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
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(preferenceKey, theme) } catch { /* Session only. */ }
  }, [theme])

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
      <button className="settings" onClick={() => settings.current?.showModal()}>
        <Icon name="settings" />Settings
      </button>
    </header>
    <div className="layout">
      {!collapsed && <aside className="desktop"><Navigation path={path} /></aside>}
      <main id="content" tabIndex={-1} ref={main}>
        <div className="crumbs">
          {path.map(item => item === topic ? <span key={item.id}>{item.title}</span>
            : <a key={item.id} href={'#' + item.id}>{item.title}<Icon name="chevron" /></a>)}
        </div>
        {topic.children ? <Overview topic={topic} /> : lesson
          ? <LessonPage key={topic.id} lesson={lesson} portrait={topic.id} /> : <Preview topic={topic} />}
        <footer><a href="https://github.com/mdaugherty112/ChessNerd">GitHub</a>
          <a href="./notices.txt">Third-party notices</a></footer>
      </main>
    </div>
    <dialog ref={drawer} className="drawer" aria-label="Navigation">
      <button aria-label="Close navigation" onClick={() => drawer.current?.close()}><Icon name="close" /></button>
      <Navigation path={path} onNavigate={() => drawer.current?.close()} />
    </dialog>
    <dialog ref={settings} aria-labelledby="settings-heading">
      <button aria-label="Close settings" onClick={() => settings.current?.close()}><Icon name="close" /></button>
      <h2 id="settings-heading">Settings</h2>
      <fieldset>
        <legend>Appearance</legend>
        {(['system', 'light', 'dark'] as const).map(value =>
          <label key={value}><input type="radio" name="appearance" checked={theme === value}
            onChange={() => setTheme(value)} />{value}</label>)}
      </fieldset>
    </dialog>
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
