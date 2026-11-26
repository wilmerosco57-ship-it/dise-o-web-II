const MOOSE_API = {
  baseUrl: 'http://localhost:4000/api',

  request(metodo, endpoint, datos = null, requiereAuth = true) {
    const token = localStorage.getItem('moose_token');

    if (requiereAuth && !token) {
      return Promise.reject({ status: 401, responseJSON: { mensaje: 'Sesión no iniciada' } });
    }

    const config = {
      url: `${this.baseUrl}${endpoint}`,
      method: metodo,
      contentType: 'application/json',
      dataType: 'json',
      headers: requiereAuth && token ? { Authorization: `Bearer ${token}` } : {}
    };

    if (datos && ['POST', 'PUT', 'PATCH'].includes(metodo.toUpperCase())) {
      config.data = JSON.stringify(datos);
    }

    // Registro agrupado en consola (F12) para evidenciar AJAX y JSON sin ensuciar la vista
    console.groupCollapsed(`%c[MOOSE AJAX] ${metodo.toUpperCase()} ${endpoint}`, 'color: #0f766e; font-weight: bold;');
    if (datos) {
      console.log('📤 JSON Enviado (Request):', datos);
    }

    return $.ajax(config)
      .done((respuesta) => {
        console.log('📥 JSON Recibido (Response):', respuesta);
        console.groupEnd();
      })
      .fail((xhr) => {
        console.warn(`⚠️ Estado HTTP ${xhr.status}:`, xhr.responseJSON || 'Error de conexión');
        console.groupEnd();

        if (xhr.status === 401 && requiereAuth) {
          localStorage.removeItem('moose_token');
          localStorage.removeItem('moose_usuario');
          Swal.fire({
            icon: 'warning',
            title: 'Sesión expirada o actualizada',
            text: 'Por favor, vuelve a iniciar sesión para continuar.',
            confirmButtonColor: '#0f766e'
          }).then(() => {
            window.location.reload();
          });
        }
      });
  },

  get(endpoint, requiereAuth = true) {
    return this.request('GET', endpoint, null, requiereAuth);
  },

  post(endpoint, datos, requiereAuth = true) {
    return this.request('POST', endpoint, datos, requiereAuth);
  },

  put(endpoint, datos, requiereAuth = true) {
    return this.request('PUT', endpoint, datos, requiereAuth);
  },

  delete(endpoint, requiereAuth = true) {
    return this.request('DELETE', endpoint, null, requiereAuth);
  }
};