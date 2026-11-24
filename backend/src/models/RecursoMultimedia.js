import mongoose from 'mongoose';

const recursoMultimediaSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: [true, 'El título del recurso es obligatorio'],
    trim: true
  },
  categoria: {
    type: String,
    enum: ['Ejercicio Físico', 'Salud Mental y Mindfulness', 'Nutrición Saludable', 'Rehabilitación Inclusiva'],
    required: true
  },
  tipo_recurso: {
    type: String,
    enum: ['Video', 'Imagen / Infografía', 'Guía de Lectura Fácil'],
    default: 'Video'
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es obligatoria']
  },
  url_media: {
    type: String,
    required: [true, 'La URL del video o imagen es obligatoria'] // Ej: YouTube embed o ruta local assets/media/...
  },
  imagen_portada: {
    type: String,
    default: 'assets/media/portada-default.jpg'
  },
  // Enfoque Inclusivo (ODS 3)
  accesibilidad: {
    tiene_subtitulos: { type: Boolean, default: true },
    apto_movilidad_reducida: { type: Boolean, default: false },
    nivel_esfuerzo: {
      type: String,
      enum: ['Suave / Terapéutico', 'Moderado', 'Intenso'],
      default: 'Suave / Terapéutico'
    }
  },
  autor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  destacado_en_inicio: {
    type: Boolean,
    default: true // Define si aparece en el sitio web público antes de iniciar sesión
  },
  estado: {
    type: String,
    enum: ['PUBLICADO', 'OCULTO'],
    default: 'PUBLICADO'
  }
}, {
  timestamps: true
});

const RecursoMultimedia = mongoose.model('RecursoMultimedia', recursoMultimediaSchema);
export default RecursoMultimedia;