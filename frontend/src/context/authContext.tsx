import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Usuario } from '../types';
import { authService, LoginCredentials } from '../services/authService';

interface AuthContextType {
  usuario: Usuario | null;
  rolActivo: 'Admin' | 'Cliente';
  isAuthenticated: boolean;
  cargando: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  cambiarRol: (rol: 'Admin' | 'Cliente') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function rolFromUsuario(usuario: Usuario | null): 'Admin' | 'Cliente' {
  const nombre = usuario?.roles?.nombre?.toLowerCase() || '';
  return nombre.includes('cliente') ? 'Cliente' : 'Admin';
}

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
  };

  const logout = () => {
    authService.logout();
    setUsuario(null);
  };

  const cambiarRol = (nuevoRol: 'Admin' | 'Cliente') => {
    setRolActivo(nuevoRol);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        rolActivo,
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
