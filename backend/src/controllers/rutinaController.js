import Rutina from '../models/Rutina.js';

// 1. LISTAR RUTINAS (Filtrado automático según el rol)
export const listarRutinas = async (req, res) => {
  try {
    let filtro = {};

    if (req.usuario.rol === 'ENTRENADOR') {
      filtro.entrenador_id = req.usuario._id;
    } else if (req.usuario.rol === 'CLIENTE') {
      filtro.cliente_id = req.usuario._id;
    }

    const rutinas = await Rutina.find(filtro)
      .populate('cliente_id', 'nombres apellidos ci email ficha_tecnica.objetivo_principal')
      .populate('entrenador_id', 'nombres apellidos email perfil_entrenador.especialidad')
      .sort({ createdAt: -1 });

    res.json({ ok: true, total: rutinas.length, rutinas });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al listar rutinas', error: error.message });
  }
};

// 2. VER DETALLE DE UNA RUTINA (Para el botón "Ver" con videos y días)
export const obtenerRutinaPorId = async (req, res) => {
  try {
    const rutina = await Rutina.findById(req.params.id)
      .populate('cliente_id', 'nombres apellidos ci email ficha_tecnica')
      .populate('entrenador_id', 'nombres apellidos email telefono');

    if (!rutina) {
      return res.status(404).json({ ok: false, mensaje: 'Rutina no encontrada' });
    }

    res.json({ ok: true, rutina });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener la rutina', error: error.message });
  }
};

// 3. CREAR NUEVA RUTINA (Entrenador o Admin)
export const crearRutina = async (req, res) => {
  try {
    const datos = {
      ...req.body,
      entrenador_id: req.usuario.rol === 'ENTRENADOR' ? req.usuario._id : req.body.entrenador_id
    };

    const nuevaRutina = new Rutina(datos);
    await nuevaRutina.save();

    res.status(201).json({
      ok: true,
      mensaje: 'Rutina creada y asignada exitosamente',
      rutina: nuevaRutina
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al crear la rutina', error: error.message });
  }
};

// 4. EDITAR RUTINA (Para el botón "Editar" en DataTables)
export const actualizarRutina = async (req, res) => {
  try {
    const rutinaActualizada = await Rutina.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!rutinaActualizada) {
      return res.status(404).json({ ok: false, mensaje: 'Rutina no encontrada' });
    }

    res.json({
      ok: true,
      mensaje: 'Rutina actualizada correctamente',
      rutina: rutinaActualizada
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar la rutina', error: error.message });
  }
};

// 5. ELIMINAR RUTINA (Para el botón "Eliminar" en DataTables)
export const eliminarRutina = async (req, res) => {
  try {
    const rutina = await Rutina.findByIdAndDelete(req.params.id);
    if (!rutina) {
      return res.status(404).json({ ok: false, mensaje: 'Rutina no encontrada' });
    }

    res.json({ ok: true, mensaje: 'Rutina eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar la rutina', error: error.message });
  }
};