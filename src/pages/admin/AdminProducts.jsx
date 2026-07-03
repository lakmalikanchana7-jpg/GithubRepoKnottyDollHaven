const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { Plus, Edit2, Trash2, Star, StarOff, Eye } from 'lucide-react';
import ProductForm from '@/components/admin/ProductForm';

function getSalePrice(p) {
  if (!p || p.sale_discount_type === 'none') return null;
  if (p.sale_discount_type === 'percentage') return p.price_nzd * (1 - p.sale_discount_value / 100);
  return p.price_nzd - p.sale_discount_value;
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const load = () => {
    db.entities.Product.list('-created_date', 100).then(setProducts).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.title}"?`)) return;
    await db.entities.Product.delete(product.id);
    setProducts(prev => prev.filter(p => p.id !== product.id));
  };

  const toggleFeatured = async (product) => {
    const featuredProducts = products.filter(p => p.is_featured && p.id !== product.id);

    if (!product.is_featured && featuredProducts.length >= 3) {
      // Replace oldest featured
      const oldest = featuredProducts.sort((a, b) => new Date(a.featured_at || 0) - new Date(b.featured_at || 0))[0];
      await db.entities.Product.update(oldest.id, { is_featured: false });
    }

    const updated = await db.entities.Product.update(product.id, {
      is_featured: !product.is_featured,
      featured_at: !product.is_featured ? new Date().toISOString() : null,
    });
    load();
  };

  const handleSave = () => {
    setShowForm(false);
    setEditingProduct(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-light" style={{ color: 'var(--deep-driftwood)' }}>Products</h1>
        <button onClick={() => { setEditingProduct(null); setShowForm(true); }} className="btn-coral flex items-center gap-2 text-sm">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="glass-card h-48 animate-pulse" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <p className="font-display text-3xl font-light mb-4" style={{ color: 'var(--deep-driftwood)' }}>No products yet</p>
          <button onClick={() => setShowForm(true)} className="btn-coral">Create your first product</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map(product => {
            const salePrice = getSalePrice(product);
            return (
              <motion.div key={product.id} className="glass-card overflow-hidden group" layout>
                <div className="relative" style={{ aspectRatio: '3/4' }}>
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--soft-rose), var(--ocean-mist))' }}>
                      <span className="font-display text-2xl opacity-30">✦</span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {product.is_featured && <span className="px-2 py-0.5 rounded-full text-xs font-semibold text-white" style={{ background: 'var(--knotty-gold)' }}>Featured</span>}
                    {salePrice && <span className="px-2 py-0.5 rounded-full text-xs font-semibold text-white" style={{ background: 'var(--warm-coral)' }}>Sale</span>}
                    {!product.is_active && <span className="px-2 py-0.5 rounded-full text-xs font-semibold text-white bg-gray-400">Hidden</span>}
                  </div>
                  {/* Actions overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button onClick={() => { setEditingProduct(product); setShowForm(true); }}
                      className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center hover:scale-110 transition-transform">
                      <Edit2 size={14} style={{ color: 'var(--deep-driftwood)' }} />
                    </button>
                    <button onClick={() => toggleFeatured(product)}
                      className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center hover:scale-110 transition-transform">
                      {product.is_featured ? <StarOff size={14} style={{ color: 'var(--knotty-gold)' }} /> : <Star size={14} style={{ color: 'var(--knotty-gold)' }} />}
                    </button>
                    <button onClick={() => handleDelete(product)}
                      className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center hover:scale-110 transition-transform">
                      <Trash2 size={14} style={{ color: 'var(--warm-coral)' }} />
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-body font-medium text-sm truncate" style={{ color: 'var(--deep-driftwood)' }}>{product.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {salePrice ? (
                      <>
                        <span className="text-sm font-semibold" style={{ color: 'var(--warm-coral)' }}>NZ${salePrice.toFixed(2)}</span>
                        <span className="text-xs line-through" style={{ color: 'var(--muted-foreground)' }}>NZ${product.price_nzd.toFixed(2)}</span>
                      </>
                    ) : (
                      <span className="text-sm font-semibold" style={{ color: 'var(--deep-driftwood)' }}>NZ${product.price_nzd?.toFixed(2)}</span>
                    )}
                  </div>
                  {product.knotty_points_reward > 0 && (
                    <p className="text-xs mt-1" style={{ color: 'var(--knotty-gold)' }}>✦ {product.knotty_points_reward} pts reward</p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Product form modal */}
      <AnimatePresence>
        {showForm && (
          <ProductForm
            product={editingProduct}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditingProduct(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}