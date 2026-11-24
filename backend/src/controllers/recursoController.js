import RecursoMultimedia from '../models/RecursoMultimedia.js';

// 1. LISTAR RECURSOS PÚBLICOS (Sin token: alimenta la galería de videos e imágenes del sitio web)
export const listarRecursosPublicos = async (req, res) => {
  try {
    const recursos = await RecursoMultimedia.find({
      estado: 'PUBLICADO',
      destacado_en_inicio: true
    })
      .populate('autor_id', 'nombres apellidos perfil_entrenador.especialidad')
      .sort({ createdAt: -1 });

    res.json({ ok: true, total: recursos.length, recursos });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener recursos públicos', error: error.message });
  }
};

// 2. LISTAR TODOS LOS RECURSOS (Con token: para DataTables en el Dashboard)
export const listarTodosRecursos = async (req, res) => {
  try {
    const recursos = await RecursoMultimedia.find()
      .populate('autor_id', 'nombres apellidos rol')
      .sort({ createdAt: -1 });

    res.json({ ok: true, total: recursos.length, recursos });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al listar recursos', error: error.message });
  }
};

// 3. VER DETALLE DE UN RECURSO (Botón "Ver" / Reproducir video en Modal)
export const obtenerRecursoPorId = async (req, res) => {
  try {
    const recurso = await RecursoMultimedia.findById(req.params.id)
      .populate('autor_id', 'nombres apellidos email');

    if (!recurso) {
      return res.status(404).json({ ok: false, mensaje: 'Recurso multimedia no encontrado' });
    }

    res.json({ ok: true, recurso });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el recurso', error: error.message });
  }
};

// 4. CREAR RECURSO MULTIMEDIA (Admin o Entrenador)
export const crearRecurso = async (req, res) => {
  try {
    const nuevoRecurso = new RecursoMultimedia({
      ...req.body,
      autor_id: req.usuario._id
    });

    await nuevoRecurso.save();
    res.status(201).json({
      ok: true,
      mensaje: 'Recurso multimedia publicado exitosamente',
      recurso: nuevoRecurso
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al crear recurso multimedia', error: error.message });
  }
};

// 5. EDITAR RECURSO MULTIMEDIA (Botón "Editar")
export const actualizarRecurso = async (req, res) => {
  try {
    const recursoActualizado = await RecursoMultimedia.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!recursoActualizado) {
      return res.status(404).json({ ok: false, mensaje: 'Recurso no encontrado' });
    }

    res.json({
      ok: true,
      mensaje: 'Recurso multimedia actualizado correctamente',
      recurso: recursoActualizado
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar recurso', error: error.message });
  }
};

// 6. ELIMINAR RECURSO MULTIMEDIA (Botón "Eliminar")
export const eliminarRecurso = async (req, res) => {
  try {
    const recurso = await RecursoMultimedia.findByIdAndDelete(req.params.id);
    if (!recurso) {
      return res.status(404).json({ ok: false, mensaje: 'Recurso no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Recurso multimedia eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar recurso', error: error.message });
  }
};