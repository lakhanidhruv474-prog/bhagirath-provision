import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { ProductIllustration } from './ProductIllustration.jsx';

export function ProductCard({ product, lang, t, cart, onUpdateCart }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const variants = product.variants || [];
  const activeVariant = variants[selectedIdx] || variants[0];

  if (!activeVariant) return null;

  const cartKey = `${product.id}::${activeVariant.label}`;
  const cartItem = cart.find((item) => item.key === cartKey);
  const qtyInCart = cartItem ? cartItem.qty : 0;

  const name = lang === 'gu' ? product.nameGu : product.nameEn;
  const description = lang === 'gu' ? product.descriptionGu : product.descriptionEn;

  const stockClass = activeVariant.stock <= 0 ? 'out' : activeVariant.stock <= 8 ? 'low' : '';
  const stockLabel =
    activeVariant.stock <= 0
      ? t.outOfStock
      : activeVariant.stock <= 8
      ? t.lowStock(activeVariant.stock)
      : t.inStock;

  return (
    <article className="product-card">
      <div>
        <div className="product-visual">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={name} className="product-photo" />
          ) : (
            <ProductIllustration type={product.illustration} />
          )}
        </div>

        <div className="product-brand">{product.brand}</div>
        <h3 className="product-title">{name}</h3>
        <p className="product-desc">{description}</p>

        <div className="variant-row">
          {variants.map((v, idx) => (
            <button
              key={v.label}
              type="button"
              className={`variant-btn ${idx === selectedIdx ? 'active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div className="product-footer">
        <div className="price-block">
          <div>
            <span className="price-now">₹{activeVariant.price}</span>
            {activeVariant.mrp > activeVariant.price && <span className="price-mrp">₹{activeVariant.mrp}</span>}
          </div>
          <span className={`stock-note ${stockClass}`}>{stockLabel}</span>
        </div>

        {activeVariant.stock <= 0 ? (
          <button type="button" className="btn btn-outline" disabled style={{ opacity: 0.5, cursor: 'not-allowed' }}>
            {t.outOfStock}
          </button>
        ) : qtyInCart > 0 ? (
          <div className="qty-stepper">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onUpdateCart(product, activeVariant, qtyInCart - 1)}
            >
              <Minus size={14} />
            </button>
            <span>{qtyInCart}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={qtyInCart >= activeVariant.stock}
              onClick={() => onUpdateCart(product, activeVariant, qtyInCart + 1)}
            >
              <Plus size={14} />
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => onUpdateCart(product, activeVariant, 1)}>
            <Plus size={15} />
            <span>{t.addToCart}</span>
          </button>
        )}
      </div>
    </article>
  );
}
