import { Router } from 'express';
import {
  listarRecursosPublicos,
  listarTodosRecursos,
  obtenerRecursoPorId,
  crearRecurso,
  actualizarRecurso,
  eliminarRecurso
} from '../controllers/recursoController.js';
import { verificarToken, permitirRoles } from '../middlewares/authMiddleware.js';

const router = Router();

// Ruta pública (sin token) para el sitio web de inicio
router.get('/publicos', listarRecursosPublicos);

// Rutas protegidas (con token) para el panel administrativo
router.use(verificarToken);
router.get('/', listarTodosRecursos);
router.get('/:id', obtenerRecursoPorId);
router.post('/', permitirRoles('ADMIN', 'ENTRENADOR'), crearRecurso);
router.put('/:id', permitirRoles('ADMIN', 'ENTRENADOR'), actualizarRecurso);
router.delete('/:id', permitirRoles('ADMIN', 'ENTRENADOR'), eliminarRecurso);

export default router;