import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/protectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { useAuth } from './context/authContext';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { CheckoutPage } from './pages/CheckoutPage';

// Protected Pages
import { DashboardPage } from './pages/DashboardPage';
import { InventarioPage } from './pages/InventarioPage';
import { ProductosPage } from './pages/ProductosPage';
import { VentasPage } from './pages/VentasPage';
import { ContabilidadPage } from './pages/ContabilidadPage';
import { CobranzaPage } from './pages/CobranzaPage';
import { EmpleadosPage } from './pages/EmpleadosPage';
import { ClientesPage } from './pages/ClientesPage';
import { CategoriasPage } from './pages/CategoriasPage';
import { UsuariosPage } from './pages/UsuariosPage';
import { ReportesPage } from './pages/ReportesPage';
import { RolesPage } from './pages/RolesPage';
import { PermisosPage } from './pages/PermisosPage';

// Módulos internos: solo Admin (el backend también lo exige). Productos e inventario los puede consultar un Cliente.
const SoloAdmin = ({ children }: { children: React.ReactElement }) => (
  <ProtectedRoute rolesPermitidos={['Admin']}>{children}</ProtectedRoute>
);

// El dashboard usa ventas y contabilidad: a un Cliente lo llevamos al catálogo.
const InicioPanel = () => {
  const { rolActivo } = useAuth();
  return rolActivo === 'Admin' ? <DashboardPage /> : <Navigate to="/productos" replace />;
};

export default function App() {
  return (
    <Routes>
      {/* Rutas Públicas */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/planes" element={<AboutPage />} />
      <Route path="/contacto" element={<ContactPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />

      {/* Rutas Protegidas dentro de AppLayout con Sidebar persistente */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<InicioPanel />} />
        <Route path="/inventario" element={<InventarioPage />} />
        <Route path="/productos" element={<ProductosPage />} />
        <Route path="/ventas" element={<SoloAdmin><VentasPage /></SoloAdmin>} />
        <Route path="/contabilidad" element={<SoloAdmin><ContabilidadPage /></SoloAdmin>} />
        <Route path="/cobranza" element={<SoloAdmin><CobranzaPage /></SoloAdmin>} />
        <Route path="/empleados" element={<SoloAdmin><EmpleadosPage /></SoloAdmin>} />
        <Route path="/clientes" element={<SoloAdmin><ClientesPage /></SoloAdmin>} />
        <Route path="/categorias" element={<SoloAdmin><CategoriasPage /></SoloAdmin>} />
        <Route path="/usuarios" element={<SoloAdmin><UsuariosPage /></SoloAdmin>} />
        <Route path="/reportes" element={<SoloAdmin><ReportesPage /></SoloAdmin>} />
        <Route path="/roles" element={<SoloAdmin><RolesPage /></SoloAdmin>} />
        <Route path="/permisos" element={<SoloAdmin><PermisosPage /></SoloAdmin>} />
      </Route>

      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}