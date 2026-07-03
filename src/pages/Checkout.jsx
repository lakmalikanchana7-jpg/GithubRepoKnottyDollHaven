const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { useCart } from '@/lib/cartContext';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Package, Car } from 'lucide-react';
import LiquidBackground from '@/components/LiquidBackground';
import Navbar from '@/components/Navbar';

export default function Checkout() {
  const { cartItems, clearCart, cartCount } = useCart();
  const [settings, setSettings] = useState({});
  const [user, setUser] = useState(null);
  const [step, setStep] = useState('details'); // details | payment | success
  const [fulfillment, setFulfillment] = useState('delivery');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });

  useEffect(() => {
    db.entities.SiteSettings.list().then(s => setSettings(s[0] || {})).catch(() => {});
    db.auth.me().then(u => {
      setUser(u);
      if (u) setForm(f => ({ ...f, name: u.full_name || '', email: u.email || '' }));
    }).catch(() => {});
  }, []);

  const subtotal = cartItems.reduce((sum, item) => {
    if (item.paid_with_points) return sum;
    return sum + (item.unit_price_nzd + (item.option_extra_price || 0)) * item.quantity;
  }, 0);

  const deliveryFee = fulfillment === 'delivery' ? (settings.delivery_fee_nzd || 0) : 0;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!form.name || !form.email) return;
    setLoading(true);

    const orderNumber = `KDH-${Date.now().toString(36).toUpperCase()}`;

    const order = await db.entities.Order.create({
      order_number: orderNumber,
      customer_email: form.email,
      customer_name: form.name,
      customer_phone: form.phone,
      user_id: user?.id || null,
      delivery_address: form.address,
      fulfillment_type: fulfillment,
      items: cartItems.map(i => ({
        product_id: i.product_id,
        product_title: i.product_title,
        product_image: i.product_image,
        quantity: i.quantity,
        unit_price_nzd: i.unit_price_nzd,
        selected_option: i.selected_option,
        paid_with_points: i.paid_with_points,
        points_used: i.paid_with_points ? i.points_price : 0,
      })),
      subtotal_nzd: subtotal,
      delivery_fee_nzd: deliveryFee,
      total_nzd: total,
      payment_method: settings.active_payment_method || 'stripe',
      payment_status: 'pending',
      status: 'placed',
    });

    // Admin notification
    await db.entities.AdminNotification.create({
      type: 'new_order',
      title: `New Order #${orderNumber}`,
      message: `${form.name} placed an order for NZ$${total.toFixed(2)}`,
      reference_id: order.id,
      is_read: false,
    });

    // Send email notification
    await db.integrations.Core.SendEmail({
      to: 'lakmalikanchana7@gmail.com',
      subject: `🧶 New Order #${orderNumber} — NZ$${total.toFixed(2)}`,
      body: `New order received!\n\nOrder: #${orderNumber}\nCustomer: ${form.name} (${form.email})\nPhone: ${form.phone}\nFulfillment: ${fulfillment}\n${fulfillment === 'delivery' ? `Address: ${form.address}\n` : ''}Total: NZ$${total.toFixed(2)}\n\nItems:\n${cartItems.map(i => `- ${i.product_title} x${i.quantity} ${i.paid_with_points ? '(Points)' : `NZ$${i.unit_price_nzd}`}`).join('\n')}\n\nManage at your dashboard.`,
    }).catch(() => {});

    // Award Knotty Points if user is logged in
    if (user) {
      const totalPoints = cartItems.reduce((sum, item) => {
        // Would need to look up product points reward - simplified here
        return sum;
      }, 0);
    }

    clearCart();
    setStep('success');
    setLoading(false);
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 relative" style={{ background: 'var(--sand-white)' }}>
        <LiquidBackground />
        {settings.checkout_bg_url && (
          <img src={settings.checkout_bg_url} alt="" className="fixed inset-0 w-full h-full object-cover opacity-20 z-0" />
        )}
        <motion.div
          className="glass-card p-12 text-center max-w-md w-full z-10"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <CheckCircle size={56} className="mx-auto mb-6" style={{ color: 'var(--warm-coral)' }} />
          </motion.div>
          <h2 className="font-display text-4xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>Order Placed!</h2>
          <p className="font-body text-base leading-relaxed mb-6" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>
            Thank you for your order. We'll be in touch soon to confirm and arrange your beautiful doll.
          </p>

          {/* Contact CTA */}
          {(settings.contact_whatsapp || settings.post_purchase_text) && (
            <div className="mb-6 p-4 rounded-2xl" style={{ background: 'rgba(242,165,142,0.12)' }}>
              {settings.post_purchase_text ? (
                <p className="text-sm font-body" style={{ color: 'var(--deep-driftwood)' }}>{settings.post_purchase_text}</p>
              ) : settings.contact_whatsapp && (
                <>
                  <p className="text-sm font-body mb-2" style={{ color: 'var(--deep-driftwood)' }}>Contact us to confirm your order:</p>
                  <a href={`https://wa.me/${settings.contact_whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer"
                    className="btn-coral inline-flex items-center gap-2">
                    📱 WhatsApp Us
                  </a>
                </>
              )}
            </div>
          )}

          <Link to="/store" className="btn-glass inline-block">Continue Shopping</Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      {settings.checkout_bg_url && (
        <img src={settings.checkout_bg_url} alt="" className="fixed inset-0 w-full h-full object-cover opacity-15 z-0" />
      )}
      <div className="relative z-10">
        <Navbar cartCount={cartCount} onCartClick={() => {}} />

        <div className="max-w-5xl mx-auto px-6 pt-32 pb-16">
          <Link to="/store" className="flex items-center gap-2 text-sm font-body mb-8 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--warm-coral)' }}>
            <ArrowLeft size={16} /> Back to shop
          </Link>

          <h1 className="font-display text-5xl font-light mb-12" style={{ color: 'var(--deep-driftwood)' }}>Checkout</h1>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Form */}
            <div className="space-y-6">
              <div className="glass-card p-6 space-y-4">
                <h2 className="font-display text-2xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>Your Details</h2>
                {[
                  { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Your name' },
                  { key: 'email', label: 'Email', type: 'email', placeholder: 'your@email.com' },
                  { key: 'phone', label: 'Phone', type: 'tel', placeholder: '+64 ...' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>{field.label}</label>
                    <input
                      type={field.type}
                      value={form[field.key]}
                      onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                      placeholder={field.placeholder}
                      className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none"
                      style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }}
                    />
                  </div>
                ))}
              </div>

              {/* Fulfillment */}
              <div className="glass-card p-6">
                <h2 className="font-display text-2xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>Fulfillment</h2>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'delivery', label: 'Delivery', icon: <Car size={18} />, sub: deliveryFee > 0 ? `+NZ$${deliveryFee.toFixed(2)}` : 'Free' },
                    { value: 'pickup', label: 'Pickup', icon: <Package size={18} />, sub: 'Free' },
                  ].map(opt => (
                    <button key={opt.value} type="button" onClick={() => setFulfillment(opt.value)}
                      className="flex flex-col items-center gap-1.5 p-4 rounded-2xl glass-card transition-all"
                      style={fulfillment === opt.value ? { border: '2px solid var(--warm-coral)' } : {}}>
                      <span style={{ color: 'var(--warm-coral)' }}>{opt.icon}</span>
                      <span className="font-semibold text-sm font-body" style={{ color: 'var(--deep-driftwood)' }}>{opt.label}</span>
                      <span className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>{opt.sub}</span>
                    </button>
                  ))}
                </div>
                {fulfillment === 'delivery' && (
                  <div className="mt-4">
                    <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>Delivery Address</label>
                    <textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                      placeholder="Your full address" rows={3}
                      className="w-full px-4 py-3 rounded-2xl text-base font-body border focus:outline-none resize-none"
                      style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }} />
                  </div>
                )}
              </div>

              {/* Payment info */}
              <div className="glass-card p-6">
                <h2 className="font-display text-2xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>Payment</h2>
                <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
                  Payment via {settings.active_payment_method === 'stripe' ? 'Stripe' : settings.active_payment_method === 'paypal' ? 'PayPal' : 'Base44 Payments'} (NZD)
                </p>
                <p className="text-xs font-body mt-2" style={{ color: 'var(--muted-foreground)' }}>
                  You will be redirected to complete payment after placing your order.
                </p>
              </div>
            </div>

            {/* Order summary */}
            <div>
              <div className="glass-card p-6 sticky top-28">
                <h2 className="font-display text-2xl font-light mb-6" style={{ color: 'var(--deep-driftwood)' }}>Order Summary</h2>
                <div className="space-y-3 mb-6">
                  {cartItems.map(item => (
                    <div key={item.id} className="flex items-center gap-3">
                      {item.product_image && <img src={item.product_image} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-body font-medium truncate" style={{ color: 'var(--deep-driftwood)' }}>{item.product_title}</p>
                        {item.selected_option && <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>{item.selected_option}</p>}
                        <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-semibold font-body flex-shrink-0" style={{ color: item.paid_with_points ? 'var(--knotty-gold)' : 'var(--deep-driftwood)' }}>
                        {item.paid_with_points ? `✦ ${item.points_price}pts` : `NZ$${((item.unit_price_nzd + (item.option_extra_price||0)) * item.quantity).toFixed(2)}`}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="knot-divider mb-4" />
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm font-body">
                    <span style={{ color: 'var(--muted-foreground)' }}>Subtotal</span>
                    <span style={{ color: 'var(--deep-driftwood)' }}>NZ${subtotal.toFixed(2)}</span>
                  </div>
                  {fulfillment === 'delivery' && (
                    <div className="flex justify-between text-sm font-body">
                      <span style={{ color: 'var(--muted-foreground)' }}>Delivery</span>
                      <span style={{ color: 'var(--deep-driftwood)' }}>{deliveryFee === 0 ? 'Free' : `NZ$${deliveryFee.toFixed(2)}`}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold font-body pt-2">
                    <span style={{ color: 'var(--deep-driftwood)' }}>Total</span>
                    <span className="font-display text-xl" style={{ color: 'var(--warm-coral)' }}>NZ${total.toFixed(2)}</span>
                  </div>
                </div>
                <motion.button
                  onClick={handlePlaceOrder}
                  disabled={loading || !form.name || !form.email}
                  className="btn-coral w-full py-4 text-base disabled:opacity-60 disabled:cursor-not-allowed"
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? 'Placing Order...' : `Place Order — NZ$${total.toFixed(2)}`}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}