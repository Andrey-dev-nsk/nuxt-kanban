export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = (session.user as { id: number }).id
  const id = Number(getRouterParam(event, 'id'))

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID колонки' })
  }

  // Удаляем колонку, только если она находится на доске текущего пользователя
  const deleted = await prisma.column.deleteMany({
    where: {
      id,
      board: { userId },
    },
  })

  if (deleted.count === 0) {
    throw createError({ statusCode: 404, statusMessage: 'Колонка не найдена' })
  }

  return { ok: true }
})
