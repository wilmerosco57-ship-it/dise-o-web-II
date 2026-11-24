import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import conectarDB from './config/db.js';
import Usuario from './models/Usuario.js';
import AsignacionSesion from './models/AsignacionSesion.js';
import Rutina from './models/Rutina.js';
import PlanAlimentacion from './models/PlanAlimentacion.js';
import BitacoraProgreso from './models/BitacoraProgreso.js';
import RecursoMultimedia from './models/RecursoMultimedia.js';
import Pago from './models/Pago.js';

dotenv.config();

const poblarBaseDeDatos = async () => {
  try {
    await conectarDB();
    console.log('🧹 Limpiando colecciones anteriores...');

    await Promise.all([
      Usuario.deleteMany({}),
      AsignacionSesion.deleteMany({}),
      Rutina.deleteMany({}),
      PlanAlimentacion.deleteMany({}),
      BitacoraProgreso.deleteMany({}),
      RecursoMultimedia.deleteMany({}),
      Pago.deleteMany({})
    ]);

    const salt = await bcrypt.genSalt(10);
    const passwordComun = await bcrypt.hash('Moose2026', salt);

    // =========================================================================
    // 1. CREAR 2 ADMINISTRADORES
    // =========================================================================
    const admins = await Usuario.insertMany([
      {
        nombres: 'Wilmer',
        apellidos: 'Osco Vera',
        ci: '9001001',
        email: 'admin@moose.com',
        password: passwordComun,
        telefono: '70011001',
        fecha_nacimiento: new Date('1999-02-27'),
        genero: 'Masculino',
        direccion: 'Zona Central, La Paz',
        rol: 'ADMIN',
        estado: 'ACTIVO'
      },
      {
        nombres: 'Valeria',
        apellidos: 'Mendoza Rios',
        ci: '9001002',
        email: 'valeria.admin@moose.com',
        password: passwordComun,
        telefono: '70011002',
        fecha_nacimiento: new Date('1994-08-15'),
        genero: 'Femenino',
        direccion: 'Zona Sur, Calacoto, La Paz',
        rol: 'ADMIN',
        estado: 'ACTIVO'
      }
    ]);

    // =========================================================================
    // 2. CREAR 10 ENTRENADORES ESPECIALIZADOS
    // =========================================================================
    const datosEntrenadores = [
      { nombres: 'Carlos', apellidos: 'Quispe Mamani', ci: '8100001', email: 'carlos.ent@moose.com', genero: 'Masculino', esp: 'Musculación y Fuerza Funcional', exp: 6 },
      { nombres: 'Andrea', apellidos: 'Salazar Cruz', ci: '8100002', email: 'andrea.ent@moose.com', genero: 'Femenino', esp: 'Yoga, Mindfulness y Salud Mental (ODS 3)', exp: 5 },
      { nombres: 'Javier', apellidos: 'Rojas Torrez', ci: '8100003', email: 'javier.ent@moose.com', genero: 'Masculino', esp: 'Rehabilitación Física y Adulto Mayor', exp: 8 },
      { nombres: 'Lucía', apellidos: 'Paredes Flores', ci: '8100004', email: 'lucia.ent@moose.com', genero: 'Femenino', esp: 'Psicomotricidad Infantil y Juvenil', exp: 4 },
      { nombres: 'Diego', apellidos: 'Vargas Lima', ci: '8100005', email: 'diego.ent@moose.com', genero: 'Masculino', esp: 'Cardio HIIT y Pérdida de Peso', exp: 5 },
      { nombres: 'Sofía', apellidos: 'Fernández Paz', ci: '8100006', email: 'sofia.ent@moose.com', genero: 'Femenino', esp: 'Nutrición Deportiva y Bienestar Integral', exp: 7 },
      { nombres: 'Marco', apellidos: 'Choque Condori', ci: '8100007', email: 'marco.ent@moose.com', genero: 'Masculino', esp: 'Deporte Adaptado e Inclusivo', exp: 6 },
      { nombres: 'Elena', apellidos: 'Gutiérrez Arce', ci: '8100008', email: 'elena.ent@moose.com', genero: 'Femenino', esp: 'Pilates Terapéutico y Postura', exp: 5 },
      { nombres: 'Fernando', apellidos: 'Castro Nina', ci: '8100009', email: 'fernando.ent@moose.com', genero: 'Masculino', esp: 'Acondicionamiento Atlético Juvenil', exp: 4 },
      { nombres: 'Paola', apellidos: 'Morales Tapia', ci: '8100010', email: 'paola.ent@moose.com', genero: 'Femenino', esp: 'Gimnasia Suave y Tercera Edad', exp: 9 }
    ];

    const entrenadores = await Usuario.insertMany(
      datosEntrenadores.map((e, idx) => ({
        nombres: e.nombres,
        apellidos: e.apellidos,
        ci: e.ci,
        email: e.email,
        password: passwordComun,
        telefono: `710200${idx < 10 ? '0' + idx : idx}`,
        fecha_nacimiento: new Date(`199${idx % 6}-05-12`),
        genero: e.genero,
        direccion: 'Sede Principal MOOSE, La Paz',
        rol: 'ENTRENADOR',
        estado: 'ACTIVO',
        perfil_entrenador: {
          especialidad: e.esp,
          certificaciones: ['Certificación Internacional Salud Integral', 'Primeros Auxilios y RCP'],
          anos_experiencia: e.exp,
          cupo_maximo_clientes: 10,
          horarios_disponibles: [
            { dia: 'Lunes', hora_inicio: '08:00', hora_fin: '12:00', disponible: true },
            { dia: 'Miércoles', hora_inicio: '14:00', hora_fin: '18:00', disponible: true },
            { dia: 'Viernes', hora_inicio: '08:00', hora_fin: '12:00', disponible: true }
          ]
        }
      }))
    );

    // =========================================================================
    // 3. CREAR 18 CLIENTES DIVERSOS (Niños, Jóvenes, Adultos y Adultos Mayores)
    // =========================================================================
    const datosClientes = [
      // Niños y Adolescentes
      { nombres: 'Mateo', apellidos: 'Gómez Aliaga', ci: '7200001', email: 'mateo.nino@moose.com', genero: 'Masculino', nac: '2016-04-10', peso: 32, alt: 135, obj: 'Acondicionamiento general', acc: 'Psicomotricidad lúdica infantil', estado: 'ACTIVO' },
      { nombres: 'Camila', apellidos: 'Ticona Huanca', ci: '7200002', email: 'camila.nina@moose.com', genero: 'Femenino', nac: '2015-09-22', peso: 35, alt: 140, obj: 'Acondicionamiento general', acc: 'Ninguna', estado: 'ACTIVO' },
      { nombres: 'Sebastián', apellidos: 'Loza Bernal', ci: '7200003', email: 'sebastian.joven@moose.com', genero: 'Masculino', nac: '2008-01-15', peso: 62, alt: 170, obj: 'Ganar masa muscular', acc: 'Ninguna', estado: 'ACTIVO' },
      { nombres: 'Valentina', apellidos: 'Poma Suárez', ci: '7200004', email: 'valentina.joven@moose.com', genero: 'Femenino', nac: '2007-11-03', peso: 54, alt: 162, obj: 'Salud mental y estrés', acc: 'Lectura fácil recomendada', estado: 'ACTIVO' },
      // Jóvenes Universitarios y Adultos
      { nombres: 'Luis', apellidos: 'Apaza Yujra', ci: '7200005', email: 'luis.cliente@moose.com', genero: 'Masculino', nac: '2001-06-18', peso: 78, alt: 175, obj: 'Perder peso', acc: 'Ninguna', estado: 'ACTIVO' },
      { nombres: 'Mariana', apellidos: 'Céspedes Ortiz', ci: '7200006', email: 'mariana.cliente@moose.com', genero: 'Femenino', nac: '1998-03-25', peso: 65, alt: 164, obj: 'Salud mental y estrés', acc: 'Ninguna', estado: 'ACTIVO' },
      { nombres: 'Rodrigo', apellidos: 'Beltrán Soto', ci: '7200007', email: 'rodrigo.cliente@moose.com', genero: 'Masculino', nac: '1992-12-09', peso: 88, alt: 178, obj: 'Perder peso', acc: 'Lumbalgia leve - bajo impacto', estado: 'ACTIVO' },
      { nombres: 'Daniela', apellidos: 'Miranda Soliz', ci: '7200008', email: 'daniela.cliente@moose.com', genero: 'Femenino', nac: '1995-07-14', peso: 59, alt: 160, obj: 'Ganar masa muscular', acc: 'Ninguna', estado: 'ACTIVO' },
      { nombres: 'Jorge', apellidos: 'Zeballos Pinto', ci: '7200009', email: 'jorge.cliente@moose.com', genero: 'Masculino', nac: '1986-10-30', peso: 92, alt: 176, obj: 'Rehabilitación física', acc: 'Movilidad reducida rodilla derecha', estado: 'ACTIVO' },
      { nombres: 'Patricia', apellidos: 'Herrera Vega', ci: '7200010', email: 'patricia.cliente@moose.com', genero: 'Femenino', nac: '1989-02-11', peso: 71, alt: 165, obj: 'Perder peso', acc: 'Ninguna', estado: 'ACTIVO' },
      { nombres: 'Álvaro', apellidos: 'Montaño Cruz', ci: '7200011', email: 'alvaro.cliente@moose.com', genero: 'Masculino', nac: '1983-05-19', peso: 84, alt: 174, obj: 'Salud mental y estrés', acc: 'Baja visión - Alto contraste', estado: 'ACTIVO' },
      { nombres: 'Gabriela', apellidos: 'Ramos Peñaranda', ci: '7200012', email: 'gabriela.cliente@moose.com', genero: 'Femenino', nac: '1991-08-08', peso: 63, alt: 163, obj: 'Acondicionamiento general', acc: 'Ninguna', estado: 'ACTIVO' },
      // Adultos Mayores / Ancianos
      { nombres: 'Don Gregorio', apellidos: 'Mamani Quispe', ci: '7200013', email: 'gregorio.mayor@moose.com', genero: 'Masculino', nac: '1954-03-12', peso: 70, alt: 166, obj: 'Rehabilitación física', acc: 'Adulto mayor - ejercicios en silla', estado: 'ACTIVO' },
      { nombres: 'Doña Rosa', apellidos: 'Fernández Vda. de Paz', ci: '7200014', email: 'rosa.mayor@moose.com', genero: 'Femenino', nac: '1957-11-28', peso: 64, alt: 155, obj: 'Rehabilitación física', acc: 'Texto extra grande y bajo impacto', estado: 'ACTIVO' },
      { nombres: 'Don Humberto', apellidos: 'Salinas Arce', ci: '7200015', email: 'humberto.mayor@moose.com', genero: 'Masculino', nac: '1951-07-04', peso: 68, alt: 168, obj: 'Salud mental y estrés', acc: 'Hipertensión controlada', estado: 'ACTIVO' },
      { nombres: 'Doña Carmen', apellidos: 'Villarroel Rojas', ci: '7200016', email: 'carmen.mayor@moose.com', genero: 'Femenino', nac: '1959-09-16', peso: 61, alt: 157, obj: 'Acondicionamiento general', acc: 'Artrosis leve en manos', estado: 'ACTIVO' },
      // 2 Clientes recién registrados pendientes de asignación
      { nombres: 'Natalia', apellidos: 'Córdova Luna', ci: '7200017', email: 'natalia.nueva@moose.com', genero: 'Femenino', nac: '2000-04-02', peso: 58, alt: 161, obj: 'Perder peso', acc: 'Ninguna', estado: 'PENDIENTE_ASIGNACION' },
      { nombres: 'Esteban', apellidos: 'Quiroga Valdez', ci: '7200018', email: 'esteban.nuevo@moose.com', genero: 'Masculino', nac: '1997-12-20', peso: 81, alt: 179, obj: 'Ganar masa muscular', acc: 'Ninguna', estado: 'PENDIENTE_ASIGNACION' }
    ];

    const clientes = await Usuario.insertMany(
      datosClientes.map((c, idx) => {
        const altM = c.alt / 100;
        const imc = Number((c.peso / (altM * altM)).toFixed(2));
        const entrenadorAsignado = c.estado === 'ACTIVO' ? entrenadores[idx % entrenadores.length]._id : null;
        const horarioTurno = idx < 10
          ? 'Lunes, Miércoles y Viernes (08:00 - 09:30)'
          : 'Lunes, Miércoles y Viernes (16:00 - 17:30)';

        return {
          nombres: c.nombres,
          apellidos: c.apellidos,
          ci: c.ci,
          email: c.email,
          password: passwordComun,
          telefono: `765400${idx < 10 ? '0' + idx : idx}`,
          fecha_nacimiento: new Date(c.nac),
          genero: c.genero,
          direccion: 'La Paz / El Alto, Bolivia',
          rol: 'CLIENTE',
          estado: c.estado,
          preferencias_ui: {
            tamano_fuente: idx >= 12 && idx <= 15 ? 'grande' : 'normal',
            alto_contraste: idx === 10,
            lectura_facil: idx === 3,
            condicion_accesibilidad: c.acc
          },
          ficha_tecnica: {
            peso_kg: c.peso,
            altura_cm: c.alt,
            imc,
            grupo_sanguineo: idx % 2 === 0 ? 'O+' : 'A+',
            nivel_actividad: idx < 4 ? 'Activo' : 'Moderado',
            objetivo_principal: c.obj,
            lesiones_patologias: c.acc.includes('Ninguna') ? [] : [c.acc],
            alergias_alimentarias: idx % 3 === 0 ? ['Lactosa'] : [],
            disponibilidad_cliente: horarioTurno,
            entrenador_asignado: entrenadorAsignado
          }
        };
      })
    );

    // =========================================================================
    // 4. CREAR ASIGNACIONES SIN CRUCE DE HORARIOS, RUTINAS, DIETAS Y BITÁCORAS
    // =========================================================================
    const estadosAnimo = ['Excelente', 'Bueno', 'Bueno', 'Neutral', 'Excelente', 'Cansado'];

    for (let i = 0; i < 16; i++) {
      const cli = clientes[i];
      const ent = entrenadores[i % entrenadores.length];
      const esTurnoManana = i < 10;
      const horaIni = esTurnoManana ? '08:00' : '16:00';
      const horaFin = esTurnoManana ? '09:30' : '17:30';

      await AsignacionSesion.create({
        cliente_id: cli._id,
        entrenador_id: ent._id,
        administrador_id: admins[0]._id,
        dias_asignados: ['Lunes', 'Miércoles', 'Viernes'],
        hora_inicio: horaIni,
        hora_fin: horaFin,
        modalidad: i % 3 === 0 ? 'Virtual / Tele-entrenamiento' : 'Presencial',
        estado_asignacion: 'ACTIVA',
        sesiones_programadas: 16,
        sesiones_asistidas: 6 + (i % 8),
        observaciones_admin: `Asignación adaptada según perfil (${cli.preferencias_ui.condicion_accesibilidad})`
      });

      await Rutina.create({
        cliente_id: cli._id,
        entrenador_id: ent._id,
        titulo: `Programa Integral ${cli.ficha_tecnica.objetivo_principal}`,
        objetivo: cli.ficha_tecnica.objetivo_principal,
        nivel_dificultad: i >= 12 ? 'Principiante / Adaptado' : 'Intermedio',
        fecha_inicio: new Date(),
        fecha_fin: new Date(Date.now() + 30 * 86400000),
        estado: 'ACTIVA',
        dias_entrenamiento: [
          {
            dia_semana: 'Lunes',
            enfoque_dia: 'Movilidad articular, fuerza base y respiración consciente',
            ejercicios: [
              {
                nombre: 'Activación cardiovascular suave + Respiración 4-7-8',
                series: 3,
                repeticiones: '12 reps / 2 min',
                video_url: 'https://www.youtube.com/watch?v=inpok4MKVLM',
                adaptacion_inclusiva: cli.preferencias_ui.condicion_accesibilidad
              }
            ]
          }
        ]
      });

      await PlanAlimentacion.create({
        cliente_id: cli._id,
        entrenador_id: ent._id,
        nombre_plan: `Nutrición Saludable — ${cli.nombres}`,
        calorias_diarias_objetivo: i < 2 ? 1600 : 2100,
        macronutrientes: { proteinas_g: 120, carbohidratos_g: 230, grasas_g: 55 },
        litros_agua_diarios: 2.5,
        comidas: [
          { tiempo_comida: 'Desayuno', descripcion_menu: 'Avena integral con fruta de temporada y semillas de chía' },
          { tiempo_comida: 'Almuerzo', descripcion_menu: 'Filete de pescado o pollo a la plancha, quinua real y vegetales al vapor' },
          { tiempo_comida: 'Cena', descripcion_menu: 'Sopa ligera de verduras con proteína magra e infusión relajante' }
        ],
        estado: 'VIGENTE'
      });

      await BitacoraProgreso.create({
        cliente_id: cli._id,
        entrenador_id: ent._id,
        peso_actual_kg: cli.ficha_tecnica.peso_kg,
        porcentaje_rutina_completada: 80 + (i % 21),
        porcentaje_dieta_cumplida: 75 + (i % 25),
        estado_animo: estadosAnimo[i % estadosAnimo.length],
        nivel_energia: 7 + (i % 4),
        horas_sueno: 7.5,
        notas_cliente: 'Me siento con mejor ánimo y mayor movilidad después de las sesiones.',
        retroalimentacion_entrenador: 'Excelente constancia, seguimos avanzando paso a paso.',
        revisado_por_entrenador: true
      });
    }

    // =========================================================================
    // 5. CREAR 8 RECURSOS MULTIMEDIA PÚBLICOS (VIDEOS E INFOGRAFÍAS ODS 3)
    // =========================================================================
    await RecursoMultimedia.insertMany([
      {
        titulo: 'Rutina Inclusiva de Movilidad Articular y Fuerza Suave (Todas las Edades)',
        categoria: 'Rehabilitación Inclusiva',
        tipo_recurso: 'Video',
        descripcion: 'Sesión guiada de bajo impacto ideal para adultos mayores, rehabilitación o iniciación deportiva desde casa.',
        url_media: 'https://www.youtube.com/watch?v=g_tea8ZNk5A',
        imagen_portada: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800',
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: true, nivel_esfuerzo: 'Suave / Terapéutico' },
        autor_id: entrenadores[2]._id,
        destacado_en_inicio: true,
        estado: 'PUBLICADO'
      },
      {
        titulo: 'Mindfulness y Respiración Consciente para Reducir el Estrés (ODS 3)',
        categoria: 'Salud Mental y Mindfulness',
        tipo_recurso: 'Video',
        descripcion: 'Técnicas prácticas de relajación mental y control de ansiedad para complementar tu entrenamiento físico diario.',
        url_media: 'https://www.youtube.com/watch?v=inpok4MKVLM',
        imagen_portada: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: true, nivel_esfuerzo: 'Suave / Terapéutico' },
        autor_id: entrenadores[1]._id,
        destacado_en_inicio: true,
        estado: 'PUBLICADO'
      },
      {
        titulo: 'Entrenamiento Funcional Juvenil y Coordinación Motriz',
        categoria: 'Ejercicio Físico',
        tipo_recurso: 'Video',
        descripcion: 'Circuito dinámico de agilidad, equilibrio y resistencia diseñado para niños, jóvenes y deportistas.',
        url_media: 'https://www.youtube.com/watch?v=ml6cT4AZdqI',
        imagen_portada: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: false, nivel_esfuerzo: 'Moderado' },
        autor_id: entrenadores[3]._id,
        destacado_en_inicio: true,
        estado: 'PUBLICADO'
      },
      {
        titulo: 'Guía Visual de Nutrición Balanceada y Plato Saludable',
        categoria: 'Nutrición Saludable',
        tipo_recurso: 'Guía de Lectura Fácil',
        descripcion: 'Aprende a distribuir proteínas, carbohidratos andinos (quinua, amaranto) e hidratación según tu objetivo físico.',
        url_media: 'https://www.youtube.com/watch?v=fqhYgzgmb9s',
        imagen_portada: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800',
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: true, nivel_esfuerzo: 'Suave / Terapéutico' },
        autor_id: entrenadores[5]._id,
        destacado_en_inicio: true,
        estado: 'PUBLICADO'
      },
      {
        titulo: 'Ejercicios Terapéuticos en Silla para Movilidad Reducida',
        categoria: 'Rehabilitación Inclusiva',
        tipo_recurso: 'Video',
        descripcion: 'Fortalecimiento de tren superior, circulación y estiramiento seguro sin necesidad de ponerse de pie.',
        url_media: 'https://www.youtube.com/watch?v=8BcPHWGQO44',
        imagen_portada: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800',
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: true, nivel_esfuerzo: 'Suave / Terapéutico' },
        autor_id: entrenadores[6]._id,
        destacado_en_inicio: true,
        estado: 'PUBLICADO'
      },
      {
        titulo: 'Cardio Saludable Sin Impacto en 20 Minutos',
        categoria: 'Ejercicio Físico',
        tipo_recurso: 'Video',
        descripcion: 'Quema calorías y mejora tu resistencia cardiovascular protegiendo tus rodillas y columna lumbar.',
        url_media: 'https://www.youtube.com/watch?v=50kH47ZztHs',
        imagen_portada: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: false, nivel_esfuerzo: 'Moderado' },
        autor_id: entrenadores[4]._id,
        destacado_en_inicio: true,
        estado: 'PUBLICADO'
      },
      {
        titulo: 'Yoga Suave para Aliviar Tensión Cervical y Descansar Mejor',
        categoria: 'Salud Mental y Mindfulness',
        tipo_recurso: 'Video',
        descripcion: 'Rutina nocturna de 15 minutos para liberar tensión acumulada por el estudio o trabajo frente a pantallas.',
        url_media: 'https://www.youtube.com/watch?v=v7AYKMP6rOE',
        imagen_portada: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800',
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: true, nivel_esfuerzo: 'Suave / Terapéutico' },
        autor_id: entrenadores[7]._id,
        destacado_en_inicio: true,
        estado: 'PUBLICADO'
      },
      {
        titulo: 'Hidratación y Recuperación Muscular Post-Entrenamiento',
        categoria: 'Nutrición Saludable',
        tipo_recurso: 'Imagen / Infografía',
        descripcion: 'Recomendaciones prácticas de electrolitos naturales y snacks saludables después de tu rutina.',
        url_media: 'https://www.youtube.com/watch?v=9iMGFqMmUFs',
        imagen_portada: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: true, nivel_esfuerzo: 'Suave / Terapéutico' },
        autor_id: entrenadores[5]._id,
        destacado_en_inicio: true,
        estado: 'PUBLICADO'
      }
    ]);

    // =========================================================================
    // 6. CREAR 18 REGISTROS DE PAGOS Y COBROS QR PREGRABADOS
    // =========================================================================
    const planesPago = [
      { concepto: 'Mensualidad Plan Integral Híbrido (Bs. 250)', monto: 250 },
      { concepto: 'Mensualidad Plan Tele-Bienestar Virtual (Bs. 180)', monto: 180 },
      { concepto: 'Programa Inclusivo Tercera Edad / Infantil (Bs. 150)', monto: 150 }
    ];
    const metodos = ['QR Bancario', 'Efectivo', 'Transferencia'];

    for (let i = 0; i < clientes.length; i++) {
      const cli = clientes[i];
      const plan = (i <= 3 || (i >= 12 && i <= 15)) ? planesPago[2] : planesPago[i % 2];
      const metodo = metodos[i % metodos.length];
      const recibo = `REC-2026-${2001 + i}`;
      const estadoPago = i >= 15 ? 'PENDIENTE' : (i === 14 ? 'VERIFICANDO' : 'PAGADO');

      await Pago.create({
        numero_recibo: recibo,
        cliente_id: cli._id,
        registrado_por: admins[i % 2]._id,
        concepto: plan.concepto,
        mes_correspondiente: 'Noviembre 2026',
        monto_bs: plan.monto,
        metodo_pago: metodo,
        qr_imagen_url: `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=MOOSE|${recibo}|${encodeURIComponent(cli.nombres)}|Bs.${plan.monto}`,
        estado_pago: estadoPago,
        observaciones: metodo === 'Efectivo'
          ? 'Cancelado en efectivo en recepción de sede'
          : `Cobro generado vía ${metodo} (${estadoPago})`
      });
    }

    console.log('🎉 ¡Base de datos MOOSE poblada exitosamente!');
    console.log('📊 Resumen: 2 Admins, 10 Entrenadores, 18 Clientes, 16 Asignaciones sin cruce, Rutinas, Planes, 8 Videos y 18 Pagos QR/Efectivo.');
    console.log('🔑 Contraseña universal para probar cualquier cuenta: Moose2026');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al poblar la base de datos:', error);
    process.exit(1);
  }
};

poblarBaseDeDatos();