import { useState, useCallback, useEffect } from 'react'
import type { Task } from './types'
import { parseTasks, assignTimes, roundToNext15 } from './utils/parser'
import { TaskInput } from './components/TaskInput'
import { Timeline } from './components/Timeline'
import { Controls } from './components/Controls'
import { EmptyState } from './components/EmptyState'
import styles from './App.module.css'

function getDefaultStartTime(): string {
  const rounded = roundToNext15(new Date())
  const h = rounded.getHours().toString().padStart(2, '0')
  const m = rounded.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

function timeStringToDate(time: string): Date {
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [startTime, setStartTime] = useState(getDefaultStartTime)
  const [addBreaks, setAddBreaks] = useState(false)
  const [breakMinutes, setBreakMinutes] = useState(5)
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('timeblok-dark')
      if (stored !== null) return stored === 'true'
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    localStorage.setItem('timeblok-dark', String(darkMode))
  }, [darkMode])

  // Recalculate times when dependencies change
  const scheduledTasks = assignTimes(tasks, timeStringToDate(startTime), addBreaks, breakMinutes)

  const handleParse = useCallback((input: string) => {
    const parsed = parseTasks(input)
    setTasks(parsed)
  }, [])

  const handleReorder = useCallback((newTasks: Task[]) => {
    setTasks(newTasks)
  }, [])

  const handleUpdateTask = useCallback((updatedTask: Task) => {
    setTasks(prev =>
      prev.map(t => (t.id === updatedTask.id ? updatedTask : t))
    )
  }, [])

  const handleClear = useCallback(() => {
    setTasks([])
  }, [])

  const hasSchedule = scheduledTasks.length > 0

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <defs>
              <linearGradient id="logo-g" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" />
                <stop offset="100%" stopColor="#F472B6" />
              </linearGradient>
            </defs>
            <rect width="32" height="32" rx="8" fill="url(#logo-g)" />
            <rect x="8" y="6" width="16" height="4" rx="1.5" fill="white" opacity="0.9" />
            <rect x="8" y="13" width="12" height="4" rx="1.5" fill="white" opacity="0.7" />
            <rect x="8" y="20" width="14" height="4" rx="1.5" fill="white" opacity="0.5" />
          </svg>
          <h1 className={styles.logoText}>Timeblok</h1>
        </div>
        <p className={styles.tagline}>Brain dump → visual schedule</p>
      </header>

      <main className={styles.main}>
        <div className={styles.inputColumn}>
          <TaskInput onParse={handleParse} />
          {hasSchedule && (
            <Controls
              startTime={startTime}
              onStartTimeChange={setStartTime}
              addBreaks={addBreaks}
              onToggleBreaks={() => setAddBreaks(!addBreaks)}
              breakMinutes={breakMinutes}
              onBreakMinutesChange={setBreakMinutes}
              tasks={scheduledTasks}
              onClear={handleClear}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
            />
          )}
          {!hasSchedule && (
            <Controls
              startTime={startTime}
              onStartTimeChange={setStartTime}
              addBreaks={addBreaks}
              onToggleBreaks={() => setAddBreaks(!addBreaks)}
              breakMinutes={breakMinutes}
              onBreakMinutesChange={setBreakMinutes}
              tasks={[]}
              onClear={handleClear}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
            />
          )}
        </div>

        <div className={styles.outputColumn}>
          {hasSchedule ? (
            <Timeline
              tasks={scheduledTasks}
              addBreaks={addBreaks}
              breakMinutes={breakMinutes}
              onReorder={handleReorder}
              onUpdateTask={handleUpdateTask}
            />
          ) : (
            <EmptyState />
          )}
        </div>
      </main>

      <footer className={styles.footer}>
        <span>Your data stays in your browser.</span>
        <a href="https://common-tools.co" target="_blank" rel="noopener noreferrer" className={styles.footerBrand}>Common Tools Co.</a>
      </footer>
    </div>
  )
}
