import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Calculator,
  CreditCard,
  Users,
  UserCheck,
  Tags,
  Shield,
  BarChart3,
  BookOpen,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/authContext';

interface SidebarProps {
  className?: string;
}

// Módulos que un usuario con rol Cliente puede consultar (el backend solo le permite leer el catálogo).
const RUTAS_CLIENTE = ['/inventario', '/productos'];

export const Sidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const { rolActivo, esAdmin, cambiarRol } = useAuth();

  const primaryNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Inventario', path: '/inventario', icon: Package },
    { label: 'Productos', path: '/productos', icon: Layers },
    { label: 'Ventas', path: '/ventas', icon: ShoppingCart },
    { label: 'Contabilidad', path: '/contabilidad', icon: Calculator },
    { label: 'Cobranza', path: '/cobranza', icon: CreditCard },
    { label: 'Empleados', path: '/empleados', icon: Users },
  ];

  const secondaryNavItems = [
    { label: 'Clientes', path: '/clientes', icon: UserCheck },
    { label: 'Categorías', path: '/categorias', icon: Tags },
    { label: 'Usuarios', path: '/usuarios', icon: Shield },
    { label: 'Roles', path: '/roles', icon: Shield },
    { label: 'Permisos', path: '/permisos', icon: Shield },
    { label: 'Reportes', path: '/reportes', icon: BarChart3 },
  ];

  const visiblePrimary =
    rolActivo === 'Cliente'
      ? primaryNavItems.filter((item) =>
          RUTAS_CLIENTE.includes(item.path)
        )
      : primaryNavItems;

  const visibleSecondary =
    rolActivo === 'Cliente'
      ? secondaryNavItems.filter((item) => RUTAS_CLIENTE.includes(item.path))
      : secondaryNavItems;

  return (
    <aside
      className={`w-64 bg-white border-r border-slate-100 flex flex-col justify-between h-screen sticky top-0 px-4 py-5 select-none ${className}`}
    >
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#0D786A] flex items-center justify-center shadow-xs">
            <BookOpen className="w-5 h-5 text-white stroke-[2.2]" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 text-lg leading-tight tracking-tight">
              GesCom
            </span>
            <span className="text-[11px] font-normal text-slate-400 leading-tight">
              Sistema de Gestión
            </span>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="space-y-1">
          {visiblePrimary.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-[#0D786A] text-white shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-5 h-5 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-500'
                      }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          {/* Section Divider */}
          <div className="pt-4 pb-2 px-3">
            <div className="border-t border-slate-100 mb-3" />
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Administración
            </p>
          </div>

          {visibleSecondary.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-3.5 py-2 rounded-xl font-medium text-xs transition-all duration-150 ${
                    isActive
                      ? 'bg-[#0D786A] text-white shadow-xs font-semibold'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Selector de vista: solo para administradores (previsualizar la vista de Cliente) */}
      {esAdmin && (
      <div className="pt-4 border-t border-slate-100">
        <div className="bg-slate-100/80 p-1 rounded-xl flex items-center">
          <button
            type="button"
            onClick={() => cambiarRol('Admin')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all text-center cursor-pointer ${
              rolActivo === 'Admin'
                ? 'bg-white text-slate-800 shadow-xs font-semibold'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => cambiarRol('Cliente')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all text-center cursor-pointer ${
              rolActivo === 'Cliente'
                ? 'bg-white text-slate-800 shadow-xs font-semibold'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Cliente
          </button>
        </div>
      </div>
      )}
    </aside>
  );
};
