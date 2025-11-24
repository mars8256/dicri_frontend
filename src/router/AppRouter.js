import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import Dashboard from '../pages/Dashboard';
import Usuarios from '../pages/Usuarios';
import Expedientes from '../pages/Expedientes';
import ExpedienteDetalle from '../pages/ExpedienteDetalle';
import Revisiones from '../pages/Revisiones';
import Reportes from '../pages/Reportes';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../services/api';

const ProtectedRoute = ({ element: Element, allowedRoles, ...rest }) => {
    const { isAuthenticated, user } = useAuth();
    
    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(parseInt(user?.rol))) {
        return <Navigate to="/dashboard" replace />;
    }
    
    return (
        <Layout>
            <Element {...rest} />
        </Layout>
    );
};

const AppRouter = () => {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route path="/login" element={<LoginPage />} />
                
                <Route 
                    path="/dashboard" 
                    element={<ProtectedRoute element={Dashboard} />} 
                />
                
                <Route 
                    path="/usuarios" 
                    element={<ProtectedRoute element={Usuarios} allowedRoles={[ROLES.ADMINISTRADOR]} />} 
                />
                
                <Route 
                    path="/expedientes" 
                    element={<ProtectedRoute element={Expedientes} allowedRoles={[ROLES.TECNICO, ROLES.ADMINISTRADOR]} />} 
                />
                <Route 
                    path="/expedientes/:id" 
                    element={<ProtectedRoute element={ExpedienteDetalle} allowedRoles={[ROLES.TECNICO, ROLES.ADMINISTRADOR]} />} 
                />
                
                <Route 
                    path="/revisiones" 
                    element={<ProtectedRoute element={Revisiones} allowedRoles={[ROLES.COORDINADOR, ROLES.ADMINISTRADOR]} />} 
                />
                
                <Route 
                    path="/reportes" 
                    element={<ProtectedRoute element={Reportes} />} 
                />
                
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </Router>
    );
};

export default AppRouter;