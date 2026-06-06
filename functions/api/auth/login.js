export async function onRequestPost({ request, env }) {
  const { email, password } = await request.json()
  if (!email || !password) return Response.json({ error: '請填寫帳號密碼' }, { status: 400 })

  const user = await env.DB.prepare(
    'SELECT id, name, email, role FROM users WHERE email = ? AND password = ?'
  ).bind(email.trim(), password).first()

  if (!user) return Response.json({ error: '帳號或密碼錯誤' }, { status: 401 })

  // Simple token: base64(userId:role:timestamp)
  const token = btoa(`${user.id}:${user.role}:${Date.now()}`)
  return Response.json({ token, user })
}
