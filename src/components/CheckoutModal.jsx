import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, MapPin, Wallet, AlertTriangle, Star, ExternalLink } from 'lucide-react';
import {
  calculateCouponDiscount,
  calculateDeliveryDetails,
} from '../utils/delivery.js';

// Replace with your direct Google Business Profile review link (e.g. https://g.page/r/YOUR_ID/review) if available
const GOOGLE_REVIEW_URL =
  'https://www.google.com/maps/search/?api=1&query=Bhagirath+Provision+Store,+Station+road+college+road,+Bagasara,+Gujarat+365440';

export function CheckoutModal({
  isOpen,
  onClose,
  t,
  cart,
  couponCode,
  deliveryAddress,
  setDeliveryAddress,
  user,
  apiFetch,
  onOrderSuccess,
  onViewOrders,
}) {
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(deliveryAddress || '');

  useEffect(() => {
    setCustomerName(user?.fullName || '');
    setPhone(user?.phone || '');
  }, [user]);

  useEffect(() => {
    if (isOpen) {
      setAddress(deliveryAddress || '');
    }
  }, [isOpen, deliveryAddress]);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [placedOrder, setPlacedOrder] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  if (!isOpen) return null;

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const subtotal = cart.reduce((s, item) => s + item.price * item.qty, 0);
  const discount = calculateCouponDiscount(couponCode, subtotal);
  const netSubtotal = Math.max(0, subtotal - discount);
  const deliveryInfo = calculateDeliveryDetails(netSubtotal, address);
  const feeResult = deliveryInfo.fee;
  const deliveryFee = feeResult === null ? 0 : feeResult;
  const total = netSubtotal + deliveryFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = {};
    if (!customerName.trim()) errs.customerName = t.errFullName;
    if (!/^\d{10}$/.test(phone.trim())) errs.phone = t.errPhone;
    if (!address.trim()) errs.address = t.errAddress;
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          address,
          paymentMethod,
          couponCode,
          items: cart.map((c) => ({
            productId: c.productId,
            variant: c.variant,
            qty: c.qty,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not place order');
      }
      setPlacedOrder(data);
      onOrderSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setPlacedOrder(null);
    setError('');
    setFieldErrors({});
    setSelectedRating(0);
    setHoverRating(0);
    onClose();
  };

  return (
    <div className="backdrop center" onClick={handleClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h2>{placedOrder ? t.orderSuccessTitle : t.checkoutTitle}</h2>
          <button type="button" className="icon-close" onClick={handleClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          {placedOrder ? (
            <div style={{ textAlign: 'center', padding: '18px 8px' }}>
              <CheckCircle2 size={56} color="#15803d" style={{ marginBottom: 12 }} />
              <h3 style={{ margin: '0 0 8px', fontSize: 22 }}>{t.orderSuccessTitle}</h3>
              <p style={{ margin: '0 0 18px', color: '#556157' }}>{t.orderSuccessSub}</p>

              <div
                style={{
                  background: '#eef5ef',
                  border: '1px solid #cce3d0',
                  borderRadius: 14,
                  padding: 16,
                  marginBottom: 20,
                }}
              >
                <div style={{ fontSize: 12, color: '#556157', fontWeight: 700 }}>{t.orderIdLabel}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#14532d', margin: '4px 0' }}>
                  {placedOrder.id}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                  ₹{placedOrder.total} • {placedOrder.paymentMethod}
                </div>
              </div>

              <div className="google-review-box">
                <div className="google-review-header">
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span>{t.googleReviewTitle}</span>
                </div>

                <p className="google-review-sub">
                  {selectedRating > 0 ? t.googleReviewSelected(selectedRating) : t.googleReviewSub}
                </p>

                <div className="star-row" role="group" aria-label="Rate your experience">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || selectedRating);
                    return (
                      <button
                        key={star}
                        type="button"
                        className={`star-btn ${active ? 'active' : ''}`}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setSelectedRating(star)}
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star size={24} fill={active ? '#f59e0b' : 'none'} color={active ? '#d97706' : '#9ca3af'} />
                      </button>
                    );
                  })}
                </div>

                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-google"
                >
                  <span>{t.googleReviewBtn}</span>
                  <ExternalLink size={15} />
                </a>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline" onClick={handleClose}>
                  {t.continueShopping}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const id = placedOrder.id;
                    handleClose();
                    onViewOrders(id);
                  }}
                >
                  {t.viewOrderStatus}
                </button>
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleSubmit} noValidate className="form-grid">
              <div>
                <label className={`field-label ${fieldErrors.customerName ? 'field-label-error' : ''}`}>
                  {t.customerName}
                </label>
                <input
                  type="text"
                  className={`input-field ${fieldErrors.customerName ? 'input-error' : ''}`}
                  placeholder="e.g. Rameshbhai Patel"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    clearFieldError('customerName');
                  }}
                />
                {fieldErrors.customerName && <div className="field-error-text">{fieldErrors.customerName}</div>}
              </div>

              <div>
                <label className={`field-label ${fieldErrors.phone ? 'field-label-error' : ''}`}>{t.phone}</label>
                <input
                  type="tel"
                  className={`input-field ${fieldErrors.phone ? 'input-error' : ''}`}
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearFieldError('phone');
                  }}
                />
                {fieldErrors.phone && <div className="field-error-text">{fieldErrors.phone}</div>}
              </div>

              <div>
                <label className={`field-label ${fieldErrors.address ? 'field-label-error' : ''}`}>
                  <MapPin size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {t.address}
                </label>
                <textarea
                  rows={2}
                  className={`textarea-field ${fieldErrors.address ? 'input-error' : ''}`}
                  placeholder="e.g. Station Road, Bagasara 365440"
                  value={address}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAddress(val);
                    setDeliveryAddress(val);
                    clearFieldError('address');
                  }}
                />
                {fieldErrors.address && <div className="field-error-text">{fieldErrors.address}</div>}
              </div>

              <div>
                <label className="field-label">
                  <Wallet size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {t.paymentMethod}
                </label>
                <select
                  className="input-field"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="COD">{t.cod}</option>
                </select>
              </div>

              <div className="policy-notice" role="note">
                <AlertTriangle size={18} className="policy-notice-icon" />
                <div>
                  <div className="policy-notice-title">{t.noReturnTitle}</div>
                  <div className="policy-notice-text">{t.noReturnNote}</div>
                </div>
              </div>

              {error && (
                <div
                  style={{
                    background: '#fee2e2',
                    color: '#991b1b',
                    padding: '10px 12px',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {error}
                </div>
              )}
            </form>
          )}
        </div>

        {!placedOrder && (
          <div className="panel-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, color: '#556157' }}>
                {t.totalPayable} ({t.deliveryFee}: {feeResult === null ? t.deliveryCheckPending : deliveryFee === 0 ? t.free : `₹${deliveryFee}`})
              </div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>₹{total}</div>
            </div>
            <button type="submit" form="checkout-form" className="btn btn-primary" disabled={submitting}>
              {submitting ? t.placingOrder : t.placeOrder}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
