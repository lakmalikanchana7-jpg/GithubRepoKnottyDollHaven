import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import MediaEmbed from '../MediaEmbed';
import KnottyPointsCoin from '../KnottyPointsCoin';

function getSalePrice(product) {
  if (!product || product.sale_discount_type === 'none') return null;
  if (product.sale_discount_type === 'percentage') {
    return product.price_nzd * (1 - product.sale_discount_value / 100);
  }
  return product.price_nzd - product.sale_discount_value;
}

export default function ProductCard({ product, onAddToCart }) {
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();
  const salePrice = getSalePrice(product);
  const hasHoverMedia = product.hover_media_type && product.hover_media_type !== 'none';

  const goToProduct = () => navigate(`/product/${product.id}`);

  return (
    <motion.div
      className="glass-card overflow-hidden group cursor-pointer"
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={goToProduct}
    >
      {/* Image */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '3/4' }}>
        <div>
          {/* Base image */}
          <img
            src={product.images?.[0] || ''}
            alt={product.title}
            className="w-full h-full object-cover transition-all duration-700"
            style={{ opacity: hovered && hasHoverMedia ? 0 : 1, transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
          />
          {/* Hover media */}
          {hasHoverMedia && (
            <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: hovered ? 1 : 0 }}>
              {product.hover_media_type === 'video' ? (
                <MediaEmbed
                  url={product.hover_video_url}
                  className="w-full h-full object-cover"
                  autoPlay loop muted controls={false}
                />
              ) : (
                <img src={product.hover_image_url} alt={product.title} className="w-full h-full object-cover" />
              )}
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {salePrice && (
            <span className="px-2.5 py-1 rounded-full text-white text-xs font-semibold font-body"
              style={{ background: 'var(--warm-coral)' }}>
              {product.sale_discount_type === 'percentage' ? `-${product.sale_discount_value}%` : `SALE`}
            </span>
          )}
          {product.points_purchase_enabled && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold font-body"
              style={{ background: 'rgba(201,168,124,0.9)', color: 'white' }}>
              ✦ Pts
            </span>
          )}
        </div>

        {/* Glass hover overlay */}
        <motion.div
          className="absolute inset-0 flex items-end p-4"
          style={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="w-full glass rounded-2xl p-3 flex items-center justify-between">
            <div>
              {salePrice ? (
                <>
                  <p className="font-body font-semibold text-sm" style={{ color: 'var(--warm-coral)' }}>NZ${salePrice.toFixed(2)}</p>
                  <p className="font-body text-xs line-through" style={{ color: 'var(--muted-foreground)' }}>NZ${product.price_nzd.toFixed(2)}</p>
                </>
              ) : (
                <p className="font-body font-semibold text-sm" style={{ color: 'var(--deep-driftwood)' }}>NZ${product.price_nzd.toFixed(2)}</p>
              )}
              {product.points_purchase_enabled && product.knotty_points_price > 0 && (
                <div className="flex items-center gap-1 mt-0.5">
                  <KnottyPointsCoin size={12} />
                  <span className="text-xs font-body" style={{ color: 'var(--knotty-gold)' }}>{product.knotty_points_price} pts</span>
                </div>
              )}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-white transition-transform hover:scale-110"
              style={{ background: 'var(--warm-coral)' }}
            >
              <ShoppingCart size={15} />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Info */}
      <div className="p-5">
        <h3 className="font-display text-lg font-light mb-1" style={{ color: 'var(--deep-driftwood)' }}>
          {product.title}
        </h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {salePrice ? (
              <>
                <span className="font-body font-semibold" style={{ color: 'var(--warm-coral)' }}>NZ${salePrice.toFixed(2)}</span>
                <span className="font-body text-sm line-through" style={{ color: 'var(--muted-foreground)' }}>NZ${product.price_nzd.toFixed(2)}</span>
              </>
            ) : (
              <span className="font-body font-semibold" style={{ color: 'var(--deep-driftwood)' }}>NZ${product.price_nzd.toFixed(2)}</span>
            )}
          </div>
          {product.points_purchase_enabled && product.knotty_points_price > 0 && (
            <div className="flex items-center gap-1">
              <KnottyPointsCoin size={14} />
              <span className="text-xs font-body font-medium" style={{ color: 'var(--knotty-gold)' }}>{product.knotty_points_price} pts</span>
            </div>
          )}
        </div>
        {product.external_payment_url && (
          <a href={product.external_payment_url} target="_blank" rel="noreferrer"
            onClick={e => e.stopPropagation()}
            className="mt-2 block text-center text-xs font-body font-semibold py-1.5 px-3 rounded-full transition-all hover:opacity-80"
            style={{ background: 'rgba(99,91,255,0.12)', color: '#635BFF' }}>
            {product.external_payment_label || 'Buy via external link'}
          </a>
        )}
      </div>
    </motion.div>
  );
}