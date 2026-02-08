import { useState, useCallback, useRef } from 'react'
import type { Task } from '../types'

interface DragState {
  dragIndex: number | null
  overIndex: number | null
}

export function useDragReorder(
  tasks: Task[],
  onReorder: (tasks: Task[]) => void
) {
  const [dragState, setDragState] = useState<DragState>({
    dragIndex: null,
    overIndex: null,
  })
  const dragNode = useRef<HTMLElement | null>(null)

  const handleDragStart = useCallback(
    (index: number, e: React.DragEvent<HTMLElement>) => {
      dragNode.current = e.currentTarget
      e.dataTransfer.effectAllowed = 'move'
      // Small delay so the element doesn't disappear immediately
      setTimeout(() => {
        setDragState({ dragIndex: index, overIndex: index })
      }, 0)
    },
    []
  )

  const handleDragOver = useCallback(
    (index: number, e: React.DragEvent<HTMLElement>) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      setDragState(prev => ({ ...prev, overIndex: index }))
    },
    []
  )

  const handleDragEnd = useCallback(() => {
    const { dragIndex, overIndex } = dragState
    if (dragIndex !== null && overIndex !== null && dragIndex !== overIndex) {
      const newTasks = [...tasks]
      const [removed] = newTasks.splice(dragIndex, 1)
      newTasks.splice(overIndex, 0, removed)
      onReorder(newTasks)
    }
    setDragState({ dragIndex: null, overIndex: null })
    dragNode.current = null
  }, [dragState, tasks, onReorder])

  return {
    dragIndex: dragState.dragIndex,
    overIndex: dragState.overIndex,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  }
}
