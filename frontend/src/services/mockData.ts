import {
  Categoria,
  Producto,
  Inventario,
  Cliente,
  Empleado,
  Venta,
  Contabilidad,
  Cobranza,
  Rol,
  Usuario,
  DashboardKPIs,
  MonthlyFinanceData,
  TopProductoItem,
  VentaReciente,
} from '../types';

export const initialCategorias: Categoria[] = [
  { id: 1, nombre: 'Tecnología', descripcion: 'Equipos y periféricos', estado: 'activo' },
  { id: 2, nombre: 'Accesorios', descripcion: 'Cables, fundas y cargadores', estado: 'activo' },
  { id: 3, nombre: 'Servicios', descripcion: 'Soporte y consultoría', estado: 'activo' },
];

export const initialProductos: Producto[] = [
  {
    id: 1,
    nombreProducto: 'dcas',
    referencia: 'REF-DCAS-01',
    categoriaId: 1,
    descripcion: 'Dispositivo multifuncional de conectividad avanzada',
    precio: 11.00,
    stock: 1,
    estado: 'activo',
    imagenUrl: null,
    categorias: initialCategorias[0],
  },
  {
    id: 2,
    nombreProducto: 'Adaptador USB-C Pro',
    referencia: 'REF-USB-C02',
    categoriaId: 2,
    descripcion: 'Concentrador multipuerto HDMI y Ethernet',
    precio: 25.50,
    stock: 14,
    estado: 'activo',
    imagenUrl: null,
    categorias: initialCategorias[1],
  },
  {
    id: 3,
    nombreProducto: 'Teclado Mecánico Slim',
    referencia: 'REF-KB-90',
    categoriaId: 1,
    descripcion: 'Interruptores silenciosos con retroiluminación',
    precio: 45.00,
    stock: 8,
    estado: 'activo',
    imagenUrl: null,
    categorias: initialCategorias[0],
  },
];

export const initialInventarios: Inventario[] = [
  {
    id: 1,
    productoId: 1,
    estado: 'activo',
    precio_compra: 8.50,
    precio_venta: 11.00,
    cantidad: 1,
    productos: initialProductos[0],
  },
  {
    id: 2,
    productoId: 2,
    estado: 'activo',
    precio_compra: 16.00,
    precio_venta: 25.50,
    cantidad: 14,
    productos: initialProductos[1],
  },
  {
    id: 3,
    productoId: 3,
    estado: 'activo',
    precio_compra: 30.00,
    precio_venta: 45.00,
    cantidad: 8,
    productos: initialProductos[2],
  },
];

export const initialClientes: Cliente[] = [
  {
    id: 1,
    tipo_documento: 'CC',
    numero_documento: '1098765432',
    nombres: 'Cliente',
    apellidos: 'General N/A',
    email: 'cliente.mostrador@gescom.com',
    telefono: '+57 300 123 4567',
    direccion: 'Av. Principal #45-12',
    ciudad: 'Bogotá',
    departamento: 'Cundinamarca',
    estado: 'activo',
  },
  {
    id: 2,
    tipo_documento: 'NIT',
    numero_documento: '900123456-1',
    nombres: 'Inversiones Globales',
    apellidos: 'S.A.S.',
    email: 'contacto@inversionesglobales.com',
    telefono: '+57 315 987 6543',
    direccion: 'Carrera 7 #120-40',
    ciudad: 'Medellín',
    departamento: 'Antioquia',
    estado: 'activo',
  },
];

export const initialEmpleados: Empleado[] = [
  {
    id: 1,
    tipo_documento: 'CC',
    numero_documento: '1020304050',
    nombres: 'Carlos',
    apellidos: 'Admin GesCom',
    email: 'admin@gescom.com',
    cargo: 'Gerente General',
    salario: 3500.00,
    telefono: '+57 310 555 1234',
    direccion: 'Calle 100 #15-30',
    ciudad: 'Bogotá',
    departamento: 'Cundinamarca',
    estado: 'activo',
  },
  {
    id: 2,
    tipo_documento: 'CC',
    numero_documento: '1030405060',
    nombres: 'Ana María',
    apellidos: 'Torres',
    email: 'ana.torres@gescom.com',
    cargo: 'Especialista en Ventas',
    salario: 1800.00,
    telefono: '+57 312 444 8899',
    direccion: 'Calle 72 #9-50',
    ciudad: 'Bogotá',
    departamento: 'Cundinamarca',
    estado: 'activo',
  },
];

