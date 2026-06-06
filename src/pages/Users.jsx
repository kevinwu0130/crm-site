import { useState, useEffect, useCallback } from 'react'
import { api } from '../utils/api'
import { useAuthCtx } from '../App'
import Modal from '../components/Modal'

const roleLabel = { admin: '管理員', manager: '主管', staff: '業務' }
const roleBadge = { admin: 'badge-red', manager: 'badge-blue', staff: 'badge-gray' }

const emptyForm = { name: '', email: '', password: '', role: 'staff' }

export default function Users() {
  const { user: me } = useAuthCtx()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    api.get('/api/users').then(r => setUsers(r.results)).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditTarget(null); setForm(emptyForm); setError(''); setShowModal(true)
  }

  function openEdit(u) {
    setEditTarget(u); setForm({ name: u.name, email: u.email, password: '', role: u.role }); setError(''); setShowModal(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setError(''); setSaving(true)
    try {
      if (editTarget) {
        await api.put(`/api/users/${editTarget.id}`, form)
      } else {
        await api.post('/api/users', form)
      }
      setShowModal(false); load()
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }

  async function handleDelete(u) {
    if (!confirm(`確定刪除使用者「${u.name}」？`)) return
    await api.delete(`/api/users/${u.id}`)
    load()
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <>
      <div className="topbar">
        <h1>使用者管理</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ 新增使用者</button>
      </div>
      <div className="page-body">
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>姓名</th><th>Email</th><th>角色</th><th>建立時間</th><th>操作</th></tr></thead>
              <tbody>
                {loading
                  ? <tr><td colSpan={5} className="text-muted" style={{ textAlign: 'center', padding: 24 }}>載入中...</td></tr>
                  : users.map(u => (
                    <tr key={u.id}>
                      <td>{u.name} {u.id === me?.id && <span className="badge badge-gray">我</span>}</td>
                      <td>{u.email}</td>
                      <td><span className={`badge ${roleBadge[u.role] || 'badge-gray'}`}>{roleLabel[u.role] || u.role}</span></td>
                      <td className="text-muted text-small">{u.created_at?.slice(0, 10)}</td>
                      <td>
                        <div className="table-actions">
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)}>編輯</button>
                          {u.id !== me?.id && <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u)}>刪除</button>}
                        </div>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <Modal title={editTarget ? '編輯使用者' : '新增使用者'} onClose={() => setShowModal(false)} footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? '儲存中...' : '儲存'}</button>
          </>
        }>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>姓名 *</label>
              <input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" className="form-control" value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>密碼 {editTarget ? '(留空不更改)' : '*'}</label>
              <input type="password" className="form-control" value={form.password} onChange={e => set('password', e.target.value)} required={!editTarget} />
            </div>
            <div className="form-group">
              <label>角色</label>
              <select className="form-control" value={form.role} onChange={e => set('role', e.target.value)}>
                <option value="staff">業務</option>
                <option value="manager">主管</option>
                <option value="admin">管理員</option>
              </select>
            </div>
            {error && <div className="form-error">{error}</div>}
          </form>
        </Modal>
      )}
    </>
  )
}
