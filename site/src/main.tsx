import { StrictMode, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Icon, Landscape, Piece } from './Artwork'
import { library, movement, pathFor, type Topic } from './library'
import './style.css'
import { PositionMemoryPage } from './vision/PositionMemoryPage'
import { VisionPage } from './vision/VisionPage'
import { activities } from './vision/activities'
import { MasteryPage } from './training/MasteryPage'
import { GlossaryPage } from './glossary/GlossaryPage'
import { EvaluationPage } from './pages/EvaluationPage'
import { LessonPage } from './pages/LessonPage'
import { lessons } from './lessons/expansion'
import { readPreferences, savePreferences, type Preferences } from './appearance'
import { AppearanceSettings } from './components/AppearanceSettings'
import { coursePosition } from './courses'
import { emptyLearningProgress, lessonRecord, lessonStatus, readLearningProgress,
  saveLearningProgress, updateLessonProgress, type LearningProgress, type ProgressUpdate } from './learningProgress'

type NavProps = { path: Topic[], progress: LearningProgress, onNavigate?: () => void }

function Branch({ topic, path, progress, onNavigate, root }: NavProps & { topic: Topic, root?: boolean }) {
  const current = path.at(-1) === topic
  const ancestor = !current && path.includes(topic)
  const [expanded, setExpanded] = useState(ancestor)
  const course = coursePosition(topic.id)
  const status = course && lessonStatus(lessonRecord(progress, course.course.id, topic.id), course.lesson.learnOnly)
  useEffect(() => { if (ancestor) setExpanded(true) }, [ancestor])

  return <li>
    <div className="nav-row">
      <a href={'#' + topic.id} onClick={onNavigate} aria-current={current ? 'page' : undefined}>
        {root && <Icon name={topic.id} />}{topic.title}
      </a>
      {status && <span className={'nav-progress ' + status.id} role="img" aria-label={status.label} title={status.label}>
        {status.symbol}
      </span>}
      {topic.children && <button aria-label={'Toggle ' + topic.title}
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <Icon name="chevron" />
      </button>}
    </div>
    {expanded && topic.children && <ul>
      {topic.children.map(child =>
        <Branch key={child.id} topic={child} path={path} progress={progress} onNavigate={onNavigate} />)}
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
  const [learningProgress, setLearningProgress] = useState(() => readLearningProgress())
  const [progressGeneration, setProgressGeneration] = useState(0)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [storageNotice, setStorageNotice] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)
  const path = pathFor(hash)
  const topic = path[path.length - 1]
  const lesson = lessons[topic.id]
  const activity = activities.find(item => item.id === topic.id)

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
    setStorageNotice(savePreferences(next) ? '' : 'Appearance applied for this session. Browser storage is unavailable.')
    setSettingsOpen(false)
  }

  const updateLearning = useCallback((courseId: string, lessonId: string, update: ProgressUpdate) => {
    const next = updateLessonProgress(learningProgress, courseId, lessonId, update)
    if (next === learningProgress) return
    setLearningProgress(next)
    if (!saveLearningProgress(next)) setStorageNotice('Learning progress applied for this session. Browser storage is unavailable.')
  }, [learningProgress])

  const resetLearning = useCallback(() => {
    const next = emptyLearningProgress()
    setLearningProgress(next)
    setProgressGeneration(generation => generation + 1)
    if (!saveLearningProgress(next)) setStorageNotice('Learning progress reset for this session. Browser storage is unavailable.')
  }, [])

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
    {storageNotice && <p className="storage-notice" role="status">{storageNotice}</p>}
    <div className="layout">
      {!collapsed && <aside className="desktop"><Navigation path={path} progress={learningProgress} /></aside>}
      <main id="content" tabIndex={-1} ref={main}>
        <div className="crumbs">
          {path.map(item => item === topic ? <span key={item.id}>{item.title}</span>
            : <a key={item.id} href={'#' + item.id}>{item.title}<Icon name="chevron" /></a>)}
        </div>
        {topic.id === 'vision-memory' ? <PositionMemoryPage appearance={preferences.appearance} /> : activity ? <VisionPage key={activity.id} activity={activity} appearance={preferences.appearance} /> : topic.id === 'terminology-training' ? <MasteryPage appearance={preferences.appearance} /> : topic.id === 'glossary' || topic.id.startsWith('glossary-') ? <GlossaryPage key={topic.id} id={topic.id.slice(9)} appearance={preferences.appearance} /> : topic.id === 'move-symbols' ? <EvaluationPage key={topic.id + ':' + progressGeneration} appearance={preferences.appearance} progress={learningProgress} onProgress={updateLearning} /> : topic.children ? <Overview topic={topic} /> : lesson
          ? <LessonPage key={topic.id + ':' + progressGeneration} lesson={lesson} lessonId={topic.id} portrait={topic.id}
            appearance={preferences.appearance} progress={learningProgress} onProgress={updateLearning} /> : <Preview topic={topic} />}
        <footer><a href="https://github.com/mdaugherty112/ChessNerd">GitHub</a>
          <a href="./notices.txt">Third-party notices</a></footer>
      </main>
    </div>
    <dialog ref={drawer} className="drawer" aria-label="Navigation">
      <button aria-label="Close navigation" onClick={() => drawer.current?.close()}><Icon name="close" /></button>
      <Navigation path={path} progress={learningProgress} onNavigate={() => drawer.current?.close()} />
    </dialog>
    {settingsOpen && <AppearanceSettings preferences={preferences} onSave={applyPreferences}
      onClose={() => setSettingsOpen(false)} onResetLearningProgress={resetLearning} />}
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
