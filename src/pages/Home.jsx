const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';

import LiquidBackground from '@/components/LiquidBackground';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HeroSection from '@/components/homepage/HeroSection';
import AnimatedSection from '@/components/homepage/AnimatedSection';
import FeaturedProducts from '@/components/homepage/FeaturedProducts';
import CartDrawer from '@/components/CartDrawer';
import DeliveryTruckAnimation from '@/components/DeliveryTruckAnimation';
import { useCart } from '@/lib/cartContext';

export default function Home() {
  const [settings, setSettings] = useState(null);
  const [sections, setSections] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const { cartItems, cartCount, addToCart, removeFromCart, updateQuantity, showTruck } = useCart();

  useEffect(() => {
    // Load settings
    db.entities.SiteSettings.list().then(s => setSettings(s[0] || {})).catch(() => setSettings({}));
    // Load homepage sections
    db.entities.HomepageSection.list('order', 20).then(s => setSections(s.filter(x => x.is_active))).catch(() => setSections([]));
    // Load featured products
    db.entities.Product.filter({ is_featured: true, is_active: true }).then(p => {
      const sorted = p.sort((a, b) => new Date(b.featured_at || 0) - new Date(a.featured_at || 0));
      setFeaturedProducts(sorted.slice(0, 3));
    }).catch(() => setFeaturedProducts([]));
  }, []);

  const sectionCount = settings?.homepage_section_count || 3;
  const activeSections = sections.slice(0, sectionCount);

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--sand-white)' }}>
      <LiquidBackground />
      <div className="relative z-10">
        <Navbar cartCount={cartCount} onCartClick={() => setCartOpen(true)} />

        {/* Hero */}
        <HeroSection settings={settings} />

        {/* Divider */}
        <div className="knot-divider max-w-2xl mx-auto my-4" />

        {/* Animated content sections */}
        {activeSections.map((section, i) => (
          <AnimatedSection key={section.id} section={section} index={i} />
        ))}

        {/* Featured products */}
        <FeaturedProducts products={featuredProducts} />

        {/* Footer */}
        <Footer settings={settings} />
      </div>

      {/* Cart */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onRemove={removeFromCart}
        onQuantityChange={updateQuantity}
      />

      {/* Delivery truck */}
      <DeliveryTruckAnimation show={showTruck} />
    </div>
  );
}