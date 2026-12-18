import { z } from 'zod'

const registerSchema = z.object({
  name: z.string().min(2, 'Имя должно быть не короче 2 символов'),
  email: z.string().email('Введите корректный Email'),
  password: z.string().min(6, 'Пароль должен быть не короче 6 символов'),
})

export default defineEventHandler(async (event) => {
  // 1. Валидируем тело запроса через Zod
  const body = await readValidatedBody(event, (data) => registerSchema.safeParse(data))

  if (!body.success) {
    throw createError({
      statusCode: 400,
      statusMessage: body.error.issues[0]?.message || 'Ошибка валидации данных',
    })
  }

  const { name, email, password } = body.data

  // 2. Проверяем, не занят ли Email
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  })

  if (existingUser) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Пользователь с таким Email уже зарегистрирован',
    })
  }

  // 3. Хешируем пароль (никогда не храним пароли в открытом виде)
  const passwordHash = await hashPassword(password)

  // 4. Создаём пользователя и сразу генерируем для него стартовую доску с 3 колонками
  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      boards: {
        create: {
          title: 'Моя первая доска',
          columns: {
            create: [
              { title: 'To Do', position: 0 },
              { title: 'In Progress', position: 1 },
              { title: 'Done', position: 2 },
            ],
          },
        },
      },
    },
  })

  // 5. Записываем зашифрованную сессию в HTTP-only cookie
  await setUserSession(event, {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  })

  return { ok: true, user: { id: user.id, email: user.email, name: user.name } }
})
