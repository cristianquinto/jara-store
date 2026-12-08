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
    <aside className={`w-full h-full bg-paper-2 border-r border-rule flex flex-col select-none ${className}`}>
      {/* Marca */}
      <div className="shrink-0 flex items-center gap-3 px-5 pt-5 pb-4">
        <Logo variante="oscuro" className="w-11 h-11" />
        <div className="flex flex-col min-w-0">
          <span className="font-bold text-ink text-base leading-tight">The Strip Store</span>
          <span className="text-xs text-muted leading-tight">
            {rolActivo === 'Cliente' ? 'Mi cuenta' : 'Panel de gestión'}
          </span>
        </div>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto px-3 pb-4" aria-label="Menú principal">
        {secciones.map((seccion, idx) => (
          <div key={seccion.titulo ?? idx} className={idx > 0 ? 'mt-3 pt-3 border-t border-rule' : ''}>
            {seccion.titulo && <p className="px-3 pb-1.5 text-xs font-medium text-muted">{seccion.titulo}</p>}
            <ul className="space-y-0.5">
              {seccion.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3 min-h-9 px-3 rounded-lg text-sm transition-colors duration-[120ms] ${
                          isActive
                            ? 'bg-paper-3 text-ink font-medium'
                            : 'text-ink-2 hover:text-ink hover:bg-paper-3'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-ink' : 'text-muted'}`} aria-hidden="true" />
                          <span>{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {rolActivo === 'Cliente' && (
          <a
            href="/"
            className="mt-3 pt-3 border-t border-rule flex items-center gap-3 min-h-9 px-3 rounded-lg text-sm text-ink-2 hover:text-ink hover:bg-paper-3 transition-colors"
          >
            <Store className="w-[18px] h-[18px] shrink-0 text-muted" aria-hidden="true" />
            <span>Seguir comprando</span>
          </a>
        )}
      </nav>

      {/* Selector de vista: solo para administradores (previsualizar la vista de Empleado o de Cliente) */}
      {esAdmin && (
        <div className="shrink-0 px-4 py-4 border-t border-rule">
          <p className="pb-2 text-xs text-muted" aria-hidden="true">Ver el panel como</p>
          <div className="bg-paper-3 p-1 rounded-lg flex items-center gap-1" role="group" aria-label="Ver el panel como">
            {VISTAS.map((vista) => (
              <button
                key={vista}
                type="button"
                onClick={() => cambiarRol(vista)}
                aria-pressed={rolActivo === vista}
                className={`flex-1 min-h-8 text-xs rounded-md transition-colors text-center cursor-pointer ${
                  rolActivo === vista ? 'bg-paper text-ink font-medium shadow-card' : 'text-ink-2 hover:text-ink'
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
