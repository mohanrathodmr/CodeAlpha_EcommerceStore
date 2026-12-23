const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});
app.use(express.static(path.join(__dirname, 'public')));

const seedProducts = [
  { id: 1, name: 'Midnight Oversized Hoodie', description: 'Heavyweight fleece hoodie with dropped shoulders, ribbed cuffs and a clean tonal chest mark. Built for cold evenings and late-night city walks.', price: 2499, category: 'Hoodies', stock: 24, gradient: 'linear-gradient(135deg,#111827,#b45309)', emoji: '🧥', tag: 'Bestseller' },
  { id: 2, name: 'Aurum Graphic Tee', description: 'Soft combed-cotton tee with a minimal gold-line graphic printed with water-based ink. Pre-shrunk, regular fit, breathable all day.', price: 1199, category: 'T-Shirts', stock: 60, gradient: 'linear-gradient(135deg,#1c1917,#d4af37)', emoji: '👕', tag: 'New' },
  { id: 3, name: 'Cargo Utility Pants', description: 'Six-pocket cargo pants in ripstop cotton with adjustable ankle toggles. Roomy fit that still looks sharp with sneakers.', price: 1999, category: 'Bottoms', stock: 35, gradient: 'linear-gradient(135deg,#14532d,#111827)', emoji: '👖', tag: 'Trending' },
  { id: 4, name: 'Noir Denim Jacket', description: 'Washed black denim jacket with matte metal buttons and an inner phone pocket. Layers cleanly over tees and hoodies.', price: 3299, category: 'Jackets', stock: 18, gradient: 'linear-gradient(135deg,#0f172a,#475569)', emoji: '🧥', tag: 'Limited' },
  { id: 5, name: 'Studio Crew Sweatshirt', description: 'Brushed-back sweatshirt with a relaxed crew neck and embroidered sleeve detail. Your everyday premium basic.', price: 1699, category: 'Hoodies', stock: 42, gradient: 'linear-gradient(135deg,#581c87,#111827)', emoji: '👚', tag: 'Essential' },
  { id: 6, name: 'Court White Sneakers', description: 'Minimal low-top sneakers with cushioned insole and stitched cup sole. Pairs with everything in your wardrobe.', price: 2799, category: 'Footwear', stock: 28, gradient: 'linear-gradient(135deg,#f5f5f4,#d4af37)', emoji: '👟', tag: 'Bestseller' },
  { id: 7, name: 'Ember Runner Shoes', description: 'Lightweight knit runners with responsive foam midsole for daily training and long days on your feet.', price: 3499, category: 'Footwear', stock: 20, gradient: 'linear-gradient(135deg,#7f1d1d,#ea580c)', emoji: '👟', tag: 'New' },
  { id: 8, name: 'Signature Snapback Cap', description: 'Structured six-panel cap with embroidered front logo and adjustable snap closure. One size, all attitude.', price: 799, category: 'Accessories', stock: 80, gradient: 'linear-gradient(135deg,#111827,#d4af37)', emoji: '🧢', tag: 'Essential' }
];

function loadDB() {
  if (!fs.existsSync(DB_PATH)) {
    const db = { products: seedProducts, users: [], orders: [], sessions: {}, nextUserId: 1, nextOrderId: 1 };
    saveDB(db);
    return db;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}
function saveDB(db) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}
let db = loadDB();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
function verifyPassword(password, salt, expectedHash) {
  const hash = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(hash, Buffer.from(expectedHash, 'hex'));
}
function publicUser(u) { return { id: u.id, name: u.name, email: u.email }; }
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token || !db.sessions[token]) return res.status(401).json({ error: 'Please login first.' });
  const user = db.users.find(u => u.id === db.sessions[token]);
  if (!user) return res.status(401).json({ error: 'Session expired. Please login again.' });
  req.user = user;
  next();
}
function makeSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions[token] = userId;
  saveDB(db);
  return token;
}

// Products
app.get('/api/products', (req, res) => {
  const search = (req.query.search || '').toLowerCase();
  const category = req.query.category || '';
  let list = db.products;
  if (category && category !== 'All') list = list.filter(p => p.category === category);
  if (search) list = list.filter(p => (p.name + ' ' + p.description + ' ' + p.category).toLowerCase().includes(search));
  res.json({ products: list, totalProducts: db.products.length, categories: ['All', ...new Set(db.products.map(p => p.category))] });
});
app.get('/api/products/:id', (req, res) => {
  const product = db.products.find(p => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json({ product });
});

// Auth
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !name.trim() || !email || !password) return res.status(400).json({ error: 'Name, email and password are required.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ error: 'Email already registered. Please login.' });
  const { salt, hash } = hashPassword(password);
  const user = { id: db.nextUserId++, name: name.trim(), email: email.trim(), salt, passwordHash: hash, createdAt: new Date().toISOString() };
  db.users.push(user);
  saveDB(db);
  const token = makeSession(user.id);
  res.status(201).json({ token, user: publicUser(user) });
});
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  if (!user || !verifyPassword(password || '', user.salt, user.passwordHash)) return res.status(401).json({ error: 'Invalid email or password.' });
  const token = makeSession(user.id);
  res.json({ token, user: publicUser(user) });
});
app.get('/api/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));
app.post('/api/auth/logout', auth, (req, res) => {
  const token = (req.headers.authorization || '').slice(7);
  delete db.sessions[token];
  saveDB(db);
  res.json({ message: 'Logged out.' });
});

// Orders
app.post('/api/orders', auth, (req, res) => {
  const items = (req.body && req.body.items) || [];
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Cart is empty.' });
  const orderItems = [];
  let total = 0;
  const wantedByProduct = {};
  for (const item of items) {
    const product = db.products.find(p => p.id === Number(item.productId));
    const qty = Number(item.quantity);
    if (!product) return res.status(404).json({ error: 'A product in your cart was not found.' });
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) return res.status(400).json({ error: 'Invalid quantity.' });
    wantedByProduct[product.id] = (wantedByProduct[product.id] || 0) + qty;
    if (product.stock < wantedByProduct[product.id]) {
      return res.status(400).json({ error: `Only ${product.stock} left in stock for ${product.name}.` });
    }
    const size = typeof item.size === 'string' && item.size.trim() ? item.size.trim().slice(0, 12) : null;
    orderItems.push({ productId: product.id, name: product.name, price: product.price, size, quantity: qty, lineTotal: product.price * qty });
    total += product.price * qty;
  }
  // All checks passed: decrease stock and save order (total calculated on server)
  for (const item of orderItems) db.products.find(p => p.id === item.productId).stock -= item.quantity;
  const order = { id: db.nextOrderId++, userId: req.user.id, items: orderItems, total, status: 'Confirmed (Demo)', createdAt: new Date().toISOString() };
  db.orders.push(order);
  saveDB(db);
  res.status(201).json({ order });
});
app.get('/api/orders', auth, (req, res) => {
  res.json({ orders: db.orders.filter(o => o.userId === req.user.id).sort((a, b) => b.id - a.id) });
});

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found.' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`VAULTLINE demo store running at http://localhost:${PORT}`));
