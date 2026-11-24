import Usuario from '../models/Usuario.js';
import Rutina from '../models/Rutina.js';
import PlanAlimentacion from '../models/PlanAlimentacion.js';
import AsignacionSesion from '../models/AsignacionSesion.js';
import BitacoraProgreso from '../models/BitacoraProgreso.js';

// 1. REPORTE GENERAL DEL DASHBOARD (KPIs y Gráficos Estadísticos)
export const obtenerResumenGeneral = async (req, res) => {
  try {
    const [
      totalClientes,
      clientesPendientes,
      totalEntrenadores,
      rutinasActivas,
      planesVigentes,
      asignacionesActivas
    ] = await Promise.all([
      Usuario.countDocuments({ rol: 'CLIENTE' }),
      Usuario.countDocuments({ rol: 'CLIENTE', estado: 'PENDIENTE_ASIGNACION' }),
      Usuario.countDocuments({ rol: 'ENTRENADOR', estado: 'ACTIVO' }),
      Rutina.countDocuments({ estado: 'ACTIVA' }),
      PlanAlimentacion.countDocuments({ estado: 'VIGENTE' }),
      AsignacionSesion.countDocuments({ estado_asignacion: 'ACTIVA' })
    ]);

    // Promedio de cumplimiento físico, nutricional y horas de sueño desde la bitácora
    const promediosBienestar = await BitacoraProgreso.aggregate([
      {
        $group: {
          _id: null,
          promedio_rutina: { $avg: '$porcentaje_rutina_completada' },
          promedio_dieta: { $avg: '$porcentaje_dieta_cumplida' },
          promedio_energia: { $avg: '$nivel_energia' },
          promedio_sueno: { $avg: '$horas_sueno' }
        }
      }
    ]);

    // Distribución de Estado de Ánimo (Enfoque Salud Mental ODS 3)
    const estadisticaAnimo = await BitacoraProgreso.aggregate([
      { $group: { _id: '$estado_animo', cantidad: { $sum: 1 } } },
      { $sort: { cantidad: -1 } }
    ]);

    // Carga de clientes activos por cada Entrenador
    const cargaEntrenadores = await AsignacionSesion.aggregate([
      { $match: { estado_asignacion: 'ACTIVA' } },
      { $group: { _id: '$entrenador_id', clientes_asignados: { $sum: 1 } } },
      {
        $lookup: {
          from: 'usuarios',
          localField: '_id',
          foreignField: '_id',
          as: 'entrenador'
        }
      },
      { $unwind: '$entrenador' },
      {
        $project: {
          _id: 1,
          nombres: '$entrenador.nombres',
          apellidos: '$entrenador.apellidos',
          especialidad: '$entrenador.perfil_entrenador.especialidad',
          cupo_maximo: '$entrenador.perfil_entrenador.cupo_maximo_clientes',
          clientes_asignados: 1
        }
      }
    ]);

    res.json({
      ok: true,
      kpis: {
        totalClientes,
        clientesPendientes,
        totalEntrenadores,
        rutinasActivas,
        planesVigentes,
        asignacionesActivas
      },
      bienestar_promedio: promediosBienestar[0] || {
        promedio_rutina: 0,
        promedio_dieta: 0,
        promedio_energia: 0,
        promedio_sueno: 0
      },
      estadisticaAnimo,
      cargaEntrenadores
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al generar el reporte general', error: error.message });
  }
};

// 2. REPORTE DE EVOLUCIÓN INDIVIDUAL DE UN CLIENTE (Peso, IMC, Ánimo y Asistencia)
export const obtenerReporteCliente = async (req, res) => {
  try {
    const { clienteId } = req.params;

    const cliente = await Usuario.findById(clienteId)
      .select('-password')
      .populate('ficha_tecnica.entrenador_asignado', 'nombres apellidos email telefono');

    if (!cliente) {
      return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado' });
    }

    const historialBitacora = await BitacoraProgreso.find({ cliente_id: clienteId })
      .sort({ fecha_registro: 1 })
      .select('fecha_registro peso_actual_kg porcentaje_rutina_completada porcentaje_dieta_cumplida estado_animo nivel_energia horas_sueno');

    const asignaciones = await AsignacionSesion.find({ cliente_id: clienteId })
      .populate('entrenador_id', 'nombres apellidos');

    res.json({
      ok: true,
      cliente,
      historialBitacora,
      asignaciones
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el reporte del cliente', error: error.message });
  }
};