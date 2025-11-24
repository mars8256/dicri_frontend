// src/components/Layout.js
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES, getRoleName } from '../services/api';
import './Layout.css';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [];
  const userRol = parseInt(user?.rol || user?.Rol);
  
  console.log('Usuario en Layout:', user);
  console.log('Rol parseado:', userRol);

  // Dashboard para todos
  menuItems.push({
    path: '/dashboard',
    icon: '🏠',
    label: 'Dashboard',
    roles: [ROLES.ADMINISTRADOR, ROLES.COORDINADOR, ROLES.TECNICO]
  });

  // Usuarios solo para Administradores
  if (userRol === ROLES.ADMINISTRADOR) {
    menuItems.push({
      path: '/usuarios',
      icon: '👥',
      label: 'Usuarios',
      roles: [ROLES.ADMINISTRADOR]
    });
  }

  // Expedientes para Técnicos y Administradores (Técnicos crean y gestionan expedientes)
  if (userRol === ROLES.TECNICO || userRol === ROLES.ADMINISTRADOR) {
    menuItems.push({
      path: '/expedientes',
      icon: '📁',
      label: 'Expedientes',
      roles: [ROLES.ADMINISTRADOR, ROLES.TECNICO]
    });
  }

  // Revisiones para Coordinadores y Administradores (Coordinadores aprueban/rechazan)
  if (userRol === ROLES.COORDINADOR || userRol === ROLES.ADMINISTRADOR) {
    menuItems.push({
      path: '/revisiones',
      icon: '✅',
      label: 'Revisiones',
      roles: [ROLES.ADMINISTRADOR, ROLES.COORDINADOR]
    });
  }

  // Reportes para todos
  menuItems.push({
    path: '/reportes',
    icon: '📊',
    label: 'Reportes',
    roles: [ROLES.ADMINISTRADOR, ROLES.COORDINADOR, ROLES.TECNICO]
  });

  return (
    <div className="layout-container">
      {/* Header */}
      <header className="layout-header">
        <div className="header-left">
          <button 
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>
          <h1 className="header-title">DICRI - Sistema de Gestión de Evidencias</h1>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">
              {user?.nombres || user?.Nombres} {user?.apellidos || user?.Apellidos}
            </span>
            <span className="user-role">
              {getRoleName(parseInt(user?.rol || user?.Rol))}
            </span>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            🚪 Salir
          </button>
        </div>
      </header>

      <div className="layout-body">
        {/* Sidebar */}
        <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
          <nav className="sidebar-nav">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
