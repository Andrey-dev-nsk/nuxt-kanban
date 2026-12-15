import { defineStore } from 'pinia'

export interface CardItem {
  id: number
  title: string
  description: string | null
  priority: 'low' | 'medium' | 'high' | string
  position: number
  columnId: number
  createdAt: string
}

export interface ColumnItem {
  id: number
  title: string
  position: number
  boardId: number
  cards: CardItem[]
}

export interface BoardData {
  id: number
  title: string
  userId: number
  columns: ColumnItem[]
}

export const useBoardStore = defineStore('board', () => {
  const board = ref<BoardData | null>(null)
  const isLoading = ref(false)

  // R (Read): Загрузка доски с сервера
  async function fetchBoard() {
    isLoading.value = true
    try {
      board.value = await $fetch<BoardData>('/api/board')
    } finally {
      isLoading.value = false
    }
  }

  // C (Create Column): Добавить новую колонку
  async function addColumn(title: string) {
    if (!board.value || !title.trim()) return
    const newCol = await $fetch<ColumnItem>('/api/columns', {
      method: 'POST',
      body: { boardId: board.value.id, title },
    })
    board.value.columns.push({ ...newCol, cards: [] })
  }

  // D (Delete Column): Удалить колонку
  async function deleteColumn(columnId: number) {
    if (!board.value) return
    await $fetch(`/api/columns/${columnId}`, { method: 'DELETE' })
    board.value.columns = board.value.columns.filter((c) => c.id !== columnId)
  }

  // C (Create Card): Создать карточку в колонке
  async function addCard(
    columnId: number,
    payload: { title: string; description?: string; priority: 'low' | 'medium' | 'high' }
  ) {
    if (!board.value) return
    const newCard = await $fetch<CardItem>('/api/cards', {
      method: 'POST',
      body: { columnId, ...payload },
    })
    const col = board.value.columns.find((c) => c.id === columnId)
    if (col) col.cards.push(newCard)
  }

  // U (Update Card): Обновить текст или приоритет карточки
  async function updateCard(
    cardId: number,
    payload: { title?: string; description?: string | null; priority?: 'low' | 'medium' | 'high' }
  ) {
    if (!board.value) return
    const updated = await $fetch<CardItem>(`/api/cards/${cardId}`, {
      method: 'PATCH',
      body: payload,
    })

    for (const col of board.value.columns) {
      const idx = col.cards.findIndex((c) => c.id === cardId)
      if (idx !== -1) {
        col.cards[idx] = { ...col.cards[idx], ...updated }
        break
      }
    }
  }

  // U (Move Card — Drag & Drop): Переместить карточку в другую колонку с сохранением в БД
  async function moveCard(cardId: number, targetColumnId: number) {
    if (!board.value) return

    let movedCard: CardItem | undefined
    for (const col of board.value.columns) {
      const idx = col.cards.findIndex((c) => c.id === cardId)
      if (idx !== -1) {
        if (col.id === targetColumnId) return
        ;[movedCard] = col.cards.splice(idx, 1)
        break
      }
    }

    if (!movedCard) return

    const targetCol = board.value.columns.find((c) => c.id === targetColumnId)
    if (!targetCol) return

    movedCard.columnId = targetColumnId
    movedCard.position = targetCol.cards.length
    targetCol.cards.push(movedCard)

    // Синхронизируем перемещение с сервером
    await $fetch(`/api/cards/${cardId}`, {
      method: 'PATCH',
      body: {
        columnId: targetColumnId,
        position: movedCard.position,
      },
    })
  }

  // D (Delete Card): Удалить карточку
  async function deleteCard(cardId: number) {
    if (!board.value) return
    await $fetch(`/api/cards/${cardId}`, { method: 'DELETE' })
    for (const col of board.value.columns) {
      col.cards = col.cards.filter((c) => c.id !== cardId)
    }
  }

  return {
    board,
    isLoading,
    fetchBoard,
    addColumn,
    deleteColumn,
    addCard,
    updateCard,
    moveCard,
    deleteCard,
  }
})
