import { useState, useEffect } from 'react'
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import { Toaster, toast } from 'react-hot-toast'
import { supabase } from './lib/supabase'
import Dashboard from './pages/Dashboard'
import PointOfSale from './pages/PointOfSale'
import DaftarMenu from './pages/DaftarMenu'
import Laporan from './pages/Laporan'
import Login from './pages/Login'

const navItems = [
  { label: 'Beranda', path: '/', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { label: 'POS', path: '/pos', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' },
  { label: 'Menu', path: '/menu', icon: 'M4 6h16M4 12h16M4 18h7' },
  { label: 'Laporan', path: '/laporan', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
]

function Layout({ onLogout }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
  }, [])

  const logout = async () => {
    toast.promise(
      supabase.auth.signOut().then(() => onLogout?.(),
      'Berhasil logout', { style: { borderRadius: '12px', background: '#1c1917', color: '#fff' } }
    ))
    navigate('/login')
  }

  const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'Kasir'

  return (
    <div className="flex h-screen bg-stone-50 text-stone-800">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-56 bg-white shadow-sm transform transition-transform duration-200 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-16 flex items-center px-5 border-b border-stone-100">
          <div className="w-8 h-8 rounded overflow-hidden mr-2.5 shrink-0">
            <img src="/logo.png" alt="Mokopi" className="w-full h-full object-cover" />
          </div>
          <span className="text-lg font-bold text-stone-800">Mo<span className="text-stone-400">kopi</span></span>
        </div>

        <nav className="p-3 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={() => setIsSidebarOpen(false)}
              className={({ isActive }) => `
                flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                ${isActive
                  ? 'bg-stone-900 text-white shadow-sm'
                  : 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'
                }
              `}
            >
              <svg className="w-5 h-5 mr-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 space-y-2 border-t border-stone-100">
          <div className="flex items-center gap-3 px-1 mb-1">
            <div className="w-9 h-9 rounded-full bg-stone-200 flex items-center justify-center font-bold text-stone-700 text-sm uppercase">
              {userName[0]}
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-800">{userName}</p>
              <p className="text-xs text-stone-400">Shift Pagi</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-stone-500 hover:bg-red-50 hover:text-red-600 active:scale-[0.97] transition-all"
          >
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white shadow-[0_1px_3px_-1px_rgba(0,0,0,0.05)] flex items-center px-4 lg:px-6 shrink-0">
          <button
            onClick={() => setIsSidebarOpen(prev => !prev)}
            className="p-2 -ml-2 rounded-lg hover:bg-stone-100 active:scale-[0.95] transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" /></svg>
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/pos" element={<PointOfSale />} />
              <Route path="/menu" element={<DaftarMenu />} />
              <Route path="/laporan" element={<Laporan />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  const [isAuth, setIsAuth] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuth(!!session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuth(!!session)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { borderRadius: '12px', background: '#1c1917', color: '#fff', fontSize: '14px' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login onLogin={() => setIsAuth(true)} />} />
        <Route path="/*" element={isAuth ? <Layout onLogout={() => setIsAuth(false)} /> : <Login onLogin={() => setIsAuth(true)} />} />
      </Routes>
    </>
  )
}
