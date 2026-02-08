import { useMemo } from 'react'
import type { Task } from '../../types'
import { TaskBlock } from '../TaskBlock'
import { useDragReorder } from '../../hooks/useDragReorder'
import { formatDuration, formatTime } from '../../utils/parser'
import styles from './Timeline.module.css'

interface TimelineProps {
  tasks: Task[]
  addBreaks: boolean
  breakMinutes: number
  onReorder: (tasks: Task[]) => void
  onUpdateTask: (task: Task) => void
}

export function Timeline({
  tasks,
  addBreaks,
  breakMinutes,
  onReorder,
  onUpdateTask,
}: TimelineProps) {
  const { dragIndex, overIndex, handleDragStart, handleDragOver, handleDragEnd } =
    useDragReorder(tasks, onReorder)

  const totalMinutes = useMemo(
    () => tasks.reduce((sum, t) => sum + t.durationMinutes, 0),
    [tasks]
  )

  const totalBreakMinutes = addBreaks ? (tasks.length - 1) * breakMinutes : 0

  // Check if viewing today for the current time indicator
  const now = new Date()
  const firstStart = tasks[0]?.startTime
  const lastEnd = tasks[tasks.length - 1]?.endTime
  const showNowLine =
    firstStart &&
    lastEnd &&
    now >= firstStart &&
    now <= lastEnd &&
    firstStart.toDateString() === now.toDateString()

  const nowPosition = useMemo(() => {
    if (!showNowLine || !firstStart || !lastEnd) return 0
    const totalMs = lastEnd.getTime() - firstStart.getTime()
    const elapsedMs = now.getTime() - firstStart.getTime()
    return (elapsedMs / totalMs) * 100
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showNowLine, firstStart?.getTime(), lastEnd?.getTime()])

  if (tasks.length === 0) return null

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Your Schedule</h2>
        {firstStart && lastEnd && (
          <span className={styles.timeRange}>
            {formatTime(firstStart)} – {formatTime(lastEnd)}
          </span>
        )}
      </div>

      <div className={styles.timeline}>
        {showNowLine && (
          <div
            className={styles.nowLine}
            style={{ top: `${nowPosition}%` }}
          >
            <span className={styles.nowDot} />
            <span className={styles.nowLabel}>Now</span>
          </div>
        )}

        {tasks.map((task, i) => (
          <TaskBlock
            key={task.id}
            task={task}
            index={i}
            isDragging={dragIndex === i}
            isOver={overIndex === i}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onUpdate={onUpdateTask}
            showBreak={addBreaks && i < tasks.length - 1}
            breakMinutes={breakMinutes}
          />
        ))}
      </div>

      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Tasks</span>
          <span className={styles.summaryValue}>{tasks.length}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Work time</span>
          <span className={styles.summaryValue}>{formatDuration(totalMinutes)}</span>
        </div>
        {addBreaks && totalBreakMinutes > 0 && (
          <>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Breaks</span>
              <span className={styles.summaryValue}>{formatDuration(totalBreakMinutes)}</span>
            </div>
          </>
        )}
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Total</span>
          <span className={styles.summaryValueTotal}>
            {formatDuration(totalMinutes + totalBreakMinutes)}
          </span>
        </div>
      </div>
    </div>
  )
}
