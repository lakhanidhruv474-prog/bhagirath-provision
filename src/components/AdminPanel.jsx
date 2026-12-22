import React, { useEffect, useState } from 'react';
import { Plus, Trash2, RefreshCw, ImagePlus, X, Pencil } from 'lucide-react';
import { ProductIllustration } from './ProductIllustration.jsx';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });
}

const ORDER_STATUSES = ['pending', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];

export function AdminPanel({ t, categories, products, onRefreshProducts, apiFetch }) {
  const [tab, setTab] = useState('inventory');
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [uploadingId, setUploadingId] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [editItem, setEditItem] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [newItem, setNewItem] = useState({
    nameEn: '',
    nameGu: '',
    category: 'grains',
    brand: 'Bhagirath Select',
    label: '1 kg',
    price: 120,
    mrp: 140,
    stock: 25,
    descriptionEn: '',
    imageUrl: '',
  });

  const loadOrders = async () => {
    const res = await apiFetch('/api/orders');
    const data = await res.json();
    if (Array.isArray(data)) setOrders(data);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const uploadPhotoFile = async (file) => {
    const dataUrl = await readFileAsDataUrl(file);
    const res = await apiFetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not upload photo.');
    }
    return data.imageUrl;
  };

  const handleNewItemPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    setUploadingId('new');
    try {
      const imageUrl = await uploadPhotoFile(file);
      setNewItem((prev) => ({ ...prev, imageUrl }));
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploadingId('');
    }
  };

  const handleExistingPhoto = async (productId, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    setUploadingId(productId);
    try {
      const imageUrl = await uploadPhotoFile(file);
      await apiFetch(`/api/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      });
      onRefreshProducts();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploadingId('');
    }
  };

  const handleRemovePhoto = async (productId) => {
    setUploadError('');
    await apiFetch(`/api/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl: '' }),
    });
    onRefreshProducts();
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const res = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nameEn: newItem.nameEn,
        nameGu: newItem.nameGu || newItem.nameEn,
        category: newItem.category,
        brand: newItem.brand,
        descriptionEn: newItem.descriptionEn || 'Fresh store addition.',
        illustration: newItem.category,
        imageUrl: newItem.imageUrl,
        variants: [
          {
            label: newItem.label,
            price: Number(newItem.price),
            mrp: Number(newItem.mrp),
            stock: Number(newItem.stock),
          },
        ],
      }),
    });
    if (res.ok) {
      setShowAdd(false);
      setNewItem({
        nameEn: '',
        nameGu: '',
        category: 'grains',
        brand: 'Bhagirath Select',
        label: '1 kg',
        price: 120,
        mrp: 140,
        stock: 25,
        descriptionEn: '',
        imageUrl: '',
      });
      onRefreshProducts();
    }
  };

  const handleRestock = async (product, variantIdx, delta) => {
    const updatedVariants = product.variants.map((v, idx) =>
      idx === variantIdx ? { ...v, stock: Math.max(0, v.stock + delta) } : v
    );
    await apiFetch(`/api/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variants: updatedVariants }),
    });
    onRefreshProducts();
  };

  const handleDeleteProduct = async (id) => {
    await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
    onRefreshProducts();
  };

  const openEditModal = (product) => {
    setUploadError('');
    setEditItem({
      id: product.id,
      nameEn: product.nameEn || '',
      nameGu: product.nameGu || '',
      category: product.category || 'grains',
      brand: product.brand || '',
      descriptionEn: product.descriptionEn || '',
      descriptionGu: product.descriptionGu || '',
      variants: (product.variants || []).map((v) => ({
        label: v.label,
        price: v.price,
        mrp: v.mrp,
        stock: v.stock,
      })),
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editItem) return;
    setSavingEdit(true);
    setUploadError('');
    try {
      const res = await apiFetch(`/api/products/${editItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameEn: editItem.nameEn.trim(),
          nameGu: editItem.nameGu.trim() || editItem.nameEn.trim(),
          category: editItem.category,
          brand: editItem.brand.trim(),
          descriptionEn: editItem.descriptionEn.trim(),
          descriptionGu: editItem.descriptionGu.trim(),
          illustration: editItem.category,
          variants: editItem.variants
            .filter((v) => String(v.label).trim())
            .map((v) => ({
              label: String(v.label).trim(),
              price: Number(v.price),
              mrp: Number(v.mrp || v.price),
              stock: Math.max(0, Number(v.stock || 0)),
            })),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Could not update item.');
      }
      setEditItem(null);
      onRefreshProducts();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    await apiFetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    loadOrders();
  };

  const handleDeleteOrder = async (orderId) => {
    await apiFetch(`/api/orders/${orderId}`, { method: 'DELETE' });
    loadOrders();
  };

  return (
    <section className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: 26, color: '#14532d' }}>{t.adminTitle}</h1>
          <p style={{ margin: 0, color: '#556157', fontSize: 14 }}>{t.adminSubtitle}</p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn ${tab === 'inventory' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setTab('inventory')}
          >
            {t.tabInventory} ({products.length})
          </button>
          <button
            type="button"
            className={`btn ${tab === 'orders' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => {
              setTab('orders');
              loadOrders();
            }}
          >
            {t.tabOrders} ({orders.length})
          </button>
        </div>
      </div>

      {tab === 'inventory' && (
        <>
          <div style={{ marginBottom: 14, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-accent" onClick={() => setShowAdd(!showAdd)}>
              <Plus size={16} />
              <span>{t.addProductBtn}</span>
            </button>
          </div>

          {uploadError && (
            <div
              style={{
                background: '#fee2e2',
                color: '#991b1b',
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              {uploadError}
            </div>
          )}

          {showAdd && (
            <form
              onSubmit={handleAddProduct}
              style={{
                background: '#fff',
                border: '1px solid #e5dfd1',
                borderRadius: 16,
                padding: 18,
                marginBottom: 18,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 12,
              }}
            >
              <div>
                <label className="field-label">Product Name (English)</label>
                <input
                  required
                  className="input-field"
                  value={newItem.nameEn}
                  onChange={(e) => setNewItem({ ...newItem, nameEn: e.target.value })}
                  placeholder="e.g. Organic Jaggery"
                />
              </div>
              <div>
                <label className="field-label">Product Name (Gujarati)</label>
                <input
                  className="input-field"
                  value={newItem.nameGu}
                  onChange={(e) => setNewItem({ ...newItem, nameGu: e.target.value })}
                  placeholder="દા.ત. દેશી ગોળ"
                />
              </div>
              <div>
                <label className="field-label">Category</label>
                <select
                  className="input-field"
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">Pack Size</label>
                <input
                  required
                  className="input-field"
                  value={newItem.label}
                  onChange={(e) => setNewItem({ ...newItem, label: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">Store Price (₹)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  className="input-field"
                  value={newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">MRP (₹)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  className="input-field"
                  value={newItem.mrp}
                  onChange={(e) => setNewItem({ ...newItem, mrp: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">Opening Stock</label>
                <input
                  required
                  type="number"
                  className="input-field"
                  value={newItem.stock}
                  onChange={(e) => setNewItem({ ...newItem, stock: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">Item Photo (Optional)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <label className="btn btn-outline" style={{ flex: 1, cursor: 'pointer' }}>
                    <ImagePlus size={15} />
                    <span>{uploadingId === 'new' ? 'Uploading...' : newItem.imageUrl ? 'Change Photo' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      hidden
                      onChange={handleNewItemPhoto}
                    />
                  </label>
                  {newItem.imageUrl && (
                    <div style={{ position: 'relative', width: 38, height: 38 }}>
                      <img src={newItem.imageUrl} alt="Preview" className="admin-thumb" style={{ width: 38, height: 38, borderRadius: 8 }} />
                      <button
                        type="button"
                        onClick={() => setNewItem((prev) => ({ ...prev, imageUrl: '' }))}
                        aria-label="Clear photo"
                        style={{
                          position: 'absolute',
                          top: -6,
                          right: -6,
                          width: 18,
                          height: 18,
                          borderRadius: 999,
                          border: 'none',
                          background: '#b91c1c',
                          color: '#fff',
                          display: 'grid',
                          placeItems: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Save Product
                </button>
              </div>
            </form>
          )}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Pack Variants & Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="admin-thumb-box">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.nameEn} className="admin-thumb" />
                          ) : (
                            <ProductIllustration type={p.illustration} />
                          )}
                        </div>
                        <div>
                          <strong>{p.nameEn}</strong>
                          <div style={{ fontSize: 12, color: '#556157' }}>
                            {p.nameGu} • {p.brand}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {p.variants.map((v, idx) => (
                          <div key={v.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ minWidth: 95, fontWeight: 600 }}>
                              {v.label} — ₹{v.price}
                            </span>
                            <span style={{ fontSize: 12, color: v.stock <= 8 ? '#b45309' : '#15803d', fontWeight: 700 }}>
                              Stock: {v.stock}
                            </span>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '2px 8px', fontSize: 12 }}
                              onClick={() => handleRestock(p, idx, 10)}
                            >
                              +10
                            </button>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '6px 10px', fontSize: 12, color: '#14532d' }}
                          onClick={() => openEditModal(p)}
                          title="Edit item details & price"
                        >
                          <Pencil size={14} />
                          <span>Edit</span>
                        </button>
                        <label className="btn btn-outline" style={{ padding: '6px 10px', fontSize: 12, cursor: 'pointer' }}>
                          <ImagePlus size={14} />
                          <span>{uploadingId === p.id ? 'Uploading...' : p.imageUrl ? 'Change Photo' : 'Upload Photo'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            hidden
                            onChange={(e) => handleExistingPhoto(p.id, e)}
                          />
                        </label>
                        {p.imageUrl && (
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '6px 9px', fontSize: 12 }}
                            onClick={() => handleRemovePhoto(p.id)}
                            title="Remove uploaded photo"
                          >
                            Reset
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ color: '#b91c1c', padding: '6px 10px' }}
                          onClick={() => handleDeleteProduct(p.id)}
                          title="Delete product"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'orders' && (() => {
        const filteredOrders =
          orderStatusFilter === 'all' ? orders : orders.filter((o) => o.status === orderStatusFilter);

        return (
          <div>
            <div className="status-filter-bar">
              <div className="status-filter-tabs" role="tablist">
                <button
                  type="button"
                  className={`status-filter-tab ${orderStatusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setOrderStatusFilter('all')}
                >
                  <span>{t.allCategories}</span>
                  <span className="status-count">{orders.length}</span>
                </button>
                {ORDER_STATUSES.map((st) => {
                  const count = orders.filter((o) => o.status === st).length;
                  return (
                    <button
                      key={st}
                      type="button"
                      className={`status-filter-tab ${orderStatusFilter === st ? 'active' : ''}`}
                      onClick={() => setOrderStatusFilter(st)}
                    >
                      <span>{t.statusLabels[st] || st}</span>
                      <span className="status-count">{count}</span>
                    </button>
                  );
                })}
              </div>

              <button type="button" className="btn btn-outline" onClick={loadOrders}>
                <RefreshCw size={14} />
                <span>Refresh Orders</span>
              </button>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="empty-state">
                <p style={{ margin: 0, color: '#556157' }}>{t.noOrders}</p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <strong>{o.id}</strong>
                          <div style={{ fontSize: 11.5, color: '#556157' }}>
                            {new Date(o.createdAt).toLocaleString()}
                          </div>
                        </td>
                        <td>
                          <strong>{o.customerName}</strong>
                          <div style={{ fontSize: 12, color: '#556157' }}>
                            {o.phone} • {o.address}
                          </div>
                        </td>
                        <td>
                          {o.items.map((i, idx) => (
                            <div key={idx} style={{ fontSize: 12.5 }}>
                              {i.nameEn} ({i.variant}) × {i.qty}
                            </div>
                          ))}
                        </td>
                        <td>
                          <strong>₹{o.total}</strong>
                          <div style={{ fontSize: 11.5, color: '#556157' }}>{o.paymentMethod}</div>
                        </td>
                        <td>
                          <div className="status-btn-group" role="group" aria-label="Order status">
                            {ORDER_STATUSES.map((st) => {
                              const isActive = o.status === st;
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  className={`status-btn ${isActive ? `active status-${st}` : ''}`}
                                  onClick={() => handleOrderStatus(o.id, st)}
                                >
                                  {t.statusLabels[st] || st}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ color: '#b91c1c', padding: '6px 10px', fontSize: 12 }}
                            onClick={() => handleDeleteOrder(o.id)}
                            title="Delete order"
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

      {editItem && (
        <div className="backdrop center" onClick={() => setEditItem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <h2>Edit Item: {editItem.nameEn}</h2>
              <button type="button" className="icon-close" onClick={() => setEditItem(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="panel-body">
              <form id="edit-product-form" onSubmit={handleSaveEdit} className="form-grid">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="field-label">Product Name (English)</label>
                    <input
                      required
                      className="input-field"
                      value={editItem.nameEn}
                      onChange={(e) => setEditItem({ ...editItem, nameEn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="field-label">Product Name (Gujarati)</label>
                    <input
                      className="input-field"
                      value={editItem.nameGu}
                      onChange={(e) => setEditItem({ ...editItem, nameGu: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="field-label">Category</label>
                    <select
                      className="input-field"
                      value={editItem.category}
                      onChange={(e) => setEditItem({ ...editItem, category: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Brand</label>
                    <input
                      className="input-field"
                      value={editItem.brand}
                      onChange={(e) => setEditItem({ ...editItem, brand: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Description (English)</label>
                  <input
                    className="input-field"
                    value={editItem.descriptionEn}
                    onChange={(e) => setEditItem({ ...editItem, descriptionEn: e.target.value })}
                  />
                </div>

                <div>
                  <label className="field-label">Description (Gujarati)</label>
                  <input
                    className="input-field"
                    value={editItem.descriptionGu}
                    onChange={(e) => setEditItem({ ...editItem, descriptionGu: e.target.value })}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <label className="field-label" style={{ margin: 0 }}>
                      Pack Sizes, Prices & Stock
                    </label>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() =>
                        setEditItem({
                          ...editItem,
                          variants: [...editItem.variants, { label: '1 kg', price: 100, mrp: 120, stock: 20 }],
                        })
                      }
                    >
                      + Add Pack Size
                    </button>
                  </div>

                  <div style={{ display: 'grid', gap: 8 }}>
                    {editItem.variants.map((v, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1.1fr 0.9fr 0.9fr 0.8fr auto',
                          gap: 8,
                          alignItems: 'end',
                        }}
                      >
                        <div>
                          <span style={{ fontSize: 11, color: '#556157' }}>Pack Size</span>
                          <input
                            required
                            className="input-field"
                            value={v.label}
                            onChange={(e) => {
                              const next = editItem.variants.map((it, i) =>
                                i === idx ? { ...it, label: e.target.value } : it
                              );
                              setEditItem({ ...editItem, variants: next });
                            }}
                          />
                        </div>
                        <div>
                          <span style={{ fontSize: 11, color: '#556157' }}>Price (₹)</span>
                          <input
                            required
                            type="number"
                            step="0.01"
                            className="input-field"
                            value={v.price}
                            onChange={(e) => {
                              const next = editItem.variants.map((it, i) =>
                                i === idx ? { ...it, price: e.target.value } : it
                              );
                              setEditItem({ ...editItem, variants: next });
                            }}
                          />
                        </div>
                        <div>
                          <span style={{ fontSize: 11, color: '#556157' }}>MRP (₹)</span>
                          <input
                            required
                            type="number"
                            step="0.01"
                            className="input-field"
                            value={v.mrp}
                            onChange={(e) => {
                              const next = editItem.variants.map((it, i) =>
                                i === idx ? { ...it, mrp: e.target.value } : it
                              );
                              setEditItem({ ...editItem, variants: next });
                            }}
                          />
                        </div>
                        <div>
                          <span style={{ fontSize: 11, color: '#556157' }}>Stock</span>
                          <input
                            required
                            type="number"
                            className="input-field"
                            value={v.stock}
                            onChange={(e) => {
                              const next = editItem.variants.map((it, i) =>
                                i === idx ? { ...it, stock: e.target.value } : it
                              );
                              setEditItem({ ...editItem, variants: next });
                            }}
                          />
                        </div>
                        {editItem.variants.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ color: '#b91c1c', padding: '9px 10px' }}
                            onClick={() =>
                              setEditItem({
                                ...editItem,
                                variants: editItem.variants.filter((_, i) => i !== idx),
                              })
                            }
                            title="Remove pack size"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            <div className="panel-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setEditItem(null)}>
                Cancel
              </button>
              <button type="submit" form="edit-product-form" className="btn btn-primary" disabled={savingEdit}>
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
