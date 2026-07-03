const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { Link } from 'react-router-dom';
import { ShoppingBag, Package, Star, TrendingUp, Clock, CheckCircle } from 'lucide-react';

function StatCard({ title, value, subtitle, icon: IconComponent, color, delay }) {
  return (
    <motion.div
      className="glass-card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase font-body mb-2" style={{ color: 'var(--muted-foreground)' }}>{title}</p>
          <p className="font-display text-4xl font-light" style={{ color: 'var(--deep-driftwood)' }}>{value}</p>
          {subtitle && <p className="text-sm font-body mt-1" style={{ color: 'var(--muted-foreground)' }}>{subtitle}</p>}
        </div>
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `${color}20` }}>
          <IconComponent size={22} style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
}

export default function AdminOverview() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      db.entities.Order.list('-created_date', 50),
      db.entities.Product.filter({ is_active: true }),
      db.entities.Review.filter({ status: 'pending' }),
      db.entities.AdminNotification.filter({ is_read: false }),
    ]).then(([ord, prod, rev, notif]) => {
      setOrders(ord);
      setProducts(prod);
      setReviews(rev);
      setNotifications(notif);
    }).finally(() => setLoading(false));
  }, []);

  const totalRevenue = orders.filter(o => o.payment_status === 'paid').reduce((s, o) => s + (o.total_nzd || 0), 0);
  const pendingOrders = orders.filter(o => ['placed', 'confirmed'].includes(o.status)).length;
  const recentOrders = orders.slice(0, 5);

  const markRead = async (notif) => {
    await db.entities.AdminNotification.update(notif.id, { is_read: true });
    setNotifications(prev => prev.filter(n => n.id !== notif.id));
  };

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={`NZ$${totalRevenue.toFixed(0)}`} icon={TrendingUp} color="var(--warm-coral)" delay={0} />
        <StatCard title="Total Orders" value={orders.length} subtitle={`${pendingOrders} pending`} icon={ShoppingBag} color="var(--knotty-gold)" delay={0.05} />
        <StatCard title="Products" value={products.length} icon={Package} color="var(--ocean-mist)" delay={0.1} />
        <StatCard title="Pending Reviews" value={reviews.length} icon={Star} color="var(--sunset-pink)" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="glass-card p-6">
            <h2 className="font-display text-2xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>Notifications</h2>
            <div className="space-y-3">
              {notifications.map(n => (
                <div key={n.id} className="flex items-start gap-3 p-3 rounded-2xl" style={{ background: 'rgba(232,128,106,0.08)' }}>
                  <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: 'var(--warm-coral)' }} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>{n.title}</p>
                    <p className="text-xs font-body mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{n.message}</p>
                  </div>
                  <button onClick={() => markRead(n)} className="text-xs font-body flex-shrink-0" style={{ color: 'var(--warm-coral)' }}>
                    Mark read
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent orders */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm font-body" style={{ color: 'var(--warm-coral)' }}>View all →</Link>
          </div>
          <div className="space-y-3">
            {recentOrders.length === 0 && <p className="text-sm font-body text-center py-6" style={{ color: 'var(--muted-foreground)' }}>No orders yet</p>}
            {recentOrders.map(o => (
              <div key={o.id} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: 'var(--ocean-mist)' }}>
                <div>
                  <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>{o.order_number}</p>
                  <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>{o.customer_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold font-body" style={{ color: 'var(--warm-coral)' }}>NZ${o.total_nzd?.toFixed(2)}</p>
                  <span className="text-xs font-body capitalize px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(214,234,232,0.5)', color: 'var(--deep-driftwood)' }}>
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}