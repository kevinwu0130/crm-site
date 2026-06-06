import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'

const statusLabel = { prospect: '潛在客戶', active: '活躍客戶', inactive: '非活躍', lost: '流失客戶' }
const statusBadge = { prospect: 'badge-blue', active: 'badge-green', inactive: 'badge-gray', lost: 'badge-red' }
const contactType = { call: '電話', email: 'Email', meeting: '會議', note: '備忘' }

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/dashboard').then(setData).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-body"><div className="text-muted">載入中...</div></div>
  if (!data) return null

  return (
    <>
      <div className="topbar"><h1>儀表板</h1></div>
      <div className="page-body">
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value">{data.totalCustomers}</div>
            <div className="stat-label">總客戶數</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{data.totalOpportunities}</div>
            <div className="stat-label">商機總數</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">NT${Number(data.wonRevenue || 0).toLocaleString()}</div>
            <div className="stat-label">成交金額</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: data.overdueTasks > 0 ? 'var(--danger)' : undefined }}>
              {data.pendingTasks}
            </div>
            <div className="stat-label">待辦任務 {data.overdueTasks > 0 && `(${data.overdueTasks} 已逾期)`}</div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="card">
            <div className="card-title">最新客戶</div>
            {data.recentCustomers.length === 0
              ? <div className="empty-state">尚無客戶資料</div>
              : <table>
                  <tbody>
                    {data.recentCustomers.map(c => (
                      <tr key={c.id}>
                        <td><Link to={`/customers/${c.id}`}>{c.name}</Link></td>
                        <td className="text-muted">{c.company}</td>
                        <td><span className={`badge ${statusBadge[c.status] || 'badge-gray'}`}>{statusLabel[c.status] || c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            }
          </div>

          <div className="card">
            <div className="card-title">客戶狀態分佈</div>
            {Object.entries(statusLabel).map(([key, label]) => {
              const count = data.customersByStatus[key] || 0
              const pct = data.totalCustomers ? Math.round(count / data.totalCustomers * 100) : 0
              return (
                <div key={key} className="mb-2">
                  <div className="flex-between text-small mb-2">
                    <span>{label}</span>
                    <span>{count} ({pct}%)</span>
                  </div>
                  <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4 }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--primary)', borderRadius: 4 }} />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="card">
            <div className="card-title">最近聯絡記錄</div>
            {data.recentContacts.length === 0
              ? <div className="empty-state">尚無聯絡記錄</div>
              : data.recentContacts.map(c => (
                <div key={c.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10, marginBottom: 10 }}>
                  <div className="flex-between">
                    <Link to={`/customers/${c.customer_id}`} style={{ fontWeight: 500 }}>{c.customer_name}</Link>
                    <span className="badge badge-gray">{contactType[c.type] || c.type}</span>
                  </div>
                  <div className="text-muted text-small mt-2">{c.content?.slice(0, 60)}{c.content?.length > 60 ? '...' : ''}</div>
                  <div className="text-small text-muted">{c.contacted_at}</div>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </>
  )
}
