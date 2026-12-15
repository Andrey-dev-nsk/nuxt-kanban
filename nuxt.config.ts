// https://nuxt.com
export default defineNuxtConfig({
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    'nuxt-auth-utils'
  ],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true }
})
