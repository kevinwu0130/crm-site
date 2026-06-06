export async function onRequestGet({ env, params }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const customer = await env.DB.prepare('SELECT * FROM customers WHERE id = ?')
    .bind(Number(params.id)).first()
  if (!customer) return Response.json({ error: '找不到客戶' }, { status: 404 })

  const { results: contacts } = await env.DB.prepare(
    'SELECT c.*, u.name as created_by_name FROM contacts c LEFT JOIN users u ON u.id = c.created_by WHERE c.customer_id = ? ORDER BY c.contacted_at DESC'
  ).bind(customer.id).all()

  const { results: opportunities } = await env.DB.prepare(
    'SELECT * FROM opportunities WHERE customer_id = ? ORDER BY created_at DESC'
  ).bind(customer.id).all()

  const { results: tasks } = await env.DB.prepare(
    'SELECT t.*, u.name as assigned_to_name FROM tasks t LEFT JOIN users u ON u.id = t.assigned_to WHERE t.customer_id = ? ORDER BY due_date ASC'
  ).bind(customer.id).all()

  return Response.json({ ...customer, contacts, opportunities, tasks })
}

export async function onRequestPut({ env, params, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role === 'staff') return Response.json({ error: '權限不足' }, { status: 403 })

  const { name, company, phone, email, address, status, notes, assigned_to } = await request.json()
  if (!name?.trim()) return Response.json({ error: '客戶名稱不能為空' }, { status: 400 })

  await env.DB.prepare(
    'UPDATE customers SET name=?, company=?, phone=?, email=?, address=?, status=?, notes=?, assigned_to=?, updated_at=CURRENT_TIMESTAMP WHERE id=?'
  ).bind(
    name.trim(), company || '', phone || '', email || '', address || '',
    status || 'prospect', notes || '', assigned_to || user.id, Number(params.id)
  ).run()

  return Response.json({ ok: true })
}

export async function onRequestDelete({ env, params }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role !== 'admin') return Response.json({ error: '僅管理員可刪除' }, { status: 403 })

  await env.DB.prepare('DELETE FROM customers WHERE id = ?').bind(Number(params.id)).run()
  return Response.json({ ok: true })
}
