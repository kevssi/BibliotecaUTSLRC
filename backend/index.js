const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const libroRoutes = require('./routes/libroRoutes');
const prestamoRoutes = require('./routes/prestamoRoutes');
const multaRoutes = require('./routes/multaRoutes');

app.use(cors());
app.use(express.json());

// Ruta raíz
app.get('/', (req, res) => {
  res.json({ message: '¡Bienvenido al backend de Biblioteca UTSLRC!' });
});

// Usar rutas
app.use('/api/auth', authRoutes);
app.use('/api', libroRoutes);
app.use('/api/prestamos', prestamoRoutes);
app.use('/api/multas', multaRoutes);

// Middleware para rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
