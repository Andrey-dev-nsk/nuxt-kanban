import { z } from 'zod'

const createCardSchema = z.object({
  columnId: z.number(),
  title: z.string().min(1, 'Введите заголовок задачи').max(120),
  description: z.string().max(1000).optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = (session.user as { id: number }).id

  const body = await readValidatedBody(event, (data) => createCardSchema.safeParse(data))
  if (!body.success) {
    throw createError({
      statusCode: 400,
      statusMessage: body.error.issues[0]?.message || 'Ошибка валидации карточки',
    })
  }

  const column = await prisma.column.findFirst({
    where: {
      id: body.data.columnId,
      board: { userId },
    },
    include: { cards: true },
  })

  if (!column) {
    throw createError({ statusCode: 403, statusMessage: 'Колонка не найдена' })
  }

  const card = await prisma.card.create({
    data: {
      title: body.data.title.trim(),
      description: body.data.description?.trim() || null,
      priority: body.data.priority,
      columnId: column.id,
      position: column.cards.length,
    },
  })

  return card
})
