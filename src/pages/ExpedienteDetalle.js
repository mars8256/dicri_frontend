import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { expedientesService, evidenciasService } from '../services/api';
import '../styles/ExpedienteDetalle.css';

const ExpedienteDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [expediente, setExpediente] = useState(null);
  const [evidencias, setEvidencias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingEvidencia, setEditingEvidencia] = useState(null);
  
  const [formData, setFormData] = useState({
    TipoArchivo: '',
    Descripcion: '',
    Color: '',
    Tamanio: '',
    Peso: '',
    Ubicacion: '',
    RutaAlmacenamiento: ''
  });
  
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [previsualizacion, setPrevisualizacion] = useState(null);

  useEffect(() => {
    if (id) {
      cargarExpediente();
      cargarEvidencias();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const cargarExpediente = async () => {
    setLoading(true);
    try {
      const response = await expedientesService.getById(id);
      
      let expedienteData = null;
      
      if (response.data) {
        if (Array.isArray(response.data) && response.data.length > 0) {
          expedienteData = response.data[0];
        } else if (!Array.isArray(response.data) && typeof response.data === 'object') {
          expedienteData = response.data;
        }
      }
      
      if (expedienteData) {
        setExpediente(expedienteData);
        setError(null);
      } else {
        setError('No se encontraron datos del expediente');
        setExpediente(null);
      }
    } catch (err) {
      setError('Error al cargar expediente: ' + (err.response?.data?.message || err.message));
      setExpediente(null);
    } finally {
      setLoading(false);
    }
  };

  const cargarEvidencias = async () => {
    try {
      const response = await evidenciasService.getByExpediente(id);
      const evidenciasData = Array.isArray(response.data) ? response.data : [];
      setEvidencias(evidenciasData);
    } catch (err) {
      setEvidencias([]);
    }
  };

  const handleArchivoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setArchivoSeleccionado(file);
      
      const fecha = new Date();
      const año = fecha.getFullYear();
      const mes = String(fecha.getMonth() + 1).padStart(2, '0');
      const extension = file.name.split('.').pop();
      const timestamp = Date.now();
      const rutaGenerada = `/evidencias/${año}/${mes}/exp-${id}/evidencia-${timestamp}.${extension}`;
      
      setFormData({
        ...formData,
        RutaAlmacenamiento: rutaGenerada,
        TipoArchivo: file.type || extension
      });
      
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPrevisualizacion(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setPrevisualizacion(null);
      }
    }
  };

  const limpiarArchivo = () => {
    setArchivoSeleccionado(null);
    setPrevisualizacion(null);
    setFormData({
      ...formData,
      RutaAlmacenamiento: '',
      TipoArchivo: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingEvidencia) {
        await evidenciasService.update(editingEvidencia.Id, formData);
      } else {
        const dataToSend = {
          ...formData,
          IdExpediente: parseInt(id)
        };
        await evidenciasService.create(dataToSend);
      }
      
      await cargarEvidencias();
      cerrarModal();
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar evidencia');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (evidencia) => {
    setEditingEvidencia(evidencia);
    setFormData({
      TipoArchivo: evidencia.TipoArchivo || '',
      Descripcion: evidencia.Descripcion || '',
      Color: evidencia.Color || '',
      Tamanio: evidencia.Tamanio || '',
      Peso: evidencia.Peso || '',
      Ubicacion: evidencia.Ubicacion || '',
      RutaAlmacenamiento: evidencia.RutaAlmacenamiento || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (idEvidencia) => {
    if (!window.confirm('¿Está seguro de eliminar esta evidencia? (Se realizará borrado lógico)')) return;
    
    setLoading(true);
    try {
      await evidenciasService.delete(idEvidencia);
      await cargarEvidencias();
      setError(null);
    } catch (err) {
      setError('Error al eliminar evidencia: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setEditingEvidencia(null);
    setArchivoSeleccionado(null);
    setPrevisualizacion(null);
    setFormData({
      TipoArchivo: '',
      Descripcion: '',
      Color: '',
      Tamanio: '',
      Peso: '',
      Ubicacion: '',
      RutaAlmacenamiento: ''
    });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setEditingEvidencia(null);
    setArchivoSeleccionado(null);
    setPrevisualizacion(null);
    setFormData({
      TipoArchivo: '',
      Descripcion: '',
      Color: '',
      Tamanio: '',
      Peso: '',
      Ubicacion: '',
      RutaAlmacenamiento: ''
    });
  };

  const enviarARevision = async () => {
    if (!window.confirm('¿Está seguro de enviar este expediente a revisión?')) return;
    
    setLoading(true);
    try {
      await expedientesService.update(id, {
        Titulo: expediente.Titulo,
        IdTecnico: expediente.IdTecnico,
        Estado: 'En Revisión'
      });
      await cargarExpediente();
      setError(null);
    } catch (err) {
      setError('Error al enviar a revisión: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !expediente) {
    console.log('Mostrando loading...');
    return <div className="loading">Cargando...</div>;
  }
  if (error && !expediente) {
    console.log('Mostrando error:', error);
    return (
      <div className="expediente-detalle-container">
        <div className="detalle-header">
          <button className="btn-back" onClick={() => navigate('/expedientes')}>
            ← Volver a Expedientes
          </button>
        </div>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }
  if (!expediente) {
    console.log('No hay expediente, mostrando mensaje');
    return (
      <div className="expediente-detalle-container">
        <div className="detalle-header">
          <button className="btn-back" onClick={() => navigate('/expedientes')}>
            ← Volver a Expedientes
          </button>
        </div>
        <div className="alert alert-error">Expediente no encontrado</div>
      </div>
    );
  }
  
  console.log('Renderizando expediente completo:', expediente);

  return (
    <div className="expediente-detalle-container">
      <div className="detalle-header">
        <button className="btn-back" onClick={() => navigate('/expedientes')}>
          ← Volver a Expedientes
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="expediente-info-card">
        <div className="info-header">
          <h1>{expediente?.Titulo || 'Sin título'}</h1>
          <span className={`badge badge-${(expediente?.Estado || 'borrador').toLowerCase().replace(' ', '-')}`}>
            {expediente?.Estado || 'Borrador'}
          </span>
        </div>

        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">ID Expediente:</span>
            <span className="info-value">#{expediente?.Id || id}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Técnico Responsable:</span>
            <span className="info-value">{expediente?.NombreTecnico || 'N/A'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Fecha de Registro:</span>
            <span className="info-value">
              {expediente?.FechaCreacion 
                ? new Date(expediente.FechaCreacion).toLocaleString('es-GT')
                : expediente?.FechaRegistro 
                  ? new Date(expediente.FechaRegistro).toLocaleString('es-GT')
                  : 'N/A'
              }
            </span>
          </div>
          {expediente?.FechaUltimaActualizacion && (
            <div className="info-item">
              <span className="info-label">Última Actualización:</span>
              <span className="info-value">
                {new Date(expediente.FechaUltimaActualizacion).toLocaleString('es-GT')}
              </span>
            </div>
          )}
        </div>

        {expediente?.Estado === 'Borrador' && (
          <div className="info-actions">
            <button className="btn-primary" onClick={enviarARevision}>
              Enviar a Revisión
            </button>
          </div>
        )}
      </div>

      <div className="evidencias-section">
        <div className="section-header">
          <h2>Evidencias / Indicios ({evidencias.length})</h2>
          {expediente.Estado !== 'Aprobado' && (
            <button className="btn-primary" onClick={abrirModalNuevo}>
              + Agregar Evidencia
            </button>
          )}
        </div>

        <div className="evidencias-table-container">
          <table className="evidencias-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tipo</th>
                <th>Descripción</th>
                <th>Color</th>
                <th>Tamaño</th>
                <th>Peso</th>
                <th>Ubicación</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(evidencias) && evidencias.map((evidencia) => (
                <tr key={evidencia.Id}>
                  <td>{evidencia.Id}</td>
                  <td>
                    <span className="tipo-archivo-badge">
                      {evidencia.TipoArchivo}
                    </span>
                  </td>
                  <td className="descripcion-cell">{evidencia.Descripcion || '-'}</td>
                  <td>{evidencia.Color || '-'}</td>
                  <td>{evidencia.Tamanio || '-'}</td>
                  <td>{evidencia.Peso || '-'}</td>
                  <td>{evidencia.Ubicacion || '-'}</td>
                  <td>{evidencia.FechaRegistro ? new Date(evidencia.FechaRegistro).toLocaleDateString('es-GT') : 'N/A'}</td>
                  <td>
                    {expediente.Estado !== 'Aprobado' && (
                      <>
                        <button 
                          className="btn-icon btn-edit" 
                          onClick={() => handleEdit(evidencia)}
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button 
                          className="btn-icon btn-delete" 
                          onClick={() => handleDelete(evidencia.Id)}
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {(!evidencias || evidencias.length === 0) && (
            <div className="empty-state">
              <p>No hay evidencias registradas en este expediente</p>
              <button className="btn-primary" onClick={abrirModalNuevo}>
                Agregar la primera evidencia
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Crear/Editar Evidencia */}
      {showModal && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingEvidencia ? 'Editar Evidencia' : 'Nueva Evidencia / Indicio'}</h2>
              <button className="btn-close" onClick={cerrarModal}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Tipo de Archivo / Evidencia *</label>
                  <select
                    required
                    value={formData.TipoArchivo}
                    onChange={(e) => setFormData({...formData, TipoArchivo: e.target.value})}
                  >
                    <option value="">Seleccione...</option>
                    <option value="Fotografía">Fotografía</option>
                    <option value="Video">Video</option>
                    <option value="Documento">Documento</option>
                    <option value="Objeto físico">Objeto físico</option>
                    <option value="Arma blanca">Arma blanca</option>
                    <option value="Arma de fuego">Arma de fuego</option>
                    <option value="Proyectil">Proyectil</option>
                    <option value="Sustancia">Sustancia</option>
                    <option value="Fibra/Cabello">Fibra/Cabello</option>
                    <option value="Huella digital">Huella digital</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Color</label>
                  <input
                    type="text"
                    placeholder="Ej: Negro, Plateado, Rojo, etc."
                    value={formData.Color}
                    onChange={(e) => setFormData({...formData, Color: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Descripción Detallada *</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Describa el indicio/evidencia de manera detallada: características, estado de conservación, marcas visibles, etc."
                  value={formData.Descripcion}
                  onChange={(e) => setFormData({...formData, Descripcion: e.target.value})}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Tamaño / Dimensiones</label>
                  <input
                    type="text"
                    placeholder="Ej: 15cm x 8cm, Largo: 20cm, etc."
                    value={formData.Tamanio}
                    onChange={(e) => setFormData({...formData, Tamanio: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label>Peso</label>
                  <input
                    type="text"
                    placeholder="Ej: 500g, 2.5kg, etc."
                    value={formData.Peso}
                    onChange={(e) => setFormData({...formData, Peso: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Ubicación donde se encontró *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Habitación principal, debajo de la mesa, esquina noreste del cuarto, etc."
                  value={formData.Ubicacion}
                  onChange={(e) => setFormData({...formData, Ubicacion: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Archivo Digital / Fotografía</label>
                <div className="file-upload-container">
                  <input
                    type="file"
                    id="archivo-evidencia"
                    accept="image/*,video/*,.pdf,.doc,.docx"
                    capture="environment"
                    onChange={handleArchivoChange}
                    className="file-input"
                  />
                  <label htmlFor="archivo-evidencia" className="file-label">
                    📷 {archivoSeleccionado ? archivoSeleccionado.name : 'Seleccionar archivo o tomar foto'}
                  </label>
                  {archivoSeleccionado && (
                    <button 
                      type="button" 
                      className="btn-clear-file"
                      onClick={limpiarArchivo}
                      title="Quitar archivo"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <small className="form-help">
                  Puede tomar una foto, seleccionar imagen, video o documento (opcional)
                </small>
                
                {previsualizacion && (
                  <div className="preview-container">
                    <img src={previsualizacion} alt="Vista previa" className="preview-image" />
                  </div>
                )}
                
                {formData.RutaAlmacenamiento && (
                  <div className="ruta-generada">
                    <small>📁 Ruta: {formData.RutaAlmacenamiento}</small>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={cerrarModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Guardando...' : 'Guardar Evidencia'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpedienteDetalle;
