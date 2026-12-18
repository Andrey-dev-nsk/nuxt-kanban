export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = (session.user as { id: number }).id
  const id = Number(getRouterParam(event, 'id'))

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID карточки' })
  }

  const deleted = await prisma.card.deleteMany({
    where: {
      id,
      column: { board: { userId } },
    },
  })

  if (deleted.count === 0) {
    throw createError({ statusCode: 404, statusMessage: 'Карточка не найдена' })
  }

  return { ok: true }
})
