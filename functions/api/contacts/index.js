export async function onRequestGet({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const url = new URL(request.url)
  const customerId = url.searchParams.get('customer_id')
  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const limit = 20
  const offset = (page - 1) * limit

  let query = 'SELECT c.*, cu.name as customer_name, u.name as created_by_name FROM contacts c LEFT JOIN customers cu ON cu.id = c.customer_id LEFT JOIN users u ON u.id = c.created_by'
  const binds = []

  if (customerId) {
    query += ' WHERE c.customer_id = ?'
    binds.push(Number(customerId))
  }
  query += ' ORDER BY c.contacted_at DESC LIMIT ? OFFSET ?'
  binds.push(limit, offset)

  const { results } = await env.DB.prepare(query).bind(...binds).all()
  return Response.json({ results })
}

export async function onRequestPost({ env, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const { customer_id, type, content, contacted_at } = await request.json()
  if (!customer_id) return Response.json({ error: '請選擇客戶' }, { status: 400 })
  if (!content?.trim()) return Response.json({ error: '內容不能為空' }, { status: 400 })

  const result = await env.DB.prepare(
    'INSERT INTO contacts (customer_id, type, content, contacted_at, created_by) VALUES (?, ?, ?, ?, ?)'
  ).bind(
    Number(customer_id), type || 'note', content.trim(),
    contacted_at || new Date().toISOString().slice(0, 10), user.id
  ).run()

  return Response.json({ ok: true, id: result.meta.last_row_id }, { status: 201 })
}
