import mongoose from 'mongoose';

const comidaSchema = new mongoose.Schema({
  tiempo_comida: {
    type: String,
    enum: ['Desayuno', 'Merienda Mañana', 'Almuerzo', 'Merienda Tarde', 'Cena'],
    required: true
  },
  hora_sugerida: { type: String, default: '08:00' },
  descripcion_menu: { type: String, required: true },
  alternativa_saludable: { type: String, default: '' },
  calorias_aprox: { type: Number, default: 0 }
}, { _id: false });

const planAlimentacionSchema = new mongoose.Schema({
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
  nombre_plan: {
    type: String,
    required: [true, 'El nombre del plan nutricional es obligatorio'],
    trim: true
  },
  calorias_diarias_objetivo: {
    type: Number,
    required: true
  },
  macronutrientes: {
    proteinas_g: { type: Number, default: 0 },
    carbohidratos_g: { type: Number, default: 0 },
    grasas_g: { type: Number, default: 0 }
  },
  litros_agua_diarios: {
    type: Number,
    default: 2.0
  },
  restricciones_aplicadas: [{ type: String }], // Basado en alergias de la ficha técnica
  comidas: [comidaSchema],
  estado: {
    type: String,
    enum: ['VIGENTE', 'ARCHIVADO'],
    default: 'VIGENTE'
  }
}, {
  timestamps: true
});

const PlanAlimentacion = mongoose.model('PlanAlimentacion', planAlimentacionSchema);
export default PlanAlimentacion;