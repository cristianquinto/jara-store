import api from './api';

// "Mi cuenta": el backend responde solo con los datos del usuario que inició sesión.

export interface PerfilCliente {
  id: number;
  tipo_documento: string;
  numero_documento: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion: string | null;
  ciudad: string | null;
  departamento: string | null;
}

export interface Perfil {
  usuario: { id: number; nombre: string; email: string; rol: string; created_at: string | null };
  cliente: PerfilCliente | null;
}

export interface DatosPerfil {
  nombres: string;
  apellidos: string;
  telefono: string;
  direccion?: string | null;
  ciudad?: string | null;
  departamento?: string | null;
}

export interface ItemCompra {
  productoId: number;
  nombre: string;
  referencia: string;
  imagenUrl: string | null;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface CompraPropia {
  id: number;
  folio: string;
  fecha: string;
  metodoPago: string;
  tipoVenta: string;
  total: number;
  estado: string;
  items: ItemCompra[];
}

export const miCuentaService = {
  async obtenerPerfil(): Promise<Perfil> {
    return (await api.get<Perfil>('/mi-cuenta/perfil')).data;
  },
  async actualizarPerfil(datos: DatosPerfil): Promise<Perfil> {
    return (await api.put<Perfil>('/mi-cuenta/perfil', datos)).data;
  },
  async cambiarContrasena(actual: string, nueva: string): Promise<string> {
    return (await api.put<{ mensaje: string }>('/mi-cuenta/contrasena', { actual, nueva })).data.mensaje;
  },
  async pedidos(): Promise<CompraPropia[]> {
    return (await api.get<CompraPropia[]>('/mi-cuenta/pedidos')).data;
  },
  async compras(): Promise<CompraPropia[]> {
    return (await api.get<CompraPropia[]>('/mi-cuenta/compras')).data;
  },
  async compra(id: number): Promise<CompraPropia> {
    return (await api.get<CompraPropia>(`/mi-cuenta/compras/${id}`)).data;
  },
};

// Crear o recuperar la contraseña (rutas públicas).
export const accesoService = {
  async solicitarEnlace(email: string): Promise<string> {
    return (await api.post<{ mensaje: string }>('/acceso/solicitar', { email })).data.mensaje;
  },
  async restablecer(token: string, nueva: string): Promise<string> {
    return (await api.post<{ mensaje: string }>('/acceso/restablecer', { token, nueva })).data.mensaje;
  },
};
