import { Router } from 'express';
import { obtenerResumenGeneral, obtenerReporteCliente } from '../controllers/reporteController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();
router.use(verificarToken);

router.get('/general', permitirRoles('ADMIN', 'ENTRENADOR'), obtenerResumenGeneral);
router.get('/cliente/:clienteId', obtenerReporteCliente);

export default router;