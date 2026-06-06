import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { api } from '../utils/api'
import { useAuthCtx } from '../App'
import Modal from '../components/Modal'
import { CustomerForm } from './Customers'

const statusLabel = { prospect: '潛在客戶', active: '活躍客戶', inactive: '非活躍', lost: '流失客戶' }
const statusBadge = { prospect: 'badge-blue', active: 'badge-green', inactive: 'badge-gray', lost: 'badge-red' }
const oppStatusLabel = { new: '新商機', negotiating: '洽談中', won: '成交', lost: '失單' }
const oppStatusBadge = { new: 'badge-blue', negotiating: 'badge-yellow', won: 'badge-green', lost: 'badge-red' }
const contactTypeLabel = { call: '電話', email: 'Email', meeting: '會議', note: '備忘' }

export default function CustomerDetail() {
  const { id } = useParams()
  const { user } = useAuthCtx()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('contacts')

  // Edit modals
  const [showEdit, setShowEdit] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [editError, setEditError] = useState('')
  const [editSaving, setEditSaving] = useState(false)

  // Contact modal
  const [showContact, setShowContact] = useState(false)
  const [contactForm, setContactForm] = useState({ type: 'call', content: '', contacted_at: new Date().toISOString().slice(0, 10) })
  const [contactError, setContactError] = useState('')

  // Opportunity modal
  const [showOpp, setShowOpp] = useState(false)
  const [oppForm, setOppForm] = useState({ title: '', amount: '', status: 'new', expected_close: '', notes: '' })
  const [oppError, setOppError] = useState('')

  // Task modal
  const [showTask, setShowTask] = useState(false)
  const [taskForm, setTaskForm] = useState({ title: '', due_date: '', notes: '' })
  const [taskError, setTaskError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    api.get(`/api/customers/${id}`).then(setData).catch(() => navigate('/customers')).finally(() => setLoading(false))
  }, [id])

  useEffect(() => { load() }, [load])

  function openEdit() {
    setEditForm({ name: data.name, company: data.company || '', phone: data.phone || '', email: data.email || '', address: data.address || '', status: data.status, notes: data.notes || '' })
    setEditError('')
    setShowEdit(true)
  }

  async function handleEdit(e) {
    e.preventDefault()
    setEditError(''); setEditSaving(true)
    try {
      await api.put(`/api/customers/${id}`, editForm)
      setShowEdit(false); load()
    } catch (err) { setEditError(err.message) } finally { setEditSaving(false) }
  }

  async function handleDelete() {
    if (!confirm(`確定要刪除客戶「${data.name}」嗎？`)) return
    await api.delete(`/api/customers/${id}`)
    navigate('/customers')
  }

  async function addContact(e) {
    e.preventDefault()
    setContactError('')
    try {
      await api.post('/api/contacts', { ...contactForm, customer_id: id })
      setShowContact(false); load()
    } catch (err) { setContactError(err.message) }
  }

  async function deleteContact(cid) {
    if (!confirm('確定刪除此聯絡記錄？')) return
    await api.delete(`/api/contacts/${cid}`)
    load()
  }

  async function addOpp(e) {
    e.preventDefault()
    setOppError('')
    try {
      await api.post('/api/opportunities', { ...oppForm, customer_id: id })
      setShowOpp(false); load()
    } catch (err) { setOppError(err.message) }
  }

  async function updateOppStatus(oid, status) {
    const opp = data.opportunities.find(o => o.id === oid)
    await api.put(`/api/opportunities/${oid}`, { ...opp, status })
    load()
  }

  async function addTask(e) {
    e.preventDefault()
    setTaskError('')
    try {
      await api.post('/api/tasks', { ...taskForm, customer_id: id })
      setShowTask(false); load()
    } catch (err) { setTaskError(err.message) }
  }

  async function toggleTask(tid, currentStatus) {
    const task = data.tasks.find(t => t.id === tid)
    await api.put(`/api/tasks/${tid}`, { ...task, status: currentStatus === 'done' ? 'pending' : 'done' })
    load()
  }

  if (loading) return <div className="page-body"><div className="text-muted">載入中...</div></div>
  if (!data) return null

  const canEdit = user?.role !== 'staff'
  const canDelete = user?.role === 'admin'

  return (
    <>
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/customers" className="text-muted">← 返回</Link>
          <h1>{data.name}</h1>
          <span className={`badge ${statusBadge[data.status] || 'badge-gray'}`}>{statusLabel[data.status] || data.status}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {canEdit && <button className="btn btn-secondary btn-sm" onClick={openEdit}>編輯</button>}
          {canDelete && <button className="btn btn-danger btn-sm" onClick={handleDelete}>刪除</button>}
        </div>
      </div>

      <div className="page-body">
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="detail-grid">
            <div className="detail-item"><label>公司</label><span>{data.company || '—'}</span></div>
            <div className="detail-item"><label>電話</label><span>{data.phone || '—'}</span></div>
            <div className="detail-item"><label>Email</label><span>{data.email || '—'}</span></div>
            <div className="detail-item"><label>地址</label><span>{data.address || '—'}</span></div>
            <div className="detail-item"><label>建立時間</label><span>{data.created_at?.slice(0, 10)}</span></div>
          </div>
          {data.notes && <div className="mt-2"><label className="text-muted text-small">備註</label><div>{data.notes}</div></div>}
        </div>

        <div className="tabs">
          {[['contacts', '聯絡記錄'], ['opportunities', '商機'], ['tasks', '任務']].map(([key, label]) => (
            <button key={key} className={`tab${tab === key ? ' active' : ''}`} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'contacts' && (
          <div className="card">
            <div className="flex-between mb-2">
              <span className="card-title" style={{ margin: 0 }}>聯絡記錄</span>
              <button className="btn btn-primary btn-sm" onClick={() => { setContactError(''); setShowContact(true) }}>+ 新增</button>
            </div>
            {data.contacts.length === 0
              ? <div className="empty-state">尚無聯絡記錄</div>
              : data.contacts.map(c => (
                <div key={c.id} style={{ borderBottom: '1px solid var(--border)', padding: '12px 0' }}>
                  <div className="flex-between">
                    <span className={`badge badge-blue`}>{contactTypeLabel[c.type] || c.type}</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className="text-muted text-small">{c.contacted_at} · {c.created_by_name}</span>
                      {user?.role !== 'staff' && <button className="btn btn-danger btn-sm" onClick={() => deleteContact(c.id)}>刪除</button>}
                    </div>
                  </div>
                  <div className="mt-2">{c.content}</div>
                </div>
              ))
            }
          </div>
        )}

        {tab === 'opportunities' && (
          <div className="card">
            <div className="flex-between mb-2">
              <span className="card-title" style={{ margin: 0 }}>商機</span>
              {canEdit && <button className="btn btn-primary btn-sm" onClick={() => { setOppError(''); setShowOpp(true) }}>+ 新增</button>}
            </div>
            {data.opportunities.length === 0
              ? <div className="empty-state">尚無商機</div>
              : <table>
                  <thead><tr><th>標題</th><th>金額</th><th>狀態</th><th>預計成交</th><th>操作</th></tr></thead>
                  <tbody>
                    {data.opportunities.map(o => (
                      <tr key={o.id}>
                        <td>{o.title}</td>
                        <td>NT${Number(o.amount).toLocaleString()}</td>
                        <td><span className={`badge ${oppStatusBadge[o.status] || 'badge-gray'}`}>{oppStatusLabel[o.status] || o.status}</span></td>
                        <td className="text-muted">{o.expected_close || '—'}</td>
                        <td>
                          {canEdit && <select className="form-control" style={{ width: 'auto' }} value={o.status} onChange={e => updateOppStatus(o.id, e.target.value)}>
                            <option value="new">新商機</option>
                            <option value="negotiating">洽談中</option>
                            <option value="won">成交</option>
                            <option value="lost">失單</option>
                          </select>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            }
          </div>
        )}

        {tab === 'tasks' && (
          <div className="card">
            <div className="flex-between mb-2">
              <span className="card-title" style={{ margin: 0 }}>任務</span>
              <button className="btn btn-primary btn-sm" onClick={() => { setTaskError(''); setShowTask(true) }}>+ 新增</button>
            </div>
            {data.tasks.length === 0
              ? <div className="empty-state">尚無任務</div>
              : data.tasks.map(t => (
                <div key={t.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <input type="checkbox" checked={t.status === 'done'} onChange={() => toggleTask(t.id, t.status)} style={{ marginTop: 3 }} />
                  <div style={{ flex: 1, textDecoration: t.status === 'done' ? 'line-through' : 'none', color: t.status === 'done' ? 'var(--text-muted)' : undefined }}>
                    <div>{t.title}</div>
                    {t.due_date && <div className="text-small text-muted">截止：{t.due_date}</div>}
                  </div>
                </div>
              ))
            }
          </div>
        )}
      </div>

      {showEdit && (
        <Modal title="編輯客戶" onClose={() => setShowEdit(false)} footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowEdit(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleEdit} disabled={editSaving}>{editSaving ? '儲存中...' : '儲存'}</button>
          </>
        }>
          <CustomerForm form={editForm} setForm={setEditForm} error={editError} onSubmit={handleEdit} />
        </Modal>
      )}

      {showContact && (
        <Modal title="新增聯絡記錄" onClose={() => setShowContact(false)} footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowContact(false)}>取消</button>
            <button className="btn btn-primary" onClick={addContact}>儲存</button>
          </>
        }>
          <form onSubmit={addContact}>
            <div className="form-group">
              <label>類型</label>
              <select className="form-control" value={contactForm.type} onChange={e => setContactForm(f => ({ ...f, type: e.target.value }))}>
                <option value="call">電話</option>
                <option value="email">Email</option>
                <option value="meeting">會議</option>
                <option value="note">備忘</option>
              </select>
            </div>
            <div className="form-group">
              <label>日期</label>
              <input type="date" className="form-control" value={contactForm.contacted_at} onChange={e => setContactForm(f => ({ ...f, contacted_at: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>內容 *</label>
              <textarea className="form-control" value={contactForm.content} onChange={e => setContactForm(f => ({ ...f, content: e.target.value }))} required />
            </div>
            {contactError && <div className="form-error">{contactError}</div>}
          </form>
        </Modal>
      )}

      {showOpp && (
        <Modal title="新增商機" onClose={() => setShowOpp(false)} footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowOpp(false)}>取消</button>
            <button className="btn btn-primary" onClick={addOpp}>儲存</button>
          </>
        }>
          <form onSubmit={addOpp}>
            <div className="form-group">
              <label>標題 *</label>
              <input className="form-control" value={oppForm.title} onChange={e => setOppForm(f => ({ ...f, title: e.target.value }))} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>金額 (NT$)</label>
                <input type="number" className="form-control" value={oppForm.amount} onChange={e => setOppForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>狀態</label>
                <select className="form-control" value={oppForm.status} onChange={e => setOppForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="new">新商機</option>
                  <option value="negotiating">洽談中</option>
                  <option value="won">成交</option>
                  <option value="lost">失單</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>預計成交日</label>
              <input type="date" className="form-control" value={oppForm.expected_close} onChange={e => setOppForm(f => ({ ...f, expected_close: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>備註</label>
              <textarea className="form-control" value={oppForm.notes} onChange={e => setOppForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            {oppError && <div className="form-error">{oppError}</div>}
          </form>
        </Modal>
      )}

      {showTask && (
        <Modal title="新增任務" onClose={() => setShowTask(false)} footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowTask(false)}>取消</button>
            <button className="btn btn-primary" onClick={addTask}>儲存</button>
          </>
        }>
          <form onSubmit={addTask}>
            <div className="form-group">
              <label>任務標題 *</label>
              <input className="form-control" value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>截止日期</label>
              <input type="date" className="form-control" value={taskForm.due_date} onChange={e => setTaskForm(f => ({ ...f, due_date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>備註</label>
              <textarea className="form-control" value={taskForm.notes} onChange={e => setTaskForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            {taskError && <div className="form-error">{taskError}</div>}
          </form>
        </Modal>
      )}
    </>
  )
}
