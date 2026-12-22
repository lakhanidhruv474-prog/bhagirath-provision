import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Tag, ArrowRight, MapPin } from 'lucide-react';
import {
  COUPON_THRESHOLD,
  FREE_DELIVERY_THRESHOLD,
  calculateCouponDiscount,
  calculateDeliveryDetails,
} from '../utils/delivery.js';

export function CartDrawer({
  isOpen,
  onClose,
  t,
  lang,
  cart,
  onSetQty,
  couponCode,
  setCouponCode,
  deliveryAddress,
  setDeliveryAddress,
  onProceedCheckout,
}) {
  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [couponError, setCouponError] = useState('');
  const [addressError, setAddressError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const couponUnlocked = subtotal >= COUPON_THRESHOLD;

  useEffect(() => {
    if (!couponUnlocked && couponCode) {
      setCouponCode('');
      setCouponInput('');
      setCouponError('');
    }
  }, [couponUnlocked, couponCode, setCouponCode]);

  if (!isOpen) return null;

  const discount = calculateCouponDiscount(couponCode, subtotal);
  const netSubtotal = Math.max(0, subtotal - discount);
  const deliveryInfo = calculateDeliveryDetails(netSubtotal, deliveryAddress);
  const computedFee = deliveryInfo.fee;
  const deliveryFeeDisplay =
    computedFee === null ? t.deliveryCheckPending : computedFee === 0 ? t.free : `₹${computedFee}`;
  const total = netSubtotal + (computedFee || 0);
  const progressPct = Math.min(100, Math.round((netSubtotal / FREE_DELIVERY_THRESHOLD) * 100));
  const activeCityName = deliveryInfo.location
    ? lang === 'gu'
      ? deliveryInfo.location.nameGu
      : deliveryInfo.location.nameEn
    : '';

  const handleCheckoutClick = () => {
    if (!String(deliveryAddress || '').trim()) {
      setAddressError(t.cartAddressMissingErr);
      return;
    }
    setAddressError('');
    onProceedCheckout();
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const candidate = couponInput.trim().toUpperCase();
    if (!candidate) return;
    if (calculateCouponDiscount(candidate, subtotal) > 0) {
      setCouponCode(candidate);
      setCouponError('');
    } else {
      setCouponError(t.couponInvalid);
    }
  };

  return (
    <div className="backdrop" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label={t.cartTitle}>
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <ShoppingBag size={20} color="#14532d" />
            <h2>{t.cartTitle}</h2>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          {cart.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 40 }}>
              <ShoppingBag size={36} color="#14532d" style={{ marginBottom: 10 }} />
              <h3 style={{ margin: '0 0 6px' }}>{t.cartEmptyTitle}</h3>
              <p style={{ margin: 0, color: '#556157', fontSize: 13.5 }}>{t.cartEmptySub}</p>
            </div>
          ) : (
            <>
              <div className="cart-address-box">
                <label className={`field-label ${addressError ? 'field-label-error' : ''}`}>
                  <MapPin size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {t.cartAddressLabel}
                </label>
                <textarea
                  rows={2}
                  className={`textarea-field ${addressError ? 'input-error' : ''}`}
                  placeholder={t.cartAddressPlaceholder}
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (addressError) setAddressError('');
                  }}
                />
                {addressError && <div className="field-error-text">{addressError}</div>}
              </div>

              {deliveryInfo.location &&
                (deliveryInfo.isBagasara ? (
                  <div className="delivery-progress-box">
                    <div>
                      {netSubtotal >= FREE_DELIVERY_THRESHOLD
                        ? t.freeDeliveryUnlocked
                        : t.freeDeliveryRemaining(FREE_DELIVERY_THRESHOLD - netSubtotal)}
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>
                ) : (
                  <div className="delivery-outside-box">
                    {t.outsideBagasaraNotice(activeCityName, deliveryInfo.distanceKm, computedFee)}
                  </div>
                ))}

              {cart.map((item) => (
                <div key={item.key} className="cart-item">
                  <div className="cart-item-info">
                    <h4>{lang === 'gu' && item.nameGu ? item.nameGu : item.nameEn}</h4>
                    <div className="cart-item-meta">
                      {item.variant} • ₹{item.price} each
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="qty-stepper" style={{ height: 30 }}>
                      <button
                        type="button"
                        style={{ width: 28, height: 30 }}
                        onClick={() => onSetQty(item.key, item.qty - 1)}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        style={{ width: 28, height: 30 }}
                        onClick={() => onSetQty(item.key, item.qty + 1)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <div style={{ fontWeight: 700, minWidth: 54, textAlign: 'right' }}>₹{item.price * item.qty}</div>
                    <button
                      type="button"
                      className="icon-close"
                      style={{ width: 28, height: 28 }}
                      onClick={() => onSetQty(item.key, 0)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}

              {couponUnlocked ? (
                <>
                  <form onSubmit={handleApplyCoupon} className="coupon-row">
                    <input
                      type="text"
                      className="input-field"
                      placeholder={t.couponPlaceholder}
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <button type="submit" className="btn btn-outline">
                      <Tag size={14} />
                      <span>{t.apply}</span>
                    </button>
                  </form>

                  {couponCode && discount > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 12.5,
                        color: '#15803d',
                        fontWeight: 700,
                        marginBottom: 8,
                      }}
                    >
                      <span>{t.couponApplied(couponCode, discount)}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCouponCode('');
                          setCouponInput('');
                        }}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#b91c1c',
                          cursor: 'pointer',
                          fontWeight: 700,
                        }}
                      >
                        {t.remove}
                      </button>
                    </div>
                  )}

                  {couponError && <div style={{ fontSize: 12, color: '#b91c1c', marginBottom: 8 }}>{couponError}</div>}
                </>
              ) : (
                <div className="coupon-locked-box">
                  <Tag size={14} />
                  <span>{t.couponLockedHint(COUPON_THRESHOLD - subtotal)}</span>
                </div>
              )}
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="panel-footer">
            <div className="summary-line">
              <span>{t.subtotal}</span>
              <span>₹{subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="summary-line" style={{ color: '#15803d', fontWeight: 600 }}>
                <span>{t.discount}</span>
                <span>-₹{discount}</span>
              </div>
            )}
            <div className="summary-line">
              <span>{t.deliveryFee}</span>
              <span>{deliveryFeeDisplay}</span>
            </div>
            <div className="summary-total">
              <span>{t.totalPayable}</span>
              <span>₹{total}</span>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 14, padding: '12px 16px', fontSize: 15 }}
              onClick={handleCheckoutClick}
            >
              <span>{t.proceedCheckout}</span>
              <ArrowRight size={17} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
