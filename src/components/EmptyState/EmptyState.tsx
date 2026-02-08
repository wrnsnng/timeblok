import { formatDuration } from '../../utils/parser'
import styles from './EmptyState.module.css'

const SAMPLE_TASKS = [
  { name: 'Morning planning', duration: 15, color: '#E8D5C4' },
  { name: 'Deep work session', duration: 90, color: '#C4D7E0' },
  { name: 'Design review', duration: 30, color: '#D4C4E0' },
  { name: 'Lunch break', duration: 45, color: '#C4E0D4' },
  { name: 'Code review', duration: 60, color: '#E0D4C4' },
  { name: 'Email catchup', duration: 20, color: '#C4D4E0' },
]

export function EmptyState() {
  return (
    <div className={styles.container}>
      <div className={styles.label}>Example schedule</div>
      <div className={styles.preview}>
        {SAMPLE_TASKS.map((task, i) => {
          const height = Math.max(32, task.duration * 1.4)
          return (
            <div
              key={task.name}
              className={styles.sampleBlock}
              style={
                {
                  '--sample-color': task.color,
                  '--sample-height': `${height}px`,
                  animationDelay: `${i * 80}ms`,
                } as React.CSSProperties
              }
            >
              <span className={styles.sampleName}>{task.name}</span>
              <span className={styles.sampleDuration}>
                {formatDuration(task.duration)}
              </span>
            </div>
          )
        })}
      </div>
      <p className={styles.hint}>
        ← Type your tasks on the left to get started
      </p>
    </div>
  )
}
