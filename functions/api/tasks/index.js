export async function onRequestGet({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const url = new URL(request.url)
  const customerId = url.searchParams.get('customer_id')
  const status = url.searchParams.get('status')
  const mine = url.searchParams.get('mine') === '1'

  let where = []
  let binds = []

  if (customerId) { where.push('t.customer_id = ?'); binds.push(Number(customerId)) }
  if (status) { where.push('t.status = ?'); binds.push(status) }
  if (mine) { where.push('t.assigned_to = ?'); binds.push(user.id) }

  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : ''

  const { results } = await env.DB.prepare(
    `SELECT t.*, cu.name as customer_name, u.name as assigned_to_name FROM tasks t LEFT JOIN customers cu ON cu.id = t.customer_id LEFT JOIN users u ON u.id = t.assigned_to ${whereClause} ORDER BY t.due_date ASC`
  ).bind(...binds).all()

  return Response.json({ results })
}

export async function onRequestPost({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const { customer_id, title, due_date, assigned_to, notes } = await request.json()
  if (!title?.trim()) return Response.json({ error: '任務標題不能為空' }, { status: 400 })

  const result = await env.DB.prepare(
    'INSERT INTO tasks (customer_id, title, due_date, assigned_to, notes, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(
    customer_id ? Number(customer_id) : null,
    title.trim(), due_date || null,
    assigned_to ? Number(assigned_to) : user.id,
    notes || '', 'pending', user.id
  ).run()

  return Response.json({ ok: true, id: result.meta.last_row_id }, { status: 201 })
}
