/* eslint-disable react-refresh/only-export-components -- el proveedor y su hook useAuth van juntos a propósito */
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Usuario } from '../types';
import { authService, LoginCredentials } from '../services/authService';
import { rolFromUsuario, type Rol } from '../utils/roles';
import { miCuentaService } from '../services/miCuentaService';

interface AuthContextType {
  usuario: Usuario | null;
  rolActivo: Rol;
  /** Rol real de la cuenta (el selector de vista solo cambia lo que se ve, y solo para administradores). */
  esAdmin: boolean;
  isAuthenticated: boolean;
  cargando: boolean;
  login: (credentials: LoginCredentials) => Promise<Usuario>;
  logout: () => void;
  cambiarRol: (rol: Rol) => void;
  /** Actualiza el nombre mostrado tras editar el perfil. */
  actualizarNombre: (nombre: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // La sesión guardada se lee de localStorage al crear el estado (es síncrono, no hace falta un efecto).
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const current = authService.getCurrentUser();
    return current && authService.isAuthenticated() ? current : null;
  });
  const [rolActivo, setRolActivo] = useState<Rol>(() => rolFromUsuario(usuario));
  const cargando = false;

  const guardar = (u: Usuario) => {
    authService.guardarUsuario(u);
    setUsuario(u);
  };

  // Al abrir la app se confirma con el servidor el rol y el nombre reales de la sesión guardada:
  // si el Admin cambió el rol, o alguien editó el localStorage, la interfaz se corrige sola.
  // (El backend aplica siempre el rol real, esto solo evita mostrar menús que no corresponden.)
  useEffect(() => {
    if (!authService.isAuthenticated()) return;
    let vigente = true;
    miCuentaService
      .obtenerPerfil()
      .then(({ usuario: real }) => {
        const actual = authService.getCurrentUser();
        if (!vigente || !actual) return;
        if (actual.roles?.nombre === real.rol && actual.nombre === real.nombre) return;
        const sincronizado: Usuario = {
          ...actual,
          nombre: real.nombre,
          roles: { id: actual.roles?.id ?? actual.rolId, estado: 'activo', ...actual.roles, nombre: real.rol },
        };
        guardar(sincronizado);
        setRolActivo(rolFromUsuario(sincronizado));
      })
      .catch(() => {
        /* sin conexión o sesión vencida: el interceptor de la API se encarga del 401 */
      });
    return () => {
      vigente = false;
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    const res = await authService.login(credentials);
    setUsuario(res.usuario);
    setRolActivo(rolFromUsuario(res.usuario));
    return res.usuario;
  };

  const logout = () => {
    authService.logout();
    setUsuario(null);
  };

  const esAdmin = rolFromUsuario(usuario) === 'Admin';

  // Un administrador puede previsualizar la vista de Empleado o de Cliente; nadie más puede cambiarla.
  // Es solo visual: el backend siempre aplica el rol real de la cuenta.
  const cambiarRol = (nuevoRol: Rol) => {
    if (esAdmin) setRolActivo(nuevoRol);
  };

  const actualizarNombre = (nombre: string) => {
    if (usuario) guardar({ ...usuario, nombre });
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        rolActivo,
        esAdmin,
        isAuthenticated: !!usuario && authService.isAuthenticated(),
        cargando,
        login,
        logout,
        cambiarRol,
        actualizarNombre,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};
