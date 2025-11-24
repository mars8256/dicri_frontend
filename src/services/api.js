import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

export const ROLES = {
  ADMINISTRADOR: 1,
  COORDINADOR: 2,
  TECNICO: 3
};

export const ROLES_DESCRIPCION = {
  1: 'Administrador',
  2: 'Coordinador',
  3: 'Técnico'
};

export const getRoleName = (rolId) => ROLES_DESCRIPCION[rolId] || 'Desconocido';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
};

export const usuariosService = {
  getAll: () => api.get('/usuarios'),
  getById: (id) => api.get(`/usuarios?id=${id}`),
  create: (usuario) => api.post('/usuarios', usuario),
  update: (usuario) => api.post('/usuarios', usuario), // Usa POST con Id
  delete: (id) => api.delete(`/usuarios/${id}`),
};

export const expedientesService = {
  getAll: () => api.get('/expedientes'),
  getById: (id) => api.get(`/expedientes?id=${id}`),
  create: (expediente) => api.post('/expedientes', expediente),
  update: (id, expediente) => api.put(`/expedientes/${id}`, expediente),
};

export const evidenciasService = {
  getAll: (incluirInactivos = false) => api.get(`/evidencias?incluirInactivos=${incluirInactivos}`),
  getByExpediente: (idExpediente, incluirInactivos = false) => 
    api.get(`/evidencias?idExpediente=${idExpediente}&incluirInactivos=${incluirInactivos}`),
  getById: (id) => api.get(`/evidencias?id=${id}`),
  create: (evidencia) => api.post('/evidencias', evidencia),
  update: (id, evidencia) => api.put(`/evidencias/${id}`, evidencia),
  delete: (id) => api.delete(`/evidencias/${id}`),
};

export const revisionesService = {
  getAll: () => api.get('/revisiones'),
  getByExpediente: (idExpediente) => api.get(`/revisiones?idExpediente=${idExpediente}`),
  getById: (id) => api.get(`/revisiones?id=${id}`),
  create: (revision) => api.post('/revisiones', revision),
  update: (id, revision) => api.put(`/revisiones/${id}`, revision),
};

export const reportesService = {
  expedientes: (filtros = {}) => {
    const params = new URLSearchParams();
    if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio);
    if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin);
    if (filtros.estado) params.append('estado', filtros.estado);
    if (filtros.idTecnico) params.append('idTecnico', filtros.idTecnico);
    return api.get(`/reportes/expedientes?${params.toString()}`);
  },
  revisiones: (filtros = {}) => {
    const params = new URLSearchParams();
    if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio);
    if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin);
    if (filtros.resultado) params.append('resultado', filtros.resultado);
    return api.get(`/reportes/revisiones?${params.toString()}`);
  }
};

export const estadisticasService = {
  general: () => api.get('/estadisticas/general'),
  porTecnico: () => api.get('/estadisticas/por-tecnico')
};

export default api;
