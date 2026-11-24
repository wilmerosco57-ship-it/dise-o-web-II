import { Router } from 'express';
import {
  listarRutinas,
  obtenerRutinaPorId,
  crearRutina,
  actualizarRutina,
  eliminarRutina
} from '../controllers/rutinaController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();
router.use(verificarToken);

router.get('/', listarRutinas);
router.get('/:id', obtenerRutinaPorId);
router.post('/', permitirRoles('ADMIN', 'ENTRENADOR'), crearRutina);
router.put('/:id', permitirRoles('ADMIN', 'ENTRENADOR'), actualizarRutina);
router.delete('/:id', permitirRoles('ADMIN', 'ENTRENADOR'), eliminarRutina);

export default router;