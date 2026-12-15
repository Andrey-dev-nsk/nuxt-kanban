import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email('Введите корректный Email'),
  password: z.string().min(1, 'Введите пароль'),
})

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, (data) => loginSchema.safeParse(data))

  if (!body.success) {
    throw createError({
      statusCode: 400,
      statusMessage: body.error.issues[0]?.message || 'Неверные данные',
    })
  }

  const { email, password } = body.data

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
  })

  // Проверяем существование пользователя и сверяем хеш пароля
  if (!user || !(await verifyPassword(user.passwordHash, password))) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Неверный Email или пароль',
    })
  }

  await setUserSession(event, {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  })

  return { ok: true, user: { id: user.id, email: user.email, name: user.name } }
})
