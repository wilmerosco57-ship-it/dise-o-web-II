import BitacoraProgreso from '../models/BitacoraProgreso.js';
import Usuario from '../models/Usuario.js';

// 1. LISTAR BITÁCORAS DE PROGRESO
export const listarBitacoras = async (req, res) => {
  try {
    let filtro = {};
    if (req.usuario.rol === 'ENTRENADOR') {
      filtro.entrenador_id = req.usuario._id;
    } else if (req.usuario.rol === 'CLIENTE') {
      filtro.cliente_id = req.usuario._id;
    }

    const bitacoras = await BitacoraProgreso.find(filtro)
      .populate('cliente_id', 'nombres apellidos ci email')
      .populate('entrenador_id', 'nombres apellidos')
      .sort({ fecha_registro: -1 });

    res.json({ ok: true, total: bitacoras.length, bitacoras });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al listar bitácoras', error: error.message });
  }
};

// 2. VER DETALLE DE BITÁCORA (Botón "Ver")
export const obtenerBitacoraPorId = async (req, res) => {
  try {
    const bitacora = await BitacoraProgreso.findById(req.params.id)
      .populate('cliente_id', 'nombres apellidos ci email ficha_tecnica')
      .populate('entrenador_id', 'nombres apellidos email');

    if (!bitacora) {
      return res.status(404).json({ ok: false, mensaje: 'Registro de bitácora no encontrado' });
    }

    res.json({ ok: true, bitacora });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener la bitácora', error: error.message });
  }
};

// 3. REGISTRAR PROGRESO DIARIO (Cliente o Admin)
export const crearBitacora = async (req, res) => {
  try {
    const clienteId = req.usuario.rol === 'CLIENTE' ? req.usuario._id : req.body.cliente_id;
    const cliente = await Usuario.findById(clienteId);

    if (!cliente) {
      return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado' });
    }

    const nuevaBitacora = new BitacoraProgreso({
      ...req.body,
      cliente_id: cliente._id,
      entrenador_id: cliente.ficha_tecnica?.entrenador_asignado || req.body.entrenador_id || null
    });

    await nuevaBitacora.save();

    // Actualizar automáticamente el peso e IMC en la ficha técnica del cliente
    if (req.body.peso_actual_kg && cliente.ficha_tecnica?.altura_cm) {
      cliente.ficha_tecnica.peso_kg = req.body.peso_actual_kg;
      const altM = cliente.ficha_tecnica.altura_cm / 100;
      cliente.ficha_tecnica.imc = Number((req.body.peso_actual_kg / (altM * altM)).toFixed(2));
      await cliente.save();
    }

    res.status(201).json({
      ok: true,
      mensaje: 'Progreso diario registrado exitosamente',
      bitacora: nuevaBitacora
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al registrar progreso', error: error.message });
  }
};

// 4. EDITAR BITÁCORA / RETROALIMENTACIÓN DEL ENTRENADOR (Botón "Editar")
export const actualizarBitacora = async (req, res) => {
  try {
    const datos = { ...req.body };

    // Si quien edita es el Entrenador, marcamos automáticamente como revisado
    if (req.usuario.rol === 'ENTRENADOR' && datos.retroalimentacion_entrenador) {
      datos.revisado_por_entrenador = true;
    }

    const bitacoraActualizada = await BitacoraProgreso.findByIdAndUpdate(
      req.params.id,
      datos,
      { new: true, runValidators: true }
    );

    if (!bitacoraActualizada) {
      return res.status(404).json({ ok: false, mensaje: 'Bitácora no encontrada' });
    }

    res.json({
      ok: true,
      mensaje: 'Registro de bitácora actualizado correctamente',
      bitacora: bitacoraActualizada
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar bitácora', error: error.message });
  }
};

// 5. ELIMINAR BITÁCORA (Botón "Eliminar")
export const eliminarBitacora = async (req, res) => {
  try {
    const bitacora = await BitacoraProgreso.findByIdAndDelete(req.params.id);
    if (!bitacora) {
      return res.status(404).json({ ok: false, mensaje: 'Bitácora no encontrada' });
    }

    res.json({ ok: true, mensaje: 'Registro de bitácora eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar bitácora', error: error.message });
  }
};