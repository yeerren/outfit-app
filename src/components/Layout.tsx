import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

const navItems = [
  { to: '/wardrobe', label: '我的衣橱', icon: '👕' },
  { to: '/match', label: '搭配', icon: '✨' },
  { to: '/outfits', label: '已保存', icon: '💾' },
  { to: '/friends', label: '好友衣橱', icon: '👥' },
]

export default function Layout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <header className="bg-white/80 backdrop-blur shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary-600">我的穿搭</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">{profile?.username}</span>
            <button
              onClick={handleSignOut}
              className="text-sm text-gray-500 hover:text-primary-600"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-gray-200 safe-area-pb">
        <div className="max-w-2xl mx-auto flex justify-around py-2">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  isActive ? 'text-primary-600 bg-primary-50' : 'text-gray-500 hover:text-primary-500'
                }`
              }
            >
              <span className="text-xl">{icon}</span>
              <span className="text-xs">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
