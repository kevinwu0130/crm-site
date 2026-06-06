export async function onRequestGet({ env }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role !== 'admin') return Response.json({ error: '僅管理員可查看' }, { status: 403 })

  const { results } = await env.DB.prepare(
    'SELECT id, name, email, role, created_at FROM users ORDER BY id'
  ).all()
  return Response.json({ results })
}

export async function onRequestPost({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role !== 'admin') return Response.json({ error: '僅管理員可新增' }, { status: 403 })

  const { name, email, password, role } = await request.json()
  if (!name?.trim() || !email?.trim() || !password) return Response.json({ error: '請填寫所有欄位' }, { status: 400 })

  const exists = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email.trim()).first()
  if (exists) return Response.json({ error: '此 Email 已存在' }, { status: 409 })

  const result = await env.DB.prepare(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
  ).bind(name.trim(), email.trim(), password, role || 'staff').run()

  return Response.json({ ok: true, id: result.meta.last_row_id }, { status: 201 })
}
