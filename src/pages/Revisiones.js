// src/pages/Revisiones.js
import React, { useState, useEffect } from 'react';
import { expedientesService, revisionesService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/Revisiones.css';

const Revisiones = () => {
  const { user } = useAuth();
  const [expedientes, setExpedientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [expedienteSeleccionado, setExpedienteSeleccionado] = useState(null);
  
  const [formData, setFormData] = useState({
    Resultado: 'Aprobado',
    Comentarios: ''
  });

  useEffect(() => {
    cargarExpedientes();
  }, []);

  const cargarExpedientes = async () => {
    setLoading(true);
    try {
      const response = await expedientesService.getAll();
      // Filtrar solo expedientes en revisión
      const enRevision = response.data.filter(exp => exp.Estado === 'En Revisión');
      setExpedientes(enRevision);
      setError(null);
    } catch (err) {
      setError('Error al cargar expedientes: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalRevision = (expediente) => {
    setExpedienteSeleccionado(expediente);
    setFormData({
      Resultado: 'Aprobado',
      Comentarios: ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // 1. Crear la revisión
      const revisionData = {
        IdExpediente: expedienteSeleccionado.Id,
        IdRevisor: user.id,
        Resultado: formData.Resultado,
        Comentarios: formData.Comentarios
      };
      
      await revisionesService.create(revisionData);
      
      // 2. Actualizar el estado del expediente
      const nuevoEstado = formData.Resultado === 'Aprobado' ? 'Aprobado' : 'Rechazado';
      
      await expedientesService.update(expedienteSeleccionado.Id, {
        Titulo: expedienteSeleccionado.Titulo,
        IdTecnico: expedienteSeleccionado.IdTecnico,
        Estado: nuevoEstado
      });
      
      await cargarExpedientes();
      cerrarModal();
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al procesar revisión');
    } finally {
      setLoading(false);
    }
  };

  const cerrarModal = () => {
    setShowModal(false);
    setExpedienteSeleccionado(null);
    setFormData({
      Resultado: 'Aprobado',
      Comentarios: ''
    });
  };

  return (
    <div className="revisiones-container">
      <div className="revisiones-header">
        <h1>Revisión de Expedientes</h1>
        <div className="stats-badges">
          <span className="stat-badge">
            Pendientes: <strong>{expedientes.length}</strong>
          </span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && <div className="loading">Cargando...</div>}

      <div className="expedientes-revision-grid">
        {expedientes.map((expediente) => (
          <div key={expediente.Id} className="expediente-revision-card">
            <div className="card-header-revision">
              <h3>{expediente.Titulo}</h3>
              <span className="badge badge-pending">En Revisión</span>
            </div>
            
            <div className="card-body-revision">
              <div className="revision-info">
                <div className="info-row">
                  <span className="label">ID Expediente:</span>
                  <span className="value">#{expediente.Id}</span>
                </div>
                <div className="info-row">
                  <span className="label">Técnico:</span>
                  <span className="value">{expediente.NombreTecnico || 'N/A'}</span>
                </div>
                <div className="info-row">
                  <span className="label">Fecha de Registro:</span>
                  <span className="value">
                    {(expediente.FechaCreacion || expediente.FechaRegistro)
                      ? new Date(expediente.FechaCreacion || expediente.FechaRegistro).toLocaleDateString('es-GT')
                      : 'N/A'}
                  </span>
                </div>
                <div className="info-row">
                  <span className="label">Última Actualización:</span>
                  <span className="value">
                    {new Date(expediente.FechaUltimaActualizacion).toLocaleDateString('es-GT')}
                  </span>
                </div>
              </div>
            </div>

            <div className="card-actions-revision">
              <button 
                className="btn-review" 
                onClick={() => abrirModalRevision(expediente)}
              >
                📝 Revisar Expediente
              </button>
            </div>
          </div>
        ))}
      </div>

      {expedientes.length === 0 && !loading && (
        <div className="empty-state">
          <div className="empty-icon">✅</div>
          <h3>No hay expedientes pendientes de revisión</h3>
          <p>Todos los expedientes han sido procesados</p>
        </div>
      )}

      {/* Modal de Revisión */}
      {showModal && expedienteSeleccionado && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Revisión de Expediente</h2>
              <button className="btn-close" onClick={cerrarModal}>×</button>
            </div>
            
            <div className="expediente-summary">
              <h3>{expedienteSeleccionado.Titulo}</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="label">ID:</span>
                  <span className="value">#{expedienteSeleccionado.Id}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Técnico:</span>
                  <span className="value">{expedienteSeleccionado.NombreTecnico}</span>
                </div>
                <div className="summary-item">
                  <span className="label">Fecha:</span>
                  <span className="value">
                    {(expedienteSeleccionado.FechaCreacion || expedienteSeleccionado.FechaRegistro)
                      ? new Date(expedienteSeleccionado.FechaCreacion || expedienteSeleccionado.FechaRegistro).toLocaleDateString('es-GT')
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Resultado de la Revisión *</label>
                <div className="radio-group">
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="resultado"
                      value="Aprobado"
                      checked={formData.Resultado === 'Aprobado'}
                      onChange={(e) => setFormData({...formData, Resultado: e.target.value})}
                    />
                    <span className="radio-text aprobado">✅ Aprobar Expediente</span>
                  </label>
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="resultado"
                      value="Rechazado"
                      checked={formData.Resultado === 'Rechazado'}
                      onChange={(e) => setFormData({...formData, Resultado: e.target.value})}
                    />
                    <span className="radio-text rechazado">❌ Rechazar Expediente</span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>
                  Comentarios / Justificación *
                  {formData.Resultado === 'Rechazado' && (
                    <span className="required-note"> (Obligatorio explicar el motivo del rechazo)</span>
                  )}
                </label>
                <textarea
                  required
                  rows="6"
                  placeholder={
                    formData.Resultado === 'Aprobado' 
                      ? 'Escriba observaciones o comentarios sobre la revisión...'
                      : 'Explique detalladamente las razones del rechazo y las correcciones necesarias...'
                  }
                  value={formData.Comentarios}
                  onChange={(e) => setFormData({...formData, Comentarios: e.target.value})}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={cerrarModal}>
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className={`btn-submit ${formData.Resultado === 'Aprobado' ? 'btn-approve' : 'btn-reject'}`}
                  disabled={loading}
                >
                  {loading ? 'Procesando...' : formData.Resultado === 'Aprobado' ? '✅ Aprobar' : '❌ Rechazar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Revisiones;
