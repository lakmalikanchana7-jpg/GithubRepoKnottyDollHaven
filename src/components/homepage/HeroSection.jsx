import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import MediaEmbed from '../MediaEmbed';

export default function HeroSection({ settings }) {
  const { hero_mode, hero_image_url, hero_video_url } = settings || {};
  const mediaUrl = hero_video_url || hero_image_url;
  const isBanner = hero_mode === 'banner';

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden" style={{ background: 'var(--sand-white)' }}>
      {/* Background aura */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="aura-coral absolute top-0 left-0 w-full h-full" />
        <div className="aura-mist absolute bottom-0 right-0 w-3/4 h-3/4" />
      </div>

      {isBanner ? (
        /* BANNER MODE: full-bleed image with frosted overlay */
        <div className="relative w-full h-screen">
          {mediaUrl ? (
            <MediaEmbed
              url={mediaUrl}
              className="absolute inset-0 w-full h-full object-cover"
              autoPlay loop muted controls={false}
            />
          ) : (
            <div className="absolute inset-0 w-full h-full" style={{ background: 'linear-gradient(135deg, #F2A58E 0%, #FAF6F0 50%, #D6EAE8 100%)' }} />
          )}
          <div className="absolute inset-0" style={{ background: 'rgba(61,53,48,0.25)' }} />
          <div className="absolute inset-0 flex items-center justify-center px-6">
            <motion.div
              className="glass-card p-12 text-center max-w-2xl"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
            >
              <motion.p
                className="text-sm font-body tracking-[0.3em] uppercase mb-4"
                style={{ color: 'var(--warm-coral)' }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                Knotty Dolls Haven
              </motion.p>
              <motion.h1
                className="font-display text-5xl md:text-7xl font-light leading-tight mb-6"
                style={{ color: 'var(--deep-driftwood)' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                Handmade
                <br />
                <em>with love</em>
              </motion.h1>
              <motion.p
                className="font-body text-lg mb-8"
                style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.75 }}
                transition={{ delay: 0.9 }}
              >
                Each doll woven from pure coastal warmth, knotted by hand with intention.
              </motion.p>
              <Link to="/store" className="btn-coral inline-flex items-center gap-2 text-base">
                Explore the Haven
              </Link>
            </motion.div>
          </div>
        </div>
      ) : (
        /* SIDE IMAGE MODE: split layout */
        <div className="relative w-full max-w-7xl mx-auto px-6 pt-28 pb-16 grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Text */}
          <div>
            <motion.p
              className="text-sm font-body tracking-[0.3em] uppercase mb-4"
              style={{ color: 'var(--warm-coral)' }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              Knotty Dolls Haven
            </motion.p>
            <motion.h1
              className="font-display text-5xl md:text-7xl lg:text-8xl font-light leading-[1.05] mb-6"
              style={{ color: 'var(--deep-driftwood)' }}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              Handmade
              <br />
              <span className="italic" style={{ color: 'var(--warm-coral)' }}>with love</span>
            </motion.h1>
            <motion.p
              className="font-body text-lg leading-relaxed mb-8 max-w-md"
              style={{ color: 'var(--deep-driftwood)', opacity: 0.7 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.7, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              Each doll is a tactile poem — woven from the finest macramé cord, shaped by patient hands, and infused with coastal warmth.
            </motion.p>
            <motion.div
              className="flex items-center gap-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
            >
              <Link to="/store" className="btn-coral text-base">Explore the Haven</Link>
              <Link to="/rewards" className="btn-glass text-base">Rewards</Link>
            </motion.div>
            {/* Knot decoration */}
            <motion.div className="mt-12 flex items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
              <div className="knot-divider w-16 h-px" />
              <span className="text-xs font-body tracking-widest" style={{ color: 'var(--warm-coral)', opacity: 0.6 }}>✦ SCROLL TO DISCOVER ✦</span>
              <div className="knot-divider w-16 h-px" />
            </motion.div>
          </div>

          {/* Right: Image */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 1 }}
          >
            <div className="relative rounded-[3rem] overflow-hidden" style={{ aspectRatio: '4/5' }}>
              {mediaUrl ? (
                <MediaEmbed
                  url={mediaUrl}
                  className="w-full h-full object-cover"
                  autoPlay loop muted controls={false}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--soft-rose) 0%, var(--ocean-mist) 100%)' }}>
                  <div className="text-center opacity-50">
                    <p className="font-display text-2xl" style={{ color: 'var(--deep-driftwood)' }}>Add your hero image</p>
                    <p className="text-sm font-body mt-2" style={{ color: 'var(--muted-foreground)' }}>Set in admin dashboard</p>
                  </div>
                </div>
              )}
              {/* Glass overlay card */}
              <div className="absolute bottom-6 left-6 right-6">
                <div className="glass-card px-5 py-4">
                  <p className="font-display text-lg font-light" style={{ color: 'var(--deep-driftwood)' }}>✦ Handcrafted in New Zealand</p>
                  <p className="text-xs font-body mt-1" style={{ color: 'var(--warm-coral)' }}>Every knot tells a story</p>
                </div>
              </div>
            </div>
            {/* Floating badge */}
            <motion.div
              className="absolute -top-4 -right-4 glass-card px-4 py-3"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <p className="text-xs font-body font-semibold" style={{ color: 'var(--knotty-gold)' }}>✦ HANDMADE</p>
            </motion.div>
          </motion.div>
        </div>
      )}

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <ArrowDown size={18} style={{ color: 'var(--warm-coral)' }} />
      </motion.div>
    </section>
  );
}