const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LiquidBackground from '@/components/LiquidBackground';
import KnottyPointsCoin from '@/components/KnottyPointsCoin';
import { useCart } from '@/lib/cartContext';
import { Sparkles, Gift, Coins, ArrowRight } from 'lucide-react';

export default function RewardsInfo() {
  const [settings, setSettings] = useState({});
  const [points, setPoints] = useState(null);
  const [user, setUser] = useState(null);
  const { cartCount } = useCart();

  useEffect(() => {
    db.entities.SiteSettings.list().then(s => setSettings(s[0] || {})).catch(() => {});
    db.auth.me().then(u => {
      setUser(u);
      if (u) db.entities.KnottyPoints.filter({ user_id: u.id }).then(p => setPoints(p[0] || null)).catch(() => {});
    }).catch(() => {});
  }, []);

  const title = settings.rewards_info_title || 'Knotty Rewards';
  const intro = settings.rewards_info_intro || 'Earn Knotty Points with every purchase and redeem them for beautiful handmade dolls.';
  const howEarn = settings.rewards_info_how_earn || 'How to Earn Points';
  const howEarnBody = settings.rewards_info_how_earn_body || '';
  const howClaim = settings.rewards_info_how_claim || 'How to Claim Rewards';
  const howClaimBody = settings.rewards_info_how_claim_body || '';
  const btnLabel = settings.rewards_info_button_label || 'Go to Rewards';

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      <div className="relative z-10">
        <Navbar cartCount={cartCount} onCartClick={() => {}} />

        <div className="max-w-3xl mx-auto px-6 pt-32 pb-16">
          {/* Header */}
          <motion.div className="text-center mb-12" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-center mb-4">
              <KnottyPointsCoin size={64} />
            </div>
            <p className="text-sm tracking-[0.3em] uppercase font-body mb-3" style={{ color: 'var(--warm-coral)' }}>✦ Loyalty Program</p>
            <h1 className="font-display text-5xl md:text-6xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>
              {title}
            </h1>
            <p className="font-body text-lg max-w-xl mx-auto" style={{ color: 'var(--deep-driftwood)', opacity: 0.7 }}>
              {intro}
            </p>
          </motion.div>

          {/* Balance card (if logged in) */}
          {user && points && (
            <motion.div className="glass-card p-6 mb-10 flex items-center gap-4"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <KnottyPointsCoin size={44} />
              <div>
                <p className="text-xs tracking-widest uppercase font-body" style={{ color: 'var(--knotty-gold)' }}>Your Balance</p>
                <p className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>
                  {(points.balance || 0).toLocaleString()} pts
                </p>
              </div>
            </motion.div>
          )}

          {/* How to Earn */}
          <motion.div className="glass-card p-8 mb-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(201,168,124,0.2)' }}>
                <Coins size={18} style={{ color: 'var(--knotty-gold)' }} />
              </div>
              <h2 className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>{howEarn}</h2>
            </div>
            <p className="font-body text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>
              {howEarnBody}
            </p>
          </motion.div>

          {/* How to Claim */}
          <motion.div className="glass-card p-8 mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(232,128,106,0.2)' }}>
                <Gift size={18} style={{ color: 'var(--warm-coral)' }} />
              </div>
              <h2 className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>{howClaim}</h2>
            </div>
            <p className="font-body text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>
              {howClaimBody}
            </p>
          </motion.div>

          {/* CTA button */}
          <motion.div className="text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <Link to="/claim" className="btn-coral inline-flex items-center gap-2 text-base">
              <Sparkles size={18} /> {btnLabel} <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>

        <Footer settings={settings} />
      </div>
    </div>
  );
}