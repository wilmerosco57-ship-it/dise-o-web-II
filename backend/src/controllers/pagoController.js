import Pago from '../models/Pago.js';

// 1. LISTAR PAGOS (Admin ve todos; Cliente ve solo sus propios pagos)
export const listarPagos = async (req, res) => {
  try {
    const filtro = req.usuario.rol === 'CLIENTE' ? { cliente_id: req.usuario._id } : {};

    const pagos = await Pago.find(filtro)
      .populate('cliente_id', 'nombres apellidos ci email telefono')
      .populate('registrado_por', 'nombres apellidos rol')
      .sort({ createdAt: -1 });

    res.json({ ok: true, total: pagos.length, pagos });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al listar pagos', error: error.message });
  }
};

// 2. VER DETALLE DE UN PAGO (Para ver el QR asignado y el recibo en Modal)
export const obtenerPagoPorId = async (req, res) => {
  try {
    const pago = await Pago.findById(req.params.id)
      .populate('cliente_id', 'nombres apellidos ci email telefono')
      .populate('registrado_por', 'nombres apellidos');

    if (!pago) {
      return res.status(404).json({ ok: false, mensaje: 'Registro de pago no encontrado' });
    }

    res.json({ ok: true, pago });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el pago', error: error.message });
  }
};

// 3. CREAR / REGISTRAR PAGO O GENERAR COBRO QR (Admin)
export const crearPago = async (req, res) => {
  try {
    const clienteIdFinal = req.usuario.rol === 'CLIENTE' ? req.usuario._id : req.body.cliente_id;
    const { concepto, mes_correspondiente, monto_bs, metodo_pago, qr_imagen_url, comprobante_url, estado_pago, observaciones } = req.body;

    const correlativo = `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const qrPorDefecto = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=MOOSE|${correlativo}|Bs.${monto_bs}|${mes_correspondiente}`;

    const estadoFinal = req.usuario.rol === 'CLIENTE'
      ? 'PENDIENTE'
      : (estado_pago || (metodo_pago === 'Efectivo' ? 'PAGADO' : 'PENDIENTE'));

    const nuevoPago = new Pago({
      numero_recibo: correlativo,
      cliente_id: clienteIdFinal,
      registrado_por: req.usuario._id,
      concepto,
      mes_correspondiente,
      monto_bs,
      metodo_pago: metodo_pago || 'QR Bancario',
      qr_imagen_url: qr_imagen_url && qr_imagen_url.trim() !== '' ? qr_imagen_url : qrPorDefecto,
      comprobante_url: comprobante_url || '',
      estado_pago: estadoFinal,
      observaciones: observaciones || (req.usuario.rol === 'CLIENTE' ? 'Renovación solicitada desde panel de cliente' : '')
    });

    await nuevoPago.save();

    res.status(201).json({
      ok: true,
      mensaje: `Recibo ${correlativo} generado correctamente`,
      pago: nuevoPago
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al registrar el pago', error: error.message });
  }
};

// 4. EDITAR PAGO / CONFIRMAR PAGO QR O EFECTIVO
export const actualizarPago = async (req, res) => {
  try {
    const pagoActualizado = await Pago.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!pagoActualizado) {
      return res.status(404).json({ ok: false, mensaje: 'Pago no encontrado' });
    }

    res.json({
      ok: true,
      mensaje: 'Estado y datos del pago actualizados correctamente',
      pago: pagoActualizado
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar el pago', error: error.message });
  }
};

// 5. ELIMINAR PAGO
export const eliminarPago = async (req, res) => {
  try {
    const pago = await Pago.findByIdAndDelete(req.params.id);
    if (!pago) {
      return res.status(404).json({ ok: false, mensaje: 'Pago no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Registro de pago eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar el pago', error: error.message });
  }
};