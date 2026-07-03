const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';

const STATUS_STEPS = ['placed', 'confirmed', 'packed', 'dispatched', 'delivered'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    db.entities.Order.list('-created_date', 100).then(setOrders).finally(() => setLoading(false));
  }, []);

  const filtered = filterStatus === 'all' ? orders : orders.filter(o => o.status === filterStatus);

  const advanceStatus = async (order) => {
    const idx = STATUS_STEPS.indexOf(order.status);
    if (idx >= STATUS_STEPS.length - 1) return;
    const nextStatus = STATUS_STEPS[idx + 1];
    setUpdatingId(order.id);

    await db.entities.Order.update(order.id, { status: nextStatus });

    // If delivered, send review invite email
    if (nextStatus === 'delivered' && order.customer_email && !order.review_invite_sent) {
      await db.integrations.Core.SendEmail({
        to: order.customer_email,
        subject: '🧶 How was your Knotty Dolls Haven order?',
        body: `Hi ${order.customer_name || 'there'},\n\nYour order #${order.order_number} has been delivered! 🎉\n\nWe truly care for your opinion and will change our products based on your feedback.\n\nPlease leave a review for your purchase:\nhttps://[your-app-url]/product/${order.items?.[0]?.product_id}?review=true\n\nThank you for being part of the Knotty Dolls Haven family.\n\nHandmade with love 🧶`,
      }).catch(() => {});
      await db.entities.Order.update(order.id, { status: nextStatus, review_invite_sent: true });
    }

    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: nextStatus, review_invite_sent: nextStatus === 'delivered' ? true : o.review_invite_sent } : o));
    setUpdatingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Orders</h1>
        <div className="flex gap-2 flex-wrap">
          {['all', ...STATUS_STEPS].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold font-body capitalize transition-all"
              style={filterStatus === s
                ? { background: 'var(--warm-coral)', color: 'white' }
                : { background: 'rgba(255,255,255,0.6)', color: 'var(--deep-driftwood)', border: '1px solid var(--ocean-mist)' }
              }>
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="glass-card h-16 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>No orders found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => (
            <motion.div key={order.id} className="glass-card overflow-hidden" layout>
              <div className="p-5 flex items-center gap-4 cursor-pointer" onClick={() => setExpanded(expanded === order.id ? null : order.id)}>
                <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>Order</p>
                    <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>{order.order_number}</p>
                  </div>
                  <div>
                    <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>Customer</p>
                    <p className="text-sm font-body truncate" style={{ color: 'var(--deep-driftwood)' }}>{order.customer_name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>Total</p>
                    <p className="text-sm font-semibold font-body" style={{ color: 'var(--warm-coral)' }}>NZ${order.total_nzd?.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>Status</p>
                    <span className="text-xs font-semibold font-body capitalize px-2 py-0.5 rounded-full"
                      style={{ background: order.status === 'delivered' ? 'rgba(100,180,100,0.2)' : 'rgba(232,128,106,0.15)', color: order.status === 'delivered' ? '#2D6B2D' : 'var(--deep-driftwood)' }}>
                      {order.status}
                    </span>
                  </div>
                </div>
                {expanded === order.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>

              <AnimatePresence>
                {expanded === order.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t px-5 py-4 space-y-4"
                    style={{ borderColor: 'var(--ocean-mist)' }}
                  >
                    {/* Progress */}
                    <div className="flex items-center gap-2 overflow-x-auto">
                      {STATUS_STEPS.map((s, i) => {
                        const idx = STATUS_STEPS.indexOf(order.status);
                        const done = i <= idx;
                        return (
                          <div key={s} className="flex items-center gap-2 flex-shrink-0">
                            <div className="flex flex-col items-center gap-1">
                              <div className="w-3 h-3 rounded-full" style={{ background: done ? 'var(--warm-coral)' : 'var(--ocean-mist)' }} />
                              <span className="text-xs font-body capitalize" style={{ color: done ? 'var(--warm-coral)' : 'var(--muted-foreground)' }}>{s}</span>
                            </div>
                            {i < STATUS_STEPS.length - 1 && <div className="w-8 h-px mb-4" style={{ background: done && i < idx ? 'var(--warm-coral)' : 'var(--ocean-mist)' }} />}
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-body font-semibold mb-2" style={{ color: 'var(--deep-driftwood)' }}>Contact</p>
                        <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>{order.customer_email}</p>
                        {order.customer_phone && <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>{order.customer_phone}</p>}
                        {order.delivery_address && <p className="text-sm font-body mt-1" style={{ color: 'var(--muted-foreground)' }}>{order.delivery_address}</p>}
                      </div>
                      <div>
                        <p className="text-xs font-body font-semibold mb-2" style={{ color: 'var(--deep-driftwood)' }}>Items</p>
                        {order.items?.map((item, i) => (
                          <p key={i} className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
                            {item.product_title} ×{item.quantity} — {item.paid_with_points ? `${item.points_used} pts` : `NZ$${(item.unit_price_nzd * item.quantity).toFixed(2)}`}
                          </p>
                        ))}
                      </div>
                    </div>

                    {order.status !== 'delivered' && (
                      <button
                        onClick={() => advanceStatus(order)}
                        disabled={updatingId === order.id}
                        className="btn-coral flex items-center gap-2 text-sm disabled:opacity-60"
                      >
                        <CheckCircle size={16} />
                        {updatingId === order.id ? 'Updating...' : `Mark as ${STATUS_STEPS[STATUS_STEPS.indexOf(order.status) + 1]}`}
                      </button>
                    )}
                    {order.status === 'delivered' && (
                      <div className="flex items-center gap-2 text-sm font-body" style={{ color: '#2D6B2D' }}>
                        <CheckCircle size={16} /> Order Delivered {order.review_invite_sent ? '· Review invite sent' : ''}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}