const MOOSE_MODALES = {
  // =========================================================================
  // 1. MODAL VISUAL DE DETALLE (BOTÓN OJO AZUL)
  // =========================================================================
  abrirDetalle(modulo, r) {
    let contenidoHtml = '';

    if (modulo === 'usuarios') {
      const fechaNac = r.fecha_nacimiento ? new Date(r.fecha_nacimiento).toLocaleDateString('es-BO') : 'No registrada';
      const badgeRol = r.rol === 'ADMIN' ? 'badge-danger' : (r.rol === 'ENTRENADOR' ? 'badge-primary' : 'badge-info');
      const badgeEst = r.estado === 'ACTIVO' ? 'badge-success' : 'badge-warning';

      let bloqueRolEspecifico = '';
      if (r.rol === 'CLIENTE' && r.ficha_tecnica) {
        const ft = r.ficha_tecnica;
        const entNombre = ft.entrenador_asignado
          ? `${ft.entrenador_asignado.nombres} ${ft.entrenador_asignado.apellidos} (${ft.entrenador_asignado.perfil_entrenador?.especialidad || 'Entrenador'})`
          : '<span class="text-danger font-weight-bold">Pendiente de asignación por Administrador</span>';

        bloqueRolEspecifico = `
          <div class="card border-info mb-3">
            <div class="card-header bg-info text-white py-2 font-weight-bold">
              <i class="fas fa-heartbeat mr-2"></i>Ficha Técnica Clínica y Deportiva
            </div>
            <div class="card-body py-3">
              <div class="row text-center mb-3">
                <div class="col-3 border-right"><small class="text-muted d-block">Peso</small><strong class="h5">${ft.peso_kg || '-'} kg</strong></div>
                <div class="col-3 border-right"><small class="text-muted d-block">Altura</small><strong class="h5">${ft.altura_cm || '-'} cm</strong></div>
                <div class="col-3 border-right"><small class="text-muted d-block">IMC</small><strong class="h5 text-teal">${ft.imc || '-'}</strong></div>
                <div class="col-3"><small class="text-muted d-block">Sangre</small><strong class="h5 text-danger">${ft.grupo_sanguineo || '-'}</strong></div>
              </div>
              <div class="row small">
                <div class="col-md-6 mb-2"><strong>Objetivo Principal:</strong> ${ft.objetivo_principal || '-'}</div>
                <div class="col-md-6 mb-2"><strong>Nivel de Actividad:</strong> ${ft.nivel_actividad || '-'}</div>
                <div class="col-md-6 mb-2"><strong>Disponibilidad:</strong> ${ft.disponibilidad_cliente || '-'}</div>
                <div class="col-md-6 mb-2"><strong>Entrenador Asignado:</strong> ${entNombre}</div>
                <div class="col-md-6 mb-1"><strong>Lesiones / Patologías:</strong> ${(ft.lesiones_patologias?.length ? ft.lesiones_patologias.join(', ') : 'Ninguna')}</div>
                <div class="col-md-6 mb-1"><strong>Alergias Alimentarias:</strong> ${(ft.alergias_alimentarias?.length ? ft.alergias_alimentarias.join(', ') : 'Ninguna')}</div>
              </div>
            </div>
          </div>
        `;
      } else if (r.rol === 'ENTRENADOR' && r.perfil_entrenador) {
        const pe = r.perfil_entrenador;
        bloqueRolEspecifico = `
          <div class="card border-primary mb-3">
            <div class="card-header bg-primary text-white py-2 font-weight-bold">
              <i class="fas fa-user-tie mr-2"></i>Perfil Profesional del Entrenador
            </div>
            <div class="card-body py-3 small">
              <p class="mb-1"><strong>Especialidad:</strong> ${pe.especialidad || 'Acondicionamiento General'}</p>
              <p class="mb-1"><strong>Años de Experiencia:</strong> ${pe.anos_experiencia || 0} años</p>
              <p class="mb-0"><strong>Cupo Máximo de Clientes:</strong> ${pe.cupo_maximo_clientes || 10} alumnos</p>
            </div>
          </div>
        `;
      }

      contenidoHtml = `
        <div class="d-flex align-items-center bg-light p-3 rounded mb-3 border">
          <div class="bg-teal text-white rounded-circle d-flex align-items-center justify-content-center mr-3" style="width: 60px; height: 60px; font-size: 1.5rem;">
            <i class="fas fa-user"></i>
          </div>
          <div>
            <h4 class="font-weight-bold mb-1">${r.nombres} ${r.apellidos}</h4>
            <span class="badge ${badgeRol} mr-1">${r.rol}</span>
            <span class="badge ${badgeEst}">${r.estado}</span>
          </div>
        </div>
        <div class="row small mb-3 px-2">
          <div class="col-md-4 mb-2"><strong><i class="fas fa-id-card text-teal mr-1"></i>CI:</strong> ${r.ci}</div>
          <div class="col-md-4 mb-2"><strong><i class="fas fa-phone text-teal mr-1"></i>Teléfono:</strong> ${r.telefono}</div>
          <div class="col-md-4 mb-2"><strong><i class="fas fa-birthday-cake text-teal mr-1"></i>Nacimiento:</strong> ${fechaNac}</div>
          <div class="col-md-6 mb-2"><strong><i class="fas fa-envelope text-teal mr-1"></i>Correo:</strong> ${r.email}</div>
          <div class="col-md-6 mb-2"><strong><i class="fas fa-venus-mars text-teal mr-1"></i>Género:</strong> ${r.genero || '-'}</div>
          <div class="col-12"><strong><i class="fas fa-map-marker-alt text-teal mr-1"></i>Dirección:</strong> ${r.direccion || 'La Paz / El Alto'}</div>
        </div>
        ${bloqueRolEspecifico}
        <div class="alert alert-secondary py-2 px-3 small mb-0">
          <i class="fas fa-universal-access text-dark mr-1"></i>
          <strong>Accesibilidad (ODS 3):</strong> ${r.preferencias_ui?.condicion_accesibilidad || 'Estándar'}
        </div>
      `;
    } else if (modulo === 'asignaciones') {
      const prog = r.sesiones_programadas || 12;
      const asist = r.sesiones_asistidas || 0;
      const porcentaje = Math.min(100, Math.round((asist / prog) * 100));
      const badgeEst = r.estado_asignacion === 'ACTIVA' ? 'badge-success' : (r.estado_asignacion === 'PAUSADA' ? 'badge-warning' : 'badge-secondary');

      contenidoHtml = `
        <div class="d-flex justify-content-between align-items-center bg-light p-3 rounded border mb-3">
          <div>
            <span class="badge ${badgeEst} mb-1">${r.estado_asignacion}</span>
            <h5 class="font-weight-bold text-teal mb-0"><i class="fas fa-handshake mr-2"></i>Vínculo de Entrenamiento Personalizado</h5>
          </div>
          <span class="badge badge-primary p-2">${r.modalidad}</span>
        </div>

        <div class="row mb-3">
          <div class="col-md-6 mb-2">
            <div class="card border-info h-100 mb-0">
              <div class="card-header bg-info text-white py-2 font-weight-bold small">
                <i class="fas fa-user mr-1"></i> Datos del Cliente
              </div>
              <div class="card-body py-2 small">
                <p class="mb-1 font-weight-bold">${r.cliente_id?.nombres || ''} ${r.cliente_id?.apellidos || ''}</p>
                <p class="mb-1"><strong>CI:</strong> ${r.cliente_id?.ci || '-'} | <strong>Tel:</strong> ${r.cliente_id?.telefono || '-'}</p>
                <p class="mb-0"><strong>Objetivo:</strong> ${r.cliente_id?.ficha_tecnica?.objetivo_principal || 'Acondicionamiento general'}</p>
              </div>
            </div>
          </div>
          <div class="col-md-6 mb-2">
            <div class="card border-primary h-100 mb-0">
              <div class="card-header bg-primary text-white py-2 font-weight-bold small">
                <i class="fas fa-user-tie mr-1"></i> Entrenador Asignado
              </div>
              <div class="card-body py-2 small">
                <p class="mb-1 font-weight-bold">${r.entrenador_id?.nombres || ''} ${r.entrenador_id?.apellidos || ''}</p>
                <p class="mb-1"><strong>Especialidad:</strong> ${r.entrenador_id?.perfil_entrenador?.especialidad || 'General'}</p>
                <p class="mb-0"><strong>Contacto:</strong> ${r.entrenador_id?.telefono || '-'}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="card bg-light border mb-3">
          <div class="card-body py-3 small">
            <div class="row mb-2">
              <div class="col-md-6"><strong><i class="fas fa-calendar-alt text-teal mr-1"></i>Días:</strong> ${(r.dias_asignados || []).join(', ')}</div>
              <div class="col-md-6"><strong><i class="fas fa-clock text-teal mr-1"></i>Horario:</strong> ${r.hora_inicio} a ${r.hora_fin}</div>
            </div>
            <label class="font-weight-bold mb-1">Progreso de Sesiones Asistidas (${asist} de ${prog} sesiones — ${porcentaje}%):</label>
            <div class="progress" style="height: 20px;">
              <div class="progress-bar bg-success font-weight-bold" style="width: ${porcentaje}%;">${porcentaje}%</div>
            </div>
          </div>
        </div>

        <div class="alert alert-secondary py-2 px-3 small mb-0">
          <strong>Observaciones del Administrador:</strong> ${r.observaciones_admin || 'Sin observaciones adicionales.'}
        </div>
      `;
    }else if (modulo === 'pagos') {
      contenidoHtml = `
        <div class="row align-items-center">
          <div class="col-md-7">
            <span class="badge badge-success mb-2">${r.estado_pago}</span>
            <h4 class="font-weight-bold text-teal mb-3">Recibo N° ${r.numero_recibo}</h4>
            <p class="mb-1"><strong>Cliente:</strong> ${r.cliente_id?.nombres || ''} ${r.cliente_id?.apellidos || ''} (CI: ${r.cliente_id?.ci || '-'})</p>
            <p class="mb-1"><strong>Concepto:</strong> ${r.concepto}</p>
            <p class="mb-1"><strong>Periodo:</strong> ${r.mes_correspondiente}</p>
            <p class="mb-1"><strong>Monto Total:</strong> <span class="badge badge-dark p-2">Bs. ${r.monto_bs}</span></p>
            <p class="mb-1"><strong>Método de Pago:</strong> ${r.metodo_pago}</p>
            <p class="mb-0 text-muted small"><strong>Observaciones:</strong> ${r.observaciones || 'Sin observaciones'}</p>
          </div>
          <div class="col-md-5 text-center border-left mt-3 mt-md-0">
            <span class="badge badge-info mb-2">Código QR Asignado</span>
            <div class="p-2 bg-white border rounded d-inline-block shadow-sm">
              <img src="${r.qr_imagen_url}" alt="QR MOOSE" class="img-fluid" style="max-width: 210px;">
            </div>
            <p class="small text-muted mt-2 mb-0">Escanea desde tu app bancaria</p>
          </div>
        </div>
      `;
    } else if (modulo === 'rutinas') {
      const badgeDif = r.nivel_dificultad === 'Principiante / Adaptado'
        ? 'badge-success'
        : (r.nivel_dificultad === 'Intermedio' ? 'badge-warning' : 'badge-danger');
      const badgeEst = r.estado === 'ACTIVA' ? 'badge-success' : (r.estado === 'PAUSADA' ? 'badge-warning' : 'badge-secondary');

      let filasEjercicios = '';
      (r.dias_entrenamiento || []).forEach(dia => {
        (dia.ejercicios || []).forEach(ej => {
          filasEjercicios += `
            <tr>
              <td><span class="badge badge-info">${dia.dia_semana}</span></td>
              <td>
                <strong>${ej.nombre}</strong>
                ${ej.adaptacion_inclusiva ? `<br><small class="text-teal"><i class="fas fa-wheelchair mr-1"></i>${ej.adaptacion_inclusiva}</small>` : ''}
              </td>
              <td class="text-center"><span class="badge badge-light border">${ej.series} x ${ej.repeticiones}</span></td>
              <td class="text-center">
                ${ej.video_url ? `<a href="${ej.video_url}" target="_blank" class="btn btn-outline-danger btn-xs"><i class="fab fa-youtube mr-1"></i>Ver</a>` : '-'}
              </td>
            </tr>
          `;
        });
      });

      if (!filasEjercicios) {
        filasEjercicios = '<tr><td colspan="4" class="text-center text-muted">No hay ejercicios registrados.</td></tr>';
      }

      contenidoHtml = `
        <div class="d-flex justify-content-between align-items-center bg-light p-3 rounded border mb-3">
          <div>
            <span class="badge ${badgeDif} mr-1">${r.nivel_dificultad}</span>
            <span class="badge ${badgeEst}">${r.estado}</span>
            <h5 class="font-weight-bold text-teal mt-1 mb-0"><i class="fas fa-dumbbell mr-2"></i>${r.titulo}</h5>
          </div>
        </div>

        <div class="row mb-3">
          <div class="col-md-4 mb-2">
            <div class="p-2 border rounded bg-light text-center h-100">
              <small class="text-muted d-block">Cliente Asignado</small>
              <strong>${r.cliente_id?.nombres || ''} ${r.cliente_id?.apellidos || ''}</strong>
            </div>
          </div>
          <div class="col-md-4 mb-2">
            <div class="p-2 border rounded bg-light text-center h-100">
              <small class="text-muted d-block">Objetivo</small>
              <strong class="text-teal">${r.objetivo}</strong>
            </div>
          </div>
          <div class="col-md-4 mb-2">
            <div class="p-2 border rounded bg-light text-center h-100">
              <small class="text-muted d-block">Vigencia del Plan</small>
              <strong>${new Date(r.fecha_inicio).toLocaleDateString('es-BO')} al ${new Date(r.fecha_fin).toLocaleDateString('es-BO')}</strong>
            </div>
          </div>
        </div>

        <h6 class="font-weight-bold text-dark mb-2"><i class="fas fa-list-ol text-teal mr-1"></i>Planificación de Ejercicios</h6>
        <div class="table-responsive">
          <table class="table table-bordered table-sm table-hover mb-0">
            <thead class="thead-light">
              <tr>
                <th style="width: 100px;">Día</th>
                <th>Ejercicio y Adaptación Inclusiva (ODS 3)</th>
                <th class="text-center" style="width: 120px;">Series / Reps</th>
                <th class="text-center" style="width: 80px;">Guía</th>
              </tr>
            </thead>
            <tbody>${filasEjercicios}</tbody>
          </table>
        </div>
      `;
    } else if (modulo === 'alimentacion') {
      const macro = r.macronutrientes || {};
      const comidasHtml = (r.comidas && r.comidas.length > 0)
        ? r.comidas.map(c => {
            const icono = c.tiempo_comida === 'Desayuno' ? 'fa-coffee text-warning'
              : (c.tiempo_comida === 'Almuerzo' ? 'fa-utensils text-success'
              : (c.tiempo_comida === 'Cena' ? 'fa-moon text-primary' : 'fa-apple-alt text-danger'));
            return `
              <div class="list-group-item py-2 px-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <strong><i class="fas ${icono} mr-2"></i>${c.tiempo_comida}</strong>
                  ${c.hora_sugerida ? `<span class="badge badge-light border"><i class="far fa-clock mr-1"></i>${c.hora_sugerida}</span>` : ''}
                </div>
                <p class="mb-0 small text-dark">${c.descripcion_menu}</p>
              </div>
            `;
          }).join('')
        : '<div class="list-group-item text-muted small">Sin tiempos de comida registrados.</div>';

      contenidoHtml = `
        <div class="d-flex justify-content-between align-items-center bg-light p-3 rounded border mb-3">
          <div>
            <span class="badge badge-success mb-1">Plan Nutricional Personalizado</span>
            <h5 class="font-weight-bold text-teal mb-0"><i class="fas fa-apple-alt mr-2"></i>${r.nombre_plan}</h5>
          </div>
          <span class="badge badge-info p-2"><i class="fas fa-tint mr-1"></i>${r.litros_agua_diarios || 2.5} L agua/día</span>
        </div>

        <div class="mb-3 px-1 small">
          <strong><i class="fas fa-user text-teal mr-1"></i>Cliente Asignado:</strong>
          ${r.cliente_id?.nombres || ''} ${r.cliente_id?.apellidos || ''} (CI: ${r.cliente_id?.ci || '-'})
        </div>

        <div class="row text-center mb-3">
          <div class="col-3">
            <div class="p-2 border rounded bg-light">
              <small class="text-muted d-block">Calorías/Día</small>
              <strong class="h5 text-danger">${r.calorias_diarias_objetivo || 2000}</strong> <small>kcal</small>
            </div>
          </div>
          <div class="col-3">
            <div class="p-2 border rounded bg-light">
              <small class="text-muted d-block">Proteínas</small>
              <strong class="h5 text-primary">${macro.proteinas_g || 0} g</strong>
            </div>
          </div>
          <div class="col-3">
            <div class="p-2 border rounded bg-light">
              <small class="text-muted d-block">Carbohidratos</small>
              <strong class="h5 text-warning">${macro.carbohidratos_g || 0} g</strong>
            </div>
          </div>
          <div class="col-3">
            <div class="p-2 border rounded bg-light">
              <small class="text-muted d-block">Grasas Salud.</small>
              <strong class="h5 text-success">${macro.grasas_g || 50} g</strong>
            </div>
          </div>
        </div>

        <h6 class="font-weight-bold text-dark mb-2"><i class="fas fa-concierge-bell text-teal mr-1"></i>Distribución de Comidas Diarias</h6>
        <div class="list-group shadow-sm">${comidasHtml}</div>
      `;
    } else if (modulo === 'bitacora') {
      const fechaReg = r.fecha_registro ? new Date(r.fecha_registro).toLocaleDateString('es-BO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Fecha reciente';
      const badgeAnimo = ['Excelente', 'Bueno'].includes(r.estado_animo)
        ? 'badge-success'
        : (r.estado_animo === 'Neutral' ? 'badge-info' : 'badge-warning');
      const pctRutina = r.porcentaje_rutina_completada ?? 0;
      const pctDieta = r.porcentaje_dieta_cumplida ?? 0;

      contenidoHtml = `
        <div class="d-flex justify-content-between align-items-center bg-light p-3 rounded border mb-3">
          <div>
            <small class="text-muted text-uppercase font-weight-bold d-block"><i class="far fa-calendar-check mr-1"></i>${fechaReg}</small>
            <h5 class="font-weight-bold text-teal mb-0"><i class="fas fa-chart-line mr-2"></i>Seguimiento de Progreso Integral</h5>
          </div>
          <span class="badge ${badgeAnimo} p-2">Ánimo: ${r.estado_animo || 'Bueno'}</span>
        </div>

        <div class="mb-3 px-1 small">
          <strong><i class="fas fa-user text-teal mr-1"></i>Cliente:</strong>
          ${r.cliente_id?.nombres || ''} ${r.cliente_id?.apellidos || ''} (CI: ${r.cliente_id?.ci || '-'})
        </div>

        <div class="row text-center mb-3">
          <div class="col-4">
            <div class="p-2 border rounded bg-light">
              <small class="text-muted d-block">Peso Registrado</small>
              <strong class="h5 text-dark">${r.peso_actual_kg || '-'} kg</strong>
            </div>
          </div>
          <div class="col-4">
            <div class="p-2 border rounded bg-light">
              <small class="text-muted d-block">Nivel Energía</small>
              <strong class="h5 text-warning">${r.nivel_energia || 8} / 10</strong>
            </div>
          </div>
          <div class="col-4">
            <div class="p-2 border rounded bg-light">
              <small class="text-muted d-block">Horas de Sueño</small>
              <strong class="h5 text-primary">${r.horas_sueno || 7.5} hrs</strong>
            </div>
          </div>
        </div>

        <div class="card bg-light border mb-3">
          <div class="card-body py-3 small">
            <label class="font-weight-bold mb-1">Cumplimiento de Rutina Física (${pctRutina}%):</label>
            <div class="progress mb-2" style="height: 18px;">
              <div class="progress-bar bg-teal bg-success font-weight-bold" style="width: ${pctRutina}%;">${pctRutina}%</div>
            </div>
            <label class="font-weight-bold mb-1">Cumplimiento de Plan Nutricional (${pctDieta}%):</label>
            <div class="progress mb-0" style="height: 18px;">
              <div class="progress-bar bg-info font-weight-bold" style="width: ${pctDieta}%;">${pctDieta}%</div>
            </div>
          </div>
        </div>

        <div class="alert alert-light border py-2 px-3 small mb-2">
          <strong><i class="fas fa-comment-dots text-teal mr-1"></i>Notas y Sensaciones del Cliente:</strong><br>
          ${r.notas_cliente || 'Sin observaciones registradas por el cliente.'}
        </div>

        <div class="alert alert-info py-2 px-3 small mb-0">
          <strong><i class="fas fa-user-tie mr-1"></i>Retroalimentación Técnica del Entrenador:</strong><br>
          ${r.retroalimentacion_entrenador || 'Pendiente de revisión por el especialista.'}
        </div>
      `;
    } 
    
    else if (modulo === 'recursos') {
      const urlEmbed = this.convertirYoutubeEmbed(r.url_media);
      const esVideo = r.tipo_recurso === 'Video' || urlEmbed.includes('embed');
      const reproductorHtml = esVideo
        ? `<div class="embed-responsive embed-responsive-16by9 rounded shadow-sm border mb-2">
             <iframe class="embed-responsive-item" src="${urlEmbed}" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
           </div>
           <div class="text-right mb-3">
             <a href="${r.url_media}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-danger btn-xs">
               <i class="fab fa-youtube mr-1"></i> Abrir directamente en YouTube
             </a>
           </div>`
        : `<div class="text-center mb-3">
             <img src="${r.url_media || r.imagen_portada}" class="img-fluid rounded shadow-sm border" style="max-height: 360px;" alt="${r.titulo}">
           </div>`;

      contenidoHtml = `
        <div class="d-flex justify-content-between align-items-center bg-light p-3 rounded border mb-3">
          <div>
            <span class="badge badge-primary mr-1">${r.tipo_recurso}</span>
            <span class="badge badge-info mr-1">${r.categoria}</span>
            <span class="badge ${r.destacado_en_inicio !== false ? 'badge-success' : 'badge-secondary'}">
              ${r.destacado_en_inicio !== false ? 'Visible en Sitio Web Público' : 'Solo Panel Interno'}
            </span>
            <h5 class="font-weight-bold text-teal mt-1 mb-0">${r.titulo}</h5>
          </div>
        </div>
        ${reproductorHtml}
        <div class="alert alert-light border py-2 px-3 small mb-0">
          <strong><i class="fas fa-align-left text-teal mr-1"></i>Descripción y Guía Inclusiva (ODS 3):</strong><br>
          ${r.descripcion || 'Recurso educativo de salud y bienestar.'}
        </div>
      `;
    } 
    else {
      const filas = Object.entries(r)
        .filter(([k, v]) => !['_id', '__v', 'password'].includes(k) && v !== null && v !== '')
        .map(([k, v]) => {
          let texto = v;
          if (typeof v === 'object') {
            texto = v.nombres ? `${v.nombres} ${v.apellidos}` : `<pre class="mb-0 small">${JSON.stringify(v, null, 2)}</pre>`;
          }
          return `<tr><th class="bg-light text-uppercase small" style="width: 35%;">${k.replace(/_/g, ' ')}</th><td class="small">${texto}</td></tr>`;
        }).join('');
      contenidoHtml = `<div class="table-responsive"><table class="table table-bordered table-sm mb-0">${filas}</table></div>`;
    }

    const modalDetalleHtml = `
      <div class="modal fade" id="modalDetalleVisual" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg">
            <div class="modal-header header-corporativo-moose text-white">
              <h5 class="modal-title font-weight-bold"><i class="fas fa-id-badge mr-2"></i>Ficha Detallada — ${modulo.toUpperCase()}</h5>
              <button type="button" class="close text-white" data-dismiss="modal">&times;</button>
            </div>
            <div class="modal-body modal-body-scroll p-4">${contenidoHtml}</div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-secondary" data-dismiss="modal">Cerrar</button>
            </div>
          </div>
        </div>
      </div>
    `;

    $('#zonaModalesCrud').html(modalDetalleHtml);
    $('#modalDetalleVisual').modal('show');
  },

  // =========================================================================
  // 2. MODAL PROFESIONAL DE CREAR Y EDITAR (BOTÓN NUEVO Y LÁPIZ AMARILLO)
  // =========================================================================
  abrirFormulario(modulo, registro, appVue) {
    const esEdicion = Boolean(registro);
    const r = registro || {};
    const tituloModal = `${esEdicion ? 'Editar' : 'Nuevo'} Registro — ${modulo.toUpperCase()}`;
    const camposHtml = this.generarCamposPorModulo(modulo, r, appVue);

    const modalHtml = `
      <div class="modal fade" id="modalCrudDinamico" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg">
            <div class="modal-header ${esEdicion ? 'bg-warning text-dark' : 'header-corporativo-moose text-white'}">
              <h5 class="modal-title font-weight-bold">
                <i class="fas ${esEdicion ? 'fa-edit' : 'fa-plus-circle'} mr-2"></i>${tituloModal}
              </h5>
              <button type="button" class="close ${esEdicion ? 'text-dark' : 'text-white'}" data-dismiss="modal">&times;</button>
            </div>
            <form id="formCrudDinamico">
              <div class="modal-body modal-body-scroll p-4">
                ${camposHtml}
              </div>
              <div class="modal-footer bg-light d-flex justify-content-between">
                <button type="button" class="btn btn-outline-secondary" data-dismiss="modal">Cancelar</button>
                <button type="submit" class="btn ${esEdicion ? 'btn-warning font-weight-bold px-4' : 'btn-success font-weight-bold px-4'}">
                  <i class="fas fa-save mr-1"></i> ${esEdicion ? 'Guardar Cambios' : 'Registrar Ahora'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    $('#zonaModalesCrud').html(modalHtml);
    $('#modalCrudDinamico').modal('show');

    // Lógica dinámica con jQuery al cambiar el Rol en Usuarios
    if (modulo === 'usuarios') {
      const alternarSeccionesRol = () => {
        const rolSel = $('#selectRolUsuario').val();
        $('#bloqueCamposCliente').toggle(rolSel === 'CLIENTE');
        $('#bloqueCamposEntrenador').toggle(rolSel === 'ENTRENADOR');
      };
      alternarSeccionesRol();
      $('#selectRolUsuario').on('change', alternarSeccionesRol);
    }

    // Vista previa en vivo del QR en Pagos
    if (modulo === 'pagos') {
      const actualizarPreviewQr = () => {
        const urlCustom = $('#inputQrUrl').val().trim();
        const monto = $('#inputMontoBs').val() || 250;
        const mes = $('#inputMesPago').val() || 'Mensualidad';
        const src = urlCustom || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MOOSE|Bs.${monto}|${encodeURIComponent(mes)}`;
        $('#imgPreviewQrModal').attr('src', src);
      };
      $('#inputQrUrl, #inputMontoBs, #inputMesPago').on('input', actualizarPreviewQr);
    }

    // Constructor dinámico de ejercicios con jQuery en Rutinas
    if (modulo === 'rutinas') {
      $('#btnAgregarFilaEj').off('click').on('click', () => {
        const nuevaFila = `
          <div class="card bg-light border mb-2 p-2 fila-ejercicio-rutina">
            <div class="row align-items-center">
              <div class="col-md-3 form-group mb-1">
                <label class="small font-weight-bold mb-0">Día</label>
                <select class="form-control form-control-sm rut-dia">
                  <option>Lunes</option><option>Martes</option><option>Miércoles</option><option>Jueves</option><option>Viernes</option><option>Sábado</option>
                </select>
              </div>
              <div class="col-md-6 form-group mb-1">
                <label class="small font-weight-bold mb-0">Nombre del Ejercicio *</label>
                <input type="text" class="form-control form-control-sm rut-nombre" placeholder="Ej. Caminata rápida / Estiramiento" required>
              </div>
              <div class="col-md-3 form-group mb-1 text-right">
                <button type="button" class="btn btn-danger btn-xs mt-3 btn-quitar-ej"><i class="fas fa-trash mr-1"></i>Quitar</button>
              </div>
              <div class="col-md-3 col-6 form-group mb-0">
                <label class="small font-weight-bold mb-0">Series</label>
                <input type="number" class="form-control form-control-sm rut-series" value="3" min="1">
              </div>
              <div class="col-md-3 col-6 form-group mb-0">
                <label class="small font-weight-bold mb-0">Repeticiones</label>
                <input type="text" class="form-control form-control-sm rut-reps" value="12 reps">
              </div>
              <div class="col-md-6 form-group mb-0">
                <label class="small font-weight-bold mb-0">Adaptación Inclusiva (ODS 3)</label>
                <input type="text" class="form-control form-control-sm rut-adapt" value="Control postural sin impacto">
              </div>
            </div>
          </div>
        `;
        $('#contenedorEjerciciosRutina').append(nuevaFila);
      });

      $('#contenedorEjerciciosRutina').off('click', '.btn-quitar-ej').on('click', '.btn-quitar-ej', function () {
        if ($('.fila-ejercicio-rutina').length > 1) {
          $(this).closest('.fila-ejercicio-rutina').remove();
        } else {
          Swal.fire('Aviso', 'La rutina debe conservar al menos un ejercicio.', 'info');
        }
      });
    }

    if (modulo === 'recursos') {
      const actualizarPreviewMedia = () => {
        const portada = $('#inputPortadaRecurso').val().trim() || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600';
        $('#imgPreviewRecurso').attr('src', portada);
      };
      $('#inputPortadaRecurso').on('input', actualizarPreviewMedia);
    }

    $('#formCrudDinamico').off('submit').on('submit', async (e) => {
      e.preventDefault();
      await this.procesarEnvio(modulo, registro, appVue);
    });
  },

  extraerId(campo) {
    if (!campo) return '';
    return typeof campo === 'object' ? campo._id : campo;
  },
  convertirYoutubeEmbed(url) {
    if (!url) return '';
    const regExp = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regExp);
    return match ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0` : url;
  },

  generarCamposPorModulo(modulo, r, appVue) {
    const opcionesClientes = (appVue.listaClientes || [])
      .map(c => `<option value="${c._id}" ${this.extraerId(r.cliente_id) === c._id ? 'selected' : ''}>${c.nombres} ${c.apellidos} (CI: ${c.ci})</option>`)
      .join('');

    const opcionesEntrenadores = (appVue.listaEntrenadores || [])
      .map(ent => `<option value="${ent._id}" ${this.extraerId(r.entrenador_id) === ent._id ? 'selected' : ''}>${ent.nombres} ${ent.apellidos} — ${ent.perfil_entrenador?.especialidad || 'General'}</option>`)
      .join('');

    // 1. MÓDULO USUARIOS Y ROLES (COMPLETO CON FICHA TÉCNICA Y PERFIL ENTRENADOR)
    // 1. MÓDULO USUARIOS Y ROLES (CON LISTAS DESPLEGABLES)
    if (modulo === 'usuarios') {
      const fechaNac = r.fecha_nacimiento ? new Date(r.fecha_nacimiento).toISOString().split('T')[0] : '1998-01-01';
      const ft = r.ficha_tecnica || {};
      const pe = r.perfil_entrenador || {};
      const ui = r.preferencias_ui || {};

      const crearOpciones = (lista, actual) => lista.map(op =>
        `<option value="${op}" ${actual === op ? 'selected' : ''}>${op}</option>`
      ).join('');

      const direcciones = ['La Paz - Sopocachi', 'La Paz - Calacoto', 'La Paz - Miraflores', 'El Alto - Ciudad Satélite', 'El Alto - Ceja / Villa Adela', 'Modalidad Virtual'];
      const horarios = ['Lunes, Miércoles y Viernes (07:00 - 08:30)', 'Lunes, Miércoles y Viernes (09:00 - 10:30)', 'Lunes, Miércoles y Viernes (18:00 - 19:30)', 'Martes y Jueves (08:00 - 09:30)', 'Martes y Jueves (17:00 - 18:30)', 'Sábados (08:00 - 11:00)'];
      const accesibilidades = ['Ninguna', 'Baja visión (Texto grande / Alto contraste)', 'Lectura fácil recomendada', 'Movilidad reducida / Ejercicios en silla', 'Adulto mayor - Bajo impacto', 'Psicomotricidad lúdica infantil'];
      const especialidades = ['Musculación y Fuerza Funcional', 'Yoga, Mindfulness y Salud Mental (ODS 3)', 'Rehabilitación Física y Adulto Mayor', 'Psicomotricidad Infantil y Juvenil', 'Cardio HIIT y Pérdida de Peso', 'Nutrición Deportiva y Bienestar Integral', 'Deporte Adaptado e Inclusivo', 'Pilates Terapéutico y Postura'];

      return `
        <div class="card border-secondary mb-3">
          <div class="card-header bg-light py-2 font-weight-bold text-teal">
            <i class="fas fa-id-card mr-1"></i> 1. Identidad, Credenciales y Rol
          </div>
          <div class="card-body py-3">
            <div class="row">
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Nombres *</label>
                <input type="text" name="nombres" class="form-control form-control-sm" value="${r.nombres || ''}" required>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Apellidos *</label>
                <input type="text" name="apellidos" class="form-control form-control-sm" value="${r.apellidos || ''}" required>
              </div>
              <div class="col-md-4 col-6 form-group">
                <label class="small font-weight-bold">Carnet (CI) *</label>
                <input type="text" name="ci" class="form-control form-control-sm" value="${r.ci || ''}" required>
              </div>
              <div class="col-md-4 col-6 form-group">
                <label class="small font-weight-bold">Teléfono / WhatsApp *</label>
                <input type="text" name="telefono" class="form-control form-control-sm" value="${r.telefono || ''}" required>
              </div>
              <div class="col-md-4 col-12 form-group">
                <label class="small font-weight-bold">Fecha Nacimiento *</label>
                <input type="date" name="fecha_nacimiento" class="form-control form-control-sm" value="${fechaNac}" required>
              </div>
              <div class="col-md-4 form-group">
                <label class="small font-weight-bold">Género</label>
                <select name="genero" class="form-control form-control-sm">
                  ${crearOpciones(['Masculino', 'Femenino', 'Otro'], r.genero)}
                </select>
              </div>
              <div class="col-md-8 form-group">
                <label class="small font-weight-bold">Zona / Sede de Atención</label>
                <select name="direccion" class="form-control form-control-sm">
                  ${crearOpciones(direcciones, r.direccion)}
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Correo Electrónico *</label>
                <input type="email" name="email" class="form-control form-control-sm" value="${r.email || ''}" required>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Contraseña ${r._id ? '(Opcional al editar)' : '*'}</label>
                <input type="password" name="password" class="form-control form-control-sm" ${r._id ? '' : 'required'} placeholder="Mínimo 6 caracteres">
              </div>
              <div class="col-md-6 form-group mb-0">
                <label class="small font-weight-bold text-primary">Rol Asignado *</label>
                <select id="selectRolUsuario" name="rol" class="form-control form-control-sm font-weight-bold">
                  <option value="CLIENTE" ${(!r.rol || r.rol === 'CLIENTE') ? 'selected' : ''}>CLIENTE (Con Ficha Técnica)</option>
                  <option value="ENTRENADOR" ${r.rol === 'ENTRENADOR' ? 'selected' : ''}>ENTRENADOR (Especialista)</option>
                  <option value="ADMIN" ${r.rol === 'ADMIN' ? 'selected' : ''}>ADMIN (Administrador Total)</option>
                </select>
              </div>
              <div class="col-md-6 form-group mb-0">
                <label class="small font-weight-bold">Estado de Cuenta *</label>
                <select name="estado" class="form-control form-control-sm">
                  ${crearOpciones(['ACTIVO', 'PENDIENTE_ASIGNACION', 'INACTIVO'], r.estado)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- FICHA TÉCNICA CLIENTE -->
        <div id="bloqueCamposCliente" class="card border-info mb-3">
          <div class="card-header bg-info text-white py-2 font-weight-bold">
            <i class="fas fa-heartbeat mr-1"></i> 2. Ficha Técnica de Salud y Accesibilidad (ODS 3)
          </div>
          <div class="card-body py-3">
            <div class="row">
              <div class="col-md-3 col-6 form-group">
                <label class="small font-weight-bold">Peso (kg)</label>
                <input type="number" step="0.1" name="peso_kg" class="form-control form-control-sm" value="${ft.peso_kg || 65}">
              </div>
              <div class="col-md-3 col-6 form-group">
                <label class="small font-weight-bold">Altura (cm)</label>
                <input type="number" name="altura_cm" class="form-control form-control-sm" value="${ft.altura_cm || 168}">
              </div>
              <div class="col-md-3 col-6 form-group">
                <label class="small font-weight-bold">Grupo Sanguíneo</label>
                <select name="grupo_sanguineo" class="form-control form-control-sm">
                  ${crearOpciones(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'No especificado'], ft.grupo_sanguineo)}
                </select>
              </div>
              <div class="col-md-3 col-6 form-group">
                <label class="small font-weight-bold">Nivel Actividad</label>
                <select name="nivel_actividad" class="form-control form-control-sm">
                  ${crearOpciones(['Sedentario', 'Ligero', 'Moderado', 'Activo'], ft.nivel_actividad)}
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Objetivo Principal</label>
                <select name="objetivo_principal" class="form-control form-control-sm">
                  ${crearOpciones(['Acondicionamiento general', 'Perder peso', 'Ganar masa muscular', 'Salud mental y estrés', 'Rehabilitación física'], ft.objetivo_principal)}
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Disponibilidad Horaria</label>
                <select name="disponibilidad_cliente" class="form-control form-control-sm">
                  ${crearOpciones(horarios, ft.disponibilidad_cliente)}
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Lesiones o Patologías</label>
                <select name="lesiones_patologias" class="form-control form-control-sm">
                  ${crearOpciones(['Ninguna', 'Lumbalgia leve', 'Artrosis / Dolor articular', 'Hipertensión controlada', 'Asma leve', 'Recuperación post-lesión'], ft.lesiones_patologias?.[0] || 'Ninguna')}
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Alergias Alimentarias</label>
                <select name="alergias_alimentarias" class="form-control form-control-sm">
                  ${crearOpciones(['Ninguna', 'Lactosa', 'Gluten', 'Frutos secos', 'Mariscos'], ft.alergias_alimentarias?.[0] || 'Ninguna')}
                </select>
              </div>
              <div class="col-12 form-group mb-0">
                <label class="small font-weight-bold">Adaptación de Accesibilidad (ODS 3)</label>
                <select name="condicion_accesibilidad" class="form-control form-control-sm">
                  ${crearOpciones(accesibilidades, ui.condicion_accesibilidad)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- PERFIL ENTRENADOR -->
        <div id="bloqueCamposEntrenador" class="card border-primary mb-0" style="display: none;">
          <div class="card-header bg-primary text-white py-2 font-weight-bold">
            <i class="fas fa-user-tie mr-1"></i> 2. Perfil Profesional del Entrenador
          </div>
          <div class="card-body py-3">
            <div class="row">
              <div class="col-md-6 form-group mb-0">
                <label class="small font-weight-bold">Especialidad *</label>
                <select name="especialidad" class="form-control form-control-sm">
                  ${crearOpciones(especialidades, pe.especialidad)}
                </select>
              </div>
              <div class="col-md-3 form-group mb-0">
                <label class="small font-weight-bold">Años Experiencia</label>
                <select name="anos_experiencia" class="form-control form-control-sm">
                  ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15].map(n => `<option value="${n}" ${(pe.anos_experiencia || 4) == n ? 'selected' : ''}>${n} años</option>`).join('')}
                </select>
              </div>
              <div class="col-md-3 form-group mb-0">
                <label class="small font-weight-bold">Cupo Máx. Clientes</label>
                <select name="cupo_maximo_clientes" class="form-control form-control-sm">
                  ${[5, 8, 10, 12, 15, 20].map(c => `<option value="${c}" ${(pe.cupo_maximo_clientes || 10) == c ? 'selected' : ''}>${c} alumnos</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // 2. MÓDULO ASIGNACIÓN DE ENTRENADORES (CASILLAS DE DÍAS Y HORARIOS)
    // 2. MÓDULO ASIGNACIÓN DE ENTRENADORES (RESALTA CLIENTES PENDIENTES)
    if (modulo === 'asignaciones') {
      const clientesOrdenados = [...(appVue.listaClientes || [])].sort((a, b) =>
        (a.estado === 'PENDIENTE_ASIGNACION' ? -1 : 1)
      );

      const opcionesClientesPrioridad = clientesOrdenados.map(c => {
        const etiqueta = c.estado === 'PENDIENTE_ASIGNACION' ? '⚠️ [PENDIENTE] ' : '✅ ';
        return `<option value="${c._id}" ${this.extraerId(r.cliente_id) === c._id ? 'selected' : ''}>${etiqueta}${c.nombres} ${c.apellidos} (CI: ${c.ci})</option>`;
      }).join('');

      const diasGuardados = Array.isArray(r.dias_asignados) ? r.dias_asignados : ['Lunes', 'Miércoles', 'Viernes'];
      const todosLosDias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const checkboxesDias = todosLosDias.map(d => `
        <div class="form-check form-check-inline">
          <input class="form-check-input check-dia-asignado" type="checkbox" id="dia_${d}" value="${d}" ${diasGuardados.includes(d) ? 'checked' : ''}>
          <label class="form-check-label small" for="dia_${d}">${d}</label>
        </div>
      `).join('');

      return `
        <div class="row">
          <div class="col-md-6 form-group">
            <label class="small font-weight-bold">Cliente (Pendientes aparecen primero) *</label>
            <select name="cliente_id" class="form-control form-control-sm" required>
              <option value="">-- Seleccione un Cliente --</option>
              ${opcionesClientesPrioridad}
            </select>
          </div>
          <div class="col-md-6 form-group">
            <label class="small font-weight-bold">Entrenador Especialista *</label>
            <select name="entrenador_id" class="form-control form-control-sm" required>
              <option value="">-- Seleccione un Entrenador --</option>
              ${opcionesEntrenadores}
            </select>
          </div>
          <div class="col-md-12 form-group">
            <label class="small font-weight-bold d-block">Días de Entrenamiento *</label>
            <div class="p-2 border rounded bg-light">${checkboxesDias}</div>
          </div>
          <div class="col-md-3 col-6 form-group">
            <label class="small font-weight-bold">Hora Inicio *</label>
            <select name="hora_inicio" class="form-control form-control-sm">
              ${['07:00', '08:00', '09:00', '10:30', '14:00', '16:00', '18:00', '19:30'].map(h => `<option value="${h}" ${(r.hora_inicio || '09:00') === h ? 'selected' : ''}>${h}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-3 col-6 form-group">
            <label class="small font-weight-bold">Hora Fin *</label>
            <select name="hora_fin" class="form-control form-control-sm">
              ${['08:30', '09:30', '10:30', '12:00', '15:30', '17:30', '19:30', '21:00'].map(h => `<option value="${h}" ${(r.hora_fin || '10:30') === h ? 'selected' : ''}>${h}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-6 form-group">
            <label class="small font-weight-bold">Modalidad *</label>
            <select name="modalidad" class="form-control form-control-sm">
              <option value="Presencial" ${r.modalidad === 'Presencial' ? 'selected' : ''}>Presencial</option>
              <option value="Virtual / Tele-entrenamiento" ${r.modalidad === 'Virtual / Tele-entrenamiento' ? 'selected' : ''}>Virtual / Tele-entrenamiento</option>
              <option value="Híbrido" ${r.modalidad === 'Híbrido' ? 'selected' : ''}>Híbrido</option>
            </select>
          </div>
          <div class="col-md-4 form-group">
            <label class="small font-weight-bold">Sesiones Programadas</label>
            <select name="sesiones_programadas" class="form-control form-control-sm">
              ${[8, 12, 16, 20, 24].map(s => `<option value="${s}" ${(r.sesiones_programadas || 12) == s ? 'selected' : ''}>${s} sesiones</option>`).join('')}
            </select>
          </div>
          <div class="col-md-4 form-group">
            <label class="small font-weight-bold">Sesiones Asistidas</label>
            <input type="number" min="0" name="sesiones_asistidas" class="form-control form-control-sm" value="${r.sesiones_asistidas || 0}">
          </div>
          <div class="col-md-4 form-group">
            <label class="small font-weight-bold">Estado de Asignación</label>
            <select name="estado_asignacion" class="form-control form-control-sm">
              <option value="ACTIVA" ${(!r.estado_asignacion || r.estado_asignacion === 'ACTIVA') ? 'selected' : ''}>ACTIVA</option>
              <option value="PAUSADA" ${r.estado_asignacion === 'PAUSADA' ? 'selected' : ''}>PAUSADA</option>
              <option value="FINALIZADA" ${r.estado_asignacion === 'FINALIZADA' ? 'selected' : ''}>FINALIZADA</option>
              <option value="CANCELADA" ${r.estado_asignacion === 'CANCELADA' ? 'selected' : ''}>CANCELADA</option>
            </select>
          </div>
          <div class="col-md-12 form-group mb-0">
            <label class="small font-weight-bold">Observaciones del Administrador</label>
            <input type="text" name="observaciones_admin" class="form-control form-control-sm" value="${r.observaciones_admin || 'Asignación regular según ficha técnica'}">
          </div>
        </div>
      `;
    }

    // 3. MÓDULO PAGOS Y COBROS QR (CON SELECTORES DE PLAN Y MES)
    if (modulo === 'pagos') {
      const qrInicial = r.qr_imagen_url || 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MOOSE|Bs.250|Mensualidad';
      const conceptos = ['Mensualidad Plan Integral Híbrido (Bs. 250)', 'Mensualidad Plan Tele-Bienestar Virtual (Bs. 180)', 'Programa Inclusivo Tercera Edad / Infantil (Bs. 150)', 'Evaluación Física y Plan Nutricional (Bs. 100)'];
      const meses = ['Noviembre 2026', 'Diciembre 2026', 'Enero 2027', 'Febrero 2027'];

      return `
        <div class="row align-items-center">
          <div class="col-md-8">
            <div class="row">
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Cliente *</label>
                <select name="cliente_id" class="form-control form-control-sm" required>
                  <option value="">-- Seleccione Cliente --</option>
                  ${opcionesClientes}
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Concepto / Plan *</label>
                <select name="concepto" class="form-control form-control-sm">
                  ${conceptos.map(c => `<option value="${c}" ${r.concepto === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="col-md-4 form-group">
                <label class="small font-weight-bold">Mes / Periodo *</label>
                <select id="inputMesPago" name="mes_correspondiente" class="form-control form-control-sm">
                  ${meses.map(m => `<option value="${m}" ${r.mes_correspondiente === m ? 'selected' : ''}>${m}</option>`).join('')}
                </select>
              </div>
              <div class="col-md-4 form-group">
                <label class="small font-weight-bold">Monto (Bs.) *</label>
                <select id="inputMontoBs" name="monto_bs" class="form-control form-control-sm">
                  ${[100, 150, 180, 250, 450].map(m => `<option value="${m}" ${(r.monto_bs || 250) == m ? 'selected' : ''}>Bs. ${m}</option>`).join('')}
                </select>
              </div>
              <div class="col-md-4 form-group">
                <label class="small font-weight-bold">Método de Pago *</label>
                <select name="metodo_pago" class="form-control form-control-sm">
                  <option value="QR Bancario" ${r.metodo_pago === 'QR Bancario' ? 'selected' : ''}>QR Bancario</option>
                  <option value="Efectivo" ${r.metodo_pago === 'Efectivo' ? 'selected' : ''}>Efectivo</option>
                  <option value="Transferencia" ${r.metodo_pago === 'Transferencia' ? 'selected' : ''}>Transferencia</option>
                </select>
              </div>
              <div class="col-md-4 form-group">
                <label class="small font-weight-bold">Estado *</label>
                <select name="estado_pago" class="form-control form-control-sm">
                  <option value="PAGADO" ${r.estado_pago === 'PAGADO' ? 'selected' : ''}>PAGADO</option>
                  <option value="PENDIENTE" ${r.estado_pago === 'PENDIENTE' ? 'selected' : ''}>PENDIENTE</option>
                  <option value="VERIFICANDO" ${r.estado_pago === 'VERIFICANDO' ? 'selected' : ''}>VERIFICANDO</option>
                  <option value="ANULADO" ${r.estado_pago === 'ANULADO' ? 'selected' : ''}>ANULADO</option>
                </select>
              </div>
              <div class="col-md-8 form-group">
                <label class="small font-weight-bold">URL Foto QR Propio (Opcional)</label>
                <input id="inputQrUrl" type="url" name="qr_imagen_url" class="form-control form-control-sm" value="${r.qr_imagen_url || ''}" placeholder="Vacío = genera QR automático">
              </div>
              <div class="col-md-12 form-group mb-0">
                <label class="small font-weight-bold">Observaciones</label>
                <input type="text" name="observaciones" class="form-control form-control-sm" value="${r.observaciones || 'Pago registrado en sistema MOOSE'}">
              </div>
            </div>
          </div>
          <div class="col-md-4 text-center border-left mt-3 mt-md-0">
            <span class="badge badge-info mb-2">Vista Previa QR</span>
            <div class="p-2 bg-white border rounded shadow-sm d-inline-block">
              <img id="imgPreviewQrModal" src="${qrInicial}" class="img-fluid" style="max-width: 170px;" alt="QR Preview">
            </div>
          </div>
        </div>
      `;
    }

    // 4. MÓDULO RUTINAS DE EJERCICIO
    // 4. MÓDULO RUTINAS DE EJERCICIO (MULTI-EJERCICIO DINÁMICO CON JQUERY)
    if (modulo === 'rutinas') {
      const fIni = r.fecha_inicio ? new Date(r.fecha_inicio).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
      const fFin = r.fecha_fin ? new Date(r.fecha_fin).toISOString().split('T')[0] : new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];

      const listaInicial = [];
      (r.dias_entrenamiento || []).forEach(d => {
        (d.ejercicios || []).forEach(ej => {
          listaInicial.push({ dia: d.dia_semana, ...ej });
        });
      });

      if (listaInicial.length === 0) {
        listaInicial.push({
          dia: 'Lunes',
          nombre: 'Sentadilla asistida + Respiración diafragmática',
          series: 3,
          repeticiones: '12 reps',
          video_url: 'https://www.youtube.com/watch?v=g_tea8ZNk5A',
          adaptacion_inclusiva: 'Ejecución controlada sin impacto articular'
        });
      }

      const tarjetasEjercicios = listaInicial.map(item => `
        <div class="card bg-light border mb-2 p-2 fila-ejercicio-rutina">
          <div class="row align-items-center">
            <div class="col-md-3 form-group mb-1">
              <label class="small font-weight-bold mb-0">Día</label>
              <select class="form-control form-control-sm rut-dia">
                ${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].map(d => `<option ${item.dia === d ? 'selected' : ''}>${d}</option>`).join('')}
              </select>
            </div>
            <div class="col-md-6 form-group mb-1">
              <label class="small font-weight-bold mb-0">Nombre del Ejercicio *</label>
              <input type="text" class="form-control form-control-sm rut-nombre" value="${item.nombre || ''}" required>
            </div>
            <div class="col-md-3 form-group mb-1 text-right">
              <button type="button" class="btn btn-danger btn-xs mt-3 btn-quitar-ej"><i class="fas fa-trash mr-1"></i>Quitar</button>
            </div>
            <div class="col-md-3 col-6 form-group mb-0">
              <label class="small font-weight-bold mb-0">Series</label>
              <input type="number" class="form-control form-control-sm rut-series" value="${item.series || 3}" min="1">
            </div>
            <div class="col-md-3 col-6 form-group mb-0">
              <label class="small font-weight-bold mb-0">Repeticiones</label>
              <input type="text" class="form-control form-control-sm rut-reps" value="${item.repeticiones || '12 reps'}">
            </div>
            <div class="col-md-6 form-group mb-0">
              <label class="small font-weight-bold mb-0">Adaptación Inclusiva (ODS 3)</label>
              <input type="text" class="form-control form-control-sm rut-adapt" value="${item.adaptacion_inclusiva || 'Ejecución controlada sin impacto articular'}">
            </div>
          </div>
        </div>
      `).join('');

      return `
        <div class="card border-secondary mb-3">
          <div class="card-header bg-light py-2 font-weight-bold text-teal">
            <i class="fas fa-dumbbell mr-1"></i> 1. Datos Generales de la Rutina
          </div>
          <div class="card-body py-3">
            <div class="row">
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Cliente Asignado *</label>
                <select name="cliente_id" class="form-control form-control-sm" required>
                  <option value="">-- Seleccione Cliente --</option>
                  ${opcionesClientes}
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Título de la Rutina *</label>
                <input type="text" name="titulo" class="form-control form-control-sm" value="${r.titulo || ''}" placeholder="Ej. Acondicionamiento Funcional" required>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Objetivo *</label>
                <input type="text" name="objetivo" class="form-control form-control-sm" value="${r.objetivo || 'Acondicionamiento físico y reducción de estrés'}" required>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Nivel de Dificultad *</label>
                <select name="nivel_dificultad" class="form-control form-control-sm">
                  <option value="Principiante / Adaptado" ${r.nivel_dificultad === 'Principiante / Adaptado' ? 'selected' : ''}>Principiante / Adaptado (Inclusivo)</option>
                  <option value="Intermedio" ${r.nivel_dificultad === 'Intermedio' ? 'selected' : ''}>Intermedio</option>
                  <option value="Avanzado" ${r.nivel_dificultad === 'Avanzado' ? 'selected' : ''}>Avanzado</option>
                </select>
              </div>
              <div class="col-md-4 form-group mb-0">
                <label class="small font-weight-bold">Fecha Inicio *</label>
                <input type="date" name="fecha_inicio" class="form-control form-control-sm" value="${fIni}" required>
              </div>
              <div class="col-md-4 form-group mb-0">
                <label class="small font-weight-bold">Fecha Fin *</label>
                <input type="date" name="fecha_fin" class="form-control form-control-sm" value="${fFin}" required>
              </div>
              <div class="col-md-4 form-group mb-0">
                <label class="small font-weight-bold">Estado *</label>
                <select name="estado" class="form-control form-control-sm">
                  <option value="ACTIVA" ${r.estado === 'ACTIVA' ? 'selected' : ''}>ACTIVA</option>
                  <option value="PAUSADA" ${r.estado === 'PAUSADA' ? 'selected' : ''}>PAUSADA</option>
                  <option value="FINALIZADA" ${r.estado === 'FINALIZADA' ? 'selected' : ''}>FINALIZADA</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-2">
          <h6 class="text-teal font-weight-bold mb-0"><i class="fas fa-list-ol mr-1"></i>2. Ejercicios Asignados</h6>
          <button type="button" id="btnAgregarFilaEj" class="btn btn-outline-success btn-xs font-weight-bold">
            <i class="fas fa-plus mr-1"></i> Agregar Ejercicio
          </button>
        </div>
        <div id="contenedorEjerciciosRutina">${tarjetasEjercicios}</div>
      `;
    }

    // 5. MÓDULO PLANES DE ALIMENTACIÓN
    // 5. MÓDULO PLANES DE ALIMENTACIÓN (DISEÑO POR TARJETAS Y MACROS)
    if (modulo === 'alimentacion') {
      const buscarComida = (tipo, defecto) => {
        const encontrada = (r.comidas || []).find(c => c.tiempo_comida === tipo);
        return encontrada ? encontrada.descripcion_menu : defecto;
      };

      const desayuno = buscarComida('Desayuno', 'Avena cocida con plátano/manzana picada, 2 huevos revueltos y té verde sin azúcar');
      const merienda = buscarComida('Merienda', 'Yogurt natural descremado con un puñado de almendras o frutos secos');
      const almuerzo = buscarComida('Almuerzo', 'Pechuga de pollo a la plancha, porción de quinua real y ensalada fresca con aceite de oliva');
      const cena = buscarComida('Cena', 'Crema ligera de verduras al vapor y filete de pescado o tortilla de claras');

      return `
        <div class="card border-secondary mb-3">
          <div class="card-header bg-light py-2 font-weight-bold text-teal">
            <i class="fas fa-apple-alt mr-1"></i> 1. Asignación y Objetivos Nutricionales
          </div>
          <div class="card-body py-3">
            <div class="row">
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Cliente Asignado *</label>
                <select name="cliente_id" class="form-control form-control-sm" required>
                  <option value="">-- Seleccione Cliente --</option>
                  ${opcionesClientes}
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Nombre del Plan Nutricional *</label>
                <input type="text" name="nombre_plan" class="form-control form-control-sm" value="${r.nombre_plan || ''}" placeholder="Ej. Plan Equilibrado Vitalidad ODS 3" required>
              </div>
              <div class="col-md-3 col-6 form-group mb-0">
                <label class="small font-weight-bold">Calorías / Día *</label>
                <input type="number" name="calorias_diarias_objetivo" class="form-control form-control-sm" value="${r.calorias_diarias_objetivo || 2000}" required>
              </div>
              <div class="col-md-2 col-6 form-group mb-0">
                <label class="small font-weight-bold">Proteínas (g)</label>
                <input type="number" name="proteinas_g" class="form-control form-control-sm" value="${r.macronutrientes?.proteinas_g || 130}">
              </div>
              <div class="col-md-2 col-4 form-group mb-0">
                <label class="small font-weight-bold">Carbos (g)</label>
                <input type="number" name="carbohidratos_g" class="form-control form-control-sm" value="${r.macronutrientes?.carbohidratos_g || 220}">
              </div>
              <div class="col-md-2 col-4 form-group mb-0">
                <label class="small font-weight-bold">Grasas (g)</label>
                <input type="number" name="grasas_g" class="form-control form-control-sm" value="${r.macronutrientes?.grasas_g || 55}">
              </div>
              <div class="col-md-3 col-4 form-group mb-0">
                <label class="small font-weight-bold">Agua (Litros)</label>
                <input type="number" step="0.1" name="litros_agua_diarios" class="form-control form-control-sm" value="${r.litros_agua_diarios || 2.5}">
              </div>
            </div>
          </div>
        </div>

        <div class="card border-success mb-0">
          <div class="card-header bg-success text-white py-2 font-weight-bold">
            <i class="fas fa-utensils mr-1"></i> 2. Distribución de Menús Diarios
          </div>
          <div class="card-body py-3">
            <div class="form-group">
              <label class="small font-weight-bold"><i class="fas fa-coffee text-warning mr-1"></i>Desayuno Sugerido (07:30) *</label>
              <input type="text" name="menu_desayuno" class="form-control form-control-sm" value="${desayuno}" required>
            </div>
            <div class="form-group">
              <label class="small font-weight-bold"><i class="fas fa-apple-alt text-danger mr-1"></i>Merienda Saludable (10:30)</label>
              <input type="text" name="menu_merienda" class="form-control form-control-sm" value="${merienda}">
            </div>
            <div class="form-group">
              <label class="small font-weight-bold"><i class="fas fa-utensils text-success mr-1"></i>Almuerzo Sugerido (13:00) *</label>
              <input type="text" name="menu_almuerzo" class="form-control form-control-sm" value="${almuerzo}" required>
            </div>
            <div class="form-group mb-0">
              <label class="small font-weight-bold"><i class="fas fa-moon text-primary mr-1"></i>Cena Sugerida (19:30) *</label>
              <input type="text" name="menu_cena" class="form-control form-control-sm" value="${cena}" required>
            </div>
          </div>
        </div>
      `;
    }
    // 6. MÓDULO BITÁCORA DE PROGRESO
    // 6. MÓDULO BITÁCORA DE PROGRESO (DISEÑO POR TARJETAS Y ODS 3)
    if (modulo === 'bitacora') {
      const esCliente = appVue.usuarioActual.rol === 'CLIENTE';
      const animos = ['Excelente', 'Bueno', 'Neutral', 'Cansado', 'Estresado'];

      return `
        <div class="card border-secondary mb-3">
          <div class="card-header bg-light py-2 font-weight-bold text-teal">
            <i class="fas fa-weight mr-1"></i> 1. Métricas Físicas y Porcentaje de Cumplimiento
          </div>
          <div class="card-body py-3">
            <div class="row">
              ${!esCliente ? `
                <div class="col-md-12 form-group">
                  <label class="small font-weight-bold">Cliente Evaluado *</label>
                  <select name="cliente_id" class="form-control form-control-sm" required>
                    <option value="">-- Seleccione Cliente --</option>
                    ${opcionesClientes}
                  </select>
                </div>
              ` : ''}
              <div class="col-md-4 form-group mb-0">
                <label class="small font-weight-bold">Peso Actual (kg) *</label>
                <input type="number" step="0.1" name="peso_actual_kg" class="form-control form-control-sm" value="${r.peso_actual_kg || ''}" placeholder="Ej. 68.5" required>
              </div>
              <div class="col-md-4 form-group mb-0">
                <label class="small font-weight-bold">% Rutina Completada *</label>
                <input type="number" min="0" max="100" name="porcentaje_rutina_completada" class="form-control form-control-sm" value="${r.porcentaje_rutina_completada ?? 100}" required>
              </div>
              <div class="col-md-4 form-group mb-0">
                <label class="small font-weight-bold">% Dieta Cumplida *</label>
                <input type="number" min="0" max="100" name="porcentaje_dieta_cumplida" class="form-control form-control-sm" value="${r.porcentaje_dieta_cumplida ?? 90}" required>
              </div>
            </div>
          </div>
        </div>

        <div class="card border-info mb-0">
          <div class="card-header bg-info text-white py-2 font-weight-bold">
            <i class="fas fa-smile-beam mr-1"></i> 2. Bienestar Integral (ODS 3) y Seguimiento
          </div>
          <div class="card-body py-3">
            <div class="row">
              <div class="col-md-4 form-group">
                <label class="small font-weight-bold">Estado de Ánimo *</label>
                <select name="estado_animo" class="form-control form-control-sm">
                  ${animos.map(a => `<option value="${a}" ${r.estado_animo === a ? 'selected' : ''}>${a}</option>`).join('')}
                </select>
              </div>
              <div class="col-md-4 form-group">
                <label class="small font-weight-bold">Nivel de Energía (1 al 10)</label>
                <select name="nivel_energia" class="form-control form-control-sm">
                  ${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(n => `<option value="${n}" ${(r.nivel_energia || 8) == n ? 'selected' : ''}>${n} / 10</option>`).join('')}
                </select>
              </div>
              <div class="col-md-4 form-group">
                <label class="small font-weight-bold">Horas de Sueño</label>
                <input type="number" step="0.5" min="1" max="16" name="horas_sueno" class="form-control form-control-sm" value="${r.horas_sueno || 7.5}">
              </div>
              <div class="col-md-12 form-group ${esCliente ? 'mb-0' : ''}">
                <label class="small font-weight-bold">Notas / Sensaciones Físicas y Emocionales</label>
                <textarea name="notas_cliente" class="form-control form-control-sm" rows="2" placeholder="¿Cómo te sentiste durante los ejercicios y comidas de hoy?">${r.notas_cliente || ''}</textarea>
              </div>
              ${!esCliente ? `
                <div class="col-md-12 form-group mb-0">
                  <label class="small font-weight-bold text-primary"><i class="fas fa-user-tie mr-1"></i>Retroalimentación del Entrenador</label>
                  <textarea name="retroalimentacion_entrenador" class="form-control form-control-sm" rows="2" placeholder="Recomendaciones técnicas o ajustes para la siguiente sesión...">${r.retroalimentacion_entrenador || ''}</textarea>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }

    // 7. MÓDULO GALERÍA MULTIMEDIA
    // 7. MÓDULO GALERÍA MULTIMEDIA (CON VISTA PREVIA Y PUBLICACIÓN EN SITIO WEB)
    if (modulo === 'recursos') {
      const portadaDefecto = r.imagen_portada || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600';
      return `
        <div class="row align-items-center">
          <div class="col-md-8">
            <div class="row">
              <div class="col-md-12 form-group">
                <label class="small font-weight-bold">Título del Recurso o Video *</label>
                <input type="text" name="titulo" class="form-control form-control-sm" value="${r.titulo || ''}" placeholder="Ej. Estiramiento Lumbar y Respiración Guiada" required>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Tipo de Recurso *</label>
                <select name="tipo_recurso" class="form-control form-control-sm">
                  <option value="Video" ${r.tipo_recurso === 'Video' ? 'selected' : ''}>Video (YouTube / Enlace)</option>
                  <option value="Imagen / Infografía" ${r.tipo_recurso === 'Imagen / Infografía' ? 'selected' : ''}>Imagen / Infografía</option>
                  <option value="Guía de Lectura Fácil" ${r.tipo_recurso === 'Guía de Lectura Fácil' ? 'selected' : ''}>Guía de Lectura Fácil</option>
                </select>
              </div>
              <div class="col-md-6 form-group">
                <label class="small font-weight-bold">Categoría ODS 3 *</label>
                <select name="categoria" class="form-control form-control-sm">
                  <option value="Ejercicio Físico" ${r.categoria === 'Ejercicio Físico' ? 'selected' : ''}>Ejercicio Físico</option>
                  <option value="Salud Mental y Mindfulness" ${r.categoria === 'Salud Mental y Mindfulness' ? 'selected' : ''}>Salud Mental y Mindfulness</option>
                  <option value="Nutrición Saludable" ${r.categoria === 'Nutrición Saludable' ? 'selected' : ''}>Nutrición Saludable</option>
                  <option value="Rehabilitación Inclusiva" ${r.categoria === 'Rehabilitación Inclusiva' ? 'selected' : ''}>Rehabilitación Inclusiva</option>
                </select>
              </div>
              <div class="col-md-12 form-group">
                <label class="small font-weight-bold">URL del Video (YouTube) o Recurso *</label>
                <input type="url" name="url_media" class="form-control form-control-sm" value="${r.url_media || ''}" placeholder="https://www.youtube.com/watch?v=..." required>
              </div>
              <div class="col-md-7 form-group">
                <label class="small font-weight-bold">URL Imagen de Portada</label>
                <input id="inputPortadaRecurso" type="url" name="imagen_portada" class="form-control form-control-sm" value="${portadaDefecto}">
              </div>
              <div class="col-md-5 form-group">
                <label class="small font-weight-bold text-success">Publicar en Sitio Web *</label>
                <select name="destacado_en_inicio" class="form-control form-control-sm font-weight-bold">
                  <option value="true" ${r.destacado_en_inicio !== false ? 'selected' : ''}>Sí (Visible en Web Pública)</option>
                  <option value="false" ${r.destacado_en_inicio === false ? 'selected' : ''}>No (Solo Panel Interno)</option>
                </select>
              </div>
              <div class="col-md-12 form-group mb-0">
                <label class="small font-weight-bold">Descripción *</label>
                <textarea name="descripcion" class="form-control form-control-sm" rows="2" required>${r.descripcion || ''}</textarea>
              </div>
            </div>
          </div>
          <div class="col-md-4 text-center border-left mt-3 mt-md-0">
            <span class="badge badge-info mb-2">Vista Previa Portada</span>
            <div class="p-2 bg-white border rounded shadow-sm">
              <img id="imgPreviewRecurso" src="${portadaDefecto}" class="img-fluid rounded" style="max-height: 165px; object-fit: cover;" alt="Portada">
            </div>
            <small class="text-muted d-block mt-2">Se sincroniza automáticamente con la sección Multimedia del portal público.</small>
          </div>
        </div>
      `;
    }

    return '<p>Formulario no disponible.</p>';
  },

  async procesarEnvio(modulo, registroEdicion, appVue) {
    const formData = {};
    $('#formCrudDinamico').serializeArray().forEach(item => {
      formData[item.name] = item.value;
    });

    let payload = {};
    let endpointBase = '';

    if (modulo === 'usuarios') {
      endpointBase = '/usuarios';
      payload = {
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        ci: formData.ci,
        telefono: formData.telefono,
        fecha_nacimiento: formData.fecha_nacimiento,
        genero: formData.genero,
        direccion: formData.direccion,
        email: formData.email,
        rol: formData.rol,
        estado: formData.estado,
        preferencias_ui: {
          condicion_accesibilidad: formData.condicion_accesibilidad || 'Ninguna'
        },
        ficha_tecnica: {
          peso_kg: formData.peso_kg ? Number(formData.peso_kg) : null,
          altura_cm: formData.altura_cm ? Number(formData.altura_cm) : null,
          grupo_sanguineo: formData.grupo_sanguineo,
          nivel_actividad: formData.nivel_actividad,
          objetivo_principal: formData.objetivo_principal,
          disponibilidad_cliente: formData.disponibilidad_cliente,
          lesiones_patologias: formData.lesiones_patologias && formData.lesiones_patologias !== 'Ninguna' ? [formData.lesiones_patologias] : [],
          alergias_alimentarias: formData.alergias_alimentarias && formData.alergias_alimentarias !== 'Ninguna' ? [formData.alergias_alimentarias] : []
        },
        perfil_entrenador: {
          especialidad: formData.especialidad,
          anos_experiencia: Number(formData.anos_experiencia || 0),
          cupo_maximo_clientes: Number(formData.cupo_maximo_clientes || 10)
        }
      };
      if (formData.password) payload.password = formData.password;
    }

    if (modulo === 'asignaciones') {
      endpointBase = '/asignaciones';
      const diasSeleccionados = $('.check-dia-asignado:checked').map(function () { return this.value; }).get();
      payload = {
        cliente_id: formData.cliente_id,
        entrenador_id: formData.entrenador_id,
        dias_asignados: diasSeleccionados.length ? diasSeleccionados : ['Lunes', 'Miércoles', 'Viernes'],
        hora_inicio: formData.hora_inicio,
        hora_fin: formData.hora_fin,
        modalidad: formData.modalidad,
        sesiones_programadas: Number(formData.sesiones_programadas),
        sesiones_asistidas: Number(formData.sesiones_asistidas),
        estado_asignacion: formData.estado_asignacion || 'ACTIVA',
        observaciones_admin: formData.observaciones_admin
      };
    }

    if (modulo === 'pagos') {
      endpointBase = '/pagos';
      payload = {
        cliente_id: formData.cliente_id,
        concepto: formData.concepto,
        mes_correspondiente: formData.mes_correspondiente,
        monto_bs: Number(formData.monto_bs),
        metodo_pago: formData.metodo_pago,
        estado_pago: formData.estado_pago,
        qr_imagen_url: formData.qr_imagen_url,
        observaciones: formData.observaciones
      };
    }

    if (modulo === 'rutinas') {
      endpointBase = '/rutinas';
      const mapaDias = {};

      $('.fila-ejercicio-rutina').each(function () {
        const dia = $(this).find('.rut-dia').val();
        const nombre = $(this).find('.rut-nombre').val().trim();
        if (!nombre) return;

        if (!mapaDias[dia]) {
          mapaDias[dia] = { dia_semana: dia, enfoque_dia: formData.objetivo, ejercicios: [] };
        }
        mapaDias[dia].ejercicios.push({
          nombre,
          series: Number($(this).find('.rut-series').val() || 3),
          repeticiones: $(this).find('.rut-reps').val().trim() || '12 reps',
          video_url: 'https://www.youtube.com/watch?v=g_tea8ZNk5A',
          adaptacion_inclusiva: $(this).find('.rut-adapt').val().trim() || 'Ejecución controlada'
        });
      });

      payload = {
        cliente_id: formData.cliente_id,
        titulo: formData.titulo,
        objetivo: formData.objetivo,
        nivel_dificultad: formData.nivel_dificultad,
        fecha_inicio: formData.fecha_inicio,
        fecha_fin: formData.fecha_fin,
        estado: formData.estado,
        dias_entrenamiento: Object.values(mapaDias)
      };
    }

    if (modulo === 'alimentacion') {
      endpointBase = '/alimentacion';
      payload = {
        cliente_id: formData.cliente_id,
        nombre_plan: formData.nombre_plan,
        calorias_diarias_objetivo: Number(formData.calorias_diarias_objetivo),
        macronutrientes: {
          proteinas_g: Number(formData.proteinas_g || 0),
          carbohidratos_g: Number(formData.carbohidratos_g || 0),
          grasas_g: Number(formData.grasas_g || 50)
        },
        litros_agua_diarios: Number(formData.litros_agua_diarios || 2.5),
        comidas: [
          { tiempo_comida: 'Desayuno', hora_sugerida: '07:30', descripcion_menu: formData.menu_desayuno },
          { tiempo_comida: 'Merienda', hora_sugerida: '10:30', descripcion_menu: formData.menu_merienda },
          { tiempo_comida: 'Almuerzo', hora_sugerida: '13:00', descripcion_menu: formData.menu_almuerzo },
          { tiempo_comida: 'Cena', hora_sugerida: '19:30', descripcion_menu: formData.menu_cena }
        ]
      };
    }

    if (modulo === 'bitacora') {
      endpointBase = '/bitacoras';
      payload = {
        peso_actual_kg: Number(formData.peso_actual_kg),
        porcentaje_rutina_completada: Number(formData.porcentaje_rutina_completada),
        porcentaje_dieta_cumplida: Number(formData.porcentaje_dieta_cumplida),
        estado_animo: formData.estado_animo,
        nivel_energia: Number(formData.nivel_energia),
        horas_sueno: Number(formData.horas_sueno),
        notas_cliente: formData.notas_cliente
      };
      if (formData.cliente_id) payload.cliente_id = formData.cliente_id;
      if (formData.retroalimentacion_entrenador) payload.retroalimentacion_entrenador = formData.retroalimentacion_entrenador;
    }

    if (modulo === 'recursos') {
      endpointBase = '/recursos';
      payload = {
        titulo: formData.titulo,
        tipo_recurso: formData.tipo_recurso,
        categoria: formData.categoria,
        url_media: formData.url_media,
        imagen_portada: formData.imagen_portada,
        destacado_en_inicio: formData.destacado_en_inicio === 'true',
        descripcion: formData.descripcion,
        accesibilidad: { tiene_subtitulos: true, apto_movilidad_reducida: formData.categoria === 'Rehabilitación Inclusiva' }
      };
    }

    try {
      const resp = registroEdicion
        ? await MOOSE_API.put(`${endpointBase}/${registroEdicion._id}`, payload)
        : await MOOSE_API.post(endpointBase, payload);

      if (resp.ok) {
        $('#modalCrudDinamico').modal('hide');
        Swal.fire({ icon: 'success', title: 'Operación Exitosa', text: resp.mensaje, timer: 1600, showConfirmButton: false });
        await appVue.cargarDatosTabla(modulo);
      }
    } catch (err) {
      Swal.fire('Error al guardar', err.responseJSON?.mensaje || 'Verifica los campos obligatorios', 'error');
    }
  },

  // =========================================================================
  // 3. MODAL DE CONFIRMACIÓN VISUAL DE ELIMINACIÓN (BOTÓN BASURERO ROJO)
  // =========================================================================
  confirmarEliminacion(modulo, registro, appVue) {
    const endpoints = {
      usuarios: `/usuarios/${registro._id}`,
      asignaciones: `/asignaciones/${registro._id}`,
      pagos: `/pagos/${registro._id}`,
      rutinas: `/rutinas/${registro._id}`,
      alimentacion: `/alimentacion/${registro._id}`,
      bitacora: `/bitacoras/${registro._id}`,
      recursos: `/recursos/${registro._id}`
    };

    const etiquetaRegistro = registro.nombres
      ? `${registro.nombres} ${registro.apellidos} (CI: ${registro.ci})`
      : (registro.numero_recibo || registro.titulo || registro.nombre_plan || 'este registro');

    Swal.fire({
      title: '¿Confirmar eliminación permanente?',
      html: `
        <div class="alert alert-danger text-left small mb-0">
          <i class="fas fa-exclamation-triangle mr-1"></i>
          Estás a punto de eliminar <strong>${etiquetaRegistro}</strong> del módulo <strong>${modulo.toUpperCase()}</strong>.<br>
          Esta acción no se puede deshacer en MongoDB Atlas.
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: '<i class="fas fa-trash-alt mr-1"></i> Sí, eliminar definitivamente',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const resp = await MOOSE_API.delete(endpoints[modulo]);
          if (resp.ok) {
            Swal.fire({ icon: 'success', title: 'Registro Eliminado', text: resp.mensaje, timer: 1500, showConfirmButton: false });
            await appVue.cargarDatosTabla(modulo);
          }
        } catch (err) {
          Swal.fire('Error', err.responseJSON?.mensaje || 'No se pudo eliminar el registro', 'error');
        }
      }
    });
  }
};