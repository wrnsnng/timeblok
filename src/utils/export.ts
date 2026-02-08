import type { Task } from '../types'
import { formatTime, formatDuration } from './parser'

export function exportAsText(tasks: Task[]): string {
  if (tasks.length === 0) return ''

  const lines = tasks.map(task => {
    const start = task.startTime ? formatTime(task.startTime) : ''
    const end = task.endTime ? formatTime(task.endTime) : ''
    return `${start} – ${end}  ${task.name} (${formatDuration(task.durationMinutes)})`
  })

  const totalMinutes = tasks.reduce((sum, t) => sum + t.durationMinutes, 0)
  lines.push('')
  lines.push(`Total: ${formatDuration(totalMinutes)}`)

  return lines.join('\n')
}

function pad(n: number): string {
  return n.toString().padStart(2, '0')
}

function toICSDate(date: Date): string {
  return (
    date.getFullYear().toString() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    'T' +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    pad(date.getSeconds())
  )
}

export function exportAsICS(tasks: Task[]): string {
  const events = tasks
    .filter(t => t.startTime && t.endTime)
    .map(task => {
      const uid = `${task.id}@timeblok`
      const dtstart = toICSDate(task.startTime!)
      const dtend = toICSDate(task.endTime!)
      const now = toICSDate(new Date())

      return [
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${now}`,
        `DTSTART:${dtstart}`,
        `DTEND:${dtend}`,
        `SUMMARY:${task.name}`,
        `DESCRIPTION:${formatDuration(task.durationMinutes)} task created by Timeblok`,
        'END:VEVENT',
      ].join('\r\n')
    })

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Timeblok//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n')
}

export function downloadICS(tasks: Task[]): void {
  const ics = exportAsICS(tasks)
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'timeblok-schedule.ics'
  a.click()
  URL.revokeObjectURL(url)
}

export async function copyTextSchedule(tasks: Task[]): Promise<void> {
  const text = exportAsText(tasks)
  await navigator.clipboard.writeText(text)
}
