export async function onRequestPut({ env, params, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const { customer_id, title, due_date, assigned_to, notes, status } = await request.json()
  if (!title?.trim()) return Response.json({ error: '任務標題不能為空' }, { status: 400 })

  await env.DB.prepare(
    'UPDATE tasks SET customer_id=?, title=?, due_date=?, assigned_to=?, notes=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?'
  ).bind(
    customer_id ? Number(customer_id) : null,
    title.trim(), due_date || null,
    assigned_to ? Number(assigned_to) : user.id,
    notes || '', status || 'pending', Number(params.id)
  ).run()

  return Response.json({ ok: true })
}

export async function onRequestDelete({ env, params }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  await env.DB.prepare('DELETE FROM tasks WHERE id = ?').bind(Number(params.id)).run()
  return Response.json({ ok: true })
}
