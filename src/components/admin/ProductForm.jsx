const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { X, Plus, Trash2 } from 'lucide-react';
import MediaUploadField from '../MediaUploadField';

const defaultProduct = {
  title: '', description: '', price_nzd: '', category: 'other',
  sale_discount_type: 'none', sale_discount_value: 0,
  images: [], video_url: '', hover_media_type: 'none', hover_image_url: '', hover_video_url: '',
  options: [], documents: [],
  knotty_points_reward: 0, knotty_points_price: 0, points_purchase_enabled: false,
  delivery_available: true, pickup_available: true,
  is_featured: false, is_active: true, category: 'other', stock_count: -1,
};

export default function ProductForm({ product, onSave, onClose }) {
  const [form, setForm] = useState(product ? { ...defaultProduct, ...product } : { ...defaultProduct });
  const [saving, setSaving] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [tab, setTab] = useState('basic');
  const [categories, setCategories] = useState(['boho', 'mini', 'seasonal', 'other']);

  useEffect(() => {
    db.entities.SiteSettings.list().then(s => {
      if (s[0]?.product_categories?.length) setCategories(s[0].product_categories);
    }).catch(() => {});
  }, []);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const addImage = (url) => {
    if (!url) return;
    set('images', [...(form.images || []), url]);
    setNewImageUrl('');
  };
  const removeImage = (i) => set('images', form.images.filter((_, idx) => idx !== i));

  const addOption = () => set('options', [...(form.options || []), { name: '', description: '', image_url: '', extra_price_nzd: 0 }]);
  const updateOption = (i, key, val) => {
    const opts = [...form.options];
    opts[i] = { ...opts[i], [key]: val };
    set('options', opts);
  };
  const removeOption = (i) => set('options', form.options.filter((_, idx) => idx !== i));

  const addDocument = () => set('documents', [...(form.documents || []), { name: '', url: '' }]);
  const updateDoc = (i, key, val) => {
    const docs = [...form.documents];
    docs[i] = { ...docs[i], [key]: val };
    set('documents', docs);
  };
  const removeDoc = (i) => set('documents', form.documents.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    if (!form.title || !form.price_nzd) return alert('Title and price are required');
    setSaving(true);
    const data = { ...form, price_nzd: parseFloat(form.price_nzd) };
    if (product?.id) {
      await db.entities.Product.update(product.id, data);
    } else {
      await db.entities.Product.create(data);
    }
    setSaving(false);
    onSave();
  };

  const TABS = [
    { key: 'basic', label: 'Basic' },
    { key: 'media', label: 'Media' },
    { key: 'options', label: 'Options' },
    { key: 'pricing', label: 'Pricing & Points' },
    { key: 'delivery', label: 'Delivery' },
    { key: 'docs', label: 'Documents' },
    { key: 'payment_link', label: 'Pay Link' },
  ];

  const Input = ({ label, value, onChange, type = 'text', placeholder, className = '' }) => (
    <div className={className}>
      {label && <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>{label}</label>}
      <input type={type} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none"
        style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
    </div>
  );

  const Toggle = ({ label, checked, onChange, sub }) => (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm font-body font-medium" style={{ color: 'var(--deep-driftwood)' }}>{label}</p>
        {sub && <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>{sub}</p>}
      </div>
      <button type="button" onClick={() => onChange(!checked)}
        className="relative w-12 h-6 rounded-full transition-all flex-shrink-0"
        style={{ background: checked ? 'var(--warm-coral)' : 'var(--ocean-mist)' }}>
        <div className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all"
          style={{ left: checked ? 'calc(100% - 22px)' : '2px' }} />
      </button>
    </div>
  );

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-[2rem] overflow-hidden"
        style={{ background: 'var(--sand-white)' }}
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b flex-shrink-0" style={{ borderColor: 'var(--ocean-mist)' }}>
          <h2 className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>
            {product ? 'Edit Product' : 'New Product'}
          </h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full glass flex items-center justify-center"><X size={16} /></button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-4 pt-4 flex-shrink-0 overflow-x-auto">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold font-body whitespace-nowrap transition-all"
              style={tab === t.key ? { background: 'var(--warm-coral)', color: 'white' } : { color: 'var(--deep-driftwood)', opacity: 0.6 }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {tab === 'basic' && (
            <>
              <Input label="Product Title *" value={form.title} onChange={v => set('title', v)} placeholder="Boho Macramé Doll" />
              <div>
                <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>Description</label>
                <textarea value={form.description || ''} onChange={e => set('description', e.target.value)} rows={4} placeholder="Describe this beautiful doll..."
                  className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none resize-none"
                  style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Price (NZD) *" value={form.price_nzd} onChange={v => set('price_nzd', v)} type="number" placeholder="49.99" />
                <div>
                  <label className="block text-sm font-body font-medium mb-1.5" style={{ color: 'var(--deep-driftwood)' }}>Category</label>
                  <select value={form.category || 'other'} onChange={e => set('category', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <Input label="Stock Count (-1 = unlimited)" value={form.stock_count} onChange={v => set('stock_count', parseInt(v))} type="number" />
              <Toggle label="Active (visible in store)" checked={form.is_active} onChange={v => set('is_active', v)} />
              <Toggle label="Featured" checked={form.is_featured} onChange={v => set('is_featured', v)} sub="Shows in homepage featured section (max 3)" />
            </>
          )}

          {tab === 'media' && (
            <>
              <div>
                <label className="block text-sm font-body font-medium mb-2" style={{ color: 'var(--deep-driftwood)' }}>Product Images</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(form.images || []).map((img, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button onClick={() => removeImage(i)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/90 flex items-center justify-center">
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
                <MediaUploadField
                  label="Add Image"
                  value={newImageUrl}
                  onChange={(url) => { if (url) addImage(url); }}
                  accept="image/*"
                />
              </div>
              <MediaUploadField label="Product Video (optional)" value={form.video_url} onChange={v => set('video_url', v)}
                hint="Vimeo, Streamable, YouTube URL or upload .mp4" accept="video/*" />
              <div>
                <label className="block text-sm font-body font-medium mb-2" style={{ color: 'var(--deep-driftwood)' }}>Hover Media</label>
                <select value={form.hover_media_type || 'none'} onChange={e => set('hover_media_type', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none mb-3"
                  style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                  <option value="none">No hover media</option>
                  <option value="image">Hover Image</option>
                  <option value="video">Hover Video</option>
                </select>
                {form.hover_media_type === 'image' && (
                  <MediaUploadField label="Hover Image" value={form.hover_image_url} onChange={v => set('hover_image_url', v)} accept="image/*" />
                )}
                {form.hover_media_type === 'video' && (
                  <MediaUploadField label="Hover Video" value={form.hover_video_url} onChange={v => set('hover_video_url', v)} accept="video/*" />
                )}
              </div>
            </>
          )}

          {tab === 'options' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-body font-medium" style={{ color: 'var(--deep-driftwood)' }}>Product Options</p>
                <button onClick={addOption} className="btn-coral text-xs flex items-center gap-1"><Plus size={12} /> Add Option</button>
              </div>
              {(form.options || []).map((opt, i) => (
                <div key={i} className="glass-card p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>Option {i + 1}</p>
                    <button onClick={() => removeOption(i)}><Trash2 size={14} style={{ color: 'var(--warm-coral)' }} /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input value={opt.name} onChange={v => updateOption(i, 'name', v)} placeholder="Option name" />
                    <Input value={opt.extra_price_nzd} onChange={v => updateOption(i, 'extra_price_nzd', parseFloat(v) || 0)} type="number" placeholder="Extra price NZD" />
                  </div>
                  <Input value={opt.description} onChange={v => updateOption(i, 'description', v)} placeholder="Description" />
                  <MediaUploadField label="Option Image" value={opt.image_url} onChange={v => updateOption(i, 'image_url', v)} accept="image/*" />
                </div>
              ))}
            </div>
          )}

          {tab === 'pricing' && (
            <>
              <div>
                <label className="block text-sm font-body font-medium mb-2" style={{ color: 'var(--deep-driftwood)' }}>Sale Discount</label>
                <select value={form.sale_discount_type || 'none'} onChange={e => set('sale_discount_type', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none mb-2"
                  style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                  <option value="none">No discount</option>
                  <option value="percentage">Percentage (%)</option>
                  <option value="amount">Fixed amount (NZD)</option>
                </select>
                {form.sale_discount_type !== 'none' && (
                  <Input value={form.sale_discount_value} onChange={v => set('sale_discount_value', parseFloat(v) || 0)} type="number"
                    placeholder={form.sale_discount_type === 'percentage' ? 'e.g. 20 for 20%' : 'e.g. 10 for NZ$10 off'} />
                )}
              </div>
              <div className="knot-divider" />
              <Input label="Knotty Points Reward (on purchase)" value={form.knotty_points_reward} onChange={v => set('knotty_points_reward', parseInt(v) || 0)} type="number" placeholder="e.g. 50" />
              <Toggle label="Allow Buy with Points" checked={form.points_purchase_enabled} onChange={v => set('points_purchase_enabled', v)} />
              {form.points_purchase_enabled && (
                <Input label="Points Price" value={form.knotty_points_price} onChange={v => set('knotty_points_price', parseInt(v) || 0)} type="number" placeholder="e.g. 500" />
              )}
            </>
          )}

          {tab === 'delivery' && (
            <>
              <Toggle label="Delivery Available" checked={form.delivery_available} onChange={v => set('delivery_available', v)} />
              <Toggle label="Pickup Available" checked={form.pickup_available} onChange={v => set('pickup_available', v)} />
              <Input label="Delivery Fee Override (NZD, leave blank for default)" value={form.delivery_fee_override || ''} onChange={v => set('delivery_fee_override', v ? parseFloat(v) : undefined)} type="number" />
            </>
          )}

          {tab === 'payment_link' && (
            <>
              <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
                Optionally link this product directly to a Stripe payment link, PayPal.me URL, or any external checkout URL. When set, a button with this link appears on the store card and product page.
              </p>
              <Input label="External Payment URL" value={form.external_payment_url || ''} onChange={v => set('external_payment_url', v)} placeholder="https://buy.stripe.com/... or https://paypal.me/..." />
              <Input label="Button Label" value={form.external_payment_label || ''} onChange={v => set('external_payment_label', v)} placeholder="Buy via Stripe" />
            </>
          )}

          {tab === 'docs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-body font-medium" style={{ color: 'var(--deep-driftwood)' }}>Attached Documents</p>
                <button onClick={addDocument} className="btn-coral text-xs flex items-center gap-1"><Plus size={12} /> Add Document</button>
              </div>
              {(form.documents || []).map((doc, i) => (
                <div key={i} className="glass-card p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>Document {i + 1}</p>
                    <button onClick={() => removeDoc(i)}><Trash2 size={14} style={{ color: 'var(--warm-coral)' }} /></button>
                  </div>
                  <Input value={doc.name} onChange={v => updateDoc(i, 'name', v)} placeholder="Document name" />
                  <MediaUploadField label="File (PDF, image, etc)" value={doc.url} onChange={v => updateDoc(i, 'url', v)} accept=".pdf,image/*" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex gap-3 flex-shrink-0" style={{ borderColor: 'var(--ocean-mist)' }}>
          <button onClick={onClose} className="btn-glass flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-coral flex-1 disabled:opacity-60">
            {saving ? 'Saving...' : (product ? 'Save Changes' : 'Create Product')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}