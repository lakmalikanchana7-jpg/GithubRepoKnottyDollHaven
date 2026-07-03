const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LiquidBackground from '@/components/LiquidBackground';
import KnottyPointsCoin from '@/components/KnottyPointsCoin';
import PointsFlyAnimation from '@/components/PointsFlyAnimation';
import { useCart } from '@/lib/cartContext';
import { Link } from 'react-router-dom';
import { Package, LogOut, TrendingUp, Clock, Gift, Star } from 'lucide-react';

const STATUS_STEPS = ['placed', 'confirmed', 'packed', 'dispatched', 'delivered'];

function StarRow({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} size={12} fill={rating >= s ? 'var(--knotty-gold)' : 'none'} style={{ color: 'var(--knotty-gold)' }} />
      ))}
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    placed: { bg: 'rgba(214,234,232,0.5)', text: '#3D3530' },
    confirmed: { bg: 'rgba(242,165,142,0.3)', text: '#3D3530' },
    packed: { bg: 'rgba(232,128,106,0.3)', text: '#3D3530' },
    dispatched: { bg: 'rgba(201,168,124,0.3)', text: '#3D3530' },
    delivered: { bg: 'rgba(100,180,100,0.2)', text: '#2D6B2D' },
  };
  const c = colors[status] || colors.placed;
  return (
    <span className="px-3 py-1 rounded-full text-xs font-semibold font-body capitalize"
      style={{ background: c.bg, color: c.text }}>
      {status}
    </span>
  );
}

