const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Menu, X, User, Star } from 'lucide-react';

import KnottyPointsCoin from '@/components/KnottyPointsCoin';

export default function Navbar({ cartCount = 0, onCartClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [points, setPoints] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    db.auth.me().then(u => {
      setUser(u);
      if (u) {
        db.entities.KnottyPoints.filter({ user_id: u.id }).then(p => setPoints(p[0] || null)).catch(() => {});
      }
    }).catch(() => setUser(null));
  }, []);

  const links = [
    { to: '/', label: 'Home' },
    { to: '/store', label: 'Shop' },
    { to: '/reviews', label: 'Reviews' },
    { to: '/claim', label: '✦ Rewards' },
  ];

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-40"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className={`transition-all duration-500 mx-4 mt-4 rounded-2xl ${scrolled ? 'glass shadow-lg' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex flex-col leading-tight">
            <span className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)', letterSpacing: '-0.01em' }}>
              Knotty Dolls
            </span>
            <span className="text-xs font-body tracking-widest" style={{ color: 'var(--warm-coral)' }}>
              HAVEN
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="font-body text-sm font-medium transition-colors duration-200 relative group"
                style={{ color: location.pathname === l.to ? 'var(--warm-coral)' : 'var(--deep-driftwood)' }}
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 w-0 group-hover:w-full h-px transition-all duration-300" style={{ background: 'var(--warm-coral)' }}/>
              </Link>
            ))}
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-3">
            {user && points && (
              <Link to="/account" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full glass hover:scale-105 transition-transform">
                <KnottyPointsCoin size={16} />
                <span className="text-sm font-body font-semibold" style={{ color: 'var(--knotty-gold)' }}>
                  {(points.balance || 0).toLocaleString()}
                </span>
              </Link>
            )}
            {user && (
              <Link to="/account" className="w-9 h-9 rounded-full glass flex items-center justify-center hover:scale-105 transition-transform">
                <User size={16} style={{ color: 'var(--deep-driftwood)' }} />
              </Link>
            )}
            {!user && (
              <Link to="/login" className="hidden md:flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full glass transition-all hover:scale-105"
                style={{ color: 'var(--deep-driftwood)' }}>
                Sign In
              </Link>
            )}
            <button
              onClick={onCartClick}
              className="relative w-9 h-9 rounded-full glass flex items-center justify-center hover:scale-105 transition-transform"
            >
              <ShoppingCart size={16} style={{ color: 'var(--deep-driftwood)' }} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center font-body font-semibold"
                  style={{ background: 'var(--warm-coral)' }}
                >
                  {cartCount}
                </motion.span>
              )}
            </button>
            <button
              className="md:hidden w-9 h-9 rounded-full glass flex items-center justify-center"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden mx-4 mt-2 rounded-2xl glass-card p-6"
          >
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className="block py-3 font-body font-medium border-b last:border-0"
                style={{ color: 'var(--deep-driftwood)', borderColor: 'var(--ocean-mist)' }}
              >
                {l.label}
              </Link>
            ))}
            {!user && (
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-3 font-body font-medium"
                style={{ color: 'var(--warm-coral)' }}>
                Sign In
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}