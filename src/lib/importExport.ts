import type { Board } from '../types'

export function exportToJSON(board: Board): string {
  return JSON.stringify(board, null, 2)
}

export function downloadJSON(board: Board, filename = 'kanban-export.json'): void {
  const blob = new Blob([exportToJSON(board)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function parseBoardJSON(json: string): Board {
  const data = JSON.parse(json) as unknown
  if (!data || typeof data !== 'object' || !('id' in data) || !('title' in data)) {
    throw new Error('Invalid board JSON: missing id or title')
  }
  const board = data as Record<string, unknown>
  return {
    id: String(board.id ?? 'default'),
    title: String(board.title ?? 'Imported Board'),
    lists: Array.isArray(board.lists) ? board.lists as Board['lists'] : [],
    cards: Array.isArray(board.cards) ? board.cards as Board['cards'] : []
  }
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}
