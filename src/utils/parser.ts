import type { Task } from '../types'

const DURATION_PATTERNS = [
  // "1.5h", "1.5hr", "1.5hrs", "1.5 hours"
  /(\d+\.?\d*)\s*(?:hrs?|hours?)/i,
  // "90m", "90min", "90mins", "90 minutes"
  /(\d+)\s*(?:mins?|minutes?|m)\b/i,
]

const TASK_COLORS = [
  '#E8D5C4', // warm sand
  '#C4D7E0', // soft blue
  '#D4C4E0', // lavender
  '#C4E0D4', // sage
  '#E0D4C4', // peach
  '#C4D4E0', // steel blue
  '#E0C4D4', // rose
  '#D4E0C4', // mint
  '#E0E0C4', // soft yellow
  '#C4E0E0', // teal
  '#D4C4D4', // mauve
  '#E0C4C4', // blush
]

let colorIndex = 0

function getNextColor(): string {
  const color = TASK_COLORS[colorIndex % TASK_COLORS.length]
  colorIndex++
  return color
}

export function resetColors(): void {
  colorIndex = 0
}

function parseDuration(text: string): number | null {
  for (const pattern of DURATION_PATTERNS) {
    const match = text.match(pattern)
    if (match) {
      const value = parseFloat(match[1])
      if (pattern.source.includes('hrs?|hours?')) {
        return Math.round(value * 60)
      }
      return Math.round(value)
    }
  }
  return null
}

function extractTaskNameAndDuration(line: string): { name: string; duration: number } {
  const trimmed = line.trim()

  // Try splitting on common separators: " - ", " — ", " – ", ":"
  const separators = [' - ', ' — ', ' – ', ': ', ' ~ ']
  for (const sep of separators) {
    const idx = trimmed.lastIndexOf(sep)
    if (idx !== -1) {
      const before = trimmed.substring(0, idx).trim()
      const after = trimmed.substring(idx + sep.length).trim()

      // Try parsing duration from the part after separator
      const durationAfter = parseDuration(after)
      if (durationAfter !== null) {
        return { name: before, duration: durationAfter }
      }

      // Try parsing duration from the part before separator (e.g., "30m - Design review")
      const durationBefore = parseDuration(before)
      if (durationBefore !== null) {
        return { name: after, duration: durationBefore }
      }
    }
  }

  // Try parsing duration from within parentheses: "Design review (30m)"
  const parenMatch = trimmed.match(/^(.+?)\s*\(([^)]+)\)\s*$/)
  if (parenMatch) {
    const duration = parseDuration(parenMatch[2])
    if (duration !== null) {
      return { name: parenMatch[1].trim(), duration }
    }
  }

  // Try parsing duration from end of string
  const duration = parseDuration(trimmed)
  if (duration !== null) {
    // Remove the duration part from the name
    let name = trimmed
    for (const pattern of DURATION_PATTERNS) {
      name = name.replace(pattern, '').trim()
    }
    // Clean up trailing separators
    name = name.replace(/[-—–~:,]\s*$/, '').trim()
    if (name) {
      return { name, duration }
    }
  }

  // No duration found — use default 30 minutes
  return { name: trimmed, duration: 30 }
}

export function parseTasks(input: string): Task[] {
  resetColors()
  const lines = input
    .split('\n')
    .map(l => l.replace(/^[-•*\d.)\]]\s*/, '').trim()) // Strip list markers
    .filter(l => l.length > 0)

  return lines.map(line => {
    const { name, duration } = extractTaskNameAndDuration(line)
    return {
      id: crypto.randomUUID(),
      name,
      durationMinutes: duration,
      color: getNextColor(),
    }
  })
}

export function assignTimes(
  tasks: Task[],
  startTime: Date,
  addBreaks: boolean,
  breakMinutes: number = 5
): Task[] {
  let current = new Date(startTime)

  return tasks.map((task, i) => {
    const start = new Date(current)
    const end = new Date(current.getTime() + task.durationMinutes * 60 * 1000)
    current = new Date(end)

    // Add break after each task except the last
    if (addBreaks && i < tasks.length - 1) {
      current = new Date(current.getTime() + breakMinutes * 60 * 1000)
    }

    return {
      ...task,
      startTime: start,
      endTime: end,
    }
  })
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export function roundToNext15(date: Date): Date {
  const d = new Date(date)
  const minutes = d.getMinutes()
  const remainder = minutes % 15
  if (remainder > 0) {
    d.setMinutes(minutes + (15 - remainder))
  }
  d.setSeconds(0)
  d.setMilliseconds(0)
  return d
}
