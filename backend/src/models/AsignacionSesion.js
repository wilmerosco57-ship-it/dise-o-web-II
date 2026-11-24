import mongoose from 'mongoose';

const asignacionSesionSchema = new mongoose.Schema({
  cliente_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El cliente es obligatorio']
  },
  entrenador_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El entrenador es obligatorio']
  },
  administrador_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El administrador que asigna es obligatorio']
  },
  // Horario y modalidad pactados
  dias_asignados: [{
    type: String,
    enum: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
  }],
  hora_inicio: { type: String, required: true }, // Ej: "15:00"
  hora_fin: { type: String, required: true },    // Ej: "16:30"
  modalidad: {
    type: String,
    enum: ['Presencial', 'Virtual / Tele-entrenamiento', 'Híbrido'],
    default: 'Presencial'
  },
  // Control de estado y asistencia para reportes
  estado_asignacion: {
    type: String,
    enum: ['ACTIVA', 'FINALIZADA', 'REASIGNADA', 'CANCELADA'],
    default: 'ACTIVA'
  },
  sesiones_programadas: { type: Number, default: 12 },
  sesiones_asistidas: { type: Number, default: 0 },
  observaciones_admin: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

const AsignacionSesion = mongoose.model('AsignacionSesion', asignacionSesionSchema);
export default AsignacionSesion;