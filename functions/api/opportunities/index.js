export async function onRequestGet({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const url = new URL(request.url)
  const customerId = url.searchParams.get('customer_id')
  const status = url.searchParams.get('status')
  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const limit = 20
  const offset = (page - 1) * limit

  let where = []
  let binds = []

  if (customerId) { where.push('o.customer_id = ?'); binds.push(Number(customerId)) }
  if (status) { where.push('o.status = ?'); binds.push(status) }

  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : ''

  const { results } = await env.DB.prepare(
    `SELECT o.*, cu.name as customer_name FROM opportunities o LEFT JOIN customers cu ON cu.id = o.customer_id ${whereClause} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`
  ).bind(...binds, limit, offset).all()

  const { n } = await env.DB.prepare(
    `SELECT COUNT(*) as n FROM opportunities o ${whereClause}`
  ).bind(...binds).first()

  return Response.json({ results, total: n, page, limit })
}

export async function onRequestPost({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role === 'staff') return Response.json({ error: '權限不足' }, { status: 403 })

  const { customer_id, title, amount, status, expected_close, notes } = await request.json()
  if (!customer_id) return Response.json({ error: '請選擇客戶' }, { status: 400 })
  if (!title?.trim()) return Response.json({ error: '商機標題不能為空' }, { status: 400 })

  const result = await env.DB.prepare(
    'INSERT INTO opportunities (customer_id, title, amount, status, expected_close, notes, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(
    Number(customer_id), title.trim(), Number(amount || 0),
    status || 'new', expected_close || null, notes || '', user.id
  ).run()

  return Response.json({ ok: true, id: result.meta.last_row_id }, { status: 201 })
}
