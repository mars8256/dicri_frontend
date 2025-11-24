// src/pages/Usuarios.js
import React, { useState, useEffect } from 'react';
import { usuariosService, ROLES, getRoleName } from '../services/api';
import '../styles/Usuarios.css';

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  const [formData, setFormData] = useState({
    Nombres: '',
    Apellidos: '',
    UserName: '',
    Password: '',
    Rol: ROLES.ADMINISTRADOR,
    Estado: 1
  });

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    setLoading(true);
    try {
      const response = await usuariosService.getAll();
      setUsuarios(response.data);
      setError(null);
    } catch (err) {
      setError('Error al cargar usuarios: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const dataToSend = { ...formData };
      
      if (editingUser) {
        dataToSend.Id = editingUser.Id;
        await usuariosService.update(dataToSend);
      } else {
        await usuariosService.create(dataToSend);
      }
      
      await cargarUsuarios();
      cerrarModal();
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar usuario');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (usuario) => {
    setEditingUser(usuario);
    setFormData({
      Nombres: usuario.Nombres,
      Apellidos: usuario.Apellidos || '',
      UserName: usuario.UserName,
      Password: '', // No prellenamos password por seguridad
      Rol: usuario.Rol,
      Estado: usuario.Estado
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de desactivar este usuario?')) return;
    
    setLoading(true);
    try {
      await usuariosService.delete(id);
      await cargarUsuarios();
      setError(null);
    } catch (err) {
      setError('Error al desactivar usuario: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setEditingUser(null);
    setFormData({
      Nombres: '',
      Apellidos: '',
      UserName: '',
      Password: '',
      Rol: ROLES.ADMINISTRADOR,
      Estado: 1
    });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormData({
      Nombres: '',
      Apellidos: '',
      UserName: '',
      Password: '',
      Rol: ROLES.ADMINISTRADOR,
      Estado: 1
    });
  };

  return (
    <div className="usuarios-container">
      <div className="usuarios-header">
        <h1>Gestión de Usuarios</h1>
        <button className="btn-primary" onClick={abrirModalNuevo}>
          + Nuevo Usuario
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && <div className="loading">Cargando...</div>}

      <div className="usuarios-table-container">
        <table className="usuarios-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombres</th>
              <th>Apellidos</th>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.Id}>
                <td>{usuario.Id}</td>
                <td>{usuario.Nombres}</td>
                <td>{usuario.Apellidos}</td>
                <td>{usuario.UserName}</td>
                <td>
                  <span className={`badge badge-rol-${usuario.Rol}`}>
                    {getRoleName(usuario.Rol)}
                  </span>
                </td>
                <td>
                  <span className={`badge ${usuario.Estado === 1 ? 'badge-active' : 'badge-inactive'}`}>
                    {usuario.Estado === 1 ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <button 
                    className="btn-icon btn-edit" 
                    onClick={() => handleEdit(usuario)}
                    title="Editar"
                  >
                    ✏️
                  </button>
                  <button 
                    className="btn-icon btn-delete" 
                    onClick={() => handleDelete(usuario.Id)}
                    title="Desactivar"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de Crear/Editar Usuario */}
      {showModal && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
              <button className="btn-close" onClick={cerrarModal}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombres *</label>
                <input
                  type="text"
                  required
                  value={formData.Nombres}
                  onChange={(e) => setFormData({...formData, Nombres: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Apellidos</label>
                <input
                  type="text"
                  value={formData.Apellidos}
                  onChange={(e) => setFormData({...formData, Apellidos: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Usuario *</label>
                <input
                  type="text"
                  required
                  value={formData.UserName}
                  onChange={(e) => setFormData({...formData, UserName: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Contraseña {editingUser ? '(dejar vacío para mantener)' : '*'}</label>
                <input
                  type="password"
                  required={!editingUser}
                  value={formData.Password}
                  onChange={(e) => setFormData({...formData, Password: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Rol *</label>
                <select
                  value={formData.Rol}
                  onChange={(e) => setFormData({...formData, Rol: parseInt(e.target.value)})}
                >
                  <option value={ROLES.ADMINISTRADOR}>Administrador</option>
                  <option value={ROLES.COORDINADOR}>Coordinador</option>
                  <option value={ROLES.TECNICO}>Técnico</option>
                </select>
              </div>

              <div className="form-group">
                <label>Estado *</label>
                <select
                  value={formData.Estado}
                  onChange={(e) => setFormData({...formData, Estado: parseInt(e.target.value)})}
                >
                  <option value={1}>Activo</option>
                  <option value={0}>Inactivo</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={cerrarModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Usuarios;
