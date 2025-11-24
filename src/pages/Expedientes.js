import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { expedientesService, usuariosService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/Expedientes.css';

const Expedientes = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [expedientes, setExpedientes] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState({
    Titulo: '',
    IdTecnico: '',
    Estado: 'Borrador'
  });

  useEffect(() => {
    cargarExpedientes();
    cargarTecnicos();
  }, []);

  const cargarExpedientes = async () => {
    setLoading(true);
    try {
      const response = await expedientesService.getAll();
      const expedientesData = Array.isArray(response.data) ? response.data : [];
      setExpedientes(expedientesData);
      setError(null);
    } catch (err) {
      setError('Error al cargar expedientes: ' + err.message);
      setExpedientes([]);
    } finally {
      setLoading(false);
    }
  };

  const cargarTecnicos = async () => {
    try {
      const response = await usuariosService.getAll();
      
      if (!Array.isArray(response.data)) {
        setTecnicos([]);
        return;
      }
      
      const tecnicosData = response.data.filter(u => {
        const rolNumero = parseInt(u.rol || u.Rol);
        return rolNumero === 3;
      });
      
      setTecnicos(tecnicosData);
    } catch (err) {
      setTecnicos([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await expedientesService.create(formData);
      await cargarExpedientes();
      cerrarModal();
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al crear expediente');
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setFormData({
      Titulo: '',
      IdTecnico: user?.id || '',
      Estado: 'Borrador'
    });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setFormData({
      Titulo: '',
      IdTecnico: '',
      Estado: 'Borrador'
    });
  };

  const verDetalle = (id) => {
    navigate(`/expedientes/${id}`);
  };

  const getEstadoBadgeClass = (estado) => {
    switch(estado) {
      case 'Borrador': return 'badge-draft';
      case 'En Revisión': return 'badge-review';
      case 'Aprobado': return 'badge-approved';
      case 'Rechazado': return 'badge-rejected';
      default: return '';
    }
  };

  return (
    <div className="expedientes-container">
      <div className="expedientes-header">
        <h1>Gestión de Expedientes DICRI</h1>
        <button className="btn-primary" onClick={abrirModalNuevo}>
          + Nuevo Expediente
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && <div className="loading">Cargando...</div>}

      <div className="expedientes-grid">
        {Array.isArray(expedientes) && expedientes.map((expediente) => (
          <div key={expediente.Id} className="expediente-card">
            <div className="card-header">
              <h3>{expediente.Titulo}</h3>
              <span className={`badge ${getEstadoBadgeClass(expediente.Estado)}`}>
                {expediente.Estado}
              </span>
            </div>
            
            <div className="card-body">
              <div className="card-info">
                <span className="label">ID:</span>
                <span className="value">#{expediente.Id}</span>
              </div>
              <div className="card-info">
                <span className="label">Técnico:</span>
                <span className="value">{expediente.NombreTecnico || 'N/A'}</span>
              </div>
              <div className="card-info">
                <span className="label">Fecha Registro:</span>
                <span className="value">
                  {expediente.FechaCreacion 
                    ? new Date(expediente.FechaCreacion).toLocaleDateString('es-GT')
                    : expediente.FechaRegistro 
                      ? new Date(expediente.FechaRegistro).toLocaleDateString('es-GT')
                      : 'N/A'
                  }
                </span>
              </div>
              {expediente.FechaUltimaActualizacion && (
                <div className="card-info">
                  <span className="label">Última Actualización:</span>
                  <span className="value">
                    {new Date(expediente.FechaUltimaActualizacion).toLocaleDateString('es-GT')}
                  </span>
                </div>
              )}
            </div>

            <div className="card-actions">
              <button 
                className="btn-secondary" 
                onClick={() => verDetalle(expediente.Id)}
              >
                Ver Detalle
              </button>
            </div>
          </div>
        ))}
      </div>

      {expedientes.length === 0 && !loading && (
        <div className="empty-state">
          <p>No hay expedientes registrados</p>
          <button className="btn-primary" onClick={abrirModalNuevo}>
            Crear el primer expediente
          </button>
        </div>
      )}

      {/* Modal de Crear Expediente */}
      {showModal && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nuevo Expediente</h2>
              <button className="btn-close" onClick={cerrarModal}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Título del Expediente *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Caso 2025-001 - Robo agravado"
                  value={formData.Titulo}
                  onChange={(e) => setFormData({...formData, Titulo: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Técnico Responsable *</label>
                <select
                  required
                  value={formData.IdTecnico}
                  onChange={(e) => setFormData({...formData, IdTecnico: e.target.value})}
                >
                  <option value="">Seleccione un técnico</option>
                  {tecnicos.length === 0 && (
                    <option disabled>No hay técnicos disponibles</option>
                  )}
                  {tecnicos.map((tecnico, index) => {
                    const nombre = tecnico.nombres || tecnico.Nombres || '';
                    const apellido = tecnico.apellidos || tecnico.Apellidos || '';
                    const id = tecnico.id || tecnico.Id;
                    console.log(`Técnico ${index}:`, { id, nombre, apellido, tecnico });
                    return (
                      <option key={id} value={id}>
                        {nombre} {apellido}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-group">
                <label>Estado Inicial *</label>
                <select
                  value={formData.Estado}
                  onChange={(e) => setFormData({...formData, Estado: e.target.value})}
                >
                  <option value="Borrador">Borrador</option>
                  <option value="En Revisión">En Revisión</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={cerrarModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Creando...' : 'Crear Expediente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expedientes;
