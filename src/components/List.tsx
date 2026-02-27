import { useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'
import type { List as ListType, Card as CardType } from '../types'
import { Card } from './Card'
import './List.css'

interface ListProps {
  list: ListType
  cards: CardType[]
  onUpdateCard: (card: CardType) => void
  onDeleteCard: (id: string) => void
  onAddCard: (listId: string) => void
  onUpdateList: (list: ListType) => void
  onDeleteList: (id: string) => void
}

function ListHeader({
  list,
  onUpdateList,
  onDeleteList,
  onAddCard
}: {
  list: ListType
  onUpdateList: (list: ListType) => void
  onDeleteList: (id: string) => void
  onAddCard: (listId: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(list.title)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: list.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  return (
    <div ref={setNodeRef} style={style} className={`list__header ${isDragging ? 'list__header--dragging' : ''}`}>
      <div className="list__header-drag" {...attributes} {...listeners} aria-label="Drag list">
        <svg className="list__header-drag-icon" viewBox="0 0 10 16" fill="currentColor" aria-hidden>
          <circle cx="3.5" cy="3.5" r="1.25" />
          <circle cx="6.5" cy="3.5" r="1.25" />
          <circle cx="3.5" cy="8" r="1.25" />
          <circle cx="6.5" cy="8" r="1.25" />
          <circle cx="3.5" cy="12.5" r="1.25" />
          <circle cx="6.5" cy="12.5" r="1.25" />
        </svg>
      </div>
      {editing ? (
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          onBlur={() => {
            setEditing(false)
            if (title.trim()) onUpdateList({ ...list, title: title.trim() })
          }}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              setEditing(false)
              if (title.trim()) onUpdateList({ ...list, title: title.trim() })
            }
          }}
          autoFocus
          className="list__title-input"
        />
      ) : (
        <h2 className="list__title" onClick={() => setEditing(true)}>
          {list.title}
        </h2>
      )}
      <div className="list__header-actions">
        <button
          type="button"
          className="secondary list__btn-add"
          onClick={() => onAddCard(list.id)}
          aria-label="Add card"
        >
          + Card
        </button>
        <button
          type="button"
          className="secondary list__btn-delete"
          onClick={() => {
            const message = list.title
              ? `Delete the list "${list.title}" and all its cards? This cannot be undone.`
              : 'Delete this list and all its cards? This cannot be undone.'
            if (window.confirm(message)) {
              onDeleteList(list.id)
            }
          }}
          aria-label="Delete list"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export function List({
  list,
  cards,
  onUpdateCard,
  onDeleteCard,
  onAddCard,
  onUpdateList,
  onDeleteList
}: ListProps) {
  const { setNodeRef, isOver } = useDroppable({ id: list.id })
  const sortedCards = [...cards].sort((a, b) => a.order - b.order)

  return (
    <div
      ref={setNodeRef}
      className={`list ${isOver ? 'list--over' : ''}`}
      style={{ ['--list-color' as string]: list.color }}
    >
      <ListHeader
        list={list}
        onUpdateList={onUpdateList}
        onDeleteList={onDeleteList}
        onAddCard={onAddCard}
      />
      <div className="list__cards">
        <SortableContext items={sortedCards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {sortedCards.map(card => (
            <Card
              key={card.id}
              card={card}
              onUpdate={onUpdateCard}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}
