const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LiquidBackground from '@/components/LiquidBackground';
import KnottyPointsCoin from '@/components/KnottyPointsCoin';
import RewardRevealAnimation from '@/components/RewardRevealAnimation';
import { useCart } from '@/lib/cartContext';
import { ExternalLink, FileText, ChevronRight, X } from 'lucide-react';

function RewardCardModal({ card, onClose }) {
  const [leaving, setLeaving] = useState(false);

  const handlePlay = () => {
    setLeaving(true);
    setTimeout(() => { window.open(card.external_url, '_blank'); onClose(); }, 400);
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div className="relative w-full max-w-md glass-card p-0 overflow-hidden"
        initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }}>
        {card.image_url && (
          <div className="relative h-52 overflow-hidden">
            <img src={card.image_url} alt={card.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent, rgba(61,53,48,0.6))' }} />
          </div>
        )}
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <h2 className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>{card.title}</h2>
            <button onClick={onClose} className="w-8 h-8 rounded-full glass flex items-center justify-center flex-shrink-0"><X size={14} /></button>
          </div>
          {card.points_hint && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(201,168,124,0.15)' }}>
              <KnottyPointsCoin size={20} />
              <span className="text-sm font-body font-medium" style={{ color: 'var(--knotty-gold)' }}>{card.points_hint}</span>
            </div>
          )}
          {card.description && <p className="text-sm font-body leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>{card.description}</p>}
          {card.terms && (
            <details className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>
              <summary className="cursor-pointer font-medium mb-1">Terms & Conditions</summary>
              <p className="mt-2 leading-relaxed">{card.terms}</p>
            </details>
          )}
          {(card.documents || []).length > 0 && (
            <div className="space-y-2">
              {card.documents.map((doc, i) => (
                <a key={i} href={doc.url} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 text-sm font-body hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--warm-coral)', opacity: 0.8 }}>
                  <FileText size={14} /> {doc.name}
                </a>
              ))}
            </div>
          )}
          <button onClick={handlePlay}
            className="btn-coral w-full flex items-center justify-center gap-2 mt-2"
            style={{ opacity: leaving ? 0.6 : 1 }}>
            <ExternalLink size={16} /> {card.button_label || 'Play & Earn'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ClaimCode() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({});
  const [cards, setCards] = useState([]);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [reward, setReward] = useState(null);
  const [showReveal, setShowReveal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { cartCount } = useCart();

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
    db.entities.SiteSettings.list().then(s => setSettings(s[0] || {}));
    db.entities.RewardCard.filter({ is_active: true }, 'order', 20).then(setCards).catch(() => setCards([]));
  }, []);

  const handleClaim = async () => {
    if (!code.trim()) return;
    setError(''); setSuccess(''); setLoading(true);
    
    const allCodes = await db.entities.RewardCode.filter({ is_active: true });
    const matched = allCodes.find(c => c.code.toLowerCase() === code.trim().toLowerCase());

    if (!matched) { setError('Code not found or already expired.'); setLoading(false); return; }
    if (matched.max_uses !== -1 && matched.times_used >= matched.max_uses) {
      setError('This code has reached its maximum uses.'); setLoading(false); return;
    }

    // Check if user already redeemed
    if (user) {
      const existing = await db.entities.CodeRedemption.filter({ user_id: user.id, code_id: matched.id });
      if (existing.length > 0) { setError('You have already redeemed this code.'); setLoading(false); return; }
    }

    // Record redemption
    await db.entities.CodeRedemption.create({
      code_id: matched.id, code: matched.code,
      user_id: user?.id || 'guest',
      reward_type: matched.reward_type === 'free_product_under_price' ? 'free_product' : matched.reward_type,
      points_earned: matched.points_amount || 0,
      product_id: matched.product_id || '',
      product_title: matched.reward_type === 'free_product_under_price' ? `Any doll under NZ$${matched.max_product_price || 0}` : (matched.product_title || ''),
      max_product_price: matched.max_product_price || 0,
    });

    // Update times_used
    await db.entities.RewardCode.update(matched.id, { times_used: (matched.times_used || 0) + 1 });

    // If points reward & logged in, update KnottyPoints
    if (matched.reward_type === 'points' && user && matched.points_amount > 0) {
      const pts = await db.entities.KnottyPoints.filter({ user_id: user.id });
      const current = pts[0];
      const txn = { type: 'earn', amount: matched.points_amount, description: `Code: ${matched.code}`, date: new Date().toISOString() };
      if (current) {
        await db.entities.KnottyPoints.update(current.id, {
          balance: (current.balance || 0) + matched.points_amount,
          total_earned: (current.total_earned || 0) + matched.points_amount,
          transactions: [...(current.transactions || []), txn],
        });
      } else {
        await db.entities.KnottyPoints.create({
          user_id: user.id, balance: matched.points_amount,
          total_earned: matched.points_amount, total_spent: 0, transactions: [txn],
        });
      }
    }

    setReward(matched);
    setCode('');
    setLoading(false);
    setShowReveal(true);
  };

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      <div className="relative z-10">
        <Navbar cartCount={cartCount} onCartClick={() => {}} />

        <div className="max-w-4xl mx-auto px-6 pt-32 pb-16">
          {/* Header */}
          <div className="text-center mb-12">
            <p className="text-sm tracking-[0.3em] uppercase font-body mb-3" style={{ color: 'var(--warm-coral)' }}>✦ Claim & Earn</p>
            <h1 className="font-display text-5xl md:text-6xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>
              Knotty <em>Rewards</em>
            </h1>
            <p className="font-body text-lg max-w-md mx-auto" style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}>
              Enter a code to earn points or claim a free doll. Complete challenges to earn more.
            </p>
          </div>

          {/* Code claim box */}
          <motion.div className="glass-card p-8 mb-12 text-center"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-center mb-4">
              <KnottyPointsCoin size={56} />
            </div>
            <h2 className="font-display text-2xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>Have a code?</h2>
            <p className="text-sm font-body mb-6" style={{ color: 'var(--muted-foreground)' }}>Type it below and hit Claim</p>

            {error && <p className="text-sm font-body mb-4 px-4 py-2 rounded-xl" style={{ background: 'rgba(232,128,106,0.15)', color: 'var(--warm-coral)' }}>{error}</p>}

            {!user && (
              <p className="text-sm font-body mb-4" style={{ color: 'var(--muted-foreground)' }}>
                <a href="/login" style={{ color: 'var(--warm-coral)' }}>Sign in</a> to save points to your account
              </p>
            )}

            <div className="flex gap-3 max-w-sm mx-auto">
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && handleClaim()}
                placeholder="KNOTTY2024"
                className="flex-1 px-4 py-3 rounded-2xl text-base font-body border focus:outline-none text-center tracking-widest uppercase"
                style={{ background: 'rgba(255,255,255,0.8)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)', fontSize: '16px' }}
              />
              <button onClick={handleClaim} disabled={loading || !code.trim()}
                className="btn-coral px-6 disabled:opacity-50">
                {loading ? '...' : 'Claim'}
              </button>
            </div>
          </motion.div>

          {/* Earn more cards */}
          {cards.length > 0 && (
            <div>
              <p className="font-display text-3xl font-light mb-6" style={{ color: 'var(--deep-driftwood)' }}>Earn More Points</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {cards.map((card, i) => (
                  <motion.button key={card.id} onClick={() => setSelectedCard(card)}
                    className="glass-card p-0 overflow-hidden text-left hover:scale-[1.02] transition-transform cursor-pointer w-full"
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                    {card.image_url && (
                      <div className="relative h-40 overflow-hidden">
                        <img src={card.image_url} alt={card.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent, rgba(61,53,48,0.5))' }} />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-display text-lg font-light mb-1" style={{ color: 'var(--deep-driftwood)' }}>{card.title}</h3>
                          {card.points_hint && (
                            <div className="flex items-center gap-1.5">
                              <KnottyPointsCoin size={16} />
                              <span className="text-xs font-body font-medium" style={{ color: 'var(--knotty-gold)' }}>{card.points_hint}</span>
                            </div>
                          )}
                        </div>
                        <ChevronRight size={18} style={{ color: 'var(--warm-coral)', flexShrink: 0 }} />
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </div>

        <Footer settings={settings} />
      </div>

      {/* Card modal */}
      <AnimatePresence>
        {selectedCard && <RewardCardModal card={selectedCard} onClose={() => setSelectedCard(null)} />}
      </AnimatePresence>

      {/* Reward reveal animation */}
      <RewardRevealAnimation show={showReveal} reward={reward} onDone={() => setShowReveal(false)} />
    </div>
  );
}