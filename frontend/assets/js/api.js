const API_BASE_URL = 'http://localhost:4000/api';

// Objeto global MOOSE_API usando jQuery AJAX
const MOOSE_API = {
  // Obtener token guardado en el navegador
  getToken() {
    return localStorage.getItem('moose_token');
  },

  // Petición genérica con jQuery $.ajax
  request(endpoint, method = 'GET', data = null, requiereAuth = true) {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (requiereAuth && this.getToken()) {
      headers['Authorization'] = `Bearer ${this.getToken()}`;
    }

    return $.ajax({
      url: `${API_BASE_URL}${endpoint}`,
      method: method,
      headers: headers,
      data: data ? JSON.stringify(data) : null,
      dataType: 'json'
    });
  },

  // Atajos limpios para los 4 verbos CRUD
  get(endpoint, requiereAuth = true) {
    return this.request(endpoint, 'GET', null, requiereAuth);
  },
  post(endpoint, data, requiereAuth = true) {
    return this.request(endpoint, 'POST', data, requiereAuth);
  },
  put(endpoint, data, requiereAuth = true) {
    return this.request(endpoint, 'PUT', data, requiereAuth);
  },
  delete(endpoint, requiereAuth = true) {
    return this.request(endpoint, 'DELETE', null, requiereAuth);
  }
};