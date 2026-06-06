import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'
import Modal from '../components/Modal'

const typeLabel = { call: '電話', email: 'Email', meeting: '會議', note: '備忘' }
const typeBadge = { call: 'badge-blue', email: 'badge-purple', meeting: 'badge-green', note: 'badge-gray' }

export default function Contacts() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState({ customer_id: '', type: 'call', content: '', contacted_at: new Date().toISOString().slice(0, 10) })
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    api.get('/api/contacts').then(r => setData(r.results)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
    api.get('/api/customers?page=1').then(r => setCustomers(r.results))
  }, [load])

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/api/contacts', form)
      setShowModal(false)
      load()
    } catch (err) { setError(err.message) }
  }

  return (
    <>
      <div className="topbar">
        <h1>聯絡記錄</h1>
        <button className="btn btn-primary" onClick={() => { setError(''); setShowModal(true) }}>+ 新增記錄</button>
      </div>
      <div className="page-body">
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>客戶</th><th>類型</th><th>內容</th><th>日期</th><th>記錄人</th></tr>
              </thead>
              <tbody>
                {loading
                  ? <tr><td colSpan={5} className="text-muted" style={{ textAlign: 'center', padding: 24 }}>載入中...</td></tr>
                  : data.length === 0
                    ? <tr><td colSpan={5}><div className="empty-state">尚無聯絡記錄</div></td></tr>
                    : data.map(c => (
                      <tr key={c.id}>
                        <td><Link to={`/customers/${c.customer_id}`}>{c.customer_name}</Link></td>
                        <td><span className={`badge ${typeBadge[c.type] || 'badge-gray'}`}>{typeLabel[c.type] || c.type}</span></td>
                        <td style={{ maxWidth: 300 }}>{c.content?.slice(0, 80)}{c.content?.length > 80 ? '...' : ''}</td>
                        <td className="text-muted">{c.contacted_at}</td>
                        <td className="text-muted">{c.created_by_name}</td>
                      </tr>
                    ))
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <Modal title="新增聯絡記錄" onClose={() => setShowModal(false)} footer={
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
            <div className="form-row">
              <div className="form-group">
                <label>類型</label>
                <select className="form-control" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  <option value="call">電話</option>
                  <option value="email">Email</option>
                  <option value="meeting">會議</option>
                  <option value="note">備忘</option>
                </select>
              </div>
              <div className="form-group">
                <label>日期</label>
                <input type="date" className="form-control" value={form.contacted_at} onChange={e => setForm(f => ({ ...f, contacted_at: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label>內容 *</label>
              <textarea className="form-control" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} required rows={4} />
            </div>
            {error && <div className="form-error">{error}</div>}
          </form>
        </Modal>
      )}
    </>
  )
}
