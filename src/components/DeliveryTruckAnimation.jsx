import { motion, AnimatePresence } from 'framer-motion';

export default function DeliveryTruckAnimation({ show }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed bottom-8 left-0 z-50 pointer-events-none"
          initial={{ x: '-120px' }}
          animate={{ x: 'calc(100vw + 120px)' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="relative">
            {/* Truck SVG - macramé string style line art */}
            <svg width="110" height="60" viewBox="0 0 110 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Body */}
              <rect x="12" y="15" width="70" height="32" rx="6" fill="rgba(242,165,142,0.9)" stroke="#E8806A" strokeWidth="2"/>
              {/* Cab */}
              <rect x="72" y="22" width="28" height="25" rx="5" fill="rgba(232,128,106,0.95)" stroke="#E8806A" strokeWidth="2"/>
              {/* Window */}
              <rect x="76" y="26" width="18" height="12" rx="3" fill="rgba(214,234,232,0.7)" stroke="#D6EAE8" strokeWidth="1.5"/>
              {/* Macramé knot detail on body */}
              <circle cx="47" cy="31" r="8" fill="none" stroke="#C9A87C" strokeWidth="1.5" strokeDasharray="3 2"/>
              <text x="43" y="35" fontSize="10" fill="#C9A87C" fontFamily="serif">✦</text>
              {/* Wheels */}
              <circle cx="28" cy="47" r="9" fill="#3D3530" stroke="#E8806A" strokeWidth="2"/>
              <circle cx="28" cy="47" r="4" fill="#FAF6F0"/>
              <circle cx="82" cy="47" r="9" fill="#3D3530" stroke="#E8806A" strokeWidth="2"/>
              <circle cx="82" cy="47" r="4" fill="#FAF6F0"/>
              {/* Exhaust smoke */}
              <circle cx="103" cy="22" r="3" fill="rgba(247,197,181,0.6)"/>
              <circle cx="107" cy="17" r="4" fill="rgba(242,165,142,0.5)"/>
              <circle cx="104" cy="12" r="2.5" fill="rgba(247,197,181,0.4)"/>
            </svg>
            {/* Dust particles */}
            <motion.div
              className="absolute -left-8 bottom-3"
              animate={{ opacity: [0, 0.6, 0], scale: [0.5, 1.2, 0.8] }}
              transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 0.2 }}
            >
              <div className="w-2 h-2 rounded-full bg-sunset-pink opacity-40" style={{ background: 'rgba(242,165,142,0.5)' }}/>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}