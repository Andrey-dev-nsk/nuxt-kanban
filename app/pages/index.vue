<script setup lang="ts">
import type { CardItem } from '~/stores/board'

definePageMeta({
  middleware: 'auth',
})

const { user, clear: clearSession } = useUserSession()
const boardStore = useBoardStore()

onMounted(() => {
  boardStore.fetchBoard()
})

async function handleLogout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clearSession()
  await navigateTo('/login')
}

const isAddingColumn = ref(false)
const newColumnTitle = ref('')

async function submitNewColumn() {
  if (!newColumnTitle.value.trim()) return
  await boardStore.addColumn(newColumnTitle.value)
  newColumnTitle.value = ''
  isAddingColumn.value = false
}

const modalState = reactive({
  open: false,
  mode: 'create' as 'create' | 'edit',
  columnId: 0,
  cardId: null as number | null,
  title: '',
  description: '',
  priority: 'medium' as 'low' | 'medium' | 'high',
})

function openCreateCardModal(columnId: number) {
  modalState.open = true
  modalState.mode = 'create'
  modalState.columnId = columnId
  modalState.cardId = null
  modalState.title = ''
  modalState.description = ''
  modalState.priority = 'medium'
}

function openEditCardModal(card: CardItem) {
  modalState.open = true
  modalState.mode = 'edit'
  modalState.columnId = card.columnId
  modalState.cardId = card.id
  modalState.title = card.title
  modalState.description = card.description || ''
  modalState.priority = (card.priority as 'low' | 'medium' | 'high') || 'medium'
}

async function saveCardModal() {
  if (!modalState.title.trim()) return

  if (modalState.mode === 'create') {
    await boardStore.addCard(modalState.columnId, {
      title: modalState.title,
      description: modalState.description,
      priority: modalState.priority,
    })
  } else if (modalState.cardId) {
    await boardStore.updateCard(modalState.cardId, {
      title: modalState.title,
      description: modalState.description || null,
      priority: modalState.priority,
    })
  }

  modalState.open = false
}

const draggedCardId = ref<number | null>(null)
const dragOverColumnId = ref<number | null>(null)

function onDragStart(cardId: number) {
  draggedCardId.value = cardId
}

function onDragOver(event: DragEvent, columnId: number) {
  event.preventDefault()
  dragOverColumnId.value = columnId
}

function onDragLeave() {
  dragOverColumnId.value = null
}

async function onDrop(columnId: number) {
  dragOverColumnId.value = null
  if (draggedCardId.value !== null) {
    await boardStore.moveCard(draggedCardId.value, columnId)
    draggedCardId.value = null
  }
}

