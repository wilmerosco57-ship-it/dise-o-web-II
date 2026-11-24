import { Router } from 'express';
import {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuarioAdmin,
  actualizarUsuario,
  asignarEntrenador,
  eliminarUsuario
} from '../controllers/usuarioController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();

// Todas las rutas de gestión requieren iniciar sesión (Token válido)
router.use(verificarToken);

router.get('/', permitirRoles('ADMIN', 'ENTRENADOR'), listarUsuarios);
router.get('/:id', obtenerUsuarioPorId);
router.post('/', permitirRoles('ADMIN'), crearUsuarioAdmin);
router.put('/:id', permitirRoles('ADMIN', 'CLIENTE'), actualizarUsuario);
router.put('/:clienteId/asignar-entrenador', permitirRoles('ADMIN'), asignarEntrenador);
router.delete('/:id', permitirRoles('ADMIN'), eliminarUsuario);

export default router;