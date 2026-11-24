import dotenv from 'dotenv';
import app from './src/app.js';
import conectarDB from './src/config/db.js';

// Cargar variables de entorno (.env)
dotenv.config();

// Conectar a MongoDB Atlas
conectarDB();

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🌐 Servidor MOOSE corriendo en: http://localhost:${PORT}`);
});