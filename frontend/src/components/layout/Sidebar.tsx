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
  Layers,
  UserRound,
  Truck,
  Receipt,
  Store,
  KeyRound,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '../marca/Logo';
import { useAuth } from '../../context/authContext';
import type { Rol } from '../../utils/roles';

interface SidebarProps {
  className?: string;
}

interface ItemMenu {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: Rol[];
}

const PERSONAL: Rol[] = ['Admin', 'Empleado'];
const ADMIN: Rol[] = ['Admin'];

// Cada opción declara qué roles la ven (las rutas y el backend aplican las mismas reglas).
const SECCIONES: { titulo?: string; items: ItemMenu[] }[] = [
  {
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ADMIN },
      { label: 'Ventas', path: '/ventas', icon: ShoppingCart, roles: PERSONAL },
      { label: 'Inventario', path: '/inventario', icon: Package, roles: PERSONAL },
      { label: 'Productos', path: '/productos', icon: Layers, roles: PERSONAL },
      { label: 'Clientes', path: '/clientes', icon: UserCheck, roles: PERSONAL },
      { label: 'Cobranza', path: '/cobranza', icon: CreditCard, roles: PERSONAL },
      { label: 'Categorías', path: '/categorias', icon: Tags, roles: PERSONAL },
      { label: 'Mis pedidos', path: '/mi-cuenta/pedidos', icon: Truck, roles: ['Cliente'] },
      { label: 'Mis compras', path: '/mi-cuenta/compras', icon: Receipt, roles: ['Cliente'] },
      { label: 'Mi perfil', path: '/mi-cuenta/perfil', icon: UserRound, roles: ['Cliente'] },
    ],
  },
  {
    titulo: 'Administración',
    items: [
      { label: 'Contabilidad', path: '/contabilidad', icon: Calculator, roles: ADMIN },
      { label: 'Reportes', path: '/reportes', icon: BarChart3, roles: ADMIN },
      { label: 'Empleados', path: '/empleados', icon: Users, roles: ADMIN },
      { label: 'Usuarios', path: '/usuarios', icon: Shield, roles: ADMIN },
      { label: 'Roles', path: '/roles', icon: Shield, roles: ADMIN },
      { label: 'Permisos', path: '/permisos', icon: KeyRound, roles: ADMIN },
    ],
  },
  {
    titulo: 'Mi cuenta',
    items: [{ label: 'Mi perfil', path: '/mi-cuenta/perfil', icon: UserRound, roles: PERSONAL }],
  },
];

const VISTAS: Rol[] = ['Admin', 'Empleado', 'Cliente'];

export const Sidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const { rolActivo, esAdmin, cambiarRol } = useAuth();

  const secciones = SECCIONES.map((s) => ({ ...s, items: s.items.filter((i) => i.roles.includes(rolActivo)) })).filter(
    (s) => s.items.length > 0
  );

  return (
    <aside
      className={`w-64 bg-white border-r border-slate-100 flex flex-col justify-between h-screen sticky top-0 px-4 py-5 select-none ${className}`}
    >
      <div className="min-h-0 overflow-y-auto">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 mb-8">
          <Logo variante="oscuro" className="w-12 h-12" />
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 text-base leading-tight tracking-tight">
              The Strip Store
            </span>
            <span className="text-[11px] font-normal text-slate-400 leading-tight">
              {rolActivo === 'Cliente' ? 'Mi cuenta' : 'Panel de gestión'}
            </span>
          </div>
        </div>

        <nav className="space-y-1" aria-label="Menú principal">
          {secciones.map((seccion, idx) => (
            <div key={seccion.titulo ?? idx} className={idx > 0 ? 'pt-4' : ''}>
              {seccion.titulo && (
                <div className="pb-2 px-3">
                  <div className="border-t border-slate-100 mb-3" />
                  <p className="text-[11px] font-semibold text-slate-400">{seccion.titulo}</p>
                </div>
              )}
              <div className="space-y-1">
                {seccion.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-colors duration-150 ${
                          isActive
                            ? 'bg-marca text-white shadow-xs font-semibold'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} aria-hidden="true" />
                          <span>{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}

          {rolActivo === 'Cliente' && (
            <a
              href="/"
              className="mt-4 flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl font-medium text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              <Store className="w-5 h-5 text-slate-500" aria-hidden="true" />
              <span>Seguir comprando</span>
            </a>
          )}
        </nav>
      </div>

      {/* Selector de vista: solo para administradores (previsualizar la vista de Cliente) */}
      {esAdmin && (
        <div className="pt-4 border-t border-slate-100">
          <p className="px-1 pb-2 text-[11px] text-slate-400">Ver el panel como</p>
          <div className="bg-slate-100/80 p-1 rounded-xl flex items-center" role="group" aria-label="Ver el panel como">
            {VISTAS.map((vista) => (
              <button
                key={vista}
                type="button"
                onClick={() => cambiarRol(vista)}
                aria-pressed={rolActivo === vista}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors text-center cursor-pointer ${
                  rolActivo === vista ? 'bg-white text-slate-800 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {vista}
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};
