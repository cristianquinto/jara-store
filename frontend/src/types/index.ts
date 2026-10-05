// Modelos base basados en el esquema de Prisma y Backend

export type EstadoGeneral = 'activo' | 'inactivo';

export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string | null;
  estado: EstadoGeneral | string;
}

export interface Producto {
  id: number;
  nombreProducto: string;
  referencia: string;
  categoriaId: number;
  descripcion?: string | null;
  precio: number;
  stock: number;
  estado: EstadoGeneral | string;
  imagenUrl?: string | null;
  categorias?: Categoria;
}

export interface Inventario {
  id: number;
  productoId: number;
  estado: EstadoGeneral | string;
  precio_compra: number;
  precio_venta: number;
  cantidad: number;
  productos?: Producto;
}

export interface Cliente {
  id: number;
  tipo_documento: string;
  numero_documento: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion?: string | null;
  ciudad?: string | null;
  departamento?: string | null;
  estado: EstadoGeneral | string;
}

export interface Empleado {
  id: number;
  tipo_documento: string;
  numero_documento: string;
  nombres: string;
  apellidos: string;
  email: string;
  cargo: string;
  salario: number;
  telefono: string;
  direccion?: string | null;
  ciudad?: string | null;
  departamento?: string | null;
  estado: EstadoGeneral | string;
}

export interface VentaProducto {
  id?: number;
  ventaId?: number;
  productoId: number;
  cantidad?: number;
  precioUnitario?: number;
  precio_unitario?: number;
  subtotal?: number;
  productos?: Producto;
}

export interface Venta {
  id: number;
  folio?: string;
  empleadoId: number;
  clientesId: number;
  fecha: string;
  metodoPago: 'efectivo' | 'transferencia' | 'tarjeta' | 'credito' | string;
  tipoVenta: 'detal' | 'mayorista' | string;
  total: number;
  estado: 'completed' | 'activa' | 'pendiente' | 'anulada' | string;
  clientes?: Cliente;
  empleados?: Empleado;
  venta_producto?: VentaProducto[];
}

export interface Contabilidad {
  id: number;
  fecha: string;
  tipo_movimiento: 'ingreso' | 'egreso' | string;
  monto: number;
  referenciaId?: string | null;
  ventaId?: number | null;
  empleadoId?: number | null;
  empleados?: Empleado;
  ventas?: Venta;
}

export interface Cobranza {
  id: number;
  clienteId: number;
  fecha_ingreso: string;
  fecha_cobro: string;
  monto: number;
  metodo_pago: string;
  estado: 'activo' | 'cobrado' | 'pendiente' | 'vencido' | string;
  clientes?: Cliente;
}

export interface Rol {
  id: number;
  nombre: string;
  descripcion?: string | null;
  estado: EstadoGeneral | string;
}

export interface Permiso {
  id: number;
  nombre: string;
  descripcion?: string | null;
  estado: EstadoGeneral | string;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rolId: number;
  estado: EstadoGeneral | string;
  created_at?: string | null;
  roles?: Rol;
  clientes?: Cliente | null;
  empleados?: Empleado | null;
}

// Métricas de Dashboard
export interface DashboardKPIs {
  ventasDelMes: number;
  ventasTransacciones: number;
  ingresosDelMes: number;
  egresosDelMes: number;
  gananciaNeta: number;
  totalProductos: number;
  stockBajo: number;
  empleadosActivos: number;
  porCobrar: number;
}

export interface MonthlyFinanceData {
  mes: string;
  mesCorto: string;
  ingresos: number;
  egresos: number;
}

export interface TopProductoItem {
  posicion: number;
  nombre: string;
  unidades: number;
  total: number;
}

export interface VentaReciente {
  id: number;
  folio: string;
  clienteNombre: string;
  fecha: string;
  total: number;
  estado: 'completed' | 'pendiente' | 'anulada';
}
