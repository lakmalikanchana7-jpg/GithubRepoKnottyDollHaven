const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { Plus, Trash2, Edit2, X } from 'lucide-react';
import KnottyPointsCoin from '@/components/KnottyPointsCoin';

function CodeModal({ item, products, onClose, onSave }) {
  const [form, setForm] = useState(item || {
    code: '', reward_type: 'points', points_amount: 100, product_id: '', product_title: '', product_image: '', max_product_price: 0, max_uses: -1, is_active: true,
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.code) return alert('Code is required');
    setSaving(true);
    if (form.id) await db.entities.RewardCode.update(form.id, form);
    else await db.entities.RewardCode.create(form);
    setSaving(false);
    onSave();
  };

  const selectedProduct = products.find(p => p.id === form.product_id);

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div className="relative w-full max-w-md glass-card p-6 space-y-4"
        initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>{form.id ? 'Edit Code' : 'New Code'}</h2>
          <button onClick={onClose}><X size={16} /></button>
        </div>

        <div>
          <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>Code (uppercase)</label>
          <input value={form.code} onChange={e => set('code', e.target.value.toUpperCase())}
            placeholder="KNOTTY2024"
            className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none tracking-widest"
            style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
        </div>

        <div>
          <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>Reward Type</label>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'points', label: '✦ Points' },
              { key: 'free_product', label: '🎁 Specific Doll' },
              { key: 'free_product_under_price', label: '🎁 Any Doll ≤ $' },
            ].map(t => (
              <button key={t.key} onClick={() => set('reward_type', t.key)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold font-body transition-all"
                style={form.reward_type === t.key ? { background: 'var(--warm-coral)', color: 'white' } : { background: 'rgba(255,255,255,0.6)', border: '1px solid var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {form.reward_type === 'free_product_under_price' && (
          <div>
            <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>Max Product Price (NZD)</label>
            <p className="text-xs font-body mb-2" style={{ color: 'var(--muted-foreground)' }}>The user can claim any doll priced at or below this amount for free.</p>
            <input type="number" value={form.max_product_price} onChange={e => set('max_product_price', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
          </div>
        )}

        {form.reward_type === 'points' && (
          <div>
            <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>Points Amount</label>
            <input type="number" value={form.points_amount} onChange={e => set('points_amount', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
          </div>
        )}

        {form.reward_type === 'free_product' && (
          <div>
            <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>Product</label>
            <select value={form.product_id} onChange={e => {
              const p = products.find(x => x.id === e.target.value);
              set('product_id', e.target.value);
              set('product_title', p?.title || '');
              set('product_image', p?.images?.[0] || '');
            }}
              className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
              <option value="">Select a product...</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
            {selectedProduct?.images?.[0] && <img src={selectedProduct.images[0]} alt="" className="w-16 h-16 rounded-xl object-cover mt-2" />}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>Max Uses (-1 = unlimited)</label>
          <input type="number" value={form.max_uses} onChange={e => set('max_uses', parseInt(e.target.value))}
            className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none"
            style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-glass flex-1 text-sm">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-coral flex-1 text-sm disabled:opacity-60">
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CardModal({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || {
    title: '', description: '', external_url: '', image_url: '', points_hint: '', button_label: 'Play & Earn', terms: '', documents: [], is_active: true, order: 0,
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.title || !form.external_url) return alert('Title and URL required');
    setSaving(true);
    if (form.id) await db.entities.RewardCard.update(form.id, form);
    else await db.entities.RewardCard.create(form);
    setSaving(false);
    onSave();
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto glass-card p-6 space-y-4"
        initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>{form.id ? 'Edit Card' : 'New Earn Card'}</h2>
          <button onClick={onClose}><X size={16} /></button>
        </div>

        {[
          { label: 'Title *', key: 'title', placeholder: 'Follow us on Instagram' },
          { label: 'External URL *', key: 'external_url', placeholder: 'https://instagram.com/...' },
          { label: 'Image URL', key: 'image_url', placeholder: 'https://...' },
          { label: 'Points Hint', key: 'points_hint', placeholder: 'Earn up to 200 points' },
          { label: 'Button Label', key: 'button_label', placeholder: 'Play & Earn' },
        ].map(f => (
          <div key={f.key}>
            <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>{f.label}</label>
            <input value={form[f.key] || ''} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder}
              className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
          </div>
        ))}

        <div>
          <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>Description</label>
          <textarea value={form.description || ''} onChange={e => set('description', e.target.value)} rows={3}
            className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none resize-none"
            style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
        </div>

        <div>
          <label className="block text-xs font-medium font-body mb-1" style={{ color: 'var(--deep-driftwood)' }}>Terms & Conditions</label>
          <textarea value={form.terms || ''} onChange={e => set('terms', e.target.value)} rows={2}
            className="w-full px-3 py-2 rounded-xl text-sm font-body border focus:outline-none resize-none"
            style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-glass flex-1 text-sm">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-coral flex-1 text-sm disabled:opacity-60">
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function AdminCodes() {
  const [codes, setCodes] = useState([]);
  const [cards, setCards] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('codes');
  const [modal, setModal] = useState(null); // { type: 'code'|'card', item?: ... }

  const load = () => {
    Promise.all([
      db.entities.RewardCode.list('-created_date', 100),
      db.entities.RewardCard.list('order', 100),
      db.entities.Product.list('-created_date', 100),
    ]).then(([c, cards, p]) => { setCodes(c); setCards(cards); setProducts(p); }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const deleteCode = async (id) => { if (!window.confirm('Delete?')) return; await db.entities.RewardCode.delete(id); load(); };
  const deleteCard = async (id) => { if (!window.confirm('Delete?')) return; await db.entities.RewardCard.delete(id); load(); };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Reward Codes & Cards</h1>
        <button onClick={() => setModal({ type: tab === 'codes' ? 'code' : 'card' })} className="btn-coral flex items-center gap-2 text-sm">
          <Plus size={16} /> Add {tab === 'codes' ? 'Code' : 'Card'}
        </button>
      </div>

      <div className="flex gap-2">
        {['codes', 'cards'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-2 rounded-full text-xs font-semibold font-body capitalize transition-all"
            style={tab === t ? { background: 'var(--warm-coral)', color: 'white' } : { background: 'rgba(255,255,255,0.6)', border: '1px solid var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
            {t === 'codes' ? '🎫 Claim Codes' : '🃏 Earn Cards'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="glass-card h-16 animate-pulse" />)}</div>
      ) : tab === 'codes' ? (
        <div className="space-y-3">
          {codes.length === 0 ? <div className="glass-card p-12 text-center"><p className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>No codes yet</p></div> :
            codes.map(c => (
              <div key={c.id} className="glass-card p-4 flex items-center gap-4">
                <KnottyPointsCoin size={32} />
                <div className="flex-1">
                  <p className="font-body font-semibold tracking-widest text-sm" style={{ color: 'var(--deep-driftwood)' }}>{c.code}</p>
                  <p className="text-xs font-body mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                    {c.reward_type === 'points' ? `✦ ${c.points_amount} pts` : c.reward_type === 'free_product_under_price' ? `🎁 Any doll ≤ NZ$${c.max_product_price || 0}` : `🎁 ${c.product_title || 'Free doll'}`} · {c.times_used || 0}/{c.max_uses === -1 ? '∞' : c.max_uses} used · {c.is_active ? 'Active' : 'Inactive'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setModal({ type: 'code', item: c })} className="w-8 h-8 rounded-full glass flex items-center justify-center">
                    <Edit2 size={12} />
                  </button>
                  <button onClick={() => deleteCode(c.id)} className="w-8 h-8 rounded-full glass flex items-center justify-center">
                    <Trash2 size={12} style={{ color: 'var(--warm-coral)' }} />
                  </button>
                </div>
              </div>
            ))
          }
        </div>
      ) : (
        <div className="space-y-3">
          {cards.length === 0 ? <div className="glass-card p-12 text-center"><p className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>No earn cards yet</p></div> :
            cards.map(card => (
              <div key={card.id} className="glass-card p-4 flex items-center gap-4">
                {card.image_url ? <img src={card.image_url} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0" /> :
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(232,128,106,0.15)' }}>
                    <span className="text-lg">🃏</span>
                  </div>}
                <div className="flex-1">
                  <p className="font-body font-semibold text-sm" style={{ color: 'var(--deep-driftwood)' }}>{card.title}</p>
                  <p className="text-xs font-body truncate mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{card.points_hint || card.external_url}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setModal({ type: 'card', item: card })} className="w-8 h-8 rounded-full glass flex items-center justify-center">
                    <Edit2 size={12} />
                  </button>
                  <button onClick={() => deleteCard(card.id)} className="w-8 h-8 rounded-full glass flex items-center justify-center">
                    <Trash2 size={12} style={{ color: 'var(--warm-coral)' }} />
                  </button>
                </div>
              </div>
            ))
          }
        </div>
      )}

      <AnimatePresence>
        {modal?.type === 'code' && <CodeModal item={modal.item} products={products} onClose={() => setModal(null)} onSave={() => { setModal(null); load(); }} />}
        {modal?.type === 'card' && <CardModal item={modal.item} onClose={() => setModal(null)} onSave={() => { setModal(null); load(); }} />}
      </AnimatePresence>
    </div>
  );
}