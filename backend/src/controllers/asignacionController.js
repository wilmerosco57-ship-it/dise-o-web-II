import AsignacionSesion from '../models/AsignacionSesion.js';
import Usuario from '../models/Usuario.js';

// Función auxiliar para detectar choque de horarios de un mismo entrenador
const verificarCruceHorario = async (entrenador_id, dias_asignados, hora_inicio, hora_fin, asignacionIdExcluir = null) => {
  const filtro = {
    entrenador_id,
    estado_asignacion: 'ACTIVA',
    dias_asignados: { $in: dias_asignados }
  };
  if (asignacionIdExcluir) {
    filtro._id = { $ne: asignacionIdExcluir };
  }

  const existentes = await AsignacionSesion.find(filtro).populate('cliente_id', 'nombres apellidos');

  for (const asig of existentes) {
    // Existe cruce si el nuevo inicio es antes del fin existente Y el nuevo fin es después del inicio existente
    if (hora_inicio < asig.hora_fin && hora_fin > asig.hora_inicio) {
      const diasComunes = dias_asignados.filter(d => asig.dias_asignados.includes(d)).join(', ');
      return `Cruce de horario: el entrenador ya atiende a ${asig.cliente_id?.nombres} ${asig.cliente_id?.apellidos} los días ${diasComunes} de ${asig.hora_inicio} a ${asig.hora_fin}.`;
    }
  }
  return null;
};

// 1. LISTAR ASIGNACIONES (Filtrado según rol para DataTables)
export const listarAsignaciones = async (req, res) => {
  try {
    let filtro = {};
    if (req.usuario.rol === 'ENTRENADOR') {
      filtro.entrenador_id = req.usuario._id;
    } else if (req.usuario.rol === 'CLIENTE') {
      filtro.cliente_id = req.usuario._id;
    }

    const asignaciones = await AsignacionSesion.find(filtro)
      .populate('cliente_id', 'nombres apellidos ci email telefono ficha_tecnica.objetivo_principal')
      .populate('entrenador_id', 'nombres apellidos email telefono perfil_entrenador.especialidad')
      .populate('administrador_id', 'nombres apellidos')
      .sort({ createdAt: -1 });

    res.json({ ok: true, total: asignaciones.length, asignaciones });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al listar asignaciones', error: error.message });
  }
};

// 2. VER DETALLE DE ASIGNACIÓN (Botón "Ver")
export const obtenerAsignacionPorId = async (req, res) => {
  try {
    const asignacion = await AsignacionSesion.findById(req.params.id)
      .populate('cliente_id', 'nombres apellidos ci email telefono ficha_tecnica')
      .populate('entrenador_id', 'nombres apellidos email telefono perfil_entrenador')
      .populate('administrador_id', 'nombres apellidos');

    if (!asignacion) {
      return res.status(404).json({ ok: false, mensaje: 'Asignación no encontrada' });
    }

    res.json({ ok: true, asignacion });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener la asignación', error: error.message });
  }
};

