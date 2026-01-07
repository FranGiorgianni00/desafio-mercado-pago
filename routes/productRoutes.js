 const express = require('express');
const mercadopago = require('mercadopago'); // Importar el SDK de MercadoPago

// Configurar el SDK con tu access token
mercadopago.configure({
  access_token: 'APP_USR-2180757964223803-010608-813f11597e2955e51d67ae3d04e3eb89-3113708737',
});

const router = express.Router();

// Base de productos simulada
const products = {
  1: { id: 1, name: 'Producto 1', price: 100, stock: 10 },
  2: { id: 2, name: 'Producto 2', price: 200, stock: 5 },
  3: { id: 3, name: 'Producto 3', price: 150, stock: 0 },
};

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

// GET /products/:id - obtener un producto por ID
router.get('/products/:id', (req, res) => {
  const { id } = req.params;
  const product = products[id];

  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ message: 'Producto no encontrado' });
  }
});

// Base de órdenes simulada
let orders = [];

// POST /order - crear una orden de compra
router.post('/order', async (req, res) => {
  const { productId } = req.query;

  const product = products[productId];

  if (!product) {
    return res.status(404).json({ message: 'Producto no encontrado' });
  }

  const orderId = orders.length ? Math.max(...orders.map(o => o.id)) + 1 : 1;

  const order = {
    id: orderId,
    productId: product.id,
    status: 'pending',
  };

  orders.push(order);

  try {
    const preference = {
      items: [
        {
          title: product.name,
          unit_price: product.price,
          quantity: 1,
        },
      ],
      external_reference: String(orderId),
      back_urls: {
        success: 'http://tuapp.com/success', // Cambia esto por tu URL real
        failure: 'http://tuapp.com/failure', // Cambia esto por tu URL real
        pending: 'http://tuapp.com/pending', // Cambia esto por tu URL real
      },
      auto_return: 'approved',
    };

    const response = await mercadopago.preferences.create(preference);

    res.json({
      orderId,
      paymentUrl: response.body.init_point,
    });
  } catch (error) {
    console.log(error); // Mostrar error real en consola
    res.status(500).json({ message: 'Error creando la preferencia de pago' });
  }
});

// GET /me/orders - obtener todas las órdenes del usuario
router.get('/me/orders', (req, res) => {
  res.json(orders);
});

// GET /order/:orderId - obtener una orden por ID
router.get('/order/:orderId', (req, res) => {
  const { orderId } = req.params;
  const order = orders.find(o => o.id === Number(orderId));

  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ message: 'Orden no encontrada' });
  }
});

module.exports = router;
