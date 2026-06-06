export async function onRequestGet({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const url = new URL(request.url)
  const search = url.searchParams.get('q') || ''
  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const limit = 20
  const offset = (page - 1) * limit

  let query, countQuery, args

  if (search) {
    const like = `%${search}%`
    query = 'SELECT * FROM customers WHERE name LIKE ? OR company LIKE ? OR phone LIKE ? OR email LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
    countQuery = 'SELECT COUNT(*) as n FROM customers WHERE name LIKE ? OR company LIKE ? OR phone LIKE ? OR email LIKE ?'
    const { results } = await env.DB.prepare(query).bind(like, like, like, like, limit, offset).all()
    const { n } = await env.DB.prepare(countQuery).bind(like, like, like, like).first()
    return Response.json({ results, total: n, page, limit })
  } else {
    const { results } = await env.DB.prepare(
      'SELECT * FROM customers ORDER BY created_at DESC LIMIT ? OFFSET ?'
    ).bind(limit, offset).all()
    const { n } = await env.DB.prepare('SELECT COUNT(*) as n FROM customers').first()
    return Response.json({ results, total: n, page, limit })
  }
}

export async function onRequestPost({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role === 'staff') return Response.json({ error: '權限不足' }, { status: 403 })

  const { name, company, phone, email, address, status, notes, assigned_to } = await request.json()
  if (!name?.trim()) return Response.json({ error: '客戶名稱不能為空' }, { status: 400 })

  const result = await env.DB.prepare(
    'INSERT INTO customers (name, company, phone, email, address, status, notes, assigned_to, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(
    name.trim(), company || '', phone || '', email || '', address || '',
    status || 'prospect', notes || '',
    assigned_to || user.id, user.id
  ).run()

  return Response.json({ ok: true, id: result.meta.last_row_id }, { status: 201 })
}
