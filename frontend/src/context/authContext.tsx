import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [rolActivo, setRolActivo] = useState<'Admin' | 'Cliente'>('Admin');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const current = authService.getCurrentUser();
    if (current && authService.isAuthenticated()) {
      setUsuario(current);
      setRolActivo(rolFromUsuario(current));
    }
    setCargando(false);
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
