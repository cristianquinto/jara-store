import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/protectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { useAuth } from './context/authContext';
import { CargandoPagina } from './components/CargandoPagina';

// La landing va en el paquete principal (es lo primero que ve un comprador);
// el resto de páginas se descargan solo cuando se visitan.
import { LandingPage } from './pages/LandingPage';

const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const ComoComprarPage = lazy(() => import('./pages/ComoComprarPage').then((m) => ({ default: m.ComoComprarPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const InventarioPage = lazy(() => import('./pages/InventarioPage').then((m) => ({ default: m.InventarioPage })));
const ProductosPage = lazy(() => import('./pages/ProductosPage').then((m) => ({ default: m.ProductosPage })));
const VentasPage = lazy(() => import('./pages/VentasPage').then((m) => ({ default: m.VentasPage })));
const ContabilidadPage = lazy(() => import('./pages/ContabilidadPage').then((m) => ({ default: m.ContabilidadPage })));
const CobranzaPage = lazy(() => import('./pages/CobranzaPage').then((m) => ({ default: m.CobranzaPage })));
const EmpleadosPage = lazy(() => import('./pages/EmpleadosPage').then((m) => ({ default: m.EmpleadosPage })));
const ClientesPage = lazy(() => import('./pages/ClientesPage').then((m) => ({ default: m.ClientesPage })));
const CategoriasPage = lazy(() => import('./pages/CategoriasPage').then((m) => ({ default: m.CategoriasPage })));
const UsuariosPage = lazy(() => import('./pages/UsuariosPage').then((m) => ({ default: m.UsuariosPage })));
const ReportesPage = lazy(() => import('./pages/ReportesPage').then((m) => ({ default: m.ReportesPage })));
const RolesPage = lazy(() => import('./pages/RolesPage').then((m) => ({ default: m.RolesPage })));
const PermisosPage = lazy(() => import('./pages/PermisosPage').then((m) => ({ default: m.PermisosPage })));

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
    <Suspense fallback={<CargandoPagina />}>
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/como-comprar" element={<ComoComprarPage />} />
        {/* Antes era la página de planes de GesCom: se mantiene para no romper enlaces guardados */}
        <Route path="/planes" element={<Navigate to="/como-comprar" replace />} />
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
    </Suspense>
  );
}