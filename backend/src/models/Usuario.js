import mongoose from 'mongoose';

const horarioSchema = new mongoose.Schema({
  dia: {
    type: String,
    enum: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    required: true
  },
  hora_inicio: { type: String, required: true }, // Ej: "08:00"
  hora_fin: { type: String, required: true },    // Ej: "10:00"
  disponible: { type: Boolean, default: true }
}, { _id: false });

const usuarioSchema = new mongoose.Schema({
  // 1. DATOS GENERALES Y DE IDENTIDAD (Para todos los roles)
  nombres: {
    type: String,
    required: [true, 'Los nombres son obligatorios'],
    trim: true
  },
  apellidos: {
    type: String,
    required: [true, 'Los apellidos son obligatorios'],
    trim: true
  },
  ci: {
    type: String,
    required: [true, 'El número de carnet (CI) es obligatorio'],
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'El correo electrónico es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: 6
  },
  telefono: {
    type: String,
    required: [true, 'El teléfono es obligatorio'],
    trim: true
  },
  fecha_nacimiento: {
    type: Date,
    required: [true, 'La fecha de nacimiento es obligatoria']
  },
  genero: {
    type: String,
    enum: ['Masculino', 'Femenino', 'Otro', 'Prefiero no decirlo'],
    default: 'Prefiero no decirlo'
  },
  direccion: {
    type: String,
    trim: true,
    default: ''
  },
  foto_url: {
    type: String,
    default: 'assets/media/avatar-default.png'
  },

  // 2. CONTROL DE ACCESO Y ROLES
  rol: {
    type: String,
    enum: ['ADMIN', 'ENTRENADOR', 'CLIENTE'],
    default: 'CLIENTE'
  },
  estado: {
    type: String,
    enum: ['ACTIVO', 'PENDIENTE_ASIGNACION', 'INACTIVO'],
    default: 'PENDIENTE_ASIGNACION' // Cuando un cliente se registra, espera entrenador
  },
  ultimo_acceso: {
    type: Date,
    default: null
  },

  // 3. ACCESIBILIDAD E INCLUSIÓN (Enfoque ODS 3 - Salud y Bienestar)
  preferencias_ui: {
    tamano_fuente: { type: String, enum: ['normal', 'grande', 'extra_grande'], default: 'normal' },
    alto_contraste: { type: Boolean, default: false },
    lectura_facil: { type: Boolean, default: false },
    condicion_accesibilidad: { type: String, default: 'Ninguna' } // Ej: Baja visión, movilidad reducida
  },

  // 4. FICHA TÉCNICA DE SALUD (Exclusivo para rol CLIENTE)
  ficha_tecnica: {
    peso_kg: { type: Number, default: null },
    altura_cm: { type: Number, default: null },
    imc: { type: Number, default: null },
    grupo_sanguineo: { type: String, default: 'No especificado' },
    nivel_actividad: {
      type: String,
      enum: ['Sedentario', 'Ligero', 'Moderado', 'Activo', 'Atleta'],
      default: 'Sedentario'
    },
    objetivo_principal: {
      type: String,
      enum: ['Perder peso', 'Ganar masa muscular', 'Salud mental y estrés', 'Rehabilitación física', 'Acondicionamiento general'],
      default: 'Acondicionamiento general'
    },
    lesiones_patologias: [{ type: String }],     // Ej: ["Lumbalgia", "Hipertensión"]
    alergias_alimentarias: [{ type: String }],   // Ej: ["Lactosa", "Maní"]
    disponibilidad_cliente: { type: String, default: '' }, // Ej: "Lunes a Viernes por las tardes"
    entrenador_asignado: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      default: null
    }
  },

  // 5. PERFIL PROFESIONAL Y HORARIOS (Exclusivo para rol ENTRENADOR)
  perfil_entrenador: {
    especialidad: { type: String, default: '' }, // Ej: "Entrenamiento Funcional y Rehabilitación"
    certificaciones: [{ type: String }],
    anos_experiencia: { type: Number, default: 0 },
    cupo_maximo_clientes: { type: Number, default: 10 },
    horarios_disponibles: [horarioSchema]
  }
}, {
  timestamps: true // Crea automáticamente createdAt y updatedAt en cada documento BSON
});

const Usuario = mongoose.model('Usuario', usuarioSchema);
export default Usuario;