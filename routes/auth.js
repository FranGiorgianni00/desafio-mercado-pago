 const express = require('express');
const router = express.Router();

// Base de usuarios simulada
const users = {};

// Base de productos simulada
const products = {
  1: { id: 1, name: 'Producto 1', price: 100, stock: 10 },
  2: { id: 2, name: 'Producto 2', price: 200, stock: 5 },
  3: { id: 3, name: 'Producto 3', price: 150, stock: 0 },
};

// POST /auth - recibe email, crea user y envía código
router.post('/', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email requerido' });

  if (!users[email]) {
    users[email] = { email, name: 'Sin nombre aún', code: null };
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  users[email].code = code;

  console.log(`Código para ${email}: ${code}`);

  res.json({ message: 'Código enviado', code });
});

// POST /auth/token - recibe email y código, valida y devuelve token
router.post('/token', (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: 'Email y código requeridos' });

  if (users[email] && users[email].code === code) {
    const token = 'tokenGenerado123';
    delete users[email].code;
    return res.json({ token });
  }

  res.status(400).json({ error: 'Código inválido' });
});

// GET /auth/me - devuelve info del usuario
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });

  const token = authHeader.split(' ')[1];
  if (token !== 'tokenGenerado123') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  const user = Object.values(users).find(u => !u.code);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  res.json(user);
});

// PATCH /auth/me - permite modificar datos del usuario
router.patch('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });

  const token = authHeader.split(' ')[1];
  if (token !== 'tokenGenerado123') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  const { email, name } = req.body;

  const user = Object.values(users).find(u => !u.code);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  if (email) user.email = email;
  if (name) user.name = name;

  res.json({ message: 'Datos actualizados', user });
});

// GET /search - buscar productos
router.get('/search', (req, res) => {
  const { q, offset = 0, limit = 10 } = req.query;

  const filteredProducts = Object.values(products).filter(product =>
    product.name.toLowerCase().includes(q.toLowerCase())
  );

  const paginatedProducts = filteredProducts.slice(offset, offset + limit);

  res.json({
    total: filteredProducts.length,
    products: paginatedProducts,
  });
});

module.exports = router;