export const initialVentas: Venta[] = [
  {
    id: 1,
    folio: 'VTA-20260914-9516',
    empleadoId: 1,
    clientesId: 1,
    fecha: '2026-09-14T10:30:00.000Z',
    metodoPago: 'efectivo',
    tipoVenta: 'detal',
    total: 12.76,
    estado: 'completed',
    clientes: initialClientes[0],
    empleados: initialEmpleados[0],
    venta_producto: [
      {
        id: 1,
        ventaId: 1,
        productoId: 1,
        cantidad: 1,
        precioUnitario: 11.00,
        subtotal: 11.00,
        productos: initialProductos[0],
      },
    ],
  },
];

export const initialContabilidad: Contabilidad[] = [
  {
    id: 1,
    fecha: '2026-09-14',
    tipo_movimiento: 'ingreso',
    monto: 12.76,
    referenciaId: 'VTA-20260914-9516',
    ventaId: 1,
    empleadoId: 1,
    empleados: initialEmpleados[0],
    ventas: initialVentas[0],
  },
];

export const initialCobranzas: Cobranza[] = [
  {
    id: 1,
    clienteId: 2,
    fecha_ingreso: '2026-09-01',
    fecha_cobro: '2026-09-30',
    monto: 0.00,
    metodo_pago: 'transferencia',
    estado: 'activo',
    clientes: initialClientes[1],
  },
];

export const initialRoles: Rol[] = [
  { id: 1, nombre: 'Admin', descripcion: 'Acceso total y configuración del sistema', estado: 'activo' },
  { id: 2, nombre: 'Cliente', descripcion: 'Visualización de catálogo y compras propias', estado: 'activo' },
  { id: 3, nombre: 'Ventas', descripcion: 'Gestión comercial e inventario', estado: 'activo' },
];

export const initialUsuarios: Usuario[] = [
  {
    id: 1,
    nombre: 'Administrador GesCom',
    email: 'admin@gescom.com',
    rolId: 1,
    estado: 'activo',
    created_at: '2026-01-15T08:00:00.000Z',
    roles: initialRoles[0],
  },
  {
    id: 2,
    nombre: 'Cliente Portal',
    email: 'cliente@gescom.com',
    rolId: 2,
    estado: 'activo',
    created_at: '2026-02-10T12:00:00.000Z',
    roles: initialRoles[1],
  },
];

// Snapshot del Dashboard exactamente igual a la imagen adjunta
export const dashboardKPIsSnapshot: DashboardKPIs = {
  ventasDelMes: 12.76,
  ventasTransacciones: 1,
  ingresosDelMes: 12.76,
  egresosDelMes: 0.00,
  gananciaNeta: 12.76,
  totalProductos: 1,
  stockBajo: 0,
  empleadosActivos: 1,
  porCobrar: 0.00,
};

export const monthlyFinanceChartData: MonthlyFinanceData[] = [
  { mes: 'Abril', mesCorto: 'Abr', ingresos: 0, egresos: 0 },
  { mes: 'Mayo', mesCorto: 'May', ingresos: 0, egresos: 0 },
  { mes: 'Junio', mesCorto: 'Jun', ingresos: 0, egresos: 0 },
  { mes: 'Julio', mesCorto: 'Jul', ingresos: 0, egresos: 0 },
  { mes: 'Agosto', mesCorto: 'Ago', ingresos: 0, egresos: 0 },
  { mes: 'Septiembre', mesCorto: 'Sep', ingresos: 12.76, egresos: 0 },
];

export const topProductosList: TopProductoItem[] = [
  {
    posicion: 1,
    nombre: 'dcas',
    unidades: 1,
    total: 11.00,
  },
];

export const ventasRecientesList: VentaReciente[] = [
  {
    id: 1,
    folio: 'VTA-20260914-9516',
    clienteNombre: 'N/A',
    fecha: '14 sep 2026',
    total: 12.76,
    estado: 'completed',
  },
];
