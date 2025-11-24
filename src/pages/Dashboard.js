import React from 'react';
import { useAuth } from '../context/AuthContext';
import { getRoleName, ROLES } from '../services/api';
import '../styles/Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const userRol = parseInt(user?.rol);

    return (
        <div className="dashboard-simple">
            <div className="welcome-card">
                <h1>Bienvenido(a) al Sistema DICRI</h1>
                <div className="user-details">
                    <p className="user-greeting">
                        <strong>{user?.nombres} {user?.apellidos}</strong>
                    </p>
                    <p className="user-role-info">
                        Rol: <span className="role-badge">{getRoleName(userRol)}</span>
                    </p>
                </div>
                <div className="instructions">
                    <h3>¿Cómo usar el sistema?</h3>
                    <ul>
                        <li>📁 Use el menú lateral para navegar entre módulos</li>
                        {userRol === ROLES.ADMINISTRADOR && <li>👥 Como Administrador, puede gestionar usuarios y todo el sistema</li>}
                        {userRol === ROLES.TECNICO && (
                          <>
                            <li>📋 Puede crear expedientes y registrar evidencias/indicios</li>
                            <li>📤 Envíe expedientes a revisión cuando estén completos</li>
                          </>
                        )}
                        {userRol === ROLES.COORDINADOR && (
                          <>
                            <li>✅ Revise y apruebe o rechace expedientes en "Revisiones"</li>
                            <li>📝 Proporcione justificación detallada al rechazar expedientes</li>
                          </>
                        )}
                        <li>📊 Acceda a "Reportes" para ver estadísticas del sistema</li>
                    </ul>
                </div>
            </div>

            <div className="quick-stats">
                <div className="stat-box">
                    <div className="stat-icon">📋</div>
                    <div className="stat-content">
                        <h4>Sistema de Gestión</h4>
                        <p>Control completo de expedientes y evidencias criminales</p>
                    </div>
                </div>
                <div className="stat-box">
                    <div className="stat-icon">🔒</div>
                    <div className="stat-content">
                        <h4>Seguro y Confiable</h4>
                        <p>Autenticación y control de acceso por roles</p>
                    </div>
                </div>
                <div className="stat-box">
                    <div className="stat-icon">⚡</div>
                    <div className="stat-content">
                        <h4>Rápido y Eficiente</h4>
                        <p>Gestión ágil de información criminalística</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;