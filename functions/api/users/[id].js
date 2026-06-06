export async function onRequestPut({ env, params, request }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role !== 'admin') return Response.json({ error: '僅管理員可修改' }, { status: 403 })

  const { name, email, password, role } = await request.json()
  if (!name?.trim() || !email?.trim()) return Response.json({ error: '請填寫必填欄位' }, { status: 400 })

  if (password) {
    await env.DB.prepare('UPDATE users SET name=?, email=?, password=?, role=? WHERE id=?')
      .bind(name.trim(), email.trim(), password, role || 'staff', Number(params.id)).run()
  } else {
    await env.DB.prepare('UPDATE users SET name=?, email=?, role=? WHERE id=?')
      .bind(name.trim(), email.trim(), role || 'staff', Number(params.id)).run()
  }

  return Response.json({ ok: true })
}

export async function onRequestDelete({ env, params }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })
  if (user.role !== 'admin') return Response.json({ error: '僅管理員可刪除' }, { status: 403 })
  if (Number(params.id) === user.id) return Response.json({ error: '不能刪除自己' }, { status: 400 })

  await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(Number(params.id)).run()
  return Response.json({ ok: true })
}
