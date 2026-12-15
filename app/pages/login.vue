<script setup lang="ts">
const { loggedIn, fetch: refreshSession } = useUserSession()

if (loggedIn.value) {
  await navigateTo('/')
}

const isRegisterMode = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

const form = reactive({
  name: '',
  email: '',
  password: '',
})

async function handleSubmit() {
  if (isLoading.value) return
  isLoading.value = true
  errorMessage.value = ''

  try {
    const endpoint = isRegisterMode.value ? '/api/auth/register' : '/api/auth/login'
    const payload = isRegisterMode.value
      ? { name: form.name, email: form.email, password: form.password }
      : { email: form.email, password: form.password }

    await $fetch(endpoint, {
      method: 'POST',
      body: payload,
    })

    await refreshSession()
    await navigateTo('/')
  } catch (err: any) {
    errorMessage.value = err?.data?.statusMessage || 'Ошибка авторизации'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-100 px-4">
    <div class="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div class="mb-6 text-center">
        <span class="inline-block rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
          Nuxt Kanban
        </span>
        <h1 class="mt-3 text-2xl font-bold text-slate-900">
          {{ isRegisterMode ? 'Создать аккаунт' : 'Вход в рабочее пространство' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          {{ isRegisterMode ? 'Мы сразу создадим вашу первую доску' : 'Введите email и пароль для доступа к задачам' }}
        </p>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div
          v-if="errorMessage"
          class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          {{ errorMessage }}
        </div>

        <div v-if="isRegisterMode">
          <label class="mb-1 block text-xs font-medium text-slate-700">Ваше имя</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="Андрей"
            class="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div>
          <label class="mb-1 block text-xs font-medium text-slate-700">Email</label>
          <input
            v-model="form.email"
            type="email"
            required
            placeholder="you@example.com"
            class="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div>
          <label class="mb-1 block text-xs font-medium text-slate-700">Пароль</label>
          <input
            v-model="form.password"
            type="password"
            required
            placeholder="Минимум 6 символов"
            class="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
        >
          {{ isLoading ? 'Подождите...' : isRegisterMode ? 'Зарегистрироваться' : 'Войти' }}
        </button>
      </form>

      <div class="mt-6 text-center text-xs text-slate-500">
        {{ isRegisterMode ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?' }}
        <button
          type="button"
          class="ml-1 font-semibold text-indigo-600 hover:underline"
          @click="isRegisterMode = !isRegisterMode; errorMessage = ''"
        >
          {{ isRegisterMode ? 'Войти' : 'Зарегистрироваться' }}
        </button>
      </div>
    </div>
  </div>
</template>
