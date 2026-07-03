const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LiquidBackground from '@/components/LiquidBackground';
import { useCart } from '@/lib/cartContext';
import { Star, Send } from 'lucide-react';

function StarRating({ rating, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} type="button"
          onClick={() => onRate && onRate(s)}
          onMouseEnter={() => onRate && setHover(s)}
          onMouseLeave={() => onRate && setHover(0)}
          className="transition-transform hover:scale-110">
          <Star size={22} fill={(hover || rating) >= s ? 'var(--knotty-gold)' : 'none'} style={{ color: 'var(--knotty-gold)' }} />
        </button>
      ))}
    </div>
  );
}

export default function Reviews() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({});
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const { cartCount } = useCart();

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
    db.entities.SiteSettings.list().then(s => setSettings(s[0] || {})).catch(() => {});
    // Load ALL products (including inactive/out of stock) so users can tag any previous product
    db.entities.Product.list('-created_date', 200).then(setProducts).catch(() => setProducts([]));
    db.entities.Review.filter({ status: 'approved' }, '-created_date', 50).then(setReviews).catch(() => setReviews([]));
    setLoading(false);
  }, []);

  const handleSubmit = async () => {
    if (!user) return;
    if (!selectedProduct) return alert('Please select a product to review');
    if (!reviewText.trim()) return alert('Please write your review');
    setSubmitting(true);
    const product = products.find(p => p.id === selectedProduct);
    await db.entities.Review.create({
      product_id: selectedProduct,
      user_id: user.id,
      customer_name: user.full_name,
      customer_email: user.email,
      rating,
      review_text: reviewText,
      status: 'approved',
    });
    setReviewText('');
    setRating(5);
    setSelectedProduct('');
    setSubmitting(false);
    setSuccess(true);
    db.entities.Review.filter({ status: 'approved' }, '-created_date', 50).then(setReviews).catch(() => setReviews([]));
    setTimeout(() => setSuccess(false), 5000);
  };

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      <div className="relative z-10">
        <Navbar cartCount={cartCount} onCartClick={() => {}} />

        <div className="max-w-4xl mx-auto px-6 pt-32 pb-16">
          {/* Header */}
          <div className="text-center mb-12">
            <p className="text-sm tracking-[0.3em] uppercase font-body mb-3" style={{ color: 'var(--warm-coral)' }}>✦ Customer Love</p>
            <h1 className="font-display text-5xl md:text-6xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>
              Reviews
            </h1>
            <p className="font-body text-lg max-w-md mx-auto" style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}>
              Share your experience with our handmade dolls. Tag any product you've loved — even ones no longer in stock.
            </p>
          </div>

          {/* Write a review */}
          <motion.div className="glass-card p-8 mb-12" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {!user ? (
              <div className="text-center py-6">
                <p className="font-body mb-4" style={{ color: 'var(--muted-foreground)' }}>Sign in to write a review</p>
                <a href="/login" className="btn-coral inline-block">Sign In</a>
              </div>
            ) : (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Write a Review</h2>

                {success && (
                  <p className="text-sm font-body px-4 py-3 rounded-xl" style={{ background: 'rgba(100,180,100,0.15)', color: '#2D6B2D' }}>
                    ✓ Thank you! Your review is now live.
                  </p>
                )}

                {/* Product selector */}
                <div>
                  <label className="block text-sm font-body font-medium mb-2" style={{ color: 'var(--deep-driftwood)' }}>Tag a Product</label>
                  <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl text-sm font-body border focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}>
                    <option value="">Select a product...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.title}{p.is_active ? '' : ' (out of stock)'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-sm font-body font-medium mb-2" style={{ color: 'var(--deep-driftwood)' }}>Your Rating</label>
                  <StarRating rating={rating} onRate={setRating} />
                </div>

                {/* Review text */}
                <div>
                  <label className="block text-sm font-body font-medium mb-2" style={{ color: 'var(--deep-driftwood)' }}>Your Review</label>
                  <textarea value={reviewText} onChange={e => setReviewText(e.target.value)} rows={4}
                    placeholder="Tell us what you loved about this doll..."
                    className="w-full px-4 py-3 rounded-2xl text-sm font-body border focus:outline-none resize-none"
                    style={{ background: 'rgba(255,255,255,0.6)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }} />
                </div>

                <button onClick={handleSubmit} disabled={submitting} className="btn-coral flex items-center gap-2 disabled:opacity-60">
                  <Send size={16} /> {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            )}
          </motion.div>

          {/* Approved reviews */}
          <div>
            <h2 className="font-display text-3xl font-light mb-6" style={{ color: 'var(--deep-driftwood)' }}>What Customers Say</h2>
            {loading ? (
              <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass-card h-32 animate-pulse" />)}</div>
            ) : reviews.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <p className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>No reviews yet — be the first!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {reviews.map((r, i) => {
                  const product = products.find(p => p.id === r.product_id);
                  return (
                    <motion.div key={r.id} className="glass-card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold font-body text-sm" style={{ color: 'var(--deep-driftwood)' }}>{r.customer_name || 'Customer'}</p>
                          {product && <p className="text-xs font-body mt-0.5" style={{ color: 'var(--warm-coral)' }}>{product.title}</p>}
                          <p className="text-xs font-body mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{new Date(r.created_date).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star key={s} size={12} fill={r.rating >= s ? 'var(--knotty-gold)' : 'none'} style={{ color: 'var(--knotty-gold)' }} />
                          ))}
                        </div>
                      </div>
                      <p className="font-body text-sm leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>{r.review_text}</p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <Footer settings={settings} />
      </div>
    </div>
  );
}