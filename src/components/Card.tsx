import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Card as CardType, Label } from '../types'
import './Card.css'

interface CardProps {
  card: CardType
  onUpdate: (card: CardType) => void
  onDelete: (id: string) => void
}

function formatDueDate(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const due = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const diff = Math.ceil((due.getTime() - today.getTime()) / 86400000)
  if (diff < 0) return `Overdue ${Math.abs(diff)}d`
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return d.toLocaleDateString()
}

export function Card({ card, onUpdate, onDelete }: CardProps) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description)
  const [dueDate, setDueDate] = useState(card.dueDate ?? '')

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: card.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  const handleSave = () => {
    setEditing(false)
    onUpdate({
      ...card,
      title: title.trim() || card.title,
      description: description.trim(),
      dueDate: dueDate ? new Date(dueDate).toISOString().slice(0, 10) : null
    })
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card ${isDragging ? 'card--dragging' : ''}`}
    >
      {editing ? (
        <div className="card__edit">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Title"
            autoFocus
          />
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Description"
            rows={3}
          />
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
          />
          <div className="card__edit-actions">
            <button onClick={handleSave}>Save</button>
            <button
              className="secondary"
              onClick={() => {
                setEditing(false)
                setTitle(card.title)
                setDescription(card.description)
                setDueDate(card.dueDate ?? '')
              }}
            >
              Cancel
            </button>
            <button
              className="secondary"
              onClick={() => onDelete(card.id)}
              style={{ marginLeft: 'auto', color: 'var(--accent)' }}
            >
              Delete
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="card__handle" {...attributes} {...listeners} aria-label="Drag card">
            <svg className="card__handle-icon" viewBox="0 0 10 16" fill="currentColor" aria-hidden>
              <circle cx="3.5" cy="3.5" r="1.25" />
              <circle cx="6.5" cy="3.5" r="1.25" />
              <circle cx="3.5" cy="8" r="1.25" />
              <circle cx="6.5" cy="8" r="1.25" />
              <circle cx="3.5" cy="12.5" r="1.25" />
              <circle cx="6.5" cy="12.5" r="1.25" />
            </svg>
          </div>
          <div className="card__content" onClick={() => setEditing(true)}>
            <span className="card__title">{card.title || 'Untitled'}</span>
            {card.labels.length > 0 && (
              <div className="card__labels">
                {card.labels.map((l: Label) => (
                  <span
                    key={l.id}
                    className="card__label"
                    style={{ backgroundColor: l.color }}
                    title={l.text}
                  />
                ))}
              </div>
            )}
            {card.dueDate && (
              <span className="card__due">{formatDueDate(card.dueDate)}</span>
            )}
            {card.description && (
              <p className="card__desc">{card.description}</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
