import mongoose from 'mongoose';

const pagoSchema = new mongoose.Schema({
  numero_recibo: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  cliente_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El cliente es obligatorio']
  },
  registrado_por: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    default: null
  },
  concepto: {
    type: String,
    required: [true, 'El concepto de pago es obligatorio'],
    trim: true // Ej: "Mensualidad Plan Integral Híbrido"
  },
  mes_correspondiente: {
    type: String,
    required: true // Ej: "Noviembre 2026"
  },
  monto_bs: {
    type: Number,
    required: [true, 'El monto en Bolivianos es obligatorio'],
    min: 0
  },
  metodo_pago: {
    type: String,
    enum: ['QR Bancario', 'Efectivo', 'Transferencia'],
    required: true
  },
  // Imagen QR asignada al cobro (URL de imagen o QR dinámico generado)
  qr_imagen_url: {
    type: String,
    default: 'https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=MOOSE-SALUD-INTEGRAL-PAGO-QR-2026'
  },
  // Foto o enlace del comprobante subido por el cliente o cajero
  comprobante_url: {
    type: String,
    default: ''
  },
  estado_pago: {
    type: String,
    enum: ['PAGADO', 'PENDIENTE', 'VERIFICANDO', 'ANULADO'],
    default: 'PENDIENTE'
  },
  fecha_pago: {
    type: Date,
    default: Date.now
  },
  observaciones: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

const Pago = mongoose.model('Pago', pagoSchema);
export default Pago;