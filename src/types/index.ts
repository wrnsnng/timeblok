export interface Task {
  id: string
  name: string
  durationMinutes: number
  color: string
  startTime?: Date
  endTime?: Date
}

export interface ParsedSchedule {
  tasks: Task[]
  totalMinutes: number
  startTime: Date
  endTime: Date
}
