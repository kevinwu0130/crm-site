export async function onRequestPut({ env, params, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const { type, content, contacted_at } = await request.json()
  if (!content?.trim()) return Response.json({ error: '內容不能為空' }, { status: 400 })

  await env.DB.prepare(
    'UPDATE contacts SET type=?, content=?, contacted_at=? WHERE id=?'
  ).bind(type || 'note', content.trim(), contacted_at, Number(params.id)).run()

  return Response.json({ ok: true })
}

export async function onRequestDelete({ env, params }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role === 'staff') return Response.json({ error: '權限不足' }, { status: 403 })

  await env.DB.prepare('DELETE FROM contacts WHERE id = ?').bind(Number(params.id)).run()
  return Response.json({ ok: true })
}