const priorityBadges: Record<string, string> = {
  low: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-rose-100 text-rose-700',
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-slate-100 text-slate-900">
    <header class="border-b border-slate-200 bg-white px-6 py-4">
      <div class="mx-auto flex max-w-[1600px] items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold tracking-wider text-white">
            KANBAN
          </span>
          <h1 class="text-lg font-bold text-slate-900">
            {{ boardStore.board?.title || 'Рабочая доска' }}
          </h1>
        </div>

        <div class="flex items-center gap-4">
          <span class="text-sm text-slate-600">
            Привет, <strong class="font-semibold text-slate-900">{{ (user as any)?.name }}</strong>
          </span>
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            @click="handleLogout"
          >
            Выйти
        </button>
        </div>
      </div>
</header>

      <main class="flex-1 overflow-x-auto p-6">
      <div v-if="boardStore.board" class="mx-auto flex max-w-[1600px] items-start gap-6">
        <section
          v-for="column in boardStore.board.columns"
          :key="column.id"
          :class="[
            'flex w-80 shrink-0 flex-col rounded-xl bg-slate-200/75 p-3.5 transition-colors',
            dragOverColumnId === column.id ? 'bg-indigo-50/70 ring-2 ring-indigo-500' : '',
          ]"
          @dragover="onDragOver($event, column.id)"
          @dragleave="onDragLeave"
          @drop="onDrop(column.id)"
        >
          <div class="mb-3 flex items-center justify-between px-1">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-slate-800">{{ column.title }}</h2>
              <span class="rounded-full bg-slate-300/80 px-2 py-0.5 text-xs font-medium text-slate-700">
                {{ column.cards.length }}
              </span>
            </div>
            <button
              type="button"
              class="text-xs text-slate-400 hover:text-rose-600"
              @click="boardStore.deleteColumn(column.id)"
            >
              ✕
            </button>
          </div>

          <div class="flex min-h-[60px] flex-col gap-2.5">
            <article
              v-for="card in column.cards"
              :key="card.id"
              draggable="true"
              class="group cursor-grab rounded-lg bg-white p-3.5 shadow-sm ring-1 ring-slate-200/80 hover:shadow-md active:cursor-grabbing"
              @dragstart="onDragStart(card.id)"
              @click="openEditCardModal(card)"
            >
              <div class="mb-2 flex items-center justify-between">
                <span
                  :class="[
                    'rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
                    priorityBadges[card.priority] || priorityBadges.medium,
                  ]"
                >
                  {{ card.priority }}
                </span>
                <button
                  type="button"
                  class="text-xs text-slate-300 opacity-0 hover:text-rose-600 group-hover:opacity-100"
                  @click.stop="boardStore.deleteCard(card.id)"
                >
                  Удалить
                </button>
              </div>
              <h3 class="text-sm font-semibold text-slate-900">{{ card.title }}</h3>
              <p v-if="card.description" class="mt-1 line-clamp-2 text-xs text-slate-500">
                {{ card.description }}
              </p>
            </article>
          </div>

          <button
            type="button"
            class="mt-3 flex w-full items-center justify-center rounded-lg py-2 text-xs font-medium text-slate-600 hover:bg-slate-300/60 hover:text-slate-900"
            @click="openCreateCardModal(column.id)"
          >
            + Добавить карточку
          </button>
        </section>

        <div class="w-80 shrink-0">
          <div v-if="isAddingColumn" class="rounded-xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200">
            <input
              v-model="newColumnTitle"
              type="text"
              placeholder="Название колонки..."
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              @keydown.enter="submitNewColumn"
              @keydown.esc="isAddingColumn = false"
            />
            <div class="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                class="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                @click="submitNewColumn"
              >
                Создать
              </button>
              <button
                type="button"
                class="rounded-lg px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100"
                @click="isAddingColumn = false"
              >
                Отмена
              </button>
            </div>
          </div>

          <button
            v-else
            type="button"
            class="flex w-full items-center justify-center rounded-xl border-2 border-dashed border-slate-300 py-3.5 text-sm font-medium text-slate-600 hover:border-indigo-400 hover:text-indigo-600"
            @click="isAddingColumn = true"
          >
            + Добавить колонку
          </button>
        </div>
      </div>
    </main>


    <div v-if="modalState.open" class="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div class="fixed inset-0 bg-slate-900/40" @click="modalState.open = false" />

      <div class="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 class="text-lg font-bold text-slate-900">
          {{ modalState.mode === 'create' ? 'Новая задача' : 'Редактировать задачу' }}
        </h2>

        <form class="mt-4 space-y-4" @submit.prevent="saveCardModal">
          <div>
            <label class="mb-1 block text-xs font-medium text-slate-700">Заголовок *</label>
            <input
              v-model="modalState.title"
              type="text"
              required
              placeholder="Название задачи..."
              class="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-1 block text-xs font-medium text-slate-700">Описание</label>
            <input
              v-model="modalState.description"
              type="text"
              placeholder="Детали задачи..."
              class="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-1 block text-xs font-medium text-slate-700">Приоритет</label>
            <select
              v-model="modalState.priority"
              class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            >
              <option value="low">Low (Низкий)</option>
              <option value="medium">Medium (Средний)</option>
              <option value="high">High (Высокий)</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              @click="modalState.open = false"
            >
              Отмена
            </button>
            <button
              type="submit"
              class="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Сохранить
            </button>
          </div>
        </form>
      </div>
      </div>
    </div>
  </template>
