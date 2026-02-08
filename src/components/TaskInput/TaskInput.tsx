import { useState, useRef, useEffect } from 'react'
import styles from './TaskInput.module.css'

interface TaskInputProps {
  onParse: (input: string) => void
}

const PLACEHOLDER = `Design review - 30m
Write proposal - 1h
Team standup - 15m
Lunch - 45m
Code review (1.5h)
Reply to emails - 20m
Planning session - 1h
Coffee break - 10m`

type ParseState = 'idle' | 'parsing' | 'done'

export function TaskInput({ onParse }: TaskInputProps) {
  const [value, setValue] = useState('')
  const [parseState, setParseState] = useState<ParseState>('idle')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const handleParse = () => {
    if (!value.trim()) return
    setParseState('parsing')

    setTimeout(() => {
      onParse(value)
      setParseState('done')

      setTimeout(() => {
        setParseState('idle')
      }, 1500)
    }, 600)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleParse()
    }
  }

  const buttonLabel =
    parseState === 'parsing'
      ? 'Processing…'
      : parseState === 'done'
        ? '✓ Done!'
        : 'Build Schedule'

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Brain dump your tasks</h2>
        <p className={styles.subtitle}>
          One task per line. Add time estimates like <code>30m</code>,{' '}
          <code>1h</code>, or <code>1.5h</code>
        </p>
      </div>

      <div className={styles.textareaWrapper}>
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDER}
          rows={10}
          spellCheck={false}
        />
        <div className={styles.hint}>
          <kbd>⌘</kbd> + <kbd>Enter</kbd> to build
        </div>
      </div>

      <button
        className={`${styles.parseButton} ${styles[parseState]}`}
        onClick={handleParse}
        disabled={!value.trim() || parseState === 'parsing'}
      >
        <span className={styles.buttonContent}>{buttonLabel}</span>
      </button>
    </div>
  )
}