// 3. CREAR ASIGNACIÓN (Administrador vincula Cliente + Entrenador + Horario)
export const crearAsignacion = async (req, res) => {
  try {
    const { cliente_id, entrenador_id, dias_asignados, hora_inicio, hora_fin, modalidad, sesiones_programadas, observaciones_admin } = req.body;

    const cliente = await Usuario.findById(cliente_id);
    const entrenador = await Usuario.findById(entrenador_id);

    if (!cliente || cliente.rol !== 'CLIENTE') {
      return res.status(404).json({ ok: false, mensaje: 'El usuario seleccionado no es un Cliente válido.' });
    }
    if (!entrenador || entrenador.rol !== 'ENTRENADOR') {
      return res.status(404).json({ ok: false, mensaje: 'El usuario seleccionado no es un Entrenador válido.' });
    }
const mensajeCruce = await verificarCruceHorario(entrenador_id, dias_asignados, hora_inicio, hora_fin);
    if (mensajeCruce) {
      return res.status(400).json({ ok: false, mensaje: mensajeCruce });
    }
    const nuevaAsignacion = new AsignacionSesion({
      cliente_id,
      entrenador_id,
      administrador_id: req.usuario._id,
      dias_asignados,
      hora_inicio,
      hora_fin,
      modalidad,
      sesiones_programadas: sesiones_programadas || 12,
      observaciones_admin
    });

    await nuevaAsignacion.save();

    // Sincronizar ficha técnica del cliente y activarlo en el sistema
    cliente.ficha_tecnica.entrenador_asignado = entrenador._id;
    cliente.ficha_tecnica.disponibilidad_cliente = `${dias_asignados.join(', ')} (${hora_inicio} - ${hora_fin})`;
    cliente.estado = 'ACTIVO';
    await cliente.save();

    res.status(201).json({
      ok: true,
      mensaje: `Entrenador ${entrenador.nombres} asignado a ${cliente.nombres} correctamente.`,
      asignacion: nuevaAsignacion
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al crear la asignación', error: error.message });
  }
};

// 4. EDITAR ASIGNACIÓN / REGISTRAR ASISTENCIA (Botón "Editar")
// 4. EDITAR ASIGNACIÓN / REGISTRAR ASISTENCIA (Botón "Editar")
export const actualizarAsignacion = async (req, res) => {
  try {

    if (req.body.entrenador_id && req.body.dias_asignados && req.body.hora_inicio && req.body.hora_fin && req.body.estado_asignacion !== 'CANCELADA') {
      const mensajeCruce = await verificarCruceHorario(
        req.body.entrenador_id,
        req.body.dias_asignados,
        req.body.hora_inicio,
        req.body.hora_fin,
        req.params.id
      );
      if (mensajeCruce) {
        return res.status(400).json({ ok: false, mensaje: mensajeCruce });
      }
    }
    const asignacionActualizada = await AsignacionSesion.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!asignacionActualizada) {
      return res.status(404).json({ ok: false, mensaje: 'Asignación no encontrada' });
    }

    // Sincronizar cambios con la ficha técnica del cliente
    const cliente = await Usuario.findById(asignacionActualizada.cliente_id);
    if (cliente) {
      if (asignacionActualizada.estado_asignacion === 'CANCELADA') {
        cliente.ficha_tecnica.entrenador_asignado = null;
        cliente.estado = 'PENDIENTE_ASIGNACION';
      } else {
        cliente.ficha_tecnica.entrenador_asignado = asignacionActualizada.entrenador_id;
        cliente.ficha_tecnica.disponibilidad_cliente = `${asignacionActualizada.dias_asignados.join(', ')} (${asignacionActualizada.hora_inicio} - ${asignacionActualizada.hora_fin})`;
        cliente.estado = 'ACTIVO';
      }
      await cliente.save();
    }

    res.json({
      ok: true,
      mensaje: 'Asignación y ficha del cliente actualizadas correctamente',
      asignacion: asignacionActualizada
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar la asignación', error: error.message });
  }
};

// 5. ELIMINAR ASIGNACIÓN (Botón "Eliminar")
export const eliminarAsignacion = async (req, res) => {
  try {
    const asignacion = await AsignacionSesion.findByIdAndDelete(req.params.id);
    if (!asignacion) {
      return res.status(404).json({ ok: false, mensaje: 'Asignación no encontrada' });
    }

    // Liberar al cliente para que vuelva a estado PENDIENTE_ASIGNACION
    await Usuario.findByIdAndUpdate(asignacion.cliente_id, {
      'ficha_tecnica.entrenador_asignado': null,
      estado: 'PENDIENTE_ASIGNACION'
    });

    res.json({ ok: true, mensaje: 'Asignación eliminada y cliente marcado como pendiente de asignación' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar la asignación', error: error.message });
  }
};