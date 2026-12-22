import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { translations } from './i18n/translations.js';
import { AuthGate } from './components/AuthGate.jsx';
import { Navbar } from './components/Navbar.jsx';
import { HeroSection } from './components/HeroSection.jsx';
import { CategoryBar } from './components/CategoryBar.jsx';
import { ProductCard } from './components/ProductCard.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { CheckoutModal } from './components/CheckoutModal.jsx';
import { OrdersModal } from './components/OrdersModal.jsx';
import { AdminPanel } from './components/AdminPanel.jsx';

const CART_STORAGE_KEY = 'shreeji_kirana_cart_v1';
const TOKEN_STORAGE_KEY = 'shreeji_auth_token_v1';

export default function App() {
  const [lang, setLang] = useState('en');
  const [authToken, setAuthToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(Boolean(authToken));
  const [viewMode, setViewMode] = useState('store');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [couponCode, setCouponCode] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [ordersInitialQuery, setOrdersInitialQuery] = useState('');

  const catalogRef = useRef(null);
  const t = translations[lang];

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const handleLogout = useCallback(() => {
    setAuthToken('');
    setUser(null);
    setViewMode('store');
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const apiFetch = useCallback(
    async (url, options = {}) => {
      const headers = {
        ...(options.headers || {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      };
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        handleLogout();
      }
      return res;
    },
    [authToken, handleLogout]
  );

  useEffect(() => {
    if (!authToken) {
      setUser(null);
      setAuthChecking(false);
      return;
    }
    let active = true;
    setAuthChecking(true);
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Unauthorized'))))
      .then((data) => {
        if (active && data?.user) {
          setUser(data.user);
          setViewMode(data.user.role === 'admin' ? 'admin' : 'store');
        } else if (active) {
          handleLogout();
        }
      })
      .catch(() => {
        if (active) handleLogout();
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });

    return () => {
      active = false;
    };
  }, [authToken, handleLogout]);

  const fetchCatalog = useCallback(async () => {
    if (!authToken) return;
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([apiFetch('/api/categories'), apiFetch('/api/products')]);
      const [catData, prodData] = await Promise.all([catRes.json(), prodRes.json()]);
      if (Array.isArray(catData)) setCategories(catData);
      if (Array.isArray(prodData)) setProducts(prodData);
    } finally {
      setLoading(false);
    }
  }, [authToken, apiFetch]);

  useEffect(() => {
    if (user) {
      fetchCatalog();
    }
  }, [user, fetchCatalog]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      const catMatch = selectedCategory === 'all' || p.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.nameEn.toLowerCase().includes(q) ||
        p.nameGu.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_low') {
      list = [...list].sort((a, b) => (a.variants[0]?.price ?? 0) - (b.variants[0]?.price ?? 0));
    } else if (sortBy === 'price_high') {
      list = [...list].sort((a, b) => (b.variants[0]?.price ?? 0) - (a.variants[0]?.price ?? 0));
    } else if (sortBy === 'discount') {
      const calcDisc = (p) => {
        const v = p.variants[0];
        if (!v || !v.mrp) return 0;
        return (v.mrp - v.price) / v.mrp;
      };
      list = [...list].sort((a, b) => calcDisc(b) - calcDisc(a));
    }
    return list;
  }, [products, selectedCategory, search, sortBy]);

  const handleUpdateCart = (product, variant, newQty) => {
    const key = `${product.id}::${variant.label}`;
    setCart((prev) => {
      if (newQty <= 0) {
        return prev.filter((item) => item.key !== key);
      }
      const clampedQty = Math.min(newQty, variant.stock);
      const exists = prev.find((item) => item.key === key);
      if (exists) {
        return prev.map((item) => (item.key === key ? { ...item, qty: clampedQty } : item));
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          nameEn: product.nameEn,
          nameGu: product.nameGu,
          variant: variant.label,
          price: variant.price,
          qty: clampedQty,
        },
      ];
    });
  };

  const handleSetCartQty = (key, newQty) => {
    setCart((prev) => {
      if (newQty <= 0) return prev.filter((item) => item.key !== key);
      return prev.map((item) => (item.key === key ? { ...item, qty: newQty } : item));
    });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  if (authChecking) {
    return (
      <div className="auth-screen" style={{ display: 'grid', placeItems: 'center' }}>
        <div className="empty-state" style={{ padding: '28px 36px' }}>
          <strong>{t.storeName}</strong>
          <p style={{ margin: '8px 0 0', color: '#556157' }}>{t.signingIn}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthGate
        t={t}
        lang={lang}
        setLang={setLang}
        onAuthenticated={(token, loggedInUser) => {
          try {
            localStorage.setItem(TOKEN_STORAGE_KEY, token);
          } catch {
            // Ignore
          }
          setAuthToken(token);
          setUser(loggedInUser);
          setViewMode(loggedInUser.role === 'admin' ? 'admin' : 'store');
        }}
      />
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        t={t}
        lang={lang}
        setLang={setLang}
        search={search}
        setSearch={setSearch}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => {
          setOrdersInitialQuery('');
          setOrdersOpen(true);
        }}
        viewMode={viewMode}
        setViewMode={setViewMode}
        user={user}
        onLogout={handleLogout}
      />

      <main style={{ flex: 1 }}>
        {viewMode === 'admin' && user.role === 'admin' ? (
          <AdminPanel
            t={t}
            categories={categories}
            products={products}
            onRefreshProducts={fetchCatalog}
            apiFetch={apiFetch}
          />
        ) : (
          <div className="container">
            <HeroSection t={t} onShopClick={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth' })} />

            <div ref={catalogRef} style={{ scrollMarginTop: 84 }}>
              <div className="toolbar">
                <div className="toolbar-count">{t.productsCount(filteredProducts.length)}</div>
                <CategoryBar
                  t={t}
                  lang={lang}
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelect={setSelectedCategory}
                />
              </div>

              {loading ? (
                <div className="empty-state" style={{ marginBottom: 48 }}>
                  Loading fresh kirana catalog...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="empty-state" style={{ marginBottom: 48 }}>
                  <h3 style={{ margin: '0 0 6px' }}>{t.noResultsTitle}</h3>
                  <p style={{ margin: '0 0 16px', color: '#556157' }}>{t.noResultsSub}</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setSearch('');
                      setSelectedCategory('all');
                    }}
                  >
                    {t.clearFilters}
                  </button>
                </div>
              ) : (
                <div className="product-grid">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      lang={lang}
                      t={t}
                      cart={cart}
                      onUpdateCart={handleUpdateCart}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <strong>{t.storeName}</strong> — {t.storeAddress} • {t.storeTagline}
          </div>
          <div>Open Daily: 8:00 AM – 9:00 PM • Helpline: +91 94262 81439</div>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        t={t}
        lang={lang}
        cart={cart}
        onSetQty={handleSetCartQty}
        couponCode={couponCode}
        setCouponCode={setCouponCode}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        t={t}
        cart={cart}
        couponCode={couponCode}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
        user={user}
        apiFetch={apiFetch}
        onOrderSuccess={() => {
          setCart([]);
          setCouponCode('');
          setDeliveryAddress('');
          fetchCatalog();
        }}
        onViewOrders={(orderId) => {
          setOrdersInitialQuery(orderId);
          setOrdersOpen(true);
        }}
      />

      <OrdersModal
        isOpen={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        t={t}
        initialQuery={ordersInitialQuery}
        apiFetch={apiFetch}
      />
    </div>
  );
}
