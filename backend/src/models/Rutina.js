import mongoose from 'mongoose';

const ejercicioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  grupo_muscular: { type: String, default: 'Cuerpo completo' },
  series: { type: Number, required: true, min: 1 },
  repeticiones: { type: String, required: true }, // Ej: "12 reps" o "45 segundos"
  descanso_segundos: { type: Number, default: 60 },
  video_url: { type: String, default: '' },     // Enlace a video demostrativo o archivo local
  adaptacion_inclusiva: {
    type: String,
    default: 'Ejecución estándar' // Ej: "Versión sentado en silla / bajo impacto"
  }
}, { _id: false });

const diaRutinaSchema = new mongoose.Schema({
  dia_semana: {
    type: String,
    enum: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    required: true
  },
  enfoque_dia: { type: String, required: true }, // Ej: "Cardio suave y respiración"
  ejercicios: [ejercicioSchema]
}, { _id: false });

const rutinaSchema = new mongoose.Schema({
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
  titulo: {
    type: String,
    required: [true, 'El título de la rutina es obligatorio'],
    trim: true
  },
  objetivo: {
    type: String,
    required: true
  },
  nivel_dificultad: {
    type: String,
    enum: ['Principiante / Adaptado', 'Intermedio', 'Avanzado'],
    default: 'Principiante / Adaptado'
  },
  fecha_inicio: {
    type: Date,
    required: true
  },
  fecha_fin: {
    type: Date,
    required: true
  },
  estado: {
    type: String,
    enum: ['ACTIVA', 'FINALIZADA', 'PAUSADA'],
    default: 'ACTIVA'
  },
  dias_entrenamiento: [diaRutinaSchema],
  recomendaciones_generales: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

const Rutina = mongoose.model('Rutina', rutinaSchema);
export default Rutina;