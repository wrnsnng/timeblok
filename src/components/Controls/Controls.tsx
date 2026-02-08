import { useState } from 'react'
import type { Task } from '../../types'
import { copyTextSchedule, downloadICS } from '../../utils/export'
import styles from './Controls.module.css'

interface ControlsProps {
  startTime: string
  onStartTimeChange: (time: string) => void
  addBreaks: boolean
  onToggleBreaks: () => void
  breakMinutes: number
  onBreakMinutesChange: (minutes: number) => void
  tasks: Task[]
  onClear: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

export function Controls({
  startTime,
  onStartTimeChange,
  addBreaks,
  onToggleBreaks,
  breakMinutes,
  onBreakMinutesChange,
  tasks,
  onClear,
  darkMode,
  onToggleDarkMode,
}: ControlsProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await copyTextSchedule(tasks)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadICS = () => {
    downloadICS(tasks)
  }

  const hasTasks = tasks.length > 0

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <label className={styles.label}>Start time</label>
        <input
          type="time"
          className={styles.timeInput}
          value={startTime}
          onChange={e => onStartTimeChange(e.target.value)}
        />
      </div>

      <div className={styles.section}>
        <label className={styles.toggleLabel}>
          <span className={styles.label}>Add breaks</span>
          <button
            className={`${styles.toggle} ${addBreaks ? styles.toggleOn : ''}`}
            onClick={onToggleBreaks}
            role="switch"
            aria-checked={addBreaks}
          >
            <span className={styles.toggleKnob} />
          </button>
        </label>
        {addBreaks && (
          <div className={styles.breakOptions}>
            {[5, 10, 15].map(m => (
              <button
                key={m}
                className={`${styles.breakOption} ${breakMinutes === m ? styles.breakOptionActive : ''}`}
                onClick={() => onBreakMinutesChange(m)}
              >
                {m}m
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.divider} />

      <div className={styles.section}>
        <label className={styles.toggleLabel}>
          <span className={styles.label}>Dark mode</span>
          <button
            className={`${styles.toggle} ${darkMode ? styles.toggleOn : ''}`}
            onClick={onToggleDarkMode}
            role="switch"
            aria-checked={darkMode}
          >
            <span className={styles.toggleKnob} />
          </button>
        </label>
      </div>

      {hasTasks && (
        <>
          <div className={styles.divider} />

          <div className={styles.exportSection}>
            <label className={styles.label}>Export</label>
            <div className={styles.exportButtons}>
              <button className={styles.exportButton} onClick={handleCopy}>
                {copied ? '✓ Copied!' : 'Copy as text'}
              </button>
              <button className={styles.exportButton} onClick={handleDownloadICS}>
                Download .ics
              </button>
            </div>
          </div>

          <button className={styles.clearButton} onClick={onClear}>
            Clear schedule
          </button>
        </>
      )}
    </div>
  )
}
