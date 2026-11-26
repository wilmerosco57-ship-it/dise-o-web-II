const { createApp } = Vue;

createApp({
  data() {
    return {
      usuarioActual: null,
      vistaActiva: 'dashboard',
      seccionPublica: 'inicio',
      recursosPublicos: [],
      reporteGeneral: null,
      videoActivo: { titulo: '', categoria: '', descripcion: '', embedUrl: '' },

      formLogin: { email: '', password: '' },
      formRegistro: {
        nombres: '',
        apellidos: '',
        ci: '',
        telefono: '',
        fecha_nacimiento: '',
        email: '',
        password: '',
        ficha_tecnica: {
          peso_kg: null,
          altura_cm: null,
          grupo_sanguineo: 'O+',
          nivel_actividad: 'Sedentario',
          objetivo_principal: 'Acondicionamiento general',
          disponibilidad_cliente: ''
        },
        preferencias_ui: {
          condicion_accesibilidad: 'Ninguna'
        }
      },
      lesionesTexto: '',
      alergiasTexto: '',

      columnasTablaActual: [],
      datosTablaActual: [],
      htmlDetalleModal: '',

      listaClientes: [],
      listaEntrenadores: [],
      misAsignaciones: [],
      misPagos: [],
      misBitacoras: [],

      chartAnimoInstancia: null,
      chartEntrenadoresInstancia: null,
      chartProgresoInstancia: null,
      calendarioInstancia: null,

      colorPersonalizado: '#0f766e',
      altoContrasteActivo: false,
      lecturaFacilActivo: false
    };
  },

  computed: {
    tituloVistaActual() {
      if (this.vistaActiva === 'dashboard') {
        if (this.usuarioActual?.rol === 'CLIENTE') return 'Mi Recorrido de Salud, Mensualidad y Horarios';
        if (this.usuarioActual?.rol === 'ENTRENADOR') return 'Mi Agenda Semanal y Calendario de Sesiones';
        return 'Panel General y Reportes Estadísticos';
      }
      const titulos = {
        usuarios: 'Gestión de Usuarios, Roles y Fichas Técnicas',
        asignaciones: this.usuarioActual?.rol === 'ENTRENADOR' ? 'Mis Alumnos Asignados' : 'Asignación de Entrenadores y Horarios',
        rutinas: this.usuarioActual?.rol === 'CLIENTE' ? 'Mis Rutinas de Ejercicio' : 'Rutinas de Ejercicio y Rehabilitación',
        alimentacion: this.usuarioActual?.rol === 'CLIENTE' ? 'Mi Plan Nutricional' : 'Planes de Alimentación y Nutrición',
        bitacora: this.usuarioActual?.rol === 'CLIENTE' ? 'Mi Bitácora Diaria de Progreso' : 'Bitácora de Progreso Físico y Mental',
        recursos: 'Galería Multimedia y Guías ODS 3',
        pagos: this.usuarioActual?.rol === 'CLIENTE' ? 'Mis Mensualidades y Cobros QR' : 'Control de Pagos, Mensualidades y Cobros QR'
      };
      return titulos[this.vistaActiva] || 'MOOSE';
    },

    puedeCrearEnVistaActual() {
      if (!this.usuarioActual) return false;
      const rol = this.usuarioActual.rol;
      if (rol === 'ADMIN') return true;
      if (rol === 'ENTRENADOR' && ['rutinas', 'alimentacion', 'recursos'].includes(this.vistaActiva)) return true;
      if (rol === 'CLIENTE' && this.vistaActiva === 'bitacora') return true;
      return false;
    },

    puedeEditarEnVistaActual() {
      if (!this.usuarioActual) return false;
      const rol = this.usuarioActual.rol;
      if (rol === 'ADMIN') return true;
      if (rol === 'ENTRENADOR' && ['asignaciones', 'rutinas', 'alimentacion', 'bitacora', 'recursos'].includes(this.vistaActiva)) return true;
      if (rol === 'CLIENTE' && this.vistaActiva === 'bitacora') return true;
      return false;
    },

    puedeEliminarEnVistaActual() {
      if (!this.usuarioActual) return false;
      const rol = this.usuarioActual.rol;
      if (rol === 'ADMIN') return true;
      if (rol === 'ENTRENADOR' && ['rutinas', 'alimentacion', 'recursos'].includes(this.vistaActiva)) return true;
      return false;
    },

    totalSesionesSemanales() {
      return this.misAsignaciones.reduce((acc, asig) => acc + (asig.dias_asignados?.length || 0), 0);
    },

    estadoMensualidad() {
      const pagosOrdenados = [...this.misPagos].sort((a, b) => new Date(b.fecha_pago) - new Date(a.fecha_pago));
      const ultimoPago = pagosOrdenados[0];

      if (!ultimoPago) {
        return {
          fechaInicio: 'Sin registro',
          fechaFin: 'Sin registro',
          diasRestantes: 0,
          porcentajeTranscurrido: 0,
          planNombre: 'Sin mensualidad activa',
          metodoPago: '-',
          estadoTexto: 'SIN PAGO',
          ultimoPagoObj: null
        };
      }

      // Cada mensualidad dura 30 días desde la fecha del pago (más 30 días extra si hay pagos consecutivos)
      const pagosValidos = pagosOrdenados.filter(p => p.estado_pago === 'PAGADO');
      const mesesAcumulados = Math.max(1, pagosValidos.length);
      const fechaBase = new Date(ultimoPago.fecha_pago || ultimoPago.createdAt);
      const fechaVencimiento = new Date(fechaBase.getTime() + (30 * mesesAcumulados * 86400000));

      const hoy = new Date();
      const diffMs = fechaVencimiento - hoy;
      const diasRestantes = Math.max(0, Math.ceil(diffMs / 86400000));
      const totalDiasCiclo = 30 * mesesAcumulados;
      const porcentaje = Math.min(100, Math.max(5, Math.round((diasRestantes / totalDiasCiclo) * 100)));

      return {
        fechaInicio: fechaBase.toLocaleDateString('es-BO'),
        fechaFin: fechaVencimiento.toLocaleDateString('es-BO'),
        diasRestantes,
        porcentajeTranscurrido: porcentaje,
        planNombre: ultimoPago.concepto,
        metodoPago: ultimoPago.metodo_pago,
        estadoTexto: ultimoPago.estado_pago === 'PAGADO' ? `${diasRestantes} DÍAS ACTIVOS` : ultimoPago.estado_pago,
        ultimoPagoObj: ultimoPago
      };
    }
  },

  mounted() {
    window.cargarSeccionPublica = (seccion) => this.navegarSeccion(seccion);
    window.filtrarMultimediaPublica = (cat) => this.renderizarGridMultimedia(cat);
    window.abrirVideoPorId = (id) => {
      const rec = this.recursosPublicos.find(r => r._id === id);
      if (rec) this.reproducirVideoModal(rec);
    };

    this.cargarRecursosPublicos();
    this.verificarSesionGuardada();
    // Evitar advertencia WAI-ARIA aria-hidden cuando un botón dentro de un modal conserva el foco al cerrarse
    $(document).on('hide.bs.modal', '.modal', function () {
      if (document.activeElement && this.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    });
  },

  

  methods: {
    // 1. NAVEGACIÓN MODULAR EN EL SITIO PÚBLICO
    navegarSeccion(seccion) {
      this.seccionPublica = seccion;
      $('#menuPrincipalMoose').collapse('hide');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if ($('#contenedorHeaderPublico').is(':empty')) {
        $('#contenedorHeaderPublico').load('views/header.html', () => {
          $('.enlace-seccion').removeClass('activo-nav');
          $(`.enlace-seccion[data-seccion="${seccion}"]`).addClass('activo-nav');
        });
      } else {
        $('.enlace-seccion').removeClass('activo-nav');
        $(`.enlace-seccion[data-seccion="${seccion}"]`).addClass('activo-nav');
      }

      if ($('#contenedorFooterPublico').is(':empty')) {
        $('#contenedorFooterPublico').load('views/footer.html');
      }

      $('#contenedorVistaPublica').fadeOut(100, () => {
        $('#contenedorVistaPublica').load(`views/${seccion}.html`, () => {
          $('#contenedorVistaPublica').fadeIn(180);
          if (seccion === 'inicio') {
            this.animarContadoresPublicos();
            $('#carruselPortadaMoose').carousel();
          }
          if (seccion === 'multimedia') {
            this.renderizarGridMultimedia('TODAS');
          }
        });
      });
    },

    renderizarGridMultimedia(categoria) {
      const filtrados = categoria === 'TODAS'
        ? this.recursosPublicos
        : this.recursosPublicos.filter(r => r.categoria === categoria);

      if (filtrados.length === 0) {
        $('#gridRecursosPublicos').html('<div class="col-12"><div class="alert alert-info">No hay recursos publicados en esta categoría.</div></div>');
        return;
      }

      const tarjetasHtml = filtrados.map(rec => `
        <div class="col-lg-3 col-md-6 mb-4">
          <div class="card card-recurso h-100 shadow-sm">
            <div class="position-relative">
              <img src="${rec.imagen_portada}" class="card-img-top" alt="Portada" style="height: 170px; object-fit: cover;">
              <span class="badge badge-dark position-absolute" style="top: 10px; right: 10px;">
                <i class="fas fa-video mr-1"></i>${rec.tipo_recurso}
              </span>
            </div>
            <div class="card-body d-flex flex-column">
              <div class="mb-2">
                <span class="badge badge-success mr-1">${rec.categoria}</span>
                ${rec.accesibilidad?.apto_movilidad_reducida ? '<span class="badge badge-primary"><i class="fas fa-wheelchair"></i> Adaptado</span>' : ''}
              </div>
              <h6 class="card-title font-weight-bold">${rec.titulo}</h6>
              <p class="card-text text-muted small flex-grow-1">${rec.descripcion}</p>
              <button class="btn btn-success btn-sm btn-block mt-2" onclick="window.abrirVideoPorId('${rec._id}')">
                <i class="fas fa-play mr-1"></i> Reproducir Aquí
              </button>
            </div>
          </div>
        </div>
      `).join('');

      $('#gridRecursosPublicos').html(tarjetasHtml);
    },

    // 2. ACCESIBILIDAD Y PALETA DE COLORES (ODS 3)
    cambiarTamanoFuente(tamano) {
      $('html').removeClass('fuente-grande fuente-extra-grande');
      if (tamano === 'grande') $('html').addClass('fuente-grande');
      if (tamano === 'extra_grande') $('html').addClass('fuente-extra-grande');
    },
    toggleAltoContraste() {
      this.altoContrasteActivo = !this.altoContrasteActivo;
      $('body').toggleClass('alto-contraste', this.altoContrasteActivo);
    },
    toggleLecturaFacil() {
      this.lecturaFacilActivo = !this.lecturaFacilActivo;
      $('body').toggleClass('lectura-facil', this.lecturaFacilActivo);
    },
    aplicarPaletaTema(color1, color2) {
      this.altoContrasteActivo = false;
      $('body').removeClass('alto-contraste');
      document.documentElement.style.setProperty('--nav-color-1', color1);
      document.documentElement.style.setProperty('--nav-color-2', color2);
      this.colorPersonalizado = color2;
    },
    aplicarColorLibre(hexColor) {
      this.altoContrasteActivo = false;
      $('body').removeClass('alto-contraste');
      document.documentElement.style.setProperty('--nav-color-1', hexColor);
      document.documentElement.style.setProperty('--nav-color-2', hexColor);
    },
    restaurarAccesibilidad() {
      this.altoContrasteActivo = false;
      this.lecturaFacilActivo = false;
      $('html').removeClass('fuente-grande fuente-extra-grande');
      $('body').removeClass('alto-contraste lectura-facil');
      this.aplicarPaletaTema('#0284c7', '#0f766e');
    },

    animarContadoresPublicos() {
      $('.contador-num').each(function () {
        const $el = $(this);
        const objetivo = parseInt($el.attr('data-target'), 10);
        $({ val: 0 }).animate({ val: objetivo }, {
          duration: 1400,
          step: function () { $el.text(Math.floor(this.val)); },
          complete: function () { $el.text(objetivo); }
        });
      });
    },

    reproducirVideoModal(recurso) {
      let embedUrl = recurso.url_media;
      if (embedUrl.includes('watch?v=')) {
        const videoId = embedUrl.split('watch?v=')[1].split('&')[0];
        embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
      }
      this.videoActivo = { titulo: recurso.titulo, categoria: recurso.categoria, descripcion: recurso.descripcion, embedUrl };
      $('#modalVideoPlayer').modal('show');
    },
    cerrarVideoModal() {
      this.videoActivo.embedUrl = '';
    },

    async cargarRecursosPublicos() {
      try {
        const resp = await MOOSE_API.get('/recursos/publicos', false);
        if (resp.ok) {
          this.recursosPublicos = resp.recursos;
          if (!this.usuarioActual && this.seccionPublica === 'multimedia') {
            this.renderizarGridMultimedia('TODAS');
          }
        }
      } catch (err) {
        console.warn('Error cargando recursos públicos:', err);
      }
    },

    verificarSesionGuardada() {
      const token = localStorage.getItem('moose_token');
      const userJson = localStorage.getItem('moose_usuario');
      if (token && userJson) {
        this.usuarioActual = JSON.parse(userJson);
        this.cambiarVista('dashboard');
      } else {
        this.$nextTick(() => this.navegarSeccion('inicio'));
      }
    },

    async iniciarSesion() {
      try {
        const resp = await MOOSE_API.post('/auth/login', this.formLogin, false);
        if (resp.ok) {
          localStorage.setItem('moose_token', resp.token);
          localStorage.setItem('moose_usuario', JSON.stringify(resp.usuario));
          this.usuarioActual = resp.usuario;
          $('#modalLogin').modal('hide');
          this.formLogin = { email: '', password: '' };

          Swal.fire({ icon: 'success', title: `¡Bienvenido, ${resp.usuario.nombres}!`, text: `Rol activo: ${resp.usuario.rol}`, timer: 1500, showConfirmButton: false });
          this.cambiarVista('dashboard');
        }
      } catch (err) {
        Swal.fire('Error de acceso', err.responseJSON?.mensaje || 'Credenciales incorrectas', 'error');
      }
    },

    async registrarClientePublico() {
      try {
        const payload = JSON.parse(JSON.stringify(this.formRegistro));
        payload.ficha_tecnica.lesiones_patologias = this.lesionesTexto ? this.lesionesTexto.split(',').map(s => s.trim()).filter(Boolean) : [];
        payload.ficha_tecnica.alergias_alimentarias = this.alergiasTexto ? this.alergiasTexto.split(',').map(s => s.trim()).filter(Boolean) : [];

        const resp = await MOOSE_API.post('/auth/registro', payload, false);
        if (resp.ok) {
          localStorage.setItem('moose_token', resp.token);
          localStorage.setItem('moose_usuario', JSON.stringify(resp.usuario));
          this.usuarioActual = resp.usuario;
          $('#modalRegistroCliente').modal('hide');

          Swal.fire({ icon: 'success', title: '¡Registro Exitoso!', text: 'Tu ficha técnica fue creada. Un administrador te asignará un entrenador pronto.' });
          this.cambiarVista('dashboard');
        }
      } catch (err) {
        Swal.fire('Error en registro', err.responseJSON?.mensaje || 'Verifica los datos ingresados', 'error');
      }
    },

    cerrarSesion() {
      localStorage.removeItem('moose_token');
      localStorage.removeItem('moose_usuario');
      this.usuarioActual = null;
      this.$nextTick(() => this.navegarSeccion('inicio'));
    },

    // =========================================================================
    // 3. DASHBOARD PERSONALIZADO POR ROL (ADMIN, ENTRENADOR, CLIENTE)
    // =========================================================================
    async cambiarVista(vista) {
      this.vistaActiva = vista;
      if (vista === 'dashboard') {
        await this.cargarDashboard();
        return;
      }
      if (['ADMIN', 'ENTRENADOR'].includes(this.usuarioActual.rol)) {
        await this.cargarListasAuxiliares();
      }
      await this.cargarDatosTabla(vista);
    },

    async cargarDashboard() {
      const rol = this.usuarioActual.rol;

      // A. DASHBOARD ADMINISTRADOR
      if (rol === 'ADMIN') {
        try {
          const resp = await MOOSE_API.get('/reportes/general');
          if (resp.ok) {
            this.reporteGeneral = resp;
            this.$nextTick(() => this.renderizarGraficosAdmin(resp));
          }
        } catch (err) {
          console.error('Error cargando reporte general:', err);
        }
      }

      // B. DASHBOARD ENTRENADOR (AGENDA Y CALENDARIO DE HORARIOS)
      if (rol === 'ENTRENADOR') {
        try {
          const respAsig = await MOOSE_API.get('/asignaciones');
          this.misAsignaciones = respAsig.asignaciones || [];
          this.$nextTick(() => this.renderizarCalendarioHorarios('ENTRENADOR'));
        } catch (err) {
          console.error('Error cargando agenda del entrenador:', err);
        }
      }

      // C. DASHBOARD CLIENTE (RECORRIDO, MENSUALIDAD Y CALENDARIO PERSONAL)
      if (rol === 'CLIENTE') {
        try {
          const [respAsig, respPagos, respBitacoras] = await Promise.all([
            MOOSE_API.get('/asignaciones'),
            MOOSE_API.get('/pagos'),
            MOOSE_API.get('/bitacoras')
          ]);
          this.misAsignaciones = respAsig.asignaciones || [];
          this.misPagos = respPagos.pagos || [];
          this.misBitacoras = respBitacoras.bitacoras || [];

          this.$nextTick(() => {
            this.renderizarGraficoCliente();
            this.renderizarCalendarioHorarios('CLIENTE');
          });
        } catch (err) {
          console.error('Error cargando panel del cliente:', err);
        }
      }
    },

    renderizarGraficosAdmin(data) {
      const ctxAnimo = document.getElementById('graficoAnimo');
      if (ctxAnimo) {
        if (this.chartAnimoInstancia) this.chartAnimoInstancia.destroy();
        this.chartAnimoInstancia = new Chart(ctxAnimo, {
          type: 'doughnut',
          data: {
            labels: data.estadisticaAnimo.map(i => i._id),
            datasets: [{ data: data.estadisticaAnimo.map(i => i.cantidad), backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'] }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      }

      const ctxEnt = document.getElementById('graficoEntrenadores');
      if (ctxEnt) {
        if (this.chartEntrenadoresInstancia) this.chartEntrenadoresInstancia.destroy();
        this.chartEntrenadoresInstancia = new Chart(ctxEnt, {
          type: 'bar',
          data: {
            labels: data.cargaEntrenadores.map(e => `${e.nombres} ${e.apellidos.split(' ')[0]}`),
            datasets: [{ label: 'Clientes Activos Asignados', data: data.cargaEntrenadores.map(e => e.clientes_asignados), backgroundColor: '#0f766e' }]
          },
          options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
        });
      }
    },

    renderizarGraficoCliente() {
      const ctxCli = document.getElementById('graficoProgresoCliente');
      if (!ctxCli) return;
      if (this.chartProgresoInstancia) this.chartProgresoInstancia.destroy();

      const hoyFinDia = new Date();
      hoyFinDia.setHours(23, 59, 59, 999);

      // Filtrar estrictamente desde el inicio hasta la fecha de hoy
      const registrosHastaHoy = [...this.misBitacoras]
        .filter(b => new Date(b.fecha_registro) <= hoyFinDia)
        .sort((a, b) => new Date(a.fecha_registro) - new Date(b.fecha_registro));

      const etiquetas = registrosHastaHoy.length
        ? registrosHastaHoy.map(b => new Date(b.fecha_registro).toLocaleDateString('es-BO', { day: '2-digit', month: 'short' }))
        : ['Inicio', 'Hoy'];

      const pesos = registrosHastaHoy.length
        ? registrosHastaHoy.map(b => b.peso_actual_kg)
        : [this.usuarioActual.ficha_tecnica?.peso_kg || 65, this.usuarioActual.ficha_tecnica?.peso_kg || 65];

      const cumplimiento = registrosHastaHoy.length
        ? registrosHastaHoy.map(b => b.porcentaje_rutina_completada)
        : [100, 100];

      this.chartProgresoInstancia = new Chart(ctxCli, {
        type: 'line',
        data: {
          labels: etiquetas,
          datasets: [
            {
              label: 'Peso Corporal (kg)',
              data: pesos,
              borderColor: '#0f766e',
              backgroundColor: 'rgba(15, 118, 110, 0.14)',
              tension: 0.35,
              fill: true,
              pointRadius: 4
            },
            {
              label: 'Cumplimiento Rutina (%)',
              data: cumplimiento,
              borderColor: '#f59e0b',
              backgroundColor: 'transparent',
              tension: 0.35,
              pointRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top' }
          }
        }
      });
    },

    // CALENDARIO MODERNO CON LÍMITE EXACTO HASTA LA FECHA FINAL DEL CLIENTE
    renderizarCalendarioHorarios(rol) {
      const calendarEl = document.getElementById('calendarioMoose');
      if (!calendarEl || typeof FullCalendar === 'undefined') return;

      if (this.calendarioInstancia) {
        this.calendarioInstancia.destroy();
      }

      const mapaDias = {
        Domingo: 0,
        Lunes: 1,
        Martes: 2,
        Miércoles: 3,
        Jueves: 4,
        Viernes: 5,
        Sábado: 6
      };

      // Calcular fecha límite de vigencia para el cliente (o fin de ciclo de mensualidad)
      const pagosValidos = (this.misPagos || []).filter(p => p.estado_pago === 'PAGADO');
      const mesesPagados = Math.max(1, pagosValidos.length);
      const ultimoPago = [...(this.misPagos || [])].sort((a, b) => new Date(b.fecha_pago) - new Date(a.fecha_pago))[0];
      const baseMensualidad = ultimoPago ? new Date(ultimoPago.fecha_pago || ultimoPago.createdAt) : new Date();
      const fechaFinMensualidad = new Date(baseMensualidad.getTime() + (30 * mesesPagados * 86400000));

      const paletaEventos = ['#0f766e', '#0284c7', '#7c3aed', '#d97706', '#059669'];
      const eventos = [];

      this.misAsignaciones.forEach((asig, idx) => {
        if (asig.estado_asignacion !== 'ACTIVA') return;

        const diasSet = new Set((asig.dias_asignados || []).map(d => mapaDias[d]).filter(n => n !== undefined));
        const [hIni, mIni] = (asig.hora_inicio || '08:00').split(':');
        const [hFin, mFin] = (asig.hora_fin || '09:30').split(':');

        // Fecha inicio y fecha fin real (tope en fecha_fin de asignación o fin de mensualidad)
        const fechaInicio = asig.fecha_inicio ? new Date(asig.fecha_inicio) : new Date();
        fechaInicio.setHours(0, 0, 0, 0);

        const fechaFinAsignacion = asig.fecha_fin ? new Date(asig.fecha_fin) : fechaFinMensualidad;
        const fechaTope = rol === 'CLIENTE'
          ? new Date(Math.min(fechaFinAsignacion.getTime(), fechaFinMensualidad.getTime()))
          : fechaFinAsignacion;
        fechaTope.setHours(23, 59, 59, 999);

        const cursor = new Date(fechaInicio);
        const colorEvento = paletaEventos[idx % paletaEventos.length];
        const tituloEvento = rol === 'ENTRENADOR'
          ? `${asig.cliente_id?.nombres || 'Cliente'} ${asig.cliente_id?.apellidos?.split(' ')[0] || ''} • ${asig.modalidad}`
          : `${asig.entrenador_id?.nombres || 'Entrenador'} • ${asig.modalidad}`;

        // Generar sesiones puntuales solo dentro del rango [fechaInicio .. fechaTope]
        while (cursor <= fechaTope) {
          if (diasSet.has(cursor.getDay())) {
            const inicioSesion = new Date(cursor);
            inicioSesion.setHours(Number(hIni), Number(mIni), 0, 0);

            const finSesion = new Date(cursor);
            finSesion.setHours(Number(hFin), Number(mFin), 0, 0);

            eventos.push({
              title: tituloEvento,
              start: inicioSesion,
              end: finSesion,
              backgroundColor: colorEvento,
              borderColor: colorEvento,
              extendedProps: {
                asignacion: asig,
                fechaLimite: fechaTope.toLocaleDateString('es-BO')
              }
            });
          }
          cursor.setDate(cursor.getDate() + 1);
        }
      });

      this.calendarioInstancia = new FullCalendar.Calendar(calendarEl, {
        initialView: 'timeGridWeek',
        locale: 'es',
        firstDay: 1,
        slotMinTime: '06:30:00',
        slotMaxTime: '21:30:00',
        allDaySlot: false,
        nowIndicator: true,
        height: 440,
        headerToolbar: {
          left: 'prev,next today',
          center: 'title',
          right: 'timeGridWeek,dayGridMonth'
        },
        buttonText: { today: 'Hoy', week: 'Semana', month: 'Mes' },
        events: eventos,
        eventClick: (info) => {
          const asig = info.event.extendedProps.asignacion;
          if (asig && typeof MOOSE_MODALES !== 'undefined') {
            MOOSE_MODALES.abrirDetalle('asignaciones', asig);
          }
        }
      });

      this.calendarioInstancia.render();
    },

    // ACCIONES DE MENSUALIDAD DEL CLIENTE (VER QR Y AMPLIAR 1 MES)
    verUltimoQrCliente() {
      const pago = this.estadoMensualidad.ultimoPagoObj;
      if (!pago) {
        Swal.fire('Sin recibos', 'Aún no tienes un recibo registrado. Puedes solicitar tu renovación ahora.', 'info');
        return;
      }
      if (typeof MOOSE_MODALES !== 'undefined') {
        MOOSE_MODALES.abrirDetalle('pagos', pago);
      }
    },

    solicitarRenovacionMes() {
      Swal.fire({
        title: 'Ampliar Mensualidad (+30 días)',
        html: `
          <p class="small text-muted">Selecciona el plan para generar tu código QR de pago institucional:</p>
          <select id="swalPlanRenovacion" class="form-control">
            <option value="Mensualidad Plan Integral Híbrido (Bs. 250)|250">Plan Integral Híbrido — Bs. 250 / mes</option>
            <option value="Mensualidad Plan Tele-Bienestar Virtual (Bs. 180)|180">Plan Tele-Bienestar Virtual — Bs. 180 / mes</option>
            <option value="Programa Inclusivo Tercera Edad / Infantil (Bs. 150)|150">Programa Inclusivo / Tercera Edad — Bs. 150 / mes</option>
          </select>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#0f766e',
        confirmButtonText: '<i class="fas fa-qrcode mr-1"></i> Generar QR de Pago',
        cancelButtonText: 'Cancelar'
      }).then(async (result) => {
        if (result.isConfirmed) {
          const [concepto, montoStr] = $('#swalPlanRenovacion').val().split('|');
          const proximoMes = new Date(Date.now() + 30 * 86400000).toLocaleDateString('es-BO', { month: 'long', year: 'numeric' });
          try {
            const resp = await MOOSE_API.post('/pagos', {
              concepto,
              mes_correspondiente: proximoMes.charAt(0).toUpperCase() + proximoMes.slice(1),
              monto_bs: Number(montoStr),
              metodo_pago: 'QR Bancario'
            });
            if (resp.ok) {
              await this.cargarDashboard();
              // Abrir automáticamente el modal con el QR recién generado
              resp.pago.cliente_id = this.usuarioActual;
              MOOSE_MODALES.abrirDetalle('pagos', resp.pago);
            }
          } catch (err) {
            Swal.fire('Error', err.responseJSON?.mensaje || 'No se pudo generar el cobro QR', 'error');
          }
        }
      });
    },

    // =========================================================================
    // 4. LISTAS AUXILIARES Y TABLAS DATATABLES
    // =========================================================================
    async cargarListasAuxiliares() {
      try {
        const [respClientes, respEntrenadores] = await Promise.all([
          MOOSE_API.get('/usuarios?rol=CLIENTE'),
          MOOSE_API.get('/usuarios?rol=ENTRENADOR')
        ]);
        this.listaClientes = respClientes.usuarios || [];
        this.listaEntrenadores = respEntrenadores.usuarios || [];
      } catch (err) {
        console.warn('Error cargando listas auxiliares:', err);
      }
    },

    destruirDataTable() {
      if ($.fn.DataTable.isDataTable('#tablaPrincipalMoose')) {
        $('#tablaPrincipalMoose').DataTable().destroy();
      }
      $('#contenedorTablaMoose').empty();
    },

    renderizarTablaConDataTables(columnas, filasData) {
      this.destruirDataTable();

      const ths = columnas.map(c => `<th>${c}</th>`).join('') + '<th style="width: 130px; text-align: center;">Acciones</th>';
      const trs = filasData.map(item => {
        const tds = item.celdas.map(celda => `<td>${celda}</td>`).join('');
        const btnEditar = this.puedeEditarEnVistaActual
          ? `<button class="btn btn-warning btn-xs btn-accion-tabla btn-editar-row" data-id="${item._id}" title="Editar"><i class="fas fa-edit"></i></button>`
          : '';
        const btnEliminar = this.puedeEliminarEnVistaActual
          ? `<button class="btn btn-danger btn-xs btn-accion-tabla btn-eliminar-row" data-id="${item._id}" title="Eliminar"><i class="fas fa-trash-alt"></i></button>`
          : '';

        return `
          <tr>
            ${tds}
            <td class="text-center text-nowrap">
              <button class="btn btn-info btn-xs btn-accion-tabla btn-ver-row" data-id="${item._id}" title="Ver Ficha"><i class="fas fa-eye"></i></button>
              ${btnEditar}
              ${btnEliminar}
            </td>
          </tr>
        `;
      }).join('');

      $('#contenedorTablaMoose').html(`
        <table id="tablaPrincipalMoose" class="table table-bordered table-striped table-hover w-100">
          <thead class="thead-light"><tr>${ths}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      `);

      $('#contenedorTablaMoose').off('click', '.btn-ver-row').on('click', '.btn-ver-row', (e) => {
        const id = $(e.currentTarget).data('id');
        const encontrado = filasData.find(f => f._id === id);
        if (encontrado) this.verRegistro(encontrado.raw);
      });

      $('#contenedorTablaMoose').off('click', '.btn-editar-row').on('click', '.btn-editar-row', (e) => {
        const id = $(e.currentTarget).data('id');
        const encontrado = filasData.find(f => f._id === id);
        if (encontrado) this.editarRegistro(encontrado.raw);
      });

      $('#contenedorTablaMoose').off('click', '.btn-eliminar-row').on('click', '.btn-eliminar-row', (e) => {
        const id = $(e.currentTarget).data('id');
        const encontrado = filasData.find(f => f._id === id);
        if (encontrado) this.eliminarRegistro(encontrado.raw);
      });

      $('#tablaPrincipalMoose').DataTable({
        responsive: true,
        autoWidth: false,
        language: { url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json' },
        dom: 'Bfrtip',
        buttons: [
          { extend: 'excelHtml5', text: '<i class="fas fa-file-excel"></i> Excel', className: 'btn btn-success btn-sm' },
          { extend: 'pdfHtml5', text: '<i class="fas fa-file-pdf"></i> PDF', className: 'btn btn-danger btn-sm' },
          { extend: 'print', text: '<i class="fas fa-print"></i> Imprimir', className: 'btn btn-secondary btn-sm' }
        ]
      });
    },

    async cargarDatosTabla(vista) {
      let columnas = [];
      let filasData = [];

      try {
        if (vista === 'usuarios') {
          columnas = ['CI', 'Nombre Completo', 'Correo', 'Rol', 'Estado', 'Entrenador / Especialidad'];
          const resp = await MOOSE_API.get('/usuarios');
          filasData = resp.usuarios.map(u => {
            const badgeRol = u.rol === 'ADMIN' ? 'badge-danger' : (u.rol === 'ENTRENADOR' ? 'badge-primary' : 'badge-info');
            const badgeEst = u.estado === 'ACTIVO' ? 'badge-success' : 'badge-warning';
            const extra = u.rol === 'CLIENTE'
              ? (u.ficha_tecnica?.entrenador_asignado ? `${u.ficha_tecnica.entrenador_asignado.nombres} ${u.ficha_tecnica.entrenador_asignado.apellidos}` : '<span class="text-danger">Sin asignar</span>')
              : (u.perfil_entrenador?.especialidad || 'Gestión del Sistema');

            return {
              _id: u._id,
              raw: u,
              celdas: [u.ci, `<strong>${u.nombres} ${u.apellidos}</strong>`, u.email, `<span class="badge ${badgeRol}">${u.rol}</span>`, `<span class="badge ${badgeEst}">${u.estado}</span>`, extra]
            };
          });
        }

        if (vista === 'asignaciones') {
          columnas = ['Cliente', 'Entrenador', 'Días y Horario', 'Modalidad', 'Asistencia', 'Estado'];
          const resp = await MOOSE_API.get('/asignaciones');
          filasData = resp.asignaciones.map(a => {
            const pct = Math.min(100, Math.round(((a.sesiones_asistidas || 0) / (a.sesiones_programadas || 12)) * 100));
            const badgeEst = a.estado_asignacion === 'ACTIVA' ? 'badge-success' : (a.estado_asignacion === 'PAUSADA' ? 'badge-warning' : 'badge-secondary');
            const barraAsistencia = `
              <small class="d-block font-weight-bold">${a.sesiones_asistidas} / ${a.sesiones_programadas} (${pct}%)</small>
              <div class="progress progress-xs"><div class="progress-bar bg-success" style="width: ${pct}%"></div></div>
            `;
            return {
              _id: a._id,
              raw: a,
              celdas: [
                `<strong>${a.cliente_id?.nombres || ''} ${a.cliente_id?.apellidos || ''}</strong>`,
                `${a.entrenador_id?.nombres || ''} ${a.entrenador_id?.apellidos || ''}`,
                `${(a.dias_asignados || []).join(', ')}<br><small class="text-muted">${a.hora_inicio} - ${a.hora_fin}</small>`,
                a.modalidad,
                barraAsistencia,
                `<span class="badge ${badgeEst}">${a.estado_asignacion}</span>`
              ]
            };
          });
        }

        if (vista === 'pagos') {
          columnas = ['N° Recibo', 'Cliente', 'Concepto / Mes', 'Monto (Bs.)', 'Método', 'Estado'];
          const resp = await MOOSE_API.get('/pagos');
          filasData = resp.pagos.map(pg => {
            const badgeEst = pg.estado_pago === 'PAGADO' ? 'badge-success' : (pg.estado_pago === 'PENDIENTE' ? 'badge-warning' : 'badge-info');
            const iconoMetodo = pg.metodo_pago === 'QR Bancario' ? '<i class="fas fa-qrcode text-primary mr-1"></i>' : '<i class="fas fa-money-bill-wave text-success mr-1"></i>';
            return {
              _id: pg._id,
              raw: pg,
              celdas: [`<strong>${pg.numero_recibo}</strong>`, `${pg.cliente_id?.nombres || ''} ${pg.cliente_id?.apellidos || ''}`, `${pg.concepto}<br><small class="text-muted">${pg.mes_correspondiente}</small>`, `<strong>Bs. ${pg.monto_bs}</strong>`, `${iconoMetodo}${pg.metodo_pago}`, `<span class="badge ${badgeEst}">${pg.estado_pago}</span>`]
            };
          });
        }

        if (vista === 'rutinas') {
          columnas = ['Rutina y Enfoque', 'Cliente Asignado', 'Objetivo', 'Dificultad', 'Ejercicios', 'Vigencia', 'Estado'];
          const resp = await MOOSE_API.get('/rutinas');
          filasData = resp.rutinas.map(r => {
            const badgeDif = r.nivel_dificultad === 'Principiante'
              ? 'badge-success'
              : (r.nivel_dificultad === 'Intermedio' ? 'badge-warning' : 'badge-danger');
            const badgeInclusivo = r.apto_movilidad_reducida
              ? '<span class="badge badge-info ml-1"><i class="fas fa-wheelchair mr-1"></i>Adaptada</span>'
              : '';
            const totalEj = (r.ejercicios || []).length;

            return {
              _id: r._id,
              raw: r,
              celdas: [
                `<strong>${r.titulo}</strong>${badgeInclusivo}<br><small class="text-muted">${r.descripcion ? r.descripcion.substring(0, 48) + '...' : 'Plan personalizado'}</small>`,
                `${r.cliente_id?.nombres || ''} ${r.cliente_id?.apellidos || ''}`,
                r.objetivo,
                `<span class="badge ${badgeDif}">${r.nivel_dificultad}</span>`,
                `<span class="badge badge-light border"><i class="fas fa-list-ol text-teal mr-1"></i>${totalEj} ejercicios</span>`,
                `<small>${new Date(r.fecha_inicio).toLocaleDateString('es-BO')} al<br>${new Date(r.fecha_fin).toLocaleDateString('es-BO')}</small>`,
                `<span class="badge badge-primary">${r.estado}</span>`
              ]
            };
          });
        }

        if (vista === 'alimentacion') {
          columnas = ['Plan Nutricional', 'Cliente', 'Calorías/Día', 'Agua (L)', 'Estado'];
          const resp = await MOOSE_API.get('/alimentacion');
          filasData = resp.planes.map(p => ({
            _id: p._id,
            raw: p,
            celdas: [`<strong>${p.nombre_plan}</strong>`, `${p.cliente_id?.nombres || ''} ${p.cliente_id?.apellidos || ''}`, `${p.calorias_diarias_objetivo} kcal`, `${p.litros_agua_diarios} L`, `<span class="badge badge-success">${p.estado}</span>`]
          }));
        }

        if (vista === 'bitacora') {
          columnas = ['Fecha', 'Cliente', 'Peso (kg)', 'Rutina %', 'Dieta %', 'Ánimo (ODS 3)', 'Revisión'];
          const resp = await MOOSE_API.get('/bitacoras');
          filasData = resp.bitacoras.map(b => ({
            _id: b._id,
            raw: b,
            celdas: [new Date(b.fecha_registro).toLocaleDateString(), `${b.cliente_id?.nombres || ''} ${b.cliente_id?.apellidos || ''}`, `${b.peso_actual_kg} kg`, `${b.porcentaje_rutina_completada}%`, `${b.porcentaje_dieta_cumplida}%`, `<span class="badge badge-info">${b.estado_animo}</span>`, b.revisado_por_entrenador ? '<span class="badge badge-success">Revisado</span>' : '<span class="badge badge-warning">Pendiente</span>']
          }));
        }

        if (vista === 'recursos') {
          columnas = ['Título', 'Categoría', 'Tipo', 'En Inicio', 'Estado'];
          const resp = await MOOSE_API.get('/recursos');
          filasData = resp.recursos.map(rec => ({
            _id: rec._id,
            raw: rec,
            celdas: [`<strong>${rec.titulo}</strong>`, rec.categoria, rec.tipo_recurso, rec.destacado_en_inicio ? 'Sí (Público)' : 'Solo interno', `<span class="badge badge-success">${rec.estado}</span>`]
          }));
        }

        this.datosTablaActual = filasData;
        this.renderizarTablaConDataTables(columnas, filasData);
      } catch (err) {
        console.error('Error cargando tabla:', err);
        Swal.fire('Error', 'No se pudieron cargar los datos de la tabla', 'error');
      }
    },

    verRegistro(registro) {
      if (typeof MOOSE_MODALES !== 'undefined') MOOSE_MODALES.abrirDetalle(this.vistaActiva, registro);
    },

    abrirModalCrear() {
      if (typeof MOOSE_MODALES !== 'undefined') MOOSE_MODALES.abrirFormulario(this.vistaActiva, null, this);
    },

    editarRegistro(registro) {
      if (typeof MOOSE_MODALES !== 'undefined') MOOSE_MODALES.abrirFormulario(this.vistaActiva, registro, this);
    },

    eliminarRegistro(registro) {
      if (typeof MOOSE_MODALES !== 'undefined') MOOSE_MODALES.confirmarEliminacion(this.vistaActiva, registro, this);
    }
  }
}).mount('#app');