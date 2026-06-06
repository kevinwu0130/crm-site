export async function onRequestGet({ env }) {
  const user = env.__user
  if (!user) return Response.json({ error: '未登入' }, { status: 401 })

  const [
    { n: totalCustomers },
    { n: totalOpportunities },
    { total: totalAmount },
    { n: wonCount },
    { n: pendingTasks },
    { n: overdueTasks },
    statusRows,
    recentCustomers,
    recentContacts,
  ] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) as n FROM customers').first(),
    env.DB.prepare('SELECT COUNT(*) as n FROM opportunities').first(),
    env.DB.prepare("SELECT COALESCE(SUM(amount),0) as total FROM opportunities WHERE status='won'").first(),
    env.DB.prepare("SELECT COUNT(*) as n FROM opportunities WHERE status='won'").first(),
    env.DB.prepare("SELECT COUNT(*) as n FROM tasks WHERE status='pending'").first(),
    env.DB.prepare("SELECT COUNT(*) as n FROM tasks WHERE status='pending' AND due_date < date('now')").first(),
    env.DB.prepare('SELECT status, COUNT(*) as n FROM customers GROUP BY status').all(),
    env.DB.prepare('SELECT id, name, company, status, created_at FROM customers ORDER BY created_at DESC LIMIT 5').all(),
    env.DB.prepare('SELECT c.*, cu.name as customer_name FROM contacts c LEFT JOIN customers cu ON cu.id=c.customer_id ORDER BY c.contacted_at DESC LIMIT 5').all(),
  ])

  const customersByStatus = {}
  for (const row of statusRows.results) customersByStatus[row.status] = row.n

  return Response.json({
    totalCustomers,
    totalOpportunities,
    wonRevenue: totalAmount,
    wonCount,
    pendingTasks,
    overdueTasks,
    customersByStatus,
    recentCustomers: recentCustomers.results,
    recentContacts: recentContacts.results,
  })
}
