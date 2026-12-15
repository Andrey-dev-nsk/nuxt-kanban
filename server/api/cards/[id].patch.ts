import { z } from 'zod'

const updateCardSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  description: z.string().max(1000).nullable().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  columnId: z.number().optional(),
  position: z.number().int().min(0).optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = (session.user as { id: number }).id
  const id = Number(getRouterParam(event, 'id'))

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID карточки' })
  }

  const body = await readValidatedBody(event, (data) => updateCardSchema.safeParse(data))
  if (!body.success) {
    throw createError({ statusCode: 400, statusMessage: 'Неверные данные для обновления' })
  }

  // Проверяем, что карточка принадлежит текущему пользователю
  const existing = await prisma.card.findFirst({
    where: {
      id,
      column: { board: { userId } },
    },
  })

  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Карточка не найдена' })
  }

  const updated = await prisma.card.update({
    where: { id },
    data: body.data,
  })

  return updated
})
