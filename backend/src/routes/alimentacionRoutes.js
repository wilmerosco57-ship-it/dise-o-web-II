import { Router } from 'express';
import {
  listarPlanes,
  obtenerPlanPorId,
  crearPlan,
  actualizarPlan,
  eliminarPlan
} from '../controllers/alimentacionController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();
router.use(verificarToken);

router.get('/', listarPlanes);
router.get('/:id', obtenerPlanPorId);
router.post('/', permitirRoles('ADMIN', 'ENTRENADOR'), crearPlan);
router.put('/:id', permitirRoles('ADMIN', 'ENTRENADOR'), actualizarPlan);
router.delete('/:id', permitirRoles('ADMIN', 'ENTRENADOR'), eliminarPlan);

export default router;