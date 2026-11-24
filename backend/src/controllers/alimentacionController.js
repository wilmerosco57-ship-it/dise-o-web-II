import PlanAlimentacion from '../models/PlanAlimentacion.js';

// 1. LISTAR PLANES DE ALIMENTACIÓN
export const listarPlanes = async (req, res) => {
  try {
    let filtro = {};

    if (req.usuario.rol === 'ENTRENADOR') {
      filtro.entrenador_id = req.usuario._id;
    } else if (req.usuario.rol === 'CLIENTE') {
      filtro.cliente_id = req.usuario._id;
    }

    const planes = await PlanAlimentacion.find(filtro)
      .populate('cliente_id', 'nombres apellidos ci ficha_tecnica.alergias_alimentarias')
      .populate('entrenador_id', 'nombres apellidos')
      .sort({ createdAt: -1 });

    res.json({ ok: true, total: planes.length, planes });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al listar planes alimenticios', error: error.message });
  }
};

// 2. VER DETALLE DE UN PLAN (Botón "Ver")
export const obtenerPlanPorId = async (req, res) => {
  try {
    const plan = await PlanAlimentacion.findById(req.params.id)
      .populate('cliente_id', 'nombres apellidos ci email ficha_tecnica')
      .populate('entrenador_id', 'nombres apellidos email');

    if (!plan) {
      return res.status(404).json({ ok: false, mensaje: 'Plan de alimentación no encontrado' });
    }

    res.json({ ok: true, plan });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el plan', error: error.message });
  }
};

// 3. CREAR PLAN NUTRICIONAL
export const crearPlan = async (req, res) => {
  try {
    const datos = {
      ...req.body,
      entrenador_id: req.usuario.rol === 'ENTRENADOR' ? req.usuario._id : req.body.entrenador_id
    };

    const nuevoPlan = new PlanAlimentacion(datos);
    await nuevoPlan.save();

    res.status(201).json({
      ok: true,
      mensaje: 'Plan de alimentación registrado correctamente',
      plan: nuevoPlan
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al crear el plan nutricional', error: error.message });
  }
};

// 4. EDITAR PLAN NUTRICIONAL
export const actualizarPlan = async (req, res) => {
  try {
    const planActualizado = await PlanAlimentacion.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!planActualizado) {
      return res.status(404).json({ ok: false, mensaje: 'Plan de alimentación no encontrado' });
    }

    res.json({
      ok: true,
      mensaje: 'Plan de alimentación actualizado correctamente',
      plan: planActualizado
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar el plan', error: error.message });
  }
};

// 5. ELIMINAR PLAN NUTRICIONAL
export const eliminarPlan = async (req, res) => {
  try {
    const plan = await PlanAlimentacion.findByIdAndDelete(req.params.id);
    if (!plan) {
      return res.status(404).json({ ok: false, mensaje: 'Plan no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Plan de alimentación eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar el plan', error: error.message });
  }
};