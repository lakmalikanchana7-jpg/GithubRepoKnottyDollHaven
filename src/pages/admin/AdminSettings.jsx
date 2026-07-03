const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import MediaUploadField from '@/components/MediaUploadField';
import { Save, Info, Plus, Trash2 } from 'lucide-react';

const PAYMENT_METHODS = [
  { value: 'stripe', label: 'Stripe', color: '#635BFF' },
  { value: 'paypal', label: 'PayPal', color: '#009CDE' },
  { value: 'base44', label: 'Base44 Payments', color: 'var(--warm-coral)' },
];

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    db.entities.SiteSettings.list().then(s => setSettings(s[0] || {})).catch(() => setSettings({}));
  }, []);

  const set = (key, val) => setSettings(s => ({ ...s, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    if (settings.id) {
      await db.entities.SiteSettings.update(settings.id, settings);
    } else {
      const created = await db.entities.SiteSettings.create(settings);
      setSettings(created);
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const [newCategory, setNewCategory] = useState('');

  if (!settings) return <div className="glass-card h-32 animate-pulse rounded-2xl" />;

  const Input = ({ label, value, onChange, type = 'text', placeholder, hint }) => (
    <div>
      {label && <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>{label}</label>}
      {hint && <p className="text-xs font-body mb-2" style={{ color: 'var(--muted-foreground)' }}>{hint}</p>}
      <input type={type} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none"
        style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
    </div>
  );

  const addCategory = () => {
    const val = newCategory.trim().toLowerCase();
    if (!val) return;
    const current = settings.product_categories || [];
    if (!current.includes(val)) set('product_categories', [...current, val]);
    setNewCategory('');
  };
  const removeCategory = (cat) => set('product_categories', (settings.product_categories || []).filter(c => c !== cat));

  const TABS = [
    { key: 'general', label: 'General' },
    { key: 'categories', label: 'Categories' },
    { key: 'homepage', label: 'Homepage' },
    { key: 'rewards_info', label: 'Rewards Info' },
    { key: 'contact', label: 'Contact' },
    { key: 'payment', label: 'Payments' },
    { key: 'delivery', label: 'Delivery' },
    { key: 'database', label: 'Database' },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Settings</h1>
        <button onClick={handleSave} disabled={saving} className="btn-coral flex items-center gap-2 text-sm disabled:opacity-60">
          <Save size={16} /> {saving ? 'Saving...' : saved ? 'Saved!' : 'Save All'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className="px-4 py-2 rounded-full text-xs font-semibold font-body whitespace-nowrap transition-all"
            style={activeTab === t.key ? { background: 'var(--warm-coral)', color: 'white' } : { background: 'rgba(255,255,255,0.6)', color: 'var(--deep-driftwood)', border: '1px solid var(--ocean-mist)' }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="glass-card p-6 space-y-6">
        {activeTab === 'general' && (
          <>
            <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Store Info</h2>
            <Input label="Store Name" value={settings.store_name} onChange={v => set('store_name', v)} placeholder="Knotty Dolls Haven" />
            <Input label="Tagline" value={settings.store_tagline} onChange={v => set('store_tagline', v)} placeholder="Handmade with love" />
            <Input label="Notification Email" value={settings.notification_email} onChange={v => set('notification_email', v)} type="email" placeholder="lakmalikanchana7@gmail.com" />
          </>
        )}

        {activeTab === 'categories' && (
          <>
            <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Product Categories</h2>
            <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
              Create custom categories for your products. These appear as filters in the store and dropdowns in the product editor.
            </p>
            <div className="flex gap-2">
              <input
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCategory()}
                placeholder="New category name..."
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none"
                style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}
              />
              <button onClick={addCategory} className="btn-coral flex items-center gap-1 text-sm">
                <Plus size={14} /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(settings.product_categories || []).map(cat => (
                <div key={cat} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-body font-medium"
                  style={{ background: 'rgba(232,128,106,0.15)', border: '1px solid rgba(232,128,106,0.3)', color: 'var(--deep-driftwood)' }}>
                  {cat}
                  <button onClick={() => removeCategory(cat)} className="ml-1 hover:opacity-70">
                    <Trash2 size={12} style={{ color: 'var(--warm-coral)' }} />
                  </button>
                </div>
              ))}
              {!(settings.product_categories || []).length && (
                <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>No categories yet. Add some above.</p>
              )}
            </div>
          </>
        )}

        {activeTab === 'homepage' && (
          <>
            <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Homepage Settings</h2>

            <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>
              Manage homepage sections in the <strong>Homepage</strong> tab. You can add as many sections as you like.
            </p>

            <div>
              <label className="block text-sm font-body font-medium mb-2" style={{ color: 'var(--deep-driftwood)' }}>Hero Mode</label>
              <div className="flex gap-3">
                {[{ value: 'side_image', label: 'Side Image' }, { value: 'banner', label: 'Full Banner' }].map(m => (
                  <button key={m.value} onClick={() => set('hero_mode', m.value)}
                    className="px-4 py-2 rounded-full text-sm font-semibold font-body transition-all"
                    style={settings.hero_mode === m.value ? { background: 'var(--warm-coral)', color: 'white' } : { background: 'rgba(255,255,255,0.7)', border: '1px solid var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <MediaUploadField label="Hero Image" value={settings.hero_image_url} onChange={v => set('hero_image_url', v)} accept="image/*" />
            <MediaUploadField label="Hero Video (overrides image)" value={settings.hero_video_url} onChange={v => set('hero_video_url', v)}
              hint="Vimeo, YouTube, Streamable URL or .mp4" accept="video/*" />
            <MediaUploadField label="Checkout Page Background" value={settings.checkout_bg_url} onChange={v => set('checkout_bg_url', v)} accept="image/*" />
          </>
        )}

        {activeTab === 'rewards_info' && (
          <>
            <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Rewards Info Page</h2>
            <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
              Customize the text shown on the "Rewards" info page (linked from the homepage). This page explains how points work before sending customers to the claim page.
            </p>
            <Input label="Page Title" value={settings.rewards_info_title} onChange={v => set('rewards_info_title', v)} placeholder="Knotty Rewards" />
            <div>
              <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>Intro Text</label>
              <textarea value={settings.rewards_info_intro || ''} onChange={e => set('rewards_info_intro', e.target.value)} rows={2}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none resize-none"
                style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
            </div>
            <Input label="How to Earn — Heading" value={settings.rewards_info_how_earn} onChange={v => set('rewards_info_how_earn', v)} placeholder="How to Earn Points" />
            <div>
              <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>How to Earn — Body (use line breaks)</label>
              <textarea value={settings.rewards_info_how_earn_body || ''} onChange={e => set('rewards_info_how_earn_body', e.target.value)} rows={4}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none resize-none"
                style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
            </div>
            <Input label="How to Claim — Heading" value={settings.rewards_info_how_claim} onChange={v => set('rewards_info_how_claim', v)} placeholder="How to Claim Rewards" />
            <div>
              <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>How to Claim — Body (use line breaks)</label>
              <textarea value={settings.rewards_info_how_claim_body || ''} onChange={e => set('rewards_info_how_claim_body', e.target.value)} rows={4}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none resize-none"
                style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
            </div>
            <Input label="Button Label" value={settings.rewards_info_button_label} onChange={v => set('rewards_info_button_label', v)} placeholder="Go to Rewards" />
          </>
        )}

        {activeTab === 'contact' && (
          <>
            <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Contact Details</h2>
            <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>These are shown to customers when they click "Ask the Maker" on product pages.</p>
            <Input label="WhatsApp Number" value={settings.contact_whatsapp} onChange={v => set('contact_whatsapp', v)} placeholder="+64 21 xxx xxx" />
            <Input label="Gmail Address" value={settings.contact_gmail} onChange={v => set('contact_gmail', v)} type="email" placeholder="your@gmail.com" />
            <Input label="Messenger Handle / Username" value={settings.contact_messenger} onChange={v => set('contact_messenger', v)} placeholder="your.facebook.page" />
            <div>
              <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>Custom Contact Text (optional)</label>
              <textarea value={settings.contact_custom_text || ''} onChange={e => set('contact_custom_text', e.target.value)} rows={3}
                placeholder="Feel free to reach out! We'd love to help..."
                className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none resize-none"
                style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
            </div>
            <div>
              <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>Post-Purchase Message</label>
              <textarea value={settings.post_purchase_text || ''} onChange={e => set('post_purchase_text', e.target.value)} rows={3}
                placeholder="Thank you! Please WhatsApp us at +64... to confirm your order details."
                className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none resize-none"
                style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
            </div>
          </>
        )}

        {activeTab === 'payment' && (
          <>
            <h2 className="font-display text-xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>Payment Methods</h2>

            {/* Active method */}
            <div>
              <label className="block text-sm font-body font-medium mb-3" style={{ color: 'var(--deep-driftwood)' }}>Active Payment Method</label>
              <div className="flex gap-3 flex-wrap">
                {PAYMENT_METHODS.map(m => (
                  <button key={m.value} onClick={() => set('active_payment_method', m.value)}
                    className="px-4 py-2 rounded-full text-sm font-semibold font-body transition-all"
                    style={settings.active_payment_method === m.value ? { background: m.color, color: 'white' } : { background: 'rgba(255,255,255,0.7)', border: '1px solid var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Stripe */}
            <div className="glass-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full" style={{ background: '#635BFF' }} />
                <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>Stripe Setup</p>
              </div>
              <div className="text-xs font-body p-3 rounded-xl" style={{ background: 'rgba(99,91,255,0.08)', color: 'var(--deep-driftwood)' }}>
                <p className="font-semibold mb-1">How to connect Stripe:</p>
                <ol className="list-decimal list-inside space-y-0.5 opacity-80">
                  <li>Sign up or log in at dashboard.stripe.com</li>
                  <li>Go to Developers → API Keys</li>
                  <li>Copy your Publishable Key (pk_live_...)</li>
                  <li>Copy your Secret Key (sk_live_...)</li>
                  <li>Paste both below and save</li>
                </ol>
              </div>
              <Input label="Publishable Key" value={settings.payment_stripe_pk} onChange={v => set('payment_stripe_pk', v)} placeholder="pk_live_..." />
              <Input label="Secret Key" value={settings.payment_stripe_sk} onChange={v => set('payment_stripe_sk', v)} placeholder="sk_live_..." />
            </div>

            {/* PayPal */}
            <div className="glass-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full" style={{ background: '#009CDE' }} />
                <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>PayPal Setup</p>
              </div>
              <div className="text-xs font-body p-3 rounded-xl" style={{ background: 'rgba(0,156,222,0.08)', color: 'var(--deep-driftwood)' }}>
                <p className="font-semibold mb-1">How to connect PayPal:</p>
                <ol className="list-decimal list-inside space-y-0.5 opacity-80">
                  <li>Log in to developer.paypal.com</li>
                  <li>Create an App under My Apps & Credentials</li>
                  <li>Copy your Client ID and Secret</li>
                  <li>Paste below and save</li>
                </ol>
              </div>
              <Input label="PayPal Client ID" value={settings.payment_paypal_client_id} onChange={v => set('payment_paypal_client_id', v)} placeholder="AY..." />
              <Input label="PayPal Secret" value={settings.payment_paypal_secret} onChange={v => set('payment_paypal_secret', v)} placeholder="EG..." />
            </div>

            {/* Base44 */}
            <div className="glass-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full" style={{ background: 'var(--warm-coral)' }} />
                <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>Base44 Payments</p>
              </div>
              <div className="text-xs font-body p-3 rounded-xl" style={{ background: 'rgba(232,128,106,0.08)', color: 'var(--deep-driftwood)' }}>
                <p className="opacity-80">Base44 Payments is a built-in payment solution. Enable it below to accept payments directly through the platform without any external setup required.</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-body font-medium" style={{ color: 'var(--deep-driftwood)' }}>Enable Base44 Payments</p>
                <button type="button" onClick={() => set('payment_base44_enabled', !settings.payment_base44_enabled)}
                  className="relative w-12 h-6 rounded-full transition-all"
                  style={{ background: settings.payment_base44_enabled ? 'var(--warm-coral)' : 'var(--ocean-mist)' }}>
                  <div className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all"
                    style={{ left: settings.payment_base44_enabled ? 'calc(100% - 22px)' : '2px' }} />
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === 'delivery' && (
          <>
            <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Delivery Settings</h2>
            <Input label="Default Delivery Fee (NZD)" value={settings.delivery_fee_nzd} onChange={v => set('delivery_fee_nzd', parseFloat(v) || 0)} type="number" placeholder="8.50" hint="This applies unless overridden on individual products" />
          </>
        )}

        {activeTab === 'database' && (
          <>
            <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>External Database</h2>
            <div className="text-sm font-body p-4 rounded-xl" style={{ background: 'rgba(99,91,255,0.08)', color: 'var(--deep-driftwood)' }}>
              <p className="font-semibold mb-2">Connect Supabase</p>
              <ol className="list-decimal list-inside space-y-1 opacity-80 text-xs">
                <li>Go to app.supabase.com and create or open your project</li>
                <li>Navigate to Settings → API</li>
                <li>Copy the Project URL and anon/public key</li>
                <li>Paste below and save</li>
              </ol>
            </div>
            <Input label="Supabase Project URL" value={settings.supabase_url} onChange={v => set('supabase_url', v)} placeholder="https://xxxx.supabase.co" />
            <Input label="Supabase Anon Key" value={settings.supabase_anon_key} onChange={v => set('supabase_anon_key', v)} placeholder="eyJ..." />
          </>
        )}
      </div>

      <div className="flex justify-end">
        <button onClick={handleSave} disabled={saving} className="btn-coral flex items-center gap-2 text-sm disabled:opacity-60">
          <Save size={16} /> {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save All Settings'}
        </button>
      </div>
    </div>
  );
}