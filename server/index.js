import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, hashPassword, readDb, verifyPassword, writeDb } from './data/store.js';
import { calculateCouponDiscount, calculateDeliveryDetails } from '../src/utils/delivery.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;
const app = express();
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

function deleteLocalUpload(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string' || !imageUrl.startsWith('/uploads/')) return;
  const filename = path.basename(imageUrl);
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore cleanup errors
    }
  }
}

const VALID_STATUSES = ['pending', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
  };
}

function signToken(user, secret) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      username: user.username,
      role: user.role,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token, secret) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const db = readDb();
  const decoded = verifyToken(token, db.authSecret);
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  const user = db.users.find((u) => u.id === decoded.sub);
  if (!user) {
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Store admin access required.' });
  }
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, store: 'Bhagirath Provision Store', time: new Date().toISOString() });
});

app.post('/api/auth/register', (req, res) => {
  const { username, password, fullName, phone } = req.body;
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '');
  const cleanName = String(fullName || '').trim();
  const cleanPhone = String(phone || '').trim();

  if (!cleanName) {
    return res.status(400).json({ error: 'Full name is required.', field: 'fullName' });
  }
  if (cleanPhone && !/^\d{10}$/.test(cleanPhone.replace(/\s+/g, ''))) {
    return res.status(400).json({ error: 'Mobile number must be 10 digits.', field: 'phone' });
  }
  if (!/^[a-z0-9_.-]{3,24}$/.test(cleanUser)) {
    return res.status(400).json({
      error: 'Username must be 3-24 characters (letters, numbers, _, ., -).',
      field: 'username',
    });
  }
  if (cleanPass.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters.', field: 'password' });
  }

  const db = readDb();
  if (db.users.some((u) => u.username.toLowerCase() === cleanUser)) {
    return res.status(409).json({ error: 'Username is already taken. Please choose another.', field: 'username' });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    username: cleanUser,
    fullName: cleanName,
    phone: cleanPhone,
    role: 'customer',
    passwordHash: hashPassword(cleanPass),
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);

  const token = signToken(newUser, db.authSecret);
  res.status(201).json({ token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (!cleanUser && !cleanPass) {
    return res.status(400).json({ error: 'Please enter username and password.', field: 'both' });
  }
  if (!cleanUser) {
    return res.status(400).json({ error: 'Please enter your username.', field: 'username' });
  }
  if (!cleanPass) {
    return res.status(400).json({ error: 'Please enter your password.', field: 'password' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.username.toLowerCase() === cleanUser);
  if (!user) {
    return res.status(401).json({ error: 'Username not found. Check spelling or sign up.', field: 'username' });
  }
  if (!verifyPassword(cleanPass, user.passwordHash)) {
    return res.status(401).json({ error: 'Incorrect password. Please try again.', field: 'password' });
  }

  const token = signToken(user, db.authSecret);
  res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.get('/api/categories', requireAuth, (_req, res) => {
  res.json(CATEGORIES);
});

app.get('/api/products', requireAuth, (req, res) => {
  const db = readDb();
  let list = db.products;
  const { category, search } = req.query;

  if (category && category !== 'all') {
    list = list.filter((p) => p.category === category);
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        p.nameGu.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q)
    );
  }

  res.json(list);
});

app.post('/api/upload', requireAuth, requireAdmin, (req, res) => {
  const { dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string') {
    return res.status(400).json({ error: 'Image file data is required.' });
  }
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return res.status(400).json({ error: 'Only PNG, JPG, WEBP, or GIF images are supported.' });
  }

  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 6 * 1024 * 1024) {
    return res.status(400).json({ error: 'Image is too large. Please choose a photo under 6 MB.' });
  }

  const filename = `item-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  res.status(201).json({ imageUrl: `/uploads/${filename}` });
});

app.post('/api/products', requireAuth, requireAdmin, (req, res) => {
  const {
    nameEn,
    nameGu,
    category,
    brand,
    badgeEn,
    badgeGu,
    descriptionEn,
    descriptionGu,
    illustration,
    imageUrl,
    variants,
  } = req.body;

  if (!nameEn || !category || !Array.isArray(variants) || variants.length === 0) {
    return res.status(400).json({ error: 'Product name, category, and at least one pack variant are required.' });
  }

  const db = readDb();
  const id = `prod-${Date.now()}`;
  const product = {
    id,
    nameEn: String(nameEn).trim(),
    nameGu: String(nameGu || nameEn).trim(),
    category,
    brand: String(brand || 'Bhagirath Select').trim(),
    badgeEn: String(badgeEn || 'Fresh Stock').trim(),
    badgeGu: String(badgeGu || 'તાજો સ્ટોક').trim(),
    descriptionEn: String(descriptionEn || 'Quality daily provision item.').trim(),
    descriptionGu: String(descriptionGu || 'ઉત્તમ ગુણવત્તાવાળી દૈનિક વસ્તુ.').trim(),
    illustration: illustration || category,
    imageUrl: typeof imageUrl === 'string' ? imageUrl.trim() : '',
    variants: variants.map((v) => ({
      label: String(v.label).trim(),
      price: Number(v.price),
      mrp: Number(v.mrp || v.price),
      stock: Math.max(0, Number(v.stock ?? 20)),
    })),
  };

  db.products.unshift(product);
  writeDb(db);
  res.status(201).json(product);
});

app.patch('/api/products/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const existing = db.products[idx];
  if (req.body.imageUrl !== undefined && existing.imageUrl && existing.imageUrl !== req.body.imageUrl) {
    deleteLocalUpload(existing.imageUrl);
  }
  const updated = {
    ...existing,
    ...req.body,
    id: existing.id,
  };
  if (Array.isArray(req.body.variants)) {
    updated.variants = req.body.variants.map((v) => ({
      label: String(v.label).trim(),
      price: Number(v.price),
      mrp: Number(v.mrp || v.price),
      stock: Math.max(0, Number(v.stock ?? 0)),
    }));
  }

  db.products[idx] = updated;
  writeDb(db);
  res.json(updated);
});

app.delete('/api/products/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readDb();
  const target = db.products.find((p) => p.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Product not found' });
  }
  if (target.imageUrl) {
    deleteLocalUpload(target.imageUrl);
  }
  db.products = db.products.filter((p) => p.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true });
});

app.get('/api/orders', requireAuth, (req, res) => {
  const db = readDb();
  let orders = [...db.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (req.user.role !== 'admin') {
    const userPhone = String(req.user.phone || '').replace(/\D/g, '');
    orders = orders.filter(
      (o) => o.userId === req.user.id || (userPhone && o.phone.replace(/\D/g, '') === userPhone)
    );
  }

  const { phone, orderId } = req.query;

  if (orderId) {
    const q = String(orderId).trim().toUpperCase();
    orders = orders.filter((o) => o.id.toUpperCase() === q);
  } else if (phone) {
    const p = String(phone).replace(/\D/g, '');
    orders = orders.filter((o) => o.phone.replace(/\D/g, '').includes(p));
  }

  res.json(orders);
});

app.post('/api/orders', requireAuth, (req, res) => {
  const { customerName, phone, address, cityId, slot, paymentMethod, couponCode, items } = req.body;

  if (!customerName || !phone || !address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Customer name, phone, delivery address, and cart items are required.' });
  }

  const db = readDb();
  const verifiedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = db.products.find((p) => p.id === item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product not found: ${item.productId}` });
    }
    const variant = product.variants.find((v) => v.label === item.variant);
    if (!variant) {
      return res.status(400).json({ error: `Pack size ${item.variant} not found for ${product.nameEn}` });
    }
    const qty = Math.max(1, Math.floor(Number(item.qty)));
    if (variant.stock < qty) {
      return res.status(400).json({
        error: `Only ${variant.stock} unit(s) left for ${product.nameEn} (${variant.label})`,
      });
    }
    variant.stock -= qty;
    subtotal += variant.price * qty;
    verifiedItems.push({
      productId: product.id,
      nameEn: product.nameEn,
      nameGu: product.nameGu,
      variant: variant.label,
      price: variant.price,
      qty,
    });
  }

  const discount = calculateCouponDiscount(couponCode, subtotal);
  const netSubtotal = Math.max(0, subtotal - discount);
  const deliveryInfo = calculateDeliveryDetails(netSubtotal, address, cityId);
  const deliveryFee = deliveryInfo.fee === null ? 0 : deliveryInfo.fee;
  const total = Math.max(0, netSubtotal + deliveryFee);

  const order = {
    id: `ORD-${db.nextOrderNum}`,
    userId: req.user.id,
    username: req.user.username,
    customerName: String(customerName).trim(),
    phone: String(phone).trim(),
    address: String(address).trim(),
    deliveryCity: deliveryInfo.location ? deliveryInfo.location.nameEn : '',
    distanceKm: deliveryInfo.distanceKm ?? 0,
    slot: slot ? String(slot).trim() : '',
    paymentMethod: String(paymentMethod || 'COD').trim(),
    couponCode: couponCode ? String(couponCode).trim().toUpperCase() : '',
    items: verifiedItems,
    subtotal,
    discount,
    deliveryFee,
    total,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  db.nextOrderNum += 1;
  db.orders.unshift(order);
  writeDb(db);

  res.status(201).json(order);
});

app.patch('/api/orders/:id', requireAuth, requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status' });
  }

  const db = readDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  order.status = status;
  writeDb(db);
  res.json(order);
});

app.delete('/api/orders/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readDb();
  const target = db.orders.find((o) => o.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Order not found' });
  }
  db.orders = db.orders.filter((o) => o.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err, req, res, _next) => {
  console.error(err);
  if (req.path.startsWith('/api')) {
    return res.status(err.status || 500).json({ error: err.message || 'Internal server error.' });
  }
  res.status(err.status || 500).send('Internal server error.');
});

const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Bhagirath Provision Store API running at http://localhost:${PORT}`);
});
