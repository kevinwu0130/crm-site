import { useState, useEffect } from 'react'
import { api } from '../utils/api'

export default function Reports() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/dashboard').then(setData).finally(() => setLoading(false))
  }, [])

  if (loading) return <><div className="topbar"><h1>報表統計</h1></div><div className="page-body"><div className="text-muted">載入中...</div></div></>
  if (!data) return null

  const statusRows = [
    { label: '潛在客戶', key: 'prospect', color: '#2563eb' },
    { label: '活躍客戶', key: 'active', color: '#16a34a' },
    { label: '非活躍', key: 'inactive', color: '#64748b' },
    { label: '流失客戶', key: 'lost', color: '#dc2626' },
  ]

  const winRate = data.totalOpportunities ? Math.round(data.wonCount / data.totalOpportunities * 100) : 0

  return (
    <>
      <div className="topbar"><h1>報表統計</h1></div>
      <div className="page-body">
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value">{data.totalCustomers}</div>
            <div className="stat-label">客戶總數</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{data.totalOpportunities}</div>
            <div className="stat-label">商機總數</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--success)' }}>{winRate}%</div>
            <div className="stat-label">成交率</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">NT${Number(data.wonRevenue || 0).toLocaleString()}</div>
            <div className="stat-label">成交總金額</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{data.pendingTasks}</div>
            <div className="stat-label">待辦任務</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: data.overdueTasks > 0 ? 'var(--danger)' : undefined }}>{data.overdueTasks}</div>
            <div className="stat-label">逾期任務</div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="card">
            <div className="card-title">客戶狀態分析</div>
            <table>
              <thead><tr><th>狀態</th><th>數量</th><th>佔比</th></tr></thead>
              <tbody>
                {statusRows.map(row => {
                  const count = data.customersByStatus[row.key] || 0
                  const pct = data.totalCustomers ? (count / data.totalCustomers * 100).toFixed(1) : 0
                  return (
                    <tr key={row.key}>
                      <td><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: row.color, marginRight: 8 }} />{row.label}</td>
                      <td>{count}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, height: 6, background: '#e2e8f0', borderRadius: 3 }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: row.color, borderRadius: 3 }} />
                          </div>
                          <span className="text-small">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="card">
            <div className="card-title">商機成效</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div className="flex-between text-small mb-2">
                  <span>成交率</span>
                  <span style={{ fontWeight: 600, color: 'var(--success)' }}>{winRate}%</span>
                </div>
                <div style={{ height: 12, background: '#e2e8f0', borderRadius: 6 }}>
                  <div style={{ width: `${winRate}%`, height: '100%', background: 'var(--success)', borderRadius: 6 }} />
                </div>
              </div>
              <div className="flex-between" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <span className="text-muted">成交筆數</span>
                <span style={{ fontWeight: 600 }}>{data.wonCount} 筆</span>
              </div>
              <div className="flex-between" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <span className="text-muted">成交金額</span>
                <span style={{ fontWeight: 600, color: 'var(--success)' }}>NT${Number(data.wonRevenue || 0).toLocaleString()}</span>
              </div>
              {data.wonCount > 0 && (
                <div className="flex-between" style={{ padding: '12px 0' }}>
                  <span className="text-muted">平均成交金額</span>
                  <span style={{ fontWeight: 600 }}>NT${Math.round(data.wonRevenue / data.wonCount).toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
