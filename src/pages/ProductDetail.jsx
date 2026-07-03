const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import DeliveryTruckAnimation from '@/components/DeliveryTruckAnimation';
import LiquidBackground from '@/components/LiquidBackground';
import MediaEmbed from '@/components/MediaEmbed';
import KnottyPointsCoin from '@/components/KnottyPointsCoin';
import PointsFlyAnimation from '@/components/PointsFlyAnimation';
import { useCart } from '@/lib/cartContext';
import { ShoppingCart, MessageCircle, Star, FileText, Download, ChevronLeft, ChevronRight, Package, Car, Gift } from 'lucide-react';

function getSalePrice(product) {
  if (!product || product.sale_discount_type === 'none') return null;
  if (product.sale_discount_type === 'percentage') return product.price_nzd * (1 - product.sale_discount_value / 100);
  return product.price_nzd - product.sale_discount_value;
}

function StarRating({ rating, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(s => (
        <button key={s} type="button"
          onClick={() => onRate && onRate(s)}
          onMouseEnter={() => onRate && setHover(s)}
          onMouseLeave={() => onRate && setHover(0)}
          className="transition-transform hover:scale-110"
        >
          <Star size={20} fill={(hover || rating) >= s ? 'var(--knotty-gold)' : 'none'}
            style={{ color: 'var(--knotty-gold)' }} />
        </button>
      ))}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [settings, setSettings] = useState({});
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showContact, setShowContact] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [user, setUser] = useState(null);
  const [userPoints, setUserPoints] = useState(0);
  const [canReview, setCanReview] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [freeClaimable, setFreeClaimable] = useState(false);
  const [freeClaimRedemption, setFreeClaimRedemption] = useState(null);
  const [claimingFree, setClaimingFree] = useState(false);
  const [claimDone, setClaimDone] = useState(false);
  const [showPointsFly, setShowPointsFly] = useState(false);
  const [pointsError, setPointsError] = useState(false);
  const [payConfirm, setPayConfirm] = useState(null);
  const [payDone, setPayDone] = useState(false);
  const [freeRedemptions, setFreeRedemptions] = useState([]);
  const { cartItems, cartCount, addToCart, removeFromCart, updateQuantity, showTruck } = useCart();

  useEffect(() => {
    db.entities.Product.filter({ id }).then(r => setProduct(r[0] || null)).catch(() => {});
    db.entities.SiteSettings.list().then(s => { if (s[0]) setSettings(s[0]); }).catch(() => {});
    db.entities.Review.filter({ product_id: id, status: 'approved' }).then(setReviews).catch(() => {});
    db.auth.me().then(u => {
      setUser(u);
      if (u) {
        db.entities.KnottyPoints.filter({ user_id: u.id }).then(pts => setUserPoints(pts[0]?.balance || 0)).catch(() => {});
        db.entities.Order.filter({ user_id: u.id, status: 'delivered' }).then(orders => {
          const hasDelivered = orders.some(o => o.items?.some(i => i.product_id === id));
          setCanReview(hasDelivered);
        }).catch(() => {});
        // Fetch all unclaimed free product redemptions for this user
        db.entities.CodeRedemption.filter({ user_id: u.id, reward_type: 'free_product' }).then(redemptions => {
          setFreeRedemptions(redemptions.filter(r => !r.claimed));
        }).catch(() => {});
      }
    }).catch(() => {});
  }, [id]);

  // Compute free claim eligibility once product + redemptions are loaded
  useEffect(() => {
    if (!product) return;
    const match = freeRedemptions.find(r =>
      r.product_id === product.id ||
      (r.max_product_price > 0 && product.price_nzd <= r.max_product_price)
    );
    if (match) { setFreeClaimable(true); setFreeClaimRedemption(match); }
    else { setFreeClaimable(false); setFreeClaimRedemption(null); }
  }, [product, freeRedemptions]);

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--sand-white)' }}>
      <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--warm-coral)' }} />
    </div>
  );

  const salePrice = getSalePrice(product);
  const displayPrice = salePrice || product.price_nzd;
  const optionExtra = selectedOption ? (product.options?.find(o => o.name === selectedOption)?.extra_price_nzd || 0) : 0;
  const optionExtraPoints = selectedOption ? (product.options?.find(o => o.name === selectedOption)?.extra_points_price || 0) : 0;
  const finalPrice = displayPrice + optionExtra;
  const totalPointsPrice = (product.knotty_points_price || 0) + optionExtraPoints;
  const allMedia = [...(product.images || []), ...(product.video_url ? [product.video_url] : [])];

  const handleAddToCart = () => {
    addToCart(product, {
      selectedOption,
      optionExtraPrice: optionExtra,
      paidWithPoints: false,
      pointsPrice: 0,
    });
  };

  const handleBuyWithPoints = () => {
    if (userPoints < totalPointsPrice) {
      setPointsError(true);
      setTimeout(() => setPointsError(false), 3500);
      return;
    }
    addToCart(product, {
      selectedOption,
      optionExtraPrice: 0,
      paidWithPoints: true,
      pointsPrice: totalPointsPrice,
    });
  };

  const handleExternalPayment = (url) => {
    window.open(url, '_blank');
    setPayConfirm({ url });
  };

  const confirmExternalPayment = async () => {
    if (!user || !payConfirm) { setPayConfirm(null); return; }
    const reward = product.knotty_points_reward || 0;
    if (reward > 0) {
      const pts = await db.entities.KnottyPoints.filter({ user_id: user.id });
      const current = pts[0];
      const txn = { type: 'earn', amount: reward, description: `External purchase: ${product.title}`, date: new Date().toISOString() };
      if (current) {
        await db.entities.KnottyPoints.update(current.id, {
          balance: (current.balance || 0) + reward,
          total_earned: (current.total_earned || 0) + reward,
          transactions: [...(current.transactions || []), txn],
        });
      } else {
        await db.entities.KnottyPoints.create({
          user_id: user.id, balance: reward, total_earned: reward, total_spent: 0, transactions: [txn],
        });
      }
      setUserPoints(prev => (prev || 0) + reward);
      setShowPointsFly(true);
      setTimeout(() => setShowPointsFly(false), 2500);
    }
    await db.entities.AdminNotification.create({
      type: 'new_order',
      title: `External Payment: ${product.title}`,
      message: `${user.full_name || user.email} completed an external payment for "${product.title}". ${reward} points awarded.`,
      reference_id: product.id,
      is_read: false,
    }).catch(() => {});
    setPayConfirm(null);
    setPayDone(true);
    setTimeout(() => setPayDone(false), 5000);
  };

  const handleFreeClaim = async () => {
    if (!user || !freeClaimRedemption) return;
    setClaimingFree(true);
    const settings = await db.entities.SiteSettings.list().then(s => s[0] || {}).catch(() => ({}));
    const notifEmail = settings.notification_email || 'lakmalikanchana7@gmail.com';

    // Mark redemption as claimed
    await db.entities.CodeRedemption.update(freeClaimRedemption.id, { claimed: true }).catch(() => {});

    // Admin notification
    await db.entities.AdminNotification.create({
      type: 'new_order',
      title: `🎁 Free Claim: ${product.title}`,
      message: `${user.full_name || user.email} has rightfully claimed "${product.title}" for free (reward code redemption). Please contact them to arrange delivery.`,
      reference_id: product.id,
      is_read: false,
    });

    // Email admin
    await db.integrations.Core.SendEmail({
      to: notifEmail,
      subject: `🎁 Free Claim: ${product.title}`,
      body: `A customer has rightfully claimed a free product!\n\nCustomer: ${user.full_name || ''} (${user.email})\nProduct: ${product.title}\n\nThey earned this through a reward code. Please contact them to arrange delivery/pickup via WhatsApp or email.\n\nThis was a legitimate free reward — no payment required.`,
    }).catch(() => {});

    setClaimingFree(false);
    setClaimDone(true);
  };

  const handleSubmitReview = async () => {
    if (!reviewRating || !reviewText.trim() || !user) return;
    setSubmittingReview(true);
    await db.entities.Review.create({
      product_id: id,
      user_id: user.id,
      customer_name: user.full_name,
      customer_email: user.email,
      rating: reviewRating,
      review_text: reviewText,
      status: 'approved',
    });
    setReviewText('');
    setSubmittingReview(false);
    db.entities.Review.filter({ product_id: id, status: 'approved' }).then(setReviews).catch(() => {});
    alert('Thank you! Your review is now live.');
  };

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      <div className="relative z-10">
        <Navbar cartCount={cartCount} onCartClick={() => setCartOpen(true)} />

        <div className="max-w-7xl mx-auto px-6 pt-32 pb-16">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm font-body mb-8" style={{ color: 'var(--muted-foreground)' }}>
            <Link to="/store" className="hover:text-coral transition-colors" style={{ color: 'var(--warm-coral)' }}>Shop</Link>
            <span>/</span>
            <span>{product.title}</span>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Media Theater */}
            <div className="space-y-4">
              {/* Main media */}
              <div className="relative rounded-[3rem] overflow-hidden" style={{ aspectRatio: '4/5' }}>
                {allMedia[selectedImage]?.match(/\.(mp4|webm)/i) || allMedia[selectedImage]?.includes('vimeo') ? (
                  <MediaEmbed url={allMedia[selectedImage]} className="w-full h-full object-cover" controls />
                ) : (
                  <img src={allMedia[selectedImage] || ''} alt={product.title} className="w-full h-full object-cover" />
                )}

                {allMedia.length > 1 && (
                  <>
                    <button onClick={() => setSelectedImage(Math.max(0, selectedImage - 1))}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center">
                      <ChevronLeft size={18} />
                    </button>
                    <button onClick={() => setSelectedImage(Math.min(allMedia.length - 1, selectedImage + 1))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center">
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </div>

              {/* Film strip */}
              {allMedia.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {allMedia.map((m, i) => (
                    <button key={i} onClick={() => setSelectedImage(i)}
                      className="flex-shrink-0 w-16 h-16 rounded-2xl overflow-hidden transition-all"
                      style={{ border: selectedImage === i ? '2px solid var(--warm-coral)' : '2px solid transparent' }}>
                      {m.match(/\.(mp4|webm)/i) || m.includes('vimeo') ? (
                        <div className="w-full h-full flex items-center justify-center" style={{ background: 'var(--ocean-mist)' }}>
                          <span className="text-xs">▶</span>
                        </div>
                      ) : (
                        <img src={m} alt="" className="w-full h-full object-cover" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {/* Title & price */}
              <div>
                {product.category && (
                  <span className="text-xs tracking-[0.25em] uppercase font-body" style={{ color: 'var(--warm-coral)' }}>
                    {product.category}
                  </span>
                )}
                <h1 className="font-display text-4xl md:text-5xl font-light mt-2 mb-4" style={{ color: 'var(--deep-driftwood)' }}>
                  {product.title}
                </h1>

                {reviews.length > 0 && (
                  <div className="flex items-center gap-2 mb-4">
                    <StarRating rating={Math.round(avgRating)} />
                    <span className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>({reviews.length} reviews)</span>
                  </div>
                )}

                <div className="flex items-baseline gap-4">
                  {salePrice ? (
                    <>
                      <span className="font-display text-3xl font-light" style={{ color: 'var(--warm-coral)' }}>NZ${(salePrice + optionExtra).toFixed(2)}</span>
                      <span className="font-body text-lg line-through" style={{ color: 'var(--muted-foreground)' }}>NZ${product.price_nzd.toFixed(2)}</span>
                    </>
                  ) : (
                    <span className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>NZ${finalPrice.toFixed(2)}</span>
                  )}
                </div>

                {/* Knotty Points earning */}
                {product.knotty_points_reward > 0 && (
                  <p className="text-sm font-body mt-2" style={{ color: 'var(--knotty-gold)' }}>
                    ✦ Earn {product.knotty_points_reward} Knotty Points with this purchase
                  </p>
                )}
              </div>

              <div className="knot-divider" />

              {/* Description */}
              {product.description && (
                <p className="font-body text-base leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>
                  {product.description}
                </p>
              )}

              {/* Options */}
              {product.options?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold font-body mb-3" style={{ color: 'var(--deep-driftwood)' }}>Choose Option</p>
                  <div className="flex flex-wrap gap-3">
                    {product.options.map((opt, i) => (
                      <button key={i} type="button"
                        onClick={() => setSelectedOption(selectedOption === opt.name ? null : opt.name)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-2xl transition-all glass-card text-sm font-body"
                        style={selectedOption === opt.name
                          ? { border: '2px solid var(--warm-coral)', color: 'var(--warm-coral)' }
                          : { color: 'var(--deep-driftwood)' }
                        }
                      >
                        {opt.image_url && <img src={opt.image_url} alt={opt.name} className="w-6 h-6 rounded-full object-cover" />}
                        <span>{opt.name}</span>
                        {opt.extra_price_nzd > 0 && <span style={{ color: 'var(--warm-coral)' }}>+NZ${opt.extra_price_nzd}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Points availability info */}
              {product.points_purchase_enabled && product.knotty_points_price > 0 && user && userPoints < totalPointsPrice && (
                <div className="glass-card p-3 flex items-center gap-2">
                  <KnottyPointsCoin size={18} />
                  <p className="text-xs font-body" style={{ color: 'var(--muted-foreground)' }}>
                    You need {totalPointsPrice.toLocaleString()} pts to buy with points (you have {userPoints.toLocaleString()})
                  </p>
                </div>
              )}

              {/* Delivery / Pickup */}
              <div className="flex gap-3">
                {product.delivery_available && (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-body glass-card">
                    <Car size={14} style={{ color: 'var(--warm-coral)' }} /> Delivery Available
                  </div>
                )}
                {product.pickup_available && (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-body glass-card">
                    <Package size={14} style={{ color: 'var(--warm-coral)' }} /> Pickup Available
                  </div>
                )}
              </div>

              {/* Free claim button */}
              {freeClaimable && !claimDone && (
                <motion.button
                  onClick={handleFreeClaim}
                  disabled={claimingFree}
                  className="w-full flex items-center justify-center gap-2 py-4 text-base font-semibold rounded-full"
                  style={{ background: 'linear-gradient(135deg, #c9a840, #f0d060)', color: '#3D3530', boxShadow: '0 4px 20px rgba(201,168,64,0.4)' }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Gift size={18} />
                  {claimingFree ? 'Claiming...' : '🎁 Claim for Free'}
                </motion.button>
              )}

              {claimDone && (
                <div className="glass-card p-5 text-center space-y-3">
                  <p className="text-2xl">🎉</p>
                  <p className="font-display text-xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Claimed! We'll reach out soon.</p>
                  <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
                    The admin has been notified. Please contact us to arrange your free doll:
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {settings.contact_whatsapp && (
                      <a href={`https://wa.me/${settings.contact_whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer"
                        className="btn-coral text-sm flex items-center gap-2">📱 WhatsApp Us</a>
                    )}
                    {settings.contact_gmail && (
                      <a href={`mailto:${settings.contact_gmail}`} className="btn-glass text-sm">✉️ Email Us</a>
                    )}
                  </div>
                </div>
              )}

              {/* Add to cart (NZD) */}
              {!freeClaimable && (
                <div className="flex gap-3">
                  <motion.button
                    onClick={handleAddToCart}
                    className="flex-1 btn-coral flex items-center justify-center gap-2 py-4 text-base"
                    whileTap={{ scale: 0.97 }}
                  >
                    <ShoppingCart size={18} />
                    Add to Cart — NZ${finalPrice.toFixed(2)}
                  </motion.button>
                  <motion.button
                    onClick={() => setShowContact(!showContact)}
                    className="btn-glass flex items-center justify-center gap-2 py-4 px-5"
                    whileTap={{ scale: 0.97 }}
                  >
                    <MessageCircle size={18} style={{ color: 'var(--warm-coral)' }} />
                  </motion.button>
                </div>
              )}

              {/* Buy with Points button — always shown when enabled */}
              {!freeClaimable && product.points_purchase_enabled && totalPointsPrice > 0 && user && (
                <div>
                  <motion.button
                    onClick={handleBuyWithPoints}
                    className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-full"
                    style={{ background: 'linear-gradient(135deg, rgba(201,168,124,0.3), rgba(201,168,124,0.15))', border: '1.5px solid var(--knotty-gold)', color: 'var(--deep-driftwood)' }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <KnottyPointsCoin size={16} />
                    Buy with {totalPointsPrice.toLocaleString()} Knotty Points
                    {product.points_delivery_fee > 0 && <span className="text-xs opacity-70">+{product.points_delivery_fee}pts delivery</span>}
                  </motion.button>
                  {pointsError && (
                    <p className="text-xs font-body mt-2 text-center px-4 py-2 rounded-xl" style={{ background: 'rgba(232,128,106,0.15)', color: 'var(--warm-coral)' }}>
                      ✦ Not enough points — you need {totalPointsPrice.toLocaleString()} pts (you have {userPoints.toLocaleString()})
                    </p>
                  )}
                  {userPoints < totalPointsPrice && !pointsError && (
                    <p className="text-xs font-body mt-1.5 text-center" style={{ color: 'var(--muted-foreground)' }}>
                      You have {userPoints.toLocaleString()} of {totalPointsPrice.toLocaleString()} pts needed
                    </p>
                  )}
                </div>
              )}

              {/* Multiple external payment buttons */}
              {(product.payment_buttons?.length > 0) && (
                <div className="flex flex-wrap gap-2">
                  {product.payment_buttons.map((btn, i) => btn.url && (
                    <button key={i} onClick={() => handleExternalPayment(btn.url)}
                      className="flex-1 text-center text-sm font-body font-semibold py-3 px-4 rounded-full transition-all hover:opacity-80"
                      style={{ background: 'rgba(99,91,255,0.1)', border: '1px solid rgba(99,91,255,0.3)', color: '#635BFF' }}>
                      {btn.label || 'Pay Now'}
                    </button>
                  ))}
                </div>
              )}
              {/* Legacy single payment button */}
              {!product.payment_buttons?.length && product.external_payment_url && (
                <button onClick={() => handleExternalPayment(product.external_payment_url)}
                  className="w-full block text-center text-sm font-body font-semibold py-3 px-4 rounded-full transition-all hover:opacity-80"
                  style={{ background: 'rgba(99,91,255,0.1)', border: '1px solid rgba(99,91,255,0.3)', color: '#635BFF' }}>
                  {product.external_payment_label || 'Buy Now'}
                </button>
              )}

              {/* External payment success notification */}
              {payDone && product.knotty_points_reward > 0 && (
                <motion.div className="glass-card p-4 flex items-center gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <KnottyPointsCoin size={28} />
                  <p className="text-sm font-body" style={{ color: 'var(--deep-driftwood)' }}>
                    🎉 Payment recognised! You earned <span className="font-semibold" style={{ color: 'var(--knotty-gold)' }}>{product.knotty_points_reward} Knotty Points</span>.
                  </p>
                </motion.div>
              )}

              {/* Contact reveal */}
              <AnimatePresence>
                {showContact && (
                  <motion.div
                    className="glass-card p-5 space-y-3"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <p className="text-sm font-semibold font-body" style={{ color: 'var(--deep-driftwood)' }}>Ask the Maker</p>
                    {settings.contact_custom_text && (
                      <p className="text-sm font-body" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>{settings.contact_custom_text}</p>
                    )}
                    {settings.contact_whatsapp && (
                      <a href={`https://wa.me/${settings.contact_whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 text-sm font-body hover:opacity-80 transition-opacity"
                        style={{ color: '#25D366' }}>
                        <span>📱</span> WhatsApp: {settings.contact_whatsapp}
                      </a>
                    )}
                    {settings.contact_gmail && (
                      <a href={`mailto:${settings.contact_gmail}`}
                        className="flex items-center gap-2 text-sm font-body hover:opacity-80 transition-opacity"
                        style={{ color: '#EA4335' }}>
                        <span>✉️</span> {settings.contact_gmail}
                      </a>
                    )}
                    {settings.contact_messenger && (
                      <a href={`https://m.me/${settings.contact_messenger}`} target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 text-sm font-body hover:opacity-80 transition-opacity"
                        style={{ color: '#0084FF' }}>
                        <span>💬</span> Messenger
                      </a>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Documents */}
              {product.documents?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold font-body mb-3" style={{ color: 'var(--deep-driftwood)' }}>Attached Documents</p>
                  <div className="space-y-2">
                    {product.documents.map((doc, i) => (
                      <a key={i} href={doc.url} target="_blank" rel="noreferrer" download
                        className="flex items-center gap-3 px-4 py-3 rounded-2xl glass-card hover:opacity-80 transition-opacity text-sm font-body"
                        style={{ color: 'var(--deep-driftwood)' }}>
                        <FileText size={16} style={{ color: 'var(--warm-coral)' }} />
                        {doc.name || 'Document'}
                        <Download size={14} className="ml-auto" style={{ color: 'var(--muted-foreground)' }} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Reviews section */}
          <div className="mt-24">
            <div className="knot-divider mb-12" />
            <div className="text-center mb-12">
              <p className="text-sm tracking-[0.25em] uppercase font-body mb-2" style={{ color: 'var(--warm-coral)' }}>✦ Reviews</p>
              <h2 className="font-display text-4xl font-light mb-3" style={{ color: 'var(--deep-driftwood)' }}>What our customers say</h2>
              <p className="font-body max-w-md mx-auto text-base" style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}>
                We truly care for your opinion and will change our products based on your feedback.
              </p>
            </div>

            {/* Reviews list */}
            {reviews.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6 mb-12">
                {reviews.map(r => (
                  <motion.div key={r.id} className="glass-card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold font-body text-sm" style={{ color: 'var(--deep-driftwood)' }}>{r.customer_name || 'Customer'}</p>
                        <p className="text-xs font-body mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                          {new Date(r.created_date).toLocaleDateString()}
                        </p>
                      </div>
                      <StarRating rating={r.rating} />
                    </div>
                    <p className="font-body text-sm leading-relaxed" style={{ color: 'var(--deep-driftwood)', opacity: 0.75 }}>{r.review_text}</p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-center font-body mb-12" style={{ color: 'var(--muted-foreground)' }}>No reviews yet — be the first!</p>
            )}

            {/* Write a review */}
            {canReview && (
              <div className="glass-card p-8 max-w-xl mx-auto">
                <h3 className="font-display text-2xl font-light mb-6" style={{ color: 'var(--deep-driftwood)' }}>Write a Review</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-body mb-2" style={{ color: 'var(--deep-driftwood)' }}>Your Rating</p>
                    <StarRating rating={reviewRating} onRate={setReviewRating} />
                  </div>
                  <textarea
                    value={reviewText}
                    onChange={e => setReviewText(e.target.value)}
                    placeholder="Share your experience with this doll..."
                    rows={4}
                    className="w-full px-4 py-3 rounded-2xl text-sm font-body border focus:outline-none resize-none"
                    style={{ background: 'rgba(255,255,255,0.6)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}
                  />
                  <button onClick={handleSubmitReview} disabled={submittingReview} className="btn-coral w-full py-3">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <Footer settings={settings} />
      </div>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cartItems={cartItems} onRemove={removeFromCart} onQuantityChange={updateQuantity} />
      <DeliveryTruckAnimation show={showTruck} />
      <PointsFlyAnimation trigger={showPointsFly} amount={product?.knotty_points_reward || 0} />

      {/* External payment confirmation modal */}
      <AnimatePresence>
        {payConfirm && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setPayConfirm(null)} />
            <motion.div className="relative w-full max-w-md glass-card p-6 space-y-4"
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}>
              <div className="text-center">
                <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(201,168,124,0.2)' }}>
                  <KnottyPointsCoin size={32} />
                </div>
                <h2 className="font-display text-2xl font-light mb-2" style={{ color: 'var(--deep-driftwood)' }}>Complete Your Payment</h2>
                <p className="text-sm font-body" style={{ color: 'var(--muted-foreground)' }}>
                  We've opened the payment page in a new tab. Once you've completed your payment, tap below to claim your Knotty Points.
                </p>
                {product.knotty_points_reward > 0 && (
                  <p className="text-sm font-body font-semibold mt-3" style={{ color: 'var(--knotty-gold)' }}>
                    ✦ Earn {product.knotty_points_reward} Knotty Points
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setPayConfirm(null)} className="btn-glass flex-1 text-sm">Cancel</button>
                <button onClick={confirmExternalPayment} className="btn-coral flex-1 text-sm">
                  ✓ I've Paid
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}