import { useCallback, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import type { Board as BoardType, List as ListType, Card as CardType } from '../types'
import { List } from './List'
import { LIST_COLORS } from '../types'
import './Board.css'

interface BoardProps {
  board: BoardType
  onBoardChange: (board: BoardType) => void
  onSave: (board: BoardType) => void
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function Board({ board, onBoardChange, onSave }: BoardProps) {
  const [activeCard, setActiveCard] = useState<CardType | null>(null)
  const [activeList, setActiveList] = useState<ListType | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }
    })
  )

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event
    const card = board.cards.find(c => c.id === active.id)
    if (card) setActiveCard(card)
    const list = board.lists.find(l => l.id === active.id)
    if (list) setActiveList(list)
  }, [board.cards, board.lists])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    setActiveCard(null)
    setActiveList(null)
    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)

    const card = board.cards.find(c => c.id === activeId)
    const list = board.lists.find(l => l.id === activeId)
    const overCard = board.cards.find(c => c.id === overId)
    const overList = board.lists.find(l => l.id === overId)

    const nextBoard = { ...board, lists: [...board.lists], cards: [...board.cards] }

    if (list && overList && list.id !== overList.id) {
      const oldIndex = board.lists.findIndex(l => l.id === list.id)
      const newIndex = board.lists.findIndex(l => l.id === overList.id)
      if (oldIndex !== -1 && newIndex !== -1) {
        nextBoard.lists = arrayMove(nextBoard.lists, oldIndex, newIndex)
        nextBoard.lists = nextBoard.lists.map((l, i) => ({ ...l, order: i }))
      }
    }

    if (card) {
      if (overList && overList.id !== card.listId) {
        const cardsInTarget = nextBoard.cards.filter(c => c.listId === overList.id)
        const newOrder = cardsInTarget.length
        nextBoard.cards = nextBoard.cards.map(c =>
          c.id === card.id ? { ...c, listId: overList.id, order: newOrder } : c
        )
      } else if (overCard && overCard.listId === card.listId) {
        const listCards = nextBoard.cards.filter(c => c.listId === card.listId).sort((a, b) => a.order - b.order)
        const oldIdx = listCards.findIndex(c => c.id === card.id)
        const newIdx = listCards.findIndex(c => c.id === overCard.id)
        if (oldIdx !== -1 && newIdx !== -1) {
          const reordered = arrayMove(listCards, oldIdx, newIdx)
          nextBoard.cards = nextBoard.cards.map(c => {
            const inList = reordered.findIndex(r => r.id === c.id)
            if (inList === -1) return c
            return { ...c, order: inList }
          })
        }
      }
    }

    onBoardChange(nextBoard)
    onSave(nextBoard)
  }, [board, onBoardChange, onSave])

  const addList = useCallback(() => {
    const order = board.lists.length
    const color = LIST_COLORS[order % LIST_COLORS.length]
    const newList: ListType = {
      id: generateId(),
      boardId: board.id,
      title: `List ${order + 1}`,
      color,
      order
    }
    const next = {
      ...board,
      lists: [...board.lists, newList].sort((a, b) => a.order - b.order)
    }
    onBoardChange(next)
    onSave(next)
  }, [board, onBoardChange, onSave])

  const updateList = useCallback((list: ListType) => {
    const next = {
      ...board,
      lists: board.lists.map(l => (l.id === list.id ? list : l))
    }
    onBoardChange(next)
    onSave(next)
  }, [board, onBoardChange, onSave])

  const deleteList = useCallback((listId: string) => {
    const next = {
      ...board,
      lists: board.lists.filter(l => l.id !== listId).map((l, i) => ({ ...l, order: i })),
      cards: board.cards.filter(c => c.listId !== listId)
    }
    onBoardChange(next)
    onSave(next)
  }, [board, onBoardChange, onSave])

  const addCard = useCallback((listId: string) => {
    const listCards = board.cards.filter(c => c.listId === listId)
    const order = listCards.length
    const newCard: CardType = {
      id: generateId(),
      listId,
      title: 'New card',
      description: '',
      labels: [],
      dueDate: null,
      order
    }
    const next = {
      ...board,
      cards: [...board.cards, newCard]
    }
    onBoardChange(next)
    onSave(next)
  }, [board, onBoardChange, onSave])

  const updateCard = useCallback((card: CardType) => {
    const next = {
      ...board,
      cards: board.cards.map(c => (c.id === card.id ? card : c))
    }
    onBoardChange(next)
    onSave(next)
  }, [board, onBoardChange, onSave])

  const deleteCard = useCallback((cardId: string) => {
    const card = board.cards.find(c => c.id === cardId)
    if (!card) return
    const listCards = board.cards.filter(c => c.listId === card.listId).sort((a, b) => a.order - b.order)
    const next = {
      ...board,
      cards: board.cards
        .filter(c => c.id !== cardId)
        .map(c => {
          if (c.listId !== card.listId) return c
          const newOrder = listCards.findIndex(x => x.id === c.id)
          return newOrder === -1 ? c : { ...c, order: newOrder > listCards.indexOf(card) ? c.order - 1 : c.order }
        })
    }
    onBoardChange(next)
    onSave(next)
  }, [board, onBoardChange, onSave])

  const sortedLists = [...board.lists].sort((a, b) => a.order - b.order)

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="board">
        <div className="board__lists">
          {sortedLists.map(list => (
            <List
              key={list.id}
              list={list}
              cards={board.cards.filter(c => c.listId === list.id)}
              onUpdateCard={updateCard}
              onDeleteCard={deleteCard}
              onAddCard={addCard}
              onUpdateList={updateList}
              onDeleteList={deleteList}
            />
          ))}
          <button type="button" className="board__add-list secondary" onClick={addList}>
            + Add list
          </button>
        </div>
      </div>

      <DragOverlay>
        {activeCard ? (
          <div className="board__overlay-card">
            <span className="card__title">{activeCard.title || 'Untitled'}</span>
          </div>
        ) : null}
        {activeList ? (
          <div className="board__overlay-list">
            <span className="list__title">{activeList.title}</span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
