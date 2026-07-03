import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CartDrawer({ open, onClose, cartItems, onRemove, onQuantityChange }) {
  const total = cartItems.reduce((sum, item) => {
    if (item.paid_with_points) return sum;
    return sum + (item.unit_price_nzd + (item.option_extra_price || 0)) * item.quantity;
  }, 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            style={{ background: 'var(--sand-white)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-8 pb-4 border-b" style={{ borderColor: 'var(--ocean-mist)' }}>
              <div>
                <h2 className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Your Cart</h2>
                <p className="text-sm font-body" style={{ color: 'var(--warm-coral)' }}>{cartItems.length} item{cartItems.length !== 1 ? 's' : ''}</p>
              </div>
              <button onClick={onClose} className="w-10 h-10 rounded-full glass flex items-center justify-center hover:scale-105 transition-transform">
                <X size={18} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cartItems.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <ShoppingBag size={48} style={{ color: 'var(--ocean-mist)' }} />
                  <p className="font-display text-xl" style={{ color: 'var(--deep-driftwood)' }}>Your cart is empty</p>
                  <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>Discover our handmade dolls</p>
                  <Link to="/store" onClick={onClose} className="btn-coral">Browse Shop</Link>
                </div>
              )}
              {cartItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  exit={{ opacity: 0, x: 40 }}
                  className="glass-card p-4 flex gap-4"
                >
                  {item.product_image && (
                    <img src={item.product_image} alt={item.product_title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-body font-medium text-sm truncate" style={{ color: 'var(--deep-driftwood)' }}>{item.product_title}</p>
                    {item.selected_option && <p className="text-xs font-body mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{item.selected_option}</p>}
                    {item.paid_with_points ? (
                      <p className="text-sm font-semibold mt-1" style={{ color: 'var(--knotty-gold)' }}>✦ {item.points_price} pts</p>
                    ) : (
                      <p className="text-sm font-semibold mt-1" style={{ color: 'var(--warm-coral)' }}>
                        NZ${((item.unit_price_nzd + (item.option_extra_price || 0)) * item.quantity).toFixed(2)}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => onQuantityChange(item, item.quantity - 1)} className="w-6 h-6 rounded-full glass text-xs flex items-center justify-center">−</button>
                      <span className="text-sm font-body w-4 text-center">{item.quantity}</span>
                      <button onClick={() => onQuantityChange(item, item.quantity + 1)} className="w-6 h-6 rounded-full glass text-xs flex items-center justify-center">+</button>
                    </div>
                  </div>
                  <button onClick={() => onRemove(item)} className="self-start p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                    <Trash2 size={14} style={{ color: 'var(--warm-coral)' }} />
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="px-6 pb-8 pt-4 border-t space-y-4" style={{ borderColor: 'var(--ocean-mist)' }}>
                <div className="flex justify-between items-center">
                  <span className="font-body font-medium" style={{ color: 'var(--deep-driftwood)' }}>Subtotal</span>
                  <span className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>NZ${total.toFixed(2)}</span>
                </div>
                <Link
                  to="/checkout"
                  onClick={onClose}
                  className="btn-coral w-full flex items-center justify-center gap-2 text-center"
                  style={{ display: 'flex' }}
                >
                  Checkout <ArrowRight size={16} />
                </Link>
                <button onClick={onClose} className="w-full btn-glass text-sm">Continue Shopping</button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}