import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/protectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { useAuth } from './context/authContext';
import { ROLES_PERSONAL, rutaInicio } from './utils/roles';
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
const MiPerfilPage = lazy(() => import('./pages/cuenta/MiPerfilPage').then((m) => ({ default: m.MiPerfilPage })));
const MisPedidosPage = lazy(() => import('./pages/cuenta/MisComprasPage').then((m) => ({ default: m.MisPedidosPage })));
const MisComprasPage = lazy(() => import('./pages/cuenta/MisComprasPage').then((m) => ({ default: m.MisComprasPage })));
const RecuperarPage = lazy(() => import('./pages/cuenta/AccesoPages').then((m) => ({ default: m.RecuperarPage })));
const RestablecerPage = lazy(() => import('./pages/cuenta/AccesoPages').then((m) => ({ default: m.RestablecerPage })));

// Cada grupo de rutas exige su rol (el backend también lo exige en cada petición).
// - Personal (Admin y Empleado): operación diaria de la tienda.
// - Solo Admin: administración, finanzas y reportes.
const SoloPersonal = ({ children }: { children: React.ReactElement }) => (
  <ProtectedRoute rolesPermitidos={ROLES_PERSONAL}>{children}</ProtectedRoute>
);
const SoloAdmin = ({ children }: { children: React.ReactElement }) => (
  <ProtectedRoute rolesPermitidos={['Admin']}>{children}</ProtectedRoute>
);

// El dashboard usa ventas y contabilidad (solo Admin): los demás roles van a su propia página de inicio.
const InicioPanel = () => {
  const { rolActivo } = useAuth();
  return rolActivo === 'Admin' ? <DashboardPage /> : <Navigate to={rutaInicio(rolActivo)} replace />;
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
        <Route path="/recuperar" element={<RecuperarPage />} />
        <Route path="/restablecer" element={<RestablecerPage />} />

        {/* Rutas Protegidas dentro de AppLayout con Sidebar persistente */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<InicioPanel />} />

          {/* Mi cuenta: cualquier sesión; el backend devuelve solo los datos propios */}
          <Route path="/mi-cuenta" element={<Navigate to="/mi-cuenta/perfil" replace />} />
          <Route path="/mi-cuenta/perfil" element={<MiPerfilPage />} />
          <Route path="/mi-cuenta/pedidos" element={<MisPedidosPage />} />
          <Route path="/mi-cuenta/compras" element={<MisComprasPage />} />

          {/* Operación diaria: Admin y Empleado */}
          <Route path="/inventario" element={<SoloPersonal><InventarioPage /></SoloPersonal>} />
          <Route path="/productos" element={<SoloPersonal><ProductosPage /></SoloPersonal>} />
          <Route path="/ventas" element={<SoloPersonal><VentasPage /></SoloPersonal>} />
          <Route path="/cobranza" element={<SoloPersonal><CobranzaPage /></SoloPersonal>} />
          <Route path="/clientes" element={<SoloPersonal><ClientesPage /></SoloPersonal>} />
          <Route path="/categorias" element={<SoloPersonal><CategoriasPage /></SoloPersonal>} />

          {/* Administración: solo Admin */}
          <Route path="/contabilidad" element={<SoloAdmin><ContabilidadPage /></SoloAdmin>} />
          <Route path="/empleados" element={<SoloAdmin><EmpleadosPage /></SoloAdmin>} />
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