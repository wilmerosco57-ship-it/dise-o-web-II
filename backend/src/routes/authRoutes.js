import { Router } from 'express';
import { registrarUsuario, loginUsuario } from '../controllers/authController.js';

const router = Router();

// Rutas públicas de autenticación
router.post('/registro', registrarUsuario);
router.post('/login', loginUsuario);

export default router;