import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import KnottyPointsCoin from './KnottyPointsCoin';

// Renders floating coins that fly up to the top-right points bar
export default function PointsFlyAnimation({ trigger, amount, targetRef }) {
  const [coins, setCoins] = useState([]);

  useEffect(() => {
    if (!trigger) return;
    const count = Math.min(amount > 0 ? Math.ceil(Math.log(amount + 1) * 2) : 3, 8);
    const newCoins = Array.from({ length: count }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 120 - 60,
      delay: i * 0.08,
    }));
    setCoins(newCoins);
    const t = setTimeout(() => setCoins([]), 1800);
    return () => clearTimeout(t);
  }, [trigger]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100]">
      <AnimatePresence>
        {coins.map(coin => (
          <motion.div
            key={coin.id}
            className="absolute"
            style={{ bottom: '40%', left: '50%' }}
            initial={{ opacity: 1, x: coin.x, y: 0, scale: 1 }}
            animate={{ opacity: 0, x: coin.x - 40, y: -window.innerHeight * 0.6, scale: 0.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, delay: coin.delay, ease: [0.2, 0.8, 0.4, 1] }}
          >
            <KnottyPointsCoin size={28} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}