import React, { useEffect, useState } from 'react';
import { X, Search, Package } from 'lucide-react';

export function OrdersModal({ isOpen, onClose, t, initialQuery = '', apiFetch }) {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim().toUpperCase().startsWith('ORD-')) {
      params.set('orderId', query.trim());
    } else if (/^\d{4,}$/.test(query.trim())) {
      params.set('phone', query.trim());
    }

    apiFetch(`/api/orders?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data)) setOrders(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, query, apiFetch]);

  if (!isOpen) return null;

  return (
    <div className="backdrop center" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Package size={20} color="#14532d" />
            <h2>{t.ordersModalTitle}</h2>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: '#556157' }} />
            <input
              type="text"
              className="input-field"
              style={{ paddingLeft: 36 }}
              placeholder={t.searchOrderPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {loading ? (
            <p style={{ color: '#556157', textAlign: 'center', padding: 24 }}>Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <p style={{ margin: 0, color: '#556157' }}>{t.noOrders}</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    border: '1px solid #e5dfd1',
                    borderRadius: 14,
                    padding: 14,
                    background: '#faf7f0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div>
                      <strong style={{ fontSize: 15, color: '#14532d' }}>{ord.id}</strong>
                      <span style={{ fontSize: 12.5, color: '#556157', marginLeft: 8 }}>
                        {new Date(ord.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <span className={`status-pill status-${ord.status}`}>
                      {t.statusLabels[ord.status] || ord.status}
                    </span>
                  </div>

                  <div style={{ fontSize: 13, margin: '8px 0 6px', color: '#1b241d' }}>
                    <strong>{ord.customerName}</strong> • {ord.phone}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#556157', marginBottom: 10 }}>
                    {ord.address}
                    {ord.slot ? ` (${ord.slot})` : ''}
                  </div>

                  <div style={{ fontSize: 12.5, borderTop: '1px dashed #d6cfc0', paddingTop: 8 }}>
                    {ord.items.map((it, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span>
                          {it.nameEn} ({it.variant}) × {it.qty}
                        </span>
                        <span>₹{it.price * it.qty}</span>
                      </div>
                    ))}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontWeight: 800,
                        marginTop: 6,
                        fontSize: 14,
                      }}
                    >
                      <span>Total ({ord.paymentMethod})</span>
                      <span>₹{ord.total}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
