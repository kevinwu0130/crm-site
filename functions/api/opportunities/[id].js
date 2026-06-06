export async function onRequestPut({ env, params, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role === 'staff') return Response.json({ error: '權限不足' }, { status: 403 })

  const { customer_id, title, amount, status, expected_close, notes } = await request.json()
  if (!title?.trim()) return Response.json({ error: '商機標題不能為空' }, { status: 400 })

  await env.DB.prepare(
    'UPDATE opportunities SET customer_id=?, title=?, amount=?, status=?, expected_close=?, notes=?, updated_at=CURRENT_TIMESTAMP WHERE id=?'
  ).bind(
    Number(customer_id), title.trim(), Number(amount || 0),
    status || 'new', expected_close || null, notes || '', Number(params.id)
  ).run()

  return Response.json({ ok: true })
}

export async function onRequestDelete({ env, params }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role !== 'admin') return Response.json({ error: '僅管理員可刪除' }, { status: 403 })

  await env.DB.prepare('DELETE FROM opportunities WHERE id = ?').bind(Number(params.id)).run()
  return Response.json({ ok: true })
}
