import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import KnottyPointsCoin from './KnottyPointsCoin';

// Physics balls + reveal animation for claim code rewards
function Ball({ x, y, vx, vy, color, size }) {
  return (
    <motion.div
      className="absolute rounded-full flex items-center justify-center font-display font-light"
      style={{
        width: size, height: size, left: x, top: y,
        background: color,
        boxShadow: `0 4px 20px ${color}80`,
      }}
    >
      <span style={{ fontSize: size * 0.35, color: 'rgba(255,255,255,0.7)' }}>✦</span>
    </motion.div>
  );
}

const COLORS = ['#E8806A', '#F2A58E', '#C9A87C', '#D6EAE8', '#F7C5B5', '#E8C97A'];

export default function RewardRevealAnimation({ show, reward, onDone }) {
  const [phase, setPhase] = useState('falling'); // falling | zoom | reveal | done
  const [balls, setBalls] = useState([]);
  const [mainBall, setMainBall] = useState(null);
  const rafRef = useRef(null);
  const ballsRef = useRef([]);

  useEffect(() => {
    if (!show) { setPhase('falling'); return; }

    // Create physics balls
    const w = window.innerWidth;
    const newBalls = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * (w - 80) + 20,
      y: -80 - Math.random() * 300,
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 2 + 1,
      color: COLORS[i % COLORS.length],
      size: Math.random() * 40 + 40,
    }));
    ballsRef.current = newBalls.map(b => ({ ...b }));
    setBalls(newBalls);
    setPhase('falling');

    // Pick main ball
    const main = newBalls[Math.floor(newBalls.length / 2)];
    setMainBall(main);

    // Physics loop
    let t = 0;
    function tick() {
      t++;
      ballsRef.current = ballsRef.current.map(b => {
        let ny = b.y + b.vy;
        let nvy = b.vy + 0.3;
        const floor = window.innerHeight * 0.75;
        if (ny + b.size > floor) { ny = floor - b.size; nvy = -Math.abs(nvy) * 0.55; }
        return { ...b, y: ny, vy: nvy, x: b.x + b.vx };
      });
      setBalls([...ballsRef.current]);
      if (t < 90) { rafRef.current = requestAnimationFrame(tick); }
      else {
        // Zoom to main ball
        setPhase('zoom');
        setTimeout(() => { setPhase('reveal'); }, 800);
        setTimeout(() => { setPhase('done'); onDone?.(); }, 3200);
      }
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [show]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[200] overflow-hidden" style={{ background: 'rgba(61,53,48,0.85)', backdropFilter: 'blur(8px)' }}>
      {/* Physics balls */}
      <AnimatePresence>
        {phase === 'falling' && balls.map(b => (
          <div key={b.id} className="absolute rounded-full flex items-center justify-center"
            style={{ width: b.size, height: b.size, left: b.x, top: b.y, background: b.color, boxShadow: `0 4px 20px ${b.color}60`, transition: 'none' }}>
            <span style={{ fontSize: b.size * 0.35, color: 'rgba(255,255,255,0.6)' }}>✦</span>
          </div>
        ))}
      </AnimatePresence>

      {/* Zoom and reveal */}
      <AnimatePresence>
        {phase === 'zoom' && (
          <motion.div className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div className="rounded-full flex items-center justify-center"
              style={{ background: 'var(--warm-coral)', boxShadow: '0 0 120px rgba(232,128,106,0.6)' }}
              initial={{ width: 80, height: 80 }} animate={{ width: 300, height: 300 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
              <span className="font-display text-6xl text-white" style={{ opacity: 0.4 }}>✦</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prize reveal */}
      <AnimatePresence>
        {phase === 'reveal' && (
          <motion.div className="absolute inset-0 flex items-center justify-center p-8"
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <div className="glass-card p-10 max-w-sm w-full text-center" style={{ boxShadow: '0 0 80px rgba(232,128,106,0.3)' }}>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}>
                {reward?.reward_type === 'points' ? (
                  <>
                    <div className="flex justify-center mb-4">
                      <div className="relative">
                        {/* Coins flying to center */}
                        {[...Array(6)].map((_, i) => (
                          <motion.div key={i} className="absolute"
                            style={{ top: '50%', left: '50%' }}
                            initial={{ x: (Math.cos(i / 6 * Math.PI * 2)) * 80, y: (Math.sin(i / 6 * Math.PI * 2)) * 80, opacity: 1, scale: 1 }}
                            animate={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                            transition={{ delay: 0.2 + i * 0.05, duration: 0.6 }}>
                            <KnottyPointsCoin size={24} />
                          </motion.div>
                        ))}
                        <KnottyPointsCoin size={72} />
                      </div>
                    </div>
                    <p className="font-display text-2xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>You earned</p>
                    <p className="font-display text-6xl font-light mb-1" style={{ color: 'var(--knotty-gold)' }}>+{reward.points_amount}</p>
                    <p className="font-body text-sm" style={{ color: 'var(--warm-coral)' }}>Knotty Points</p>
                  </>
                ) : (
                  <>
                    {reward?.product_image && <img src={reward.product_image} alt="" className="w-32 h-32 object-cover rounded-2xl mx-auto mb-4" />}
                    <p className="font-display text-2xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>🎉 Free Doll!</p>
                    <p className="font-body font-semibold" style={{ color: 'var(--warm-coral)' }}>{reward?.product_title}</p>
                    <p className="font-body text-sm mt-2" style={{ color: 'var(--muted-foreground)' }}>Added to your account</p>
                  </>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip */}
      <button onClick={() => { setPhase('done'); onDone?.(); }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-sm font-body hover:text-white transition-colors">
        tap to skip
      </button>
    </div>
  );
}