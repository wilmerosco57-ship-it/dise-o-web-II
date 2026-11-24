import mongoose from 'mongoose';

const bitacoraProgresoSchema = new mongoose.Schema({
  cliente_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El cliente es obligatorio']
  },
  entrenador_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    default: null
  },
  fecha_registro: {
    type: Date,
    default: Date.now
  },
  // Seguimiento Físico
  peso_actual_kg: {
    type: Number,
    required: [true, 'El peso actual es obligatorio']
  },
  porcentaje_rutina_completada: {
    type: Number,
    min: 0,
    max: 100,
    default: 100
  },
  porcentaje_dieta_cumplida: {
    type: Number,
    min: 0,
    max: 100,
    default: 100
  },
  // Seguimiento Salud Mental y Bienestar Integral (ODS 3)
  estado_animo: {
    type: String,
    enum: ['Excelente', 'Bueno', 'Neutral', 'Cansado', 'Estresado'],
    default: 'Bueno'
  },
  nivel_energia: {
    type: Number,
    min: 1,
    max: 10,
    default: 7
  },
  horas_sueno: {
    type: Number,
    min: 0,
    max: 24,
    default: 7
  },
  notas_cliente: {
    type: String,
    trim: true,
    default: ''
  },
  // Seguimiento del Entrenador
  retroalimentacion_entrenador: {
    type: String,
    trim: true,
    default: 'Pendiente de revisión'
  },
  revisado_por_entrenador: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const BitacoraProgreso = mongoose.model('BitacoraProgreso', bitacoraProgresoSchema);
export default BitacoraProgreso;