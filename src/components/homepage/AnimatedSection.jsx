import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import MediaEmbed from '../MediaEmbed';

function PinnedZoom({ section }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.4 });
  return (
    <section ref={ref} className="relative min-h-screen flex items-center overflow-hidden py-24">
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute inset-0"
          animate={inView ? { scale: 1.08 } : { scale: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        >
          {section.image_url && <img src={section.image_url} alt="" className="w-full h-full object-cover opacity-20" />}
        </motion.div>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, var(--sand-white), rgba(250,246,240,0.85))' }} />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9 }}
        >
          <p className="text-sm tracking-[0.3em] uppercase font-body mb-4" style={{ color: 'var(--warm-coral)' }}>✦ Discover</p>
          <h2 className="font-display text-5xl md:text-7xl font-light mb-6 leading-tight" style={{ color: 'var(--deep-driftwood)' }}>{section.heading}</h2>
          <p className="font-body text-lg leading-relaxed max-w-xl mx-auto" style={{ color: 'var(--deep-driftwood)', opacity: 0.7 }}>{section.description}</p>
        </motion.div>
        {section.image_url && (
          <motion.div
            className="mt-12 rounded-[3rem] overflow-hidden max-w-xl mx-auto shadow-2xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            {section.media_type === 'video' ? (
              <MediaEmbed url={section.video_url || section.image_url} className="w-full aspect-video object-cover" autoPlay loop muted controls={false} />
            ) : (
              <img src={section.image_url} alt={section.heading} className="w-full aspect-video object-cover" />
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}

function DiagonalSplit({ section }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.3 });
  return (
    <section ref={ref} className="relative min-h-screen flex items-center overflow-hidden py-24">
      <div className="w-full max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-0 items-stretch">
        {/* Text side */}
        <motion.div
          className="glass-card p-10 md:p-16 flex flex-col justify-center"
          style={{ borderRadius: '3rem 0 0 3rem' }}
          initial={{ opacity: 0, x: -60 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -60 }}
          transition={{ duration: 0.9 }}
        >
          <p className="text-xs tracking-[0.3em] uppercase font-body mb-4" style={{ color: 'var(--warm-coral)' }}>✦ The Craft</p>
          <h2 className="font-display text-4xl md:text-6xl font-light mb-6 leading-tight" style={{ color: 'var(--deep-driftwood)' }}>{section.heading}</h2>
          <p className="font-body text-lg leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.7 }}>{section.description}</p>
        </motion.div>
        {/* Image side - diagonal clip */}
        <motion.div
          className="relative overflow-hidden min-h-64 md:min-h-auto"
          style={{ borderRadius: '0 3rem 3rem 0', clipPath: 'polygon(8% 0, 100% 0, 100% 100%, 0 100%)' }}
          initial={{ opacity: 0, x: 60 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 60 }}
          transition={{ duration: 0.9, delay: 0.2 }}
        >
          {section.media_type === 'video' ? (
            <MediaEmbed url={section.video_url || section.image_url} className="w-full h-full object-cover" autoPlay loop muted controls={false} />
          ) : section.image_url ? (
            <img src={section.image_url} alt={section.heading} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full min-h-64" style={{ background: 'linear-gradient(135deg, var(--soft-rose), var(--ocean-mist))' }} />
          )}
        </motion.div>
      </div>
    </section>
  );
}

function FloatingCards({ section }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.3 });
  return (
    <section ref={ref} className="relative py-24 overflow-hidden">
      <div className="aura-pink absolute inset-0 pointer-events-none" />
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="font-display text-5xl md:text-6xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>{section.heading}</h2>
          <p className="font-body text-lg max-w-xl mx-auto" style={{ color: 'var(--deep-driftwood)', opacity: 0.7 }}>{section.description}</p>
        </motion.div>
        {section.image_url && (
          <div className="grid md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="glass-card overflow-hidden"
                initial={{ opacity: 0, y: 50 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                transition={{ duration: 0.7, delay: i * 0.15 }}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
              >
                <img src={section.image_url} alt="" className="w-full aspect-square object-cover" />
                <div className="p-4">
                  <p className="font-display text-lg font-light" style={{ color: 'var(--deep-driftwood)' }}>{section.heading}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function HorizontalSlide({ section }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.4 });
  return (
    <section ref={ref} className="relative py-24 overflow-hidden">
      <div className="aura-mist absolute inset-0 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row-reverse items-center gap-12">
        <motion.div
          className="flex-1 md:max-w-md"
          initial={{ opacity: 0, x: 80 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 80 }}
          transition={{ duration: 1 }}
        >
          <p className="text-xs tracking-[0.3em] uppercase font-body mb-4" style={{ color: 'var(--warm-coral)' }}>✦ Our Vision</p>
          <h2 className="font-display text-5xl md:text-6xl font-light mb-6 leading-tight" style={{ color: 'var(--deep-driftwood)' }}>{section.heading}</h2>
          <p className="font-body text-lg leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.7 }}>{section.description}</p>
        </motion.div>
        <motion.div
          className="flex-1 w-full max-w-lg"
          initial={{ opacity: 0, x: -80 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -80 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <div className="rounded-[3rem] overflow-hidden" style={{ aspectRatio: '3/4' }}>
            {section.image_url ? (
              section.media_type === 'video' ? (
                <MediaEmbed url={section.video_url || section.image_url} className="w-full h-full object-cover" autoPlay loop muted controls={false} />
              ) : (
                <img src={section.image_url} alt={section.heading} className="w-full h-full object-cover" />
              )
            ) : (
              <div className="w-full h-full" style={{ background: 'linear-gradient(135deg, var(--ocean-mist), var(--soft-rose))' }} />
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function StaggeredGrid({ section }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.3 });
  return (
    <section ref={ref} className="relative py-24 overflow-hidden">
      <div className="aura-coral absolute inset-0 pointer-events-none" />
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        >
          <h2 className="font-display text-5xl md:text-6xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>{section.heading}</h2>
          <p className="font-body text-lg max-w-xl mx-auto" style={{ color: 'var(--deep-driftwood)', opacity: 0.7 }}>{section.description}</p>
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="glass-card overflow-hidden"
              style={{ borderRadius: '2rem', aspectRatio: i % 2 === 0 ? '3/4' : '4/3' }}
              initial={{ opacity: 0, y: 40, rotate: i % 2 === 0 ? -2 : 2 }}
              animate={inView ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: 40 }}
              transition={{ duration: 0.7, delay: i * 0.1 }}
              whileHover={{ scale: 1.03 }}
            >
              {section.image_url && <img src={section.image_url} alt="" className="w-full h-full object-cover" />}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const ANIMATION_MAP = {
  pinned_zoom: PinnedZoom,
  diagonal_split: DiagonalSplit,
  floating_cards: FloatingCards,
  horizontal_slide: HorizontalSlide,
  staggered_grid: StaggeredGrid,
};

export default function AnimatedSection({ section, index }) {
  const style = section.animation_style || ['pinned_zoom', 'diagonal_split', 'horizontal_slide', 'floating_cards', 'staggered_grid'][index % 5];
  const Component = ANIMATION_MAP[style] || PinnedZoom;
  return <Component section={section} />;
}