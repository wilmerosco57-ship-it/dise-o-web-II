import { Router } from 'express';
import {
  listarAsignaciones,
  obtenerAsignacionPorId,
  crearAsignacion,
  actualizarAsignacion,
  eliminarAsignacion
} from '../controllers/asignacionController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();
router.use(verificarToken);

router.get('/', listarAsignaciones);
router.get('/:id', obtenerAsignacionPorId);
router.post('/', permitirRoles('ADMIN'), crearAsignacion);
router.put('/:id', permitirRoles('ADMIN', 'ENTRENADOR'), actualizarAsignacion);
router.delete('/:id', permitirRoles('ADMIN'), eliminarAsignacion);

export default router;