const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ProductCard from '@/components/store/ProductCard';
import DeliveryTruckAnimation from '@/components/DeliveryTruckAnimation';
import LiquidBackground from '@/components/LiquidBackground';
import { useCart } from '@/lib/cartContext';
import { Search, SlidersHorizontal } from 'lucide-react';

const CATEGORIES = ['all', 'boho', 'mini', 'seasonal', 'other'];

export default function Store() {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const { cartItems, cartCount, addToCart, removeFromCart, updateQuantity, showTruck } = useCart();

  useEffect(() => {
    Promise.all([
      db.entities.Product.filter({ is_active: true }),
      db.entities.SiteSettings.list(),
    ]).then(([prods, s]) => {
      setProducts(prods);
      setSettings(s[0] || {});
    }).finally(() => setLoading(false));
  }, []);

  const filtered = products
    .filter(p => activeCategory === 'all' || p.category === activeCategory)
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price_nzd - b.price_nzd;
      if (sortBy === 'price_desc') return b.price_nzd - a.price_nzd;
      return new Date(b.created_date) - new Date(a.created_date);
    });

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      <div className="relative z-10">
        <Navbar cartCount={cartCount} onCartClick={() => setCartOpen(true)} />

        {/* Header */}
        <div className="pt-32 pb-12 px-6 text-center relative overflow-hidden">
          <div className="aura-pink absolute inset-0 pointer-events-none" />
          <motion.p
            className="text-sm tracking-[0.3em] uppercase font-body mb-4"
            style={{ color: 'var(--warm-coral)' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            ✦ The Collection
          </motion.p>
          <motion.h1
            className="font-display text-5xl md:text-7xl font-light mb-4"
            style={{ color: 'var(--deep-driftwood)' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Our <em>Haven</em>
          </motion.h1>
          <motion.p
            className="font-body text-lg max-w-md mx-auto"
            style={{ color: 'var(--deep-driftwood)', opacity: 0.65 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            transition={{ delay: 0.2 }}
          >
            {products.length} handcrafted pieces, each one a labour of love
          </motion.p>
        </div>

        {/* Filters bar */}
        <div className="sticky top-20 z-20 px-6 py-4" style={{ background: 'rgba(250,246,240,0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
              <input
                type="text"
                placeholder="Search dolls..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-full text-sm font-body border focus:outline-none"
                style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}
              />
            </div>

            {/* Category pills */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold font-body capitalize whitespace-nowrap transition-all"
                  style={activeCategory === cat
                    ? { background: 'var(--warm-coral)', color: 'white' }
                    : { background: 'rgba(255,255,255,0.6)', color: 'var(--deep-driftwood)', border: '1px solid var(--ocean-mist)' }
                  }
                >
                  {cat === 'all' ? 'All' : cat}
                </button>
              ))}
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="px-4 py-2.5 rounded-full text-sm font-body border focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'var(--ocean-mist)', color: 'var(--deep-driftwood)' }}
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product grid */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="glass-card animate-pulse" style={{ aspectRatio: '3/4', borderRadius: '2rem' }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-display text-4xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>No dolls found</p>
              <p className="font-body" style={{ color: 'var(--muted-foreground)' }}>Try adjusting your search or filters</p>
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.06 } }, hidden: {} }}
            >
              {filtered.map(product => (
                <motion.div
                  key={product.id}
                  variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.5 }}
                >
                  <ProductCard product={product} onAddToCart={addToCart} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        <Footer settings={settings} />
      </div>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cartItems={cartItems} onRemove={removeFromCart} onQuantityChange={updateQuantity} />
      <DeliveryTruckAnimation show={showTruck} />
    </div>
  );
}