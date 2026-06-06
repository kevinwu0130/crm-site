import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthCtx } from '../App'
import { api } from '../utils/api'

export default function Login() {
  const { login } = useAuthCtx()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { token, user } = await api.post('/api/auth/login', form)
      login(token, user)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-title">CRM 客戶管理系統</div>
        <div className="login-sub">請登入您的帳號</div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>電子郵件</label>
            <input className="form-control" type="email" placeholder="email@example.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label>密碼</label>
            <input className="form-control" type="password" placeholder="••••••••"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
          </div>
          {error && <div className="form-error">{error}</div>}
          <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? '登入中...' : '登入'}
          </button>
        </form>
      </div>
    </div>
  )
}
