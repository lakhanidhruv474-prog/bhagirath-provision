import React from 'react';
import { Store, Search, X, ShoppingBag, PackageCheck, ShieldCheck, LogOut, User, MapPin } from 'lucide-react';

export function Navbar({
  t,
  lang,
  setLang,
  search,
  setSearch,
  cartCount,
  onOpenCart,
  onOpenOrders,
  viewMode,
  setViewMode,
  user,
  onLogout,
}) {
  return (
    <>
      <div className="promo-strip">{t.deliveryBadge}</div>
      <header className="navbar">
        <div className="container navbar-inner">
          <button
            className="brand-btn"
            onClick={() => setViewMode(user?.role === 'admin' ? 'admin' : 'store')}
            type="button"
          >
            <div className="brand-logo">
              <Store size={22} />
            </div>
            <div>
              <div className="brand-title">{t.storeName}</div>
              <div className="brand-location">
                <MapPin size={12} />
                <span>{t.storeAddress}</span>
              </div>
              <div className="brand-sub">{t.storeTagline}</div>
            </div>
          </button>

          {viewMode === 'store' && (
            <div className="search-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t.searchPlaceholder}
              />
              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}

          <div className="nav-actions">
            <div className="lang-pill" role="group" aria-label="Language switch">
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>
                EN
              </button>
              <button type="button" className={lang === 'gu' ? 'active' : ''} onClick={() => setLang('gu')}>
                ગુજ
              </button>
            </div>

            {user?.role !== 'admin' && (
              <button type="button" className="btn btn-outline" onClick={onOpenOrders}>
                <PackageCheck size={16} />
                <span>{t.trackOrders}</span>
              </button>
            )}

            {user?.role === 'admin' && (
              <button
                type="button"
                className={`btn ${viewMode === 'admin' ? 'btn-accent' : 'btn-outline'}`}
                onClick={() => setViewMode(viewMode === 'admin' ? 'store' : 'admin')}
              >
                <ShieldCheck size={16} />
                <span>{viewMode === 'admin' ? t.backToStore : t.backToAdmin}</span>
              </button>
            )}

            {viewMode === 'store' && user?.role !== 'admin' && (
              <button type="button" className="btn btn-primary" onClick={onOpenCart}>
                <ShoppingBag size={16} />
                <span>{t.cart}</span>
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </button>
            )}

            {user && (
              <>
                <span className="user-chip" title={user.fullName}>
                  <User size={14} />
                  <span>{user.username}</span>
                </span>
                <button type="button" className="btn btn-outline" onClick={onLogout} title={t.logout}>
                  <LogOut size={15} />
                  <span>{t.logout}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
