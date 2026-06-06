import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthCtx } from '../App'

const navItems = [
  { to: '/', label: '儀表板', icon: '▦', end: true },
  { to: '/customers', label: '客戶管理', icon: '👥' },
  { to: '/contacts', label: '聯絡記錄', icon: '📋' },
  { to: '/opportunities', label: '商機追蹤', icon: '💰' },
  { to: '/tasks', label: '任務提醒', icon: '✓' },
  { to: '/reports', label: '報表統計', icon: '📊' },
]

export default function Layout() {
  const { user, logout } = useAuthCtx()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const roleLabel = { admin: '管理員', manager: '主管', staff: '業務' }[user?.role] || ''

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          CRM 系統
          <span>客戶關係管理</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink
              to="/users"
              className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
            >
              <span>⚙</span>
              使用者管理
            </NavLink>
          )}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <strong>{user?.name}</strong>
            {roleLabel}
          </div>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={handleLogout}>
            登出
          </button>
        </div>
      </aside>
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  )
}
