import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'
import { useAuthCtx } from '../App'
import Modal from '../components/Modal'

const statusLabel = { prospect: '潛在客戶', active: '活躍客戶', inactive: '非活躍', lost: '流失客戶' }
const statusBadge = { prospect: 'badge-blue', active: 'badge-green', inactive: 'badge-gray', lost: 'badge-red' }

const emptyForm = { name: '', company: '', phone: '', email: '', address: '', status: 'prospect', notes: '' }

export default function Customers() {
  const { user } = useAuthCtx()
  const [data, setData] = useState({ results: [], total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    const qs = new URLSearchParams({ page })
    if (search) qs.set('q', search)
    api.get(`/api/customers?${qs}`).then(setData).finally(() => setLoading(false))
  }, [page, search])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setForm(emptyForm)
    setError('')
    setShowModal(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await api.post('/api/customers', form)
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const totalPages = Math.ceil(data.total / 20)
  const canEdit = user?.role !== 'staff'

  return (
    <>
      <div className="topbar">
        <h1>客戶管理</h1>
        {canEdit && <button className="btn btn-primary" onClick={openCreate}>+ 新增客戶</button>}
      </div>
      <div className="page-body">
        <div className="card">
          <div className="toolbar">
            <input className="search-input" placeholder="搜尋客戶名稱、公司、電話..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { setSearch(searchInput); setPage(1) } }}
            />
            <button className="btn btn-secondary" onClick={() => { setSearch(searchInput); setPage(1) }}>搜尋</button>
            {search && <button className="btn btn-ghost" onClick={() => { setSearch(''); setSearchInput(''); setPage(1) }}>清除</button>}
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>姓名</th><th>公司</th><th>電話</th><th>Email</th><th>狀態</th><th>建立時間</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="text-muted" style={{ textAlign: 'center', padding: 24 }}>載入中...</td></tr>
                ) : data.results.length === 0 ? (
                  <tr><td colSpan={6}><div className="empty-state">沒有客戶資料</div></td></tr>
                ) : data.results.map(c => (
                  <tr key={c.id}>
                    <td><Link to={`/customers/${c.id}`}>{c.name}</Link></td>
                    <td>{c.company}</td>
                    <td>{c.phone}</td>
                    <td>{c.email}</td>
                    <td><span className={`badge ${statusBadge[c.status] || 'badge-gray'}`}>{statusLabel[c.status] || c.status}</span></td>
                    <td className="text-muted text-small">{c.created_at?.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn${p === page ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button className="page-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>›</button>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title="新增客戶" onClose={() => setShowModal(false)} footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? '儲存中...' : '儲存'}</button>
          </>
        }>
          <CustomerForm form={form} setForm={setForm} error={error} onSubmit={handleSave} />
        </Modal>
      )}
    </>
  )
}

export function CustomerForm({ form, setForm, error, onSubmit }) {
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  return (
    <form onSubmit={onSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>姓名 *</label>
          <input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} required />
        </div>
        <div className="form-group">
          <label>公司</label>
          <input className="form-control" value={form.company} onChange={e => set('company', e.target.value)} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>電話</label>
          <input className="form-control" value={form.phone} onChange={e => set('phone', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>地址</label>
        <input className="form-control" value={form.address} onChange={e => set('address', e.target.value)} />
      </div>
      <div className="form-group">
        <label>狀態</label>
        <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
          <option value="prospect">潛在客戶</option>
          <option value="active">活躍客戶</option>
          <option value="inactive">非活躍</option>
          <option value="lost">流失客戶</option>
        </select>
      </div>
      <div className="form-group">
        <label>備註</label>
        <textarea className="form-control" value={form.notes} onChange={e => set('notes', e.target.value)} />
      </div>
      {error && <div className="form-error">{error}</div>}
    </form>
  )
}
