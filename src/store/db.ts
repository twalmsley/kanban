import { openDB } from 'idb'
import type { DBSchema, IDBPDatabase } from 'idb'
import type { Board } from '../types'

const DB_NAME = 'kanban-db'
const DB_VERSION = 1
const STORE_BOARD = 'board'

interface KanbanDB extends DBSchema {
  [STORE_BOARD]: { key: string; value: Board }
}

let dbPromise: Promise<IDBPDatabase<KanbanDB>> | null = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<KanbanDB>(DB_NAME, DB_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(STORE_BOARD)) {
          database.createObjectStore(STORE_BOARD, { keyPath: 'id' })
        }
      }
    })
  }
  return dbPromise
}

const DEFAULT_BOARD_ID = 'default'

export async function loadBoard(): Promise<Board> {
  const db = await getDB()
  const board = await db.get(STORE_BOARD, DEFAULT_BOARD_ID)
  if (board) return board
  const defaultBoard: Board = {
    id: DEFAULT_BOARD_ID,
    title: 'My Board',
    lists: [],
    cards: []
  }
  await db.put(STORE_BOARD, defaultBoard)
  return defaultBoard
}

export async function saveBoard(board: Board): Promise<void> {
  const db = await getDB()
  await db.put(STORE_BOARD, board)
}
