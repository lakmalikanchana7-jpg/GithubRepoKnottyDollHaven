const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import {
  LayoutDashboard, Package, ShoppingBag, Star, Settings,
  Bell, Menu, X, Home, Gift
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/codes', label: 'Rewards', icon: Gift },
  { to: '/admin/homepage', label: 'Homepage', icon: Home },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [user, setUser] = useState(null);
  const location = useLocation();

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
    db.entities.AdminNotification.filter({ is_read: false }).then(setNotifications).catch(() => {});
  }, []);

  const unreadCount = notifications.length;

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--sand-white)' }}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
        style={{ background: 'rgba(250,246,240,0.95)', backdropFilter: 'blur(20px)', borderRight: '1px solid var(--ocean-mist)' }}>

        {/* Logo */}
        <div className="px-6 py-8 border-b" style={{ borderColor: 'var(--ocean-mist)' }}>
          <p className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Knotty Dolls</p>
          <p className="text-xs tracking-widest font-body mt-0.5" style={{ color: 'var(--warm-coral)' }}>ADMIN HAVEN</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const active = item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to);
            return (
              <Link key={item.to} to={item.to} onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-body font-medium transition-all"
                style={active
                  ? { background: 'linear-gradient(135deg, var(--warm-coral), var(--sunset-pink))', color: 'white' }
                  : { color: 'var(--deep-driftwood)', opacity: 0.7 }
                }>
                <item.icon size={18} />
                {item.label}
                {item.label === 'Orders' && unreadCount > 0 && (
                  <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full text-white"
                    style={{ background: 'var(--warm-coral)' }}>{unreadCount}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="px-4 py-4 border-t" style={{ borderColor: 'var(--ocean-mist)' }}>
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: 'rgba(255,255,255,0.5)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold"
              style={{ background: 'var(--warm-coral)' }}>
              {user?.full_name?.[0] || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium font-body truncate" style={{ color: 'var(--deep-driftwood)' }}>{user?.full_name || 'Admin'}</p>
              <p className="text-xs font-body truncate" style={{ color: 'var(--muted-foreground)' }}>{user?.email}</p>
            </div>
          </div>
        </div>

        <Link to="/" className="mx-4 mb-4">
          <button className="w-full btn-glass text-xs py-2">View Store →</button>
        </Link>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 px-6 py-4 flex items-center justify-between border-b"
          style={{ background: 'rgba(250,246,240,0.95)', backdropFilter: 'blur(20px)', borderColor: 'var(--ocean-mist)' }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden w-9 h-9 rounded-full glass flex items-center justify-center">
            <Menu size={18} />
          </button>
          <div className="flex-1 lg:flex-none">
            <h1 className="font-display text-xl font-light hidden lg:block" style={{ color: 'var(--deep-driftwood)' }}>
              {NAV_ITEMS.find(n => n.exact ? location.pathname === n.to : location.pathname.startsWith(n.to))?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 rounded-full glass flex items-center justify-center">
              <Bell size={16} style={{ color: 'var(--deep-driftwood)' }} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white text-xs flex items-center justify-center"
                  style={{ background: 'var(--warm-coral)', fontSize: '10px' }}>
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}