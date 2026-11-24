import { Router } from 'express';
import {
  listarBitacoras,
  obtenerBitacoraPorId,
  crearBitacora,
  actualizarBitacora,
  eliminarBitacora
} from '../controllers/bitacoraController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();
router.use(verificarToken);

router.get('/', listarBitacoras);
router.get('/:id', obtenerBitacoraPorId);
router.post('/', permitirRoles('CLIENTE', 'ADMIN'), crearBitacora);
router.put('/:id', permitirRoles('CLIENTE', 'ENTRENADOR', 'ADMIN'), actualizarBitacora);
router.delete('/:id', permitirRoles('ADMIN', 'CLIENTE'), eliminarBitacora);

export default router;