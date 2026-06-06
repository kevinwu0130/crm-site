import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'
import { useAuthCtx } from '../App'
import Modal from '../components/Modal'

const statusLabel = { new: '新商機', negotiating: '洽談中', won: '成交', lost: '失單' }
const statusBadge = { new: 'badge-blue', negotiating: 'badge-yellow', won: 'badge-green', lost: 'badge-red' }

export default function Opportunities() {
  const { user } = useAuthCtx()
  const [data, setData] = useState({ results: [], total: 0 })
  const [filterStatus, setFilterStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState({ customer_id: '', title: '', amount: '', status: 'new', expected_close: '', notes: '' })
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    const qs = filterStatus ? `?status=${filterStatus}` : ''
    api.get(`/api/opportunities${qs}`).then(setData).finally(() => setLoading(false))
  }, [filterStatus])

  useEffect(() => {
    load()
    api.get('/api/customers?page=1').then(r => setCustomers(r.results))
  }, [load])

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/api/opportunities', form)
      setShowModal(false); load()
    } catch (err) { setError(err.message) }
  }

  async function handleStatusChange(opp, status) {
    await api.put(`/api/opportunities/${opp.id}`, { ...opp, status })
    load()
  }

  const canEdit = user?.role !== 'staff'
  const totalValue = data.results.reduce((s, o) => s + Number(o.amount || 0), 0)
  const wonValue = data.results.filter(o => o.status === 'won').reduce((s, o) => s + Number(o.amount || 0), 0)

  return (
    <>
      <div className="topbar">
        <h1>商機追蹤</h1>
        {canEdit && <button className="btn btn-primary" onClick={() => { setError(''); setShowModal(true) }}>+ 新增商機</button>}
      </div>
      <div className="page-body">
        <div className="stat-grid" style={{ marginBottom: 20 }}>
          <div className="stat-card">
            <div className="stat-value">{data.total}</div>
            <div className="stat-label">商機總數</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">NT${totalValue.toLocaleString()}</div>
            <div className="stat-label">總金額</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--success)' }}>NT${wonValue.toLocaleString()}</div>
            <div className="stat-label">成交金額</div>
          </div>
        </div>

        <div className="card">
          <div className="toolbar">
            <label>狀態篩選：</label>
            <select className="form-control" style={{ width: 'auto' }} value={filterStatus} onChange={e => { setFilterStatus(e.target.value) }}>
              <option value="">全部</option>
              <option value="new">新商機</option>
              <option value="negotiating">洽談中</option>
              <option value="won">成交</option>
              <option value="lost">失單</option>
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>標題</th><th>客戶</th><th>金額</th><th>狀態</th><th>預計成交</th>{canEdit && <th>更新狀態</th>}</tr>
              </thead>
              <tbody>
                {loading
                  ? <tr><td colSpan={6} className="text-muted" style={{ textAlign: 'center', padding: 24 }}>載入中...</td></tr>
                  : data.results.length === 0
                    ? <tr><td colSpan={6}><div className="empty-state">沒有商機資料</div></td></tr>
                    : data.results.map(o => (
                      <tr key={o.id}>
                        <td>{o.title}</td>
                        <td><Link to={`/customers/${o.customer_id}`}>{o.customer_name}</Link></td>
                        <td>NT${Number(o.amount).toLocaleString()}</td>
                        <td><span className={`badge ${statusBadge[o.status] || 'badge-gray'}`}>{statusLabel[o.status] || o.status}</span></td>
                        <td className="text-muted">{o.expected_close || '—'}</td>
                        {canEdit && <td>
                          <select className="form-control" style={{ width: 'auto', fontSize: 12 }} value={o.status} onChange={e => handleStatusChange(o, e.target.value)}>
                            <option value="new">新商機</option>
                            <option value="negotiating">洽談中</option>
                            <option value="won">成交</option>
                            <option value="lost">失單</option>
                          </select>
                        </td>}
                      </tr>
                    ))
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <Modal title="新增商機" onClose={() => setShowModal(false)} footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleSave}>儲存</button>
          </>
        }>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>客戶 *</label>
              <select className="form-control" value={form.customer_id} onChange={e => setForm(f => ({ ...f, customer_id: e.target.value }))} required>
                <option value="">請選擇客戶</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>商機標題 *</label>
              <input className="form-control" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>金額 (NT$)</label>
                <input type="number" className="form-control" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>狀態</label>
                <select className="form-control" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="new">新商機</option>
                  <option value="negotiating">洽談中</option>
                  <option value="won">成交</option>
                  <option value="lost">失單</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>預計成交日</label>
              <input type="date" className="form-control" value={form.expected_close} onChange={e => setForm(f => ({ ...f, expected_close: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>備註</label>
              <textarea className="form-control" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            {error && <div className="form-error">{error}</div>}
          </form>
        </Modal>
      )}
    </>
  )
}
