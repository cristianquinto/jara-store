/* eslint-disable react-refresh/only-export-components -- el proveedor y su hook useAuth van juntos a propósito */
import { createContext, useContext, useState, ReactNode } from 'react';
import { Usuario } from '../types';
import { authService, LoginCredentials } from '../services/authService';
import { rolFromUsuario } from '../utils/roles';

interface AuthContextType {
  usuario: Usuario | null;
  rolActivo: 'Admin' | 'Cliente';
  /** Rol real de la cuenta (el selector Admin/Cliente solo cambia la vista, y solo para administradores). */
  esAdmin: boolean;
  isAuthenticated: boolean;
  cargando: boolean;
  login: (credentials: LoginCredentials) => Promise<Usuario>;
  logout: () => void;
  cambiarRol: (rol: 'Admin' | 'Cliente') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // La sesión guardada se lee de localStorage al crear el estado (es síncrono, no hace falta un efecto).
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const current = authService.getCurrentUser();
    return current && authService.isAuthenticated() ? current : null;
  });
  const [rolActivo, setRolActivo] = useState<'Admin' | 'Cliente'>(() => rolFromUsuario(usuario));
  const cargando = false;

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

  // Un administrador puede previsualizar la vista de Cliente; un cliente no puede pasar a Admin.
  const cambiarRol = (nuevoRol: 'Admin' | 'Cliente') => {
    if (esAdmin) setRolActivo(nuevoRol);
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
