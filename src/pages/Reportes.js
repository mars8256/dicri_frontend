// src/pages/Reportes.js
import React, { useState, useEffect } from 'react';
import { expedientesService, revisionesService } from '../services/api';
import '../styles/Reportes.css';

const Reportes = () => {
  const [expedientes, setExpedientes] = useState([]);
  const [revisiones, setRevisiones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [filtros, setFiltros] = useState({
    fechaInicio: '',
    fechaFin: '',
    estado: 'Todos'
  });

  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    borrador: 0,
    enRevision: 0,
    aprobados: 0,
    rechazados: 0
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    calcularEstadisticas();
  }, [expedientes]);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [expResponse, revResponse] = await Promise.all([
        expedientesService.getAll(),
        revisionesService.getAll()
      ]);
      
      setExpedientes(expResponse.data);
      setRevisiones(revResponse.data);
      setError(null);
    } catch (err) {
      setError('Error al cargar datos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const calcularEstadisticas = () => {
    const stats = {
      total: expedientes.length,
      borrador: expedientes.filter(e => e.Estado === 'Borrador').length,
      enRevision: expedientes.filter(e => e.Estado === 'En Revisión').length,
      aprobados: expedientes.filter(e => e.Estado === 'Aprobado').length,
      rechazados: expedientes.filter(e => e.Estado === 'Rechazado').length
    };
    setEstadisticas(stats);
  };

  const filtrarExpedientes = () => {
    let resultado = [...expedientes];

    // Filtrar por fecha
    if (filtros.fechaInicio) {
      resultado = resultado.filter(exp => {
        const fecha = exp.FechaCreacion || exp.FechaRegistro;
        return fecha && new Date(fecha) >= new Date(filtros.fechaInicio);
      });
    }

    if (filtros.fechaFin) {
      const fechaFinDate = new Date(filtros.fechaFin);
      fechaFinDate.setHours(23, 59, 59, 999);
      resultado = resultado.filter(exp => {
        const fecha = exp.FechaCreacion || exp.FechaRegistro;
        return fecha && new Date(fecha) <= fechaFinDate;
      });
    }

    // Filtrar por estado
    if (filtros.estado !== 'Todos') {
      resultado = resultado.filter(exp => exp.Estado === filtros.estado);
    }

    return resultado;
  };

  const limpiarFiltros = () => {
    setFiltros({
      fechaInicio: '',
      fechaFin: '',
      estado: 'Todos'
    });
  };

  const exportarCSV = () => {
    const expedientesFiltrados = filtrarExpedientes();
    
    // Crear encabezados
    let csv = 'ID,Título,Estado,Técnico,Fecha Registro,Última Actualización\n';
    
    // Agregar filas
    expedientesFiltrados.forEach(exp => {
      const fechaCreacion = exp.FechaCreacion || exp.FechaRegistro;
      const fechaStr = fechaCreacion ? new Date(fechaCreacion).toLocaleDateString('es-GT') : 'N/A';
      csv += `${exp.Id},"${exp.Titulo}",${exp.Estado},"${exp.NombreTecnico || 'N/A'}",${fechaStr},${exp.FechaUltimaActualizacion ? new Date(exp.FechaUltimaActualizacion).toLocaleDateString('es-GT') : 'N/A'}\n`;
    });

    // Descargar archivo
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `reporte_expedientes_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const expedientesFiltrados = filtrarExpedientes();

  return (
    <div className="reportes-container">
      <div className="reportes-header">
        <h1>Reportes y Estadísticas</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Tarjetas de Estadísticas */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Expedientes</h3>
            <p className="stat-number">{estadisticas.total}</p>
          </div>
        </div>

        <div className="stat-card draft">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <h3>Borradores</h3>
            <p className="stat-number">{estadisticas.borrador}</p>
          </div>
        </div>

        <div className="stat-card review">
          <div className="stat-icon">🔍</div>
          <div className="stat-content">
            <h3>En Revisión</h3>
            <p className="stat-number">{estadisticas.enRevision}</p>
          </div>
        </div>

        <div className="stat-card approved">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Aprobados</h3>
            <p className="stat-number">{estadisticas.aprobados}</p>
          </div>
        </div>

        <div className="stat-card rejected">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <h3>Rechazados</h3>
            <p className="stat-number">{estadisticas.rechazados}</p>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="filtros-card">
        <h2>Filtros de Búsqueda</h2>
        <div className="filtros-grid">
          <div className="form-group">
            <label>Fecha Inicio</label>
            <input
              type="date"
              value={filtros.fechaInicio}
              onChange={(e) => setFiltros({...filtros, fechaInicio: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label>Fecha Fin</label>
            <input
              type="date"
              value={filtros.fechaFin}
              onChange={(e) => setFiltros({...filtros, fechaFin: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label>Estado</label>
            <select
              value={filtros.estado}
              onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
            >
              <option value="Todos">Todos</option>
              <option value="Borrador">Borrador</option>
              <option value="En Revisión">En Revisión</option>
              <option value="Aprobado">Aprobado</option>
              <option value="Rechazado">Rechazado</option>
            </select>
          </div>

          <div className="form-group filtros-actions">
            <button className="btn-secondary" onClick={limpiarFiltros}>
              Limpiar Filtros
            </button>
            <button className="btn-primary" onClick={exportarCSV}>
              📥 Exportar CSV
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de Resultados */}
      <div className="resultados-card">
        <div className="resultados-header">
          <h2>Resultados ({expedientesFiltrados.length})</h2>
        </div>

        {loading && <div className="loading">Cargando...</div>}

        <div className="tabla-container">
          <table className="reportes-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Título</th>
                <th>Estado</th>
                <th>Técnico</th>
                <th>Fecha Registro</th>
                <th>Última Actualización</th>
              </tr>
            </thead>
            <tbody>
              {expedientesFiltrados.map((exp) => (
                <tr key={exp.Id}>
                  <td>#{exp.Id}</td>
                  <td className="titulo-cell">{exp.Titulo}</td>
                  <td>
                    <span className={`badge badge-${exp.Estado.toLowerCase().replace(' ', '-')}`}>
                      {exp.Estado}
                    </span>
                  </td>
                  <td>{exp.NombreTecnico || 'N/A'}</td>
                  <td>
                    {(exp.FechaCreacion || exp.FechaRegistro)
                      ? new Date(exp.FechaCreacion || exp.FechaRegistro).toLocaleDateString('es-GT')
                      : 'N/A'}
                  </td>
                  <td>
                    {exp.FechaUltimaActualizacion 
                      ? new Date(exp.FechaUltimaActualizacion).toLocaleDateString('es-GT')
                      : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {expedientesFiltrados.length === 0 && !loading && (
            <div className="empty-results">
              <p>No se encontraron resultados con los filtros aplicados</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reportes;
