import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'
import { useAuthCtx } from '../App'
import Modal from '../components/Modal'

export default function Tasks() {
  const { user } = useAuthCtx()
  const [data, setData] = useState([])
  const [filterStatus, setFilterStatus] = useState('')
  const [filterMine, setFilterMine] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [customers, setCustomers] = useState([])
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ customer_id: '', title: '', due_date: '', assigned_to: '', notes: '' })
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    const qs = new URLSearchParams()
    if (filterStatus) qs.set('status', filterStatus)
    if (filterMine) qs.set('mine', '1')
    api.get(`/api/tasks?${qs}`).then(r => setData(r.results)).finally(() => setLoading(false))
  }, [filterStatus, filterMine])

  useEffect(() => {
    load()
    api.get('/api/customers?page=1').then(r => setCustomers(r.results))
    if (user?.role === 'admin' || user?.role === 'manager') {
      api.get('/api/users').then(r => setUsers(r.results)).catch(() => {})
    }
  }, [load])

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/api/tasks', form)
      setShowModal(false); load()
    } catch (err) { setError(err.message) }
  }

  async function toggleTask(task) {
    await api.put(`/api/tasks/${task.id}`, { ...task, status: task.status === 'done' ? 'pending' : 'done' })
    load()
  }

  async function deleteTask(id) {
    if (!confirm('確定刪除此任務？')) return
    await api.delete(`/api/tasks/${id}`)
    load()
  }

  const today = new Date().toISOString().slice(0, 10)
  const pending = data.filter(t => t.status === 'pending')
  const done = data.filter(t => t.status === 'done')
  const overdue = pending.filter(t => t.due_date && t.due_date < today)

  return (
    <>
      <div className="topbar">
        <h1>任務提醒</h1>
        <button className="btn btn-primary" onClick={() => { setError(''); setShowModal(true) }}>+ 新增任務</button>
      </div>
      <div className="page-body">
        {overdue.length > 0 && (
          <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 16px', marginBottom: 16, color: '#b91c1c' }}>
            ⚠️ 有 {overdue.length} 個任務已逾期
          </div>
        )}

        <div className="card">
          <div className="toolbar">
            <label>狀態：</label>
            <select className="form-control" style={{ width: 'auto' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">全部</option>
              <option value="pending">待完成</option>
              <option value="done">已完成</option>
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={filterMine} onChange={e => setFilterMine(e.target.checked)} />
              只看我的任務
            </label>
          </div>

          {loading ? <div className="empty-state">載入中...</div> : (
            <>
              {pending.length > 0 && (
                <>
                  <div className="card-title">待完成 ({pending.length})</div>
                  {pending.map(t => <TaskRow key={t.id} task={t} onToggle={toggleTask} onDelete={deleteTask} today={today} />)}
                </>
              )}
              {done.length > 0 && (
                <>
                  <div className="card-title" style={{ marginTop: 20 }}>已完成 ({done.length})</div>
                  {done.map(t => <TaskRow key={t.id} task={t} onToggle={toggleTask} onDelete={deleteTask} today={today} />)}
                </>
              )}
              {data.length === 0 && <div className="empty-state">沒有任務</div>}
            </>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title="新增任務" onClose={() => setShowModal(false)} footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleSave}>儲存</button>
          </>
        }>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>任務標題 *</label>
              <input className="form-control" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>相關客戶</label>
              <select className="form-control" value={form.customer_id} onChange={e => setForm(f => ({ ...f, customer_id: e.target.value }))}>
                <option value="">無</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>截止日期</label>
                <input type="date" className="form-control" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} />
              </div>
              {users.length > 0 && (
                <div className="form-group">
                  <label>指派給</label>
                  <select className="form-control" value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))}>
                    <option value="">我自己</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
              )}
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

function TaskRow({ task, onToggle, onDelete, today }) {
  const isOverdue = task.status === 'pending' && task.due_date && task.due_date < today
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <input type="checkbox" checked={task.status === 'done'} onChange={() => onToggle(task)} style={{ marginTop: 3 }} />
      <div style={{ flex: 1 }}>
        <div style={{ textDecoration: task.status === 'done' ? 'line-through' : 'none', color: task.status === 'done' ? 'var(--text-muted)' : undefined }}>
          {task.title}
        </div>
        <div className="text-small text-muted">
          {task.customer_name && <Link to={`/customers/${task.customer_id}`}>{task.customer_name}</Link>}
          {task.due_date && <span style={{ marginLeft: task.customer_name ? 8 : 0, color: isOverdue ? 'var(--danger)' : undefined }}>
            {isOverdue ? '⚠️ 逾期：' : '截止：'}{task.due_date}
          </span>}
          {task.assigned_to_name && <span style={{ marginLeft: 8 }}>👤 {task.assigned_to_name}</span>}
        </div>
      </div>
      <button className="btn btn-danger btn-sm" onClick={() => onDelete(task.id)}>刪除</button>
    </div>
  )
}