export default function Account() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [points, setPoints] = useState(null);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const { cartCount } = useCart();
  const [activeTab, setActiveTab] = useState('orders');

  useEffect(() => {
    db.auth.me().then(u => {
      setUser(u);
      if (u) {
        Promise.all([
          db.entities.Order.filter({ user_id: u.id }),
          db.entities.KnottyPoints.filter({ user_id: u.id }),
          db.entities.SiteSettings.list(),
          db.entities.CodeRedemption.filter({ user_id: u.id, reward_type: 'free_product' }),
          db.entities.Review.filter({ user_id: u.id }),
          db.entities.Product.list('-created_date', 200),
        ]).then(([ord, pts, s, redemptions, revs, prods]) => {
          setOrders(ord.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
          setPoints(pts[0] || { balance: 0 });
          setSettings(s[0] || {});
          setCoupons(redemptions.filter(r => !r.claimed));
          setMyReviews(revs.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
          setProducts(prods);
        }).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }).catch(() => { setLoading(false); });
  }, []);

  if (!loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--sand-white)' }}>
        <LiquidBackground />
        <div className="glass-card p-12 text-center max-w-md z-10 relative">
          <h2 className="font-display text-4xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>Sign In</h2>
          <p className="font-body mb-6" style={{ color: 'var(--muted-foreground)' }}>Create an account to track orders and earn Knotty Points</p>
          <Link to="/login" className="btn-coral inline-block">Sign In / Register</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      <div className="relative z-10">
        <Navbar cartCount={cartCount} onCartClick={() => {}} />

        <div className="max-w-5xl mx-auto px-6 pt-32 pb-16">
          {/* Header */}
          <div className="flex items-start justify-between mb-12">
            <div>
              <p className="text-sm tracking-[0.25em] uppercase font-body mb-2" style={{ color: 'var(--warm-coral)' }}>✦ My Account</p>
              <h1 className="font-display text-5xl font-light" style={{ color: 'var(--deep-driftwood)' }}>
                Hello, {user?.full_name?.split(' ')[0] || 'there'}
              </h1>
            </div>
            <button onClick={() => db.auth.logout()} className="btn-glass flex items-center gap-2 text-sm">
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          {/* Points card */}
          {points && (
            <motion.div
              className="relative overflow-hidden mb-8"
              style={{ borderRadius: '2rem', background: 'linear-gradient(135deg, rgba(201,168,124,0.25), rgba(232,128,106,0.15))', border: '1px solid rgba(201,168,124,0.4)', boxShadow: '0 16px 48px rgba(201,168,124,0.2), inset 0 1px 0 rgba(255,255,255,0.6)', backdropFilter: 'blur(24px)' }}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            >
              {/* Subtle aura */}
              <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 80% 20%, rgba(201,168,124,0.25) 0%, transparent 60%)' }} />
              <div className="relative p-8">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs tracking-[0.3em] uppercase font-body mb-3" style={{ color: 'var(--knotty-gold)' }}>Knotty Points Balance</p>
                    <div className="flex items-center gap-3 mb-1">
                      <KnottyPointsCoin size={40} />
                      <motion.p
                        key={points.balance}
                        className="font-display font-light"
                        style={{ color: 'var(--deep-driftwood)', fontSize: '4rem', lineHeight: 1 }}
                        initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                      >
                        {(points.balance || 0).toLocaleString()}
                      </motion.p>
                    </div>
                    <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
                      {points.total_earned || 0} earned · {points.total_spent || 0} spent
                    </p>
                  </div>
                </div>

                {/* Mini stats row */}
                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t" style={{ borderColor: 'rgba(201,168,124,0.3)' }}>
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} style={{ color: 'var(--knotty-gold)' }} />
                    <div>
                      <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>Lifetime Earned</p>
                      <p className="font-body font-semibold text-sm" style={{ color: 'var(--deep-driftwood)' }}>{(points.total_earned || 0).toLocaleString()} pts</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={16} style={{ color: 'var(--warm-coral)' }} />
                    <div>
                      <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>Recent Transactions</p>
                      <p className="font-body font-semibold text-sm" style={{ color: 'var(--deep-driftwood)' }}>{(points.transactions || []).length}</p>
                    </div>
                  </div>
                </div>

                {/* Recent transactions */}
                {(points.transactions || []).length > 0 && (
                  <div className="mt-4 space-y-2">
                    {[...(points.transactions || [])].reverse().slice(0, 4).map((txn, i) => (
                      <div key={i} className="flex items-center justify-between text-sm font-body px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.3)' }}>
                        <span style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>{txn.description}</span>
                        <span className="font-semibold" style={{ color: txn.type === 'earn' ? 'var(--knotty-gold)' : 'var(--warm-coral)' }}>
                          {txn.type === 'earn' ? '+' : '-'}{txn.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-3 mt-4">
                  <Link to="/store" className="text-sm font-body font-medium" style={{ color: 'var(--warm-coral)' }}>
                    Browse with points →
                  </Link>
                  <Link to="/claim" className="text-sm font-body font-medium" style={{ color: 'var(--knotty-gold)' }}>
                    Earn more →
                  </Link>
                </div>
              </div>
            </motion.div>
          )}

          {/* Claimable coupons */}
          {coupons.length > 0 && (
            <motion.div className="mb-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-xs tracking-[0.25em] uppercase font-body mb-3" style={{ color: 'var(--knotty-gold)' }}>✦ Your Free Doll Coupons</p>
              <div className="space-y-3">
                {coupons.map(c => (
                  <div key={c.id} className="glass-card p-5 flex items-center gap-4" style={{ border: '1.5px dashed var(--knotty-gold)' }}>
                    <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(201,168,124,0.2)' }}>
                      <Gift size={22} style={{ color: 'var(--knotty-gold)' }} />
                    </div>
                    <div className="flex-1">
                      <p className="font-body font-semibold text-sm" style={{ color: 'var(--deep-driftwood)' }}>
                        {c.product_title || (c.max_product_price > 0 ? `Any doll under NZ$${c.max_product_price}` : 'Free Doll')}
                      </p>
                      <p className="text-xs font-body mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                        Code: <span className="font-semibold tracking-widest" style={{ color: 'var(--knotty-gold)' }}>{c.code}</span> · Ready to claim
                      </p>
                    </div>
                    {c.product_id ? (
                      <Link to={`/product/${c.product_id}`} className="btn-coral text-xs flex items-center gap-1.5">
                        Claim Now →
                      </Link>
                    ) : (
                      <Link to="/store" className="btn-coral text-xs flex items-center gap-1.5">
                        Browse Dolls →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mb-8">
            {[{ key: 'orders', label: 'My Orders' }, { key: 'reviews', label: 'My Reviews' }].map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className="px-5 py-2 rounded-full text-sm font-semibold font-body transition-all"
                style={activeTab === tab.key
                  ? { background: 'var(--warm-coral)', color: 'white' }
                  : { background: 'rgba(255,255,255,0.6)', color: 'var(--deep-driftwood)', border: '1px solid var(--ocean-mist)' }
                }>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Orders */}
          {activeTab === 'orders' && (loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => <div key={i} className="glass-card animate-pulse h-24" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 glass-card">
              <Package size={48} className="mx-auto mb-4" style={{ color: 'var(--ocean-mist)' }} />
              <p className="font-display text-2xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>No orders yet</p>
              <Link to="/store" className="btn-coral inline-block mt-4">Start Shopping</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <motion.div key={order.id} className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="font-semibold font-body text-sm" style={{ color: 'var(--deep-driftwood)' }}>{order.order_number}</p>
                      <p className="text-xs font-body mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                        {new Date(order.created_date).toLocaleDateString('en-NZ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={order.status} />
                      <p className="text-sm font-semibold font-body mt-1" style={{ color: 'var(--warm-coral)' }}>
                        NZ${order.total_nzd?.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Order progress */}
                  <div className="flex items-center gap-1 mb-4 overflow-x-auto">
                    {STATUS_STEPS.map((s, i) => {
                      const idx = STATUS_STEPS.indexOf(order.status);
                      const done = i <= idx;
                      return (
                        <div key={s} className="flex items-center gap-1 flex-shrink-0">
                          <div className="w-2 h-2 rounded-full transition-all"
                            style={{ background: done ? 'var(--warm-coral)' : 'var(--ocean-mist)' }} />
                          <span className="text-xs font-body capitalize"
                            style={{ color: done ? 'var(--warm-coral)' : 'var(--muted-foreground)' }}>{s}</span>
                          {i < STATUS_STEPS.length - 1 && <div className="w-4 h-px" style={{ background: done ? 'var(--warm-coral)' : 'var(--ocean-mist)' }} />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {order.items?.slice(0, 3).map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs font-body px-3 py-1 rounded-full"
                        style={{ background: 'rgba(214,234,232,0.3)', color: 'var(--deep-driftwood)' }}>
                        {item.product_title} ×{item.quantity}
                      </div>
                    ))}
                    {order.items?.length > 3 && <span className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>+{order.items.length - 3} more</span>}
                  </div>
                </motion.div>
              ))}
            </div>
          ))}

          {/* My Reviews — user sees all their reviews regardless of admin status */}
          {activeTab === 'reviews' && (
            myReviews.length === 0 ? (
              <div className="text-center py-16 glass-card">
                <Star size={48} className="mx-auto mb-4" style={{ color: 'var(--ocean-mist)' }} />
                <p className="font-display text-2xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>No reviews yet</p>
                <Link to="/reviews" className="btn-coral inline-block mt-4">Write a Review</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myReviews.map(r => {
                  const product = products.find(p => p.id === r.product_id);
                  return (
                    <div key={r.id} className="glass-card p-5">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-body font-semibold text-sm" style={{ color: 'var(--deep-driftwood)' }}>
                            {product?.title || 'Product'}
                          </p>
                          <p className="text-xs font-body mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                            {new Date(r.created_date).toLocaleDateString('en-NZ')}
                          </p>
                        </div>
                        <StarRow rating={r.rating} />
                      </div>
                      <p className="font-body text-sm leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>{r.review_text}</p>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>

        <Footer settings={settings} />
      </div>
    </div>
  );
}