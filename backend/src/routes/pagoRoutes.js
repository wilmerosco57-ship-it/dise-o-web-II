import { Router } from 'express';
import {
  listarPagos,
  obtenerPagoPorId,
  crearPago,
  actualizarPago,
  eliminarPago
} from '../controllers/pagoController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();
router.use(verificarToken);

router.get('/', listarPagos);
router.get('/:id', obtenerPagoPorId);
router.post('/', permitirRoles('ADMIN', 'CLIENTE'), crearPago);
router.put('/:id', permitirRoles('ADMIN', 'CLIENTE'), actualizarPago);
router.delete('/:id', permitirRoles('ADMIN'), eliminarPago);

export default router;