import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/protectedRoute';
import { AppLayout } from './components/layout/AppLayout';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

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

export default function App() {
  return (
    <Routes>
      {/* Rutas Públicas */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/planes" element={<AboutPage />} />
      <Route path="/contacto" element={<ContactPage />} />

      {/* Rutas Protegidas dentro de AppLayout con Sidebar persistente */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/inventario" element={<InventarioPage />} />
        <Route path="/productos" element={<ProductosPage />} />
        <Route path="/ventas" element={<VentasPage />} />
        <Route path="/contabilidad" element={<ContabilidadPage />} />
        <Route path="/cobranza" element={<CobranzaPage />} />
        <Route path="/empleados" element={<EmpleadosPage />} />
        <Route path="/clientes" element={<ClientesPage />} />
        <Route path="/categorias" element={<CategoriasPage />} />
        <Route path="/usuarios" element={<UsuariosPage />} />
        <Route path="/reportes" element={<ReportesPage />} />
        <Route path="/roles" element={<RolesPage />} />
        <Route path="/permisos" element={<PermisosPage />} />
      </Route>

      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}