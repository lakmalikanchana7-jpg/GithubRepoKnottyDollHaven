import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('knotty_cart') || '[]'); } catch { return []; }
  });
  const [showTruck, setShowTruck] = useState(false);

  useEffect(() => {
    localStorage.setItem('knotty_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, opts = {}) => {
    const { selectedOption = null, optionExtraPrice = 0, paidWithPoints = false, pointsPrice = 0 } = opts;
    const key = `${product.id}-${selectedOption || 'default'}-${paidWithPoints}`;

    setCartItems(prev => {
      const existing = prev.find(i => i._key === key);
      if (existing) {
        return prev.map(i => i._key === key ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, {
        _key: key,
        id: `cart_${Date.now()}_${Math.random()}`,
        product_id: product.id,
        product_title: product.title,
        product_image: product.images?.[0] || '',
        quantity: 1,
        unit_price_nzd: product.price_nzd,
        selected_option: selectedOption,
        option_extra_price: optionExtraPrice,
        paid_with_points: paidWithPoints,
        points_price: pointsPrice,
      }];
    });

    setShowTruck(true);
    setTimeout(() => setShowTruck(false), 2500);
  };

  const removeFromCart = (item) => {
    setCartItems(prev => prev.filter(i => i._key !== item._key));
  };

  const updateQuantity = (item, qty) => {
    if (qty <= 0) { removeFromCart(item); return; }
    setCartItems(prev => prev.map(i => i._key === item._key ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, showTruck }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);