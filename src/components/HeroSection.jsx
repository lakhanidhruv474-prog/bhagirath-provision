import React from 'react';
import { Sparkles } from 'lucide-react';

export function HeroSection({ t, onShopClick }) {
  return (
    <section className="hero">
      <div>
        <div className="hero-pill">
          <Sparkles size={14} />
          <span>{t.heroPill}</span>
        </div>
        <h1>{t.heroTitle}</h1>
        <p>{t.heroSubtitle}</p>
        <div className="hero-cta-row">
          <button type="button" className="btn btn-accent" onClick={onShopClick}>
            {t.shopNow}
          </button>
          <span className="hero-coupon-note">{t.applyCouponHint}</span>
        </div>
      </div>
    </section>
  );
}
