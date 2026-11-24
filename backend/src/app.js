import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import usuarioRoutes from './routes/usuarioRoutes.js';
import rutinaRoutes from './routes/rutinaRoutes.js';
import alimentacionRoutes from './routes/alimentacionRoutes.js';
import asignacionRoutes from './routes/asignacionRoutes.js';
import bitacoraRoutes from './routes/bitacoraRoutes.js';
import recursoRoutes from './routes/recursoRoutes.js';
import reporteRoutes from './routes/reporteRoutes.js';
import pagoRoutes from './routes/pagoRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/estado', (req, res) => {
  res.json({
    ok: true,
    empresa: 'MOOSE - Plataforma de Salud Integral',
    mensaje: 'API REST funcionando correctamente 🚀',
    fecha: new Date()
  });
});

// Endpoints completos de la plataforma MOOSE
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/rutinas', rutinaRoutes);
app.use('/api/alimentacion', alimentacionRoutes);
app.use('/api/asignaciones', asignacionRoutes);
app.use('/api/bitacoras', bitacoraRoutes);
app.use('/api/recursos', recursoRoutes);
app.use('/api/reportes', reporteRoutes);
app.use('/api/pagos', pagoRoutes);

export default app;