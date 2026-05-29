/**
 * demo-app.js
 *
 * A realistic Express API with intentional issues — used to demonstrate
 * LoomiCode AI's automated PR code review capability.
 *
 * This file is NOT production code. Issues are deliberate for demo purposes.
 */

const express = require('express');
const crypto = require('crypto');
const app = express();

// ── Hardcoded secrets (Critical Issue) ────────────────────────────────────────
const DB_PASSWORD = 'admin123';
const JWT_SECRET = 'super-secret-do-not-use-in-prod';
const AWS_ACCESS_KEY = 'AKIAIOSFODNN7EXAMPLE';

app.use(express.json());

// ── SQL Injection (Critical Issue) ────────────────────────────────────────────
// User input concatenated directly into query string — never parameterised
app.get('/users', (req, res) => {
  const role = req.query.role;
  const query = `SELECT * FROM users WHERE role = '${role}'`;
  db.execute(query, (err, rows) => {
    if (err) res.status(500).send(err);
    res.json(rows);
  });
});

// ── Broken Authentication (Critical Issue) ────────────────────────────────────
// Plain text password comparison, weak token, no rate limiting
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (password == 'admin') {
    const token = Math.random().toString(36);   // not cryptographically secure
    res.json({ token, username });
  }
  res.json({ error: 'Unauthorised' });          // missing return — falls through
});

// ── Missing Error Handling (Warning) ──────────────────────────────────────────
// Async route with no try/catch — unhandled promise rejection will crash server
app.delete('/user/:id', async (req, res) => {
  const user = await db.findById(req.params.id);
  await db.delete(user.id);
  res.json({ deleted: true });
});

// ── Information Disclosure (Warning) ──────────────────────────────────────────
// Stack traces and internal errors sent directly to client
app.get('/admin/config', (req, res) => {
  try {
    const config = loadConfig();
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: err.stack });   // leaks internals
  }
});

// ── Insecure Direct Object Reference (Warning) ────────────────────────────────
// No ownership check — any authenticated user can access any order
app.get('/order/:id', (req, res) => {
  const orderId = req.params.id;
  db.getOrder(orderId, (err, order) => {
    res.json(order);
  });
});

// ── Missing Input Validation (Suggestion) ─────────────────────────────────────
// No type/length checks, no sanitisation on file upload path
app.post('/upload', (req, res) => {
  const { filename, data } = req.body;
  const path = `./uploads/${filename}`;          // path traversal risk
  require('fs').writeFileSync(path, data);
  res.json({ saved: path });
});

// ── Magic Numbers and No Constants (Suggestion) ───────────────────────────────
function calculateDiscount(price, userType) {
  if (userType === 1) return price * 0.9;        // what does 1 mean?
  if (userType === 2) return price * 0.8;
  if (userType === 3) return price * 0.95;
  return price;
}

// ── Callback Hell (Suggestion) ────────────────────────────────────────────────
function getUserOrders(userId, callback) {
  db.getUser(userId, (err, user) => {
    if (err) return callback(err);
    db.getOrders(user.id, (err, orders) => {
      if (err) return callback(err);
      db.getProducts(orders, (err, products) => {
        if (err) return callback(err);
        callback(null, { user, orders, products });
      });
    });
  });
}

app.listen(3000, () => {
  console.log('Server started on port 3000');
});

module.exports = app;
