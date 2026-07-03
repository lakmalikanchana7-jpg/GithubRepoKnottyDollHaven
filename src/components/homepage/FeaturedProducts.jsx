import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Star, Sparkles } from 'lucide-react';

function getSalePrice(product) {
  if (!product || product.sale_discount_type === 'none') return null;
  if (product.sale_discount_type === 'percentage') {
    return product.price_nzd * (1 - product.sale_discount_value / 100);
  }
  return product.price_nzd - product.sale_discount_value;
}

function TiltCard({ product, index }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const salePrice = getSalePrice(product);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    setTilt({ x: dy * -10, y: dx * 10 });
  };
  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60, rotate: index === 0 ? -3 : index === 2 ? 3 : 0 }}
      animate={inView ? { opacity: 1, y: 0, rotate: 0 } : {}}
      transition={{ duration: 0.8, delay: index * 0.15 }}
      style={{ perspective: '1000px' }}
    >
      <motion.div
        className="glass-card overflow-hidden cursor-pointer group"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Image */}
        <div className="relative overflow-hidden" style={{ aspectRatio: '3/4' }}>
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--soft-rose), var(--ocean-mist))' }}>
              <span className="font-display text-3xl opacity-30" style={{ color: 'var(--deep-driftwood)' }}>✦</span>
            </div>
          )}

          {/* Sale badge */}
          {salePrice && (
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-white text-xs font-semibold font-body"
              style={{ background: 'var(--warm-coral)' }}>
              SALE
            </div>
          )}

          {/* Points badge */}
          {product.points_purchase_enabled && (
            <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold font-body"
              style={{ background: 'rgba(201,168,124,0.9)', color: 'white' }}>
              ✦ Points
            </div>
          )}

          {/* Gold aura on hover */}
          <motion.div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: 'radial-gradient(ellipse at center, rgba(201,168,124,0.2) 0%, transparent 70%)' }}
          />
        </div>

        {/* Info */}
        <div className="p-6">
          <h3 className="font-display text-xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>{product.title}</h3>
          <div className="flex items-center gap-3 mb-4">
            {salePrice ? (
              <>
                <span className="font-body font-semibold text-lg" style={{ color: 'var(--warm-coral)' }}>NZ${salePrice.toFixed(2)}</span>
                <span className="font-body text-sm line-through" style={{ color: 'var(--muted-foreground)' }}>NZ${product.price_nzd.toFixed(2)}</span>
              </>
            ) : (
              <span className="font-body font-semibold text-lg" style={{ color: 'var(--deep-driftwood)' }}>NZ${product.price_nzd.toFixed(2)}</span>
            )}
          </div>
          {product.points_purchase_enabled && product.knotty_points_price > 0 && (
            <p className="text-xs font-body mb-4" style={{ color: 'var(--knotty-gold)' }}>
              ✦ or {product.knotty_points_price.toLocaleString()} Knotty Points
            </p>
          )}
          <Link
            to={`/product/${product.id}`}
            className="btn-coral w-full text-sm text-center"
            style={{ display: 'block' }}
          >
            Shop Now
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function FeaturedProducts({ products = [] }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });

  if (!products.length) return null;

  return (
    <section className="relative py-24 overflow-hidden" style={{ background: 'linear-gradient(180deg, var(--sand-white) 0%, rgba(242,165,142,0.08) 100%)' }}>
      <div className="aura-coral absolute top-0 right-0 w-1/2 h-full pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          ref={ref}
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <p className="text-sm tracking-[0.3em] uppercase font-body mb-4" style={{ color: 'var(--warm-coral)' }}>✦ Featured</p>
          <h2 className="font-display text-5xl md:text-6xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>
            Crafted to <em>be loved</em>
          </h2>
          <p className="font-body text-lg max-w-md mx-auto" style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}>
            Hand-selected pieces that capture the essence of our craft
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.slice(0, 3).map((product, i) => (
            <TiltCard key={product.id} product={product} index={i} />
          ))}
        </div>

        <motion.div
          className="text-center mt-14"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
        >
          <Link to="/store" className="btn-glass inline-flex items-center gap-2 text-base">
            <Sparkles size={16} style={{ color: 'var(--warm-coral)' }} />
            View Full Collection
          </Link>
        </motion.div>
      </div>
    </section>
  );
}