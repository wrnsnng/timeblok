import { useState, useRef, useEffect } from 'react'
import type { Task } from '../../types'
import { formatTime, formatDuration } from '../../utils/parser'
import styles from './TaskBlock.module.css'

interface TaskBlockProps {
  task: Task
  index: number
  isDragging: boolean
  isOver: boolean
  onDragStart: (index: number, e: React.DragEvent<HTMLElement>) => void
  onDragOver: (index: number, e: React.DragEvent<HTMLElement>) => void
  onDragEnd: () => void
  onUpdate: (task: Task) => void
  showBreak: boolean
  breakMinutes: number
}

const TASK_COLORS = [
  '#E8D5C4', '#C4D7E0', '#D4C4E0', '#C4E0D4', '#E0D4C4',
  '#C4D4E0', '#E0C4D4', '#D4E0C4', '#E0E0C4', '#C4E0E0',
  '#D4C4D4', '#E0C4C4',
]

export function TaskBlock({
  task,
  index,
  isDragging,
  isOver,
  onDragStart,
  onDragOver,
  onDragEnd,
  onUpdate,
  showBreak,
  breakMinutes,
}: TaskBlockProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(task.name)
  const [editDuration, setEditDuration] = useState(task.durationMinutes.toString())
  const [showColorPicker, setShowColorPicker] = useState(false)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const colorPickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isEditing && nameInputRef.current) {
      nameInputRef.current.focus()
      nameInputRef.current.select()
    }
  }, [isEditing])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (colorPickerRef.current && !colorPickerRef.current.contains(e.target as Node)) {
        setShowColorPicker(false)
      }
    }
    if (showColorPicker) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showColorPicker])

  const handleSave = () => {
    const duration = parseInt(editDuration, 10)
    onUpdate({
      ...task,
      name: editName.trim() || task.name,
      durationMinutes: isNaN(duration) || duration <= 0 ? task.durationMinutes : duration,
    })
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') {
      setEditName(task.name)
      setEditDuration(task.durationMinutes.toString())
      setIsEditing(false)
    }
  }

  // Scale block height based on duration (min 48px, max 200px)
  const heightPx = Math.max(56, Math.min(200, task.durationMinutes * 2.2))

  // Darken the task color for text
  const textColor = '#2d2d3a'

  const className = [
    styles.block,
    isDragging ? styles.dragging : '',
    isOver ? styles.dragOver : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      <div
        className={className}
        style={
          {
            '--block-color': task.color,
            '--block-height': `${heightPx}px`,
            animationDelay: `${index * 60}ms`,
          } as React.CSSProperties
        }
        draggable
        onDragStart={e => onDragStart(index, e)}
        onDragOver={e => onDragOver(index, e)}
        onDragEnd={onDragEnd}
        onClick={() => !isEditing && setIsEditing(true)}
      >
        <div className={styles.timeColumn}>
          {task.startTime && (
            <span className={styles.startTime}>{formatTime(task.startTime)}</span>
          )}
          {task.endTime && (
            <span className={styles.endTime}>{formatTime(task.endTime)}</span>
          )}
        </div>

        <div className={styles.colorBar} />

        <div className={styles.content}>
          {isEditing ? (
            <div className={styles.editForm} onClick={e => e.stopPropagation()}>
              <input
                ref={nameInputRef}
                className={styles.editInput}
                value={editName}
                onChange={e => setEditName(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Task name"
              />
              <div className={styles.editRow}>
                <div className={styles.durationEdit}>
                  <input
                    className={styles.editInputSmall}
                    type="number"
                    value={editDuration}
                    onChange={e => setEditDuration(e.target.value)}
                    onKeyDown={handleKeyDown}
                    min="1"
                  />
                  <span className={styles.durationLabel}>min</span>
                </div>
                <div className={styles.editActions}>
                  <button
                    className={styles.colorButton}
                    style={{ background: task.color }}
                    onClick={() => setShowColorPicker(!showColorPicker)}
                    title="Change color"
                  />
                  <button className={styles.saveButton} onClick={handleSave}>
                    Save
                  </button>
                </div>
              </div>
              {showColorPicker && (
                <div ref={colorPickerRef} className={styles.colorPicker}>
                  {TASK_COLORS.map(color => (
                    <button
                      key={color}
                      className={`${styles.colorSwatch} ${color === task.color ? styles.colorSwatchActive : ''}`}
                      style={{ background: color }}
                      onClick={() => {
                        onUpdate({ ...task, color })
                        setShowColorPicker(false)
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <span className={styles.taskName} style={{ color: textColor }}>
                {task.name}
              </span>
              <span className={styles.duration} style={{ color: textColor }}>
                {formatDuration(task.durationMinutes)}
              </span>
            </>
          )}
        </div>

        <div className={styles.dragHandle}>
          <svg width="10" height="16" viewBox="0 0 10 16" fill="none">
            <circle cx="2.5" cy="2.5" r="1.5" fill="currentColor" opacity="0.35" />
            <circle cx="7.5" cy="2.5" r="1.5" fill="currentColor" opacity="0.35" />
            <circle cx="2.5" cy="8" r="1.5" fill="currentColor" opacity="0.35" />
            <circle cx="7.5" cy="8" r="1.5" fill="currentColor" opacity="0.35" />
            <circle cx="2.5" cy="13.5" r="1.5" fill="currentColor" opacity="0.35" />
            <circle cx="7.5" cy="13.5" r="1.5" fill="currentColor" opacity="0.35" />
          </svg>
        </div>
      </div>

      {showBreak && (
        <div className={styles.breakIndicator}>
          <span className={styles.breakLine} />
          <span className={styles.breakLabel}>{breakMinutes}m break</span>
          <span className={styles.breakLine} />
        </div>
      )}
    </>
  )
}
