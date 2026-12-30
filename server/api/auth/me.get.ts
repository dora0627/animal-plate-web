export default defineEventHandler((event) => ({ user: currentUser(event) }))
