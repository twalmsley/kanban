export interface Label {
  id: string
  text: string
  color: string
}

export interface Card {
  id: string
  listId: string
  title: string
  description: string
  labels: Label[]
  dueDate: string | null
  order: number
}

export interface List {
  id: string
  boardId: string
  title: string
  color: string
  order: number
}

export interface Board {
  id: string
  title: string
  lists: List[]
  cards: Card[]
}

export const LABEL_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899'
]

export const LIST_COLORS = [
  '#93c5fd', '#fcd34d', '#86efac', '#f9a8d4',
  '#c4b5fd', '#67e8f9', '#fdba74', '#bbf7d0'
]
