// Shared auth helper - attached to request for downstream handlers
async function parseToken(token, env) {
  if (!token) return null
  try {
    const decoded = atob(token)
    const [userId, role] = decoded.split(':')
    if (!userId || !role) return null
    const user = await env.DB.prepare('SELECT id, name, email, role FROM users WHERE id = ?')
      .bind(Number(userId)).first()
    if (!user) return null
    return user
  } catch {
    return null
  }
}

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url)
  // Public routes
  if (url.pathname === '/api/auth/login') return next()

  // Extract token
  const auth = request.headers.get('Authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  const user = await parseToken(token, env)

  // Attach user to env so handlers can read it
  env.__user = user || null

  return next()
}
