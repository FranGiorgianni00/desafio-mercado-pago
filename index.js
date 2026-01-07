 const express = require('express');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth'); // Rutas de autenticación
const productRoutes = require('./routes/productRoutes'); // Rutas de productos

const app = express();
const PORT = 3000;

// Middleware para parsear el body en formato JSON
app.use(bodyParser.json());

// Usar las rutas de autenticación
app.use('/auth', authRoutes); // Rutas de autenticación
app.use('/', productRoutes); // Rutas de productos en la raíz

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
