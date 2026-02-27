import { useEffect, useState, useCallback } from 'react'
import { loadBoard, saveBoard } from './store/db'
import { downloadJSON, parseBoardJSON, readFileAsText } from './lib/importExport'
import type { Board as BoardType } from './types'
import { Board } from './components/Board'
import './styles/theme.css'
import './App.css'

const THEME_KEY = 'kanban-theme'

function getInitialTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  const stored = localStorage.getItem(THEME_KEY) as 'light' | 'dark' | null
  if (stored) return stored
  if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark'
  return 'light'
}

function applyTheme(theme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem(THEME_KEY, theme)
}

export default function App() {
  const [board, setBoard] = useState<BoardType | null>(null)
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme)
  const [importError, setImportError] = useState<string | null>(null)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    loadBoard().then(setBoard)
  }, [])

  const handleSave = useCallback((next: BoardType) => {
    saveBoard(next).catch(console.error)
  }, [])

  const handleExport = useCallback(() => {
    if (!board) return
    downloadJSON(board)
  }, [board])

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !board) return
    setImportError(null)
    readFileAsText(file)
      .then(parseBoardJSON)
      .then(imported => {
        const next = { ...imported, id: board.id }
        setBoard(next)
        saveBoard(next).then(() => {
          e.target.value = ''
        }).catch(console.error)
      })
      .catch(err => setImportError(err instanceof Error ? err.message : 'Import failed'))
    e.target.value = ''
  }, [board])

  const toggleTheme = useCallback(() => {
    setTheme(t => (t === 'light' ? 'dark' : 'light'))
  }, [])

  if (board === null) {
    return (
      <div className="app app--loading">
        <p>Loading board…</p>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">{board.title}</h1>
        <div className="app__actions">
          <button type="button" className="secondary" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <label className="app__import secondary">
            Import
            <input type="file" accept=".json,application/json" onChange={handleImport} hidden />
          </label>
          <button type="button" className="secondary" onClick={handleExport}>
            Export
          </button>
        </div>
      </header>
      {importError && (
        <div className="app__error" role="alert">
          {importError}
        </div>
      )}
      <main className="app__main">
        <Board board={board} onBoardChange={setBoard} onSave={handleSave} />
      </main>
    </div>
  )
}
