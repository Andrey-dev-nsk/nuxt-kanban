import { z } from 'zod'

const createColumnSchema = z.object({
  boardId: z.number(),
  title: z.string().min(1, 'Введите название колонки').max(50),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = (session.user as { id: number }).id

  const body = await readValidatedBody(event, (data) => createColumnSchema.safeParse(data))
  if (!body.success) {
    throw createError({
      statusCode: 400,
      statusMessage: body.error.issues[0]?.message || 'Неверные данные колонки',
    })
  }

  // Проверяем, что доска принадлежит текущему пользователю
  const board = await prisma.board.findFirst({
    where: { id: body.data.boardId, userId },
    include: { columns: true },
  })

  if (!board) {
    throw createError({ statusCode: 403, statusMessage: 'Нет доступа к доске' })
  }

  const column = await prisma.column.create({
    data: {
      title: body.data.title.trim(),
      boardId: board.id,
      position: board.columns.length,
    },
    include: { cards: true },
  })

  return column
})
