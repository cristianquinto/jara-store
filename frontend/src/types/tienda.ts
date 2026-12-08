export interface ProductoTienda {
  id: number;
  nombre: string;
  descripcion?: string | null;
  categoria: string;
  precio: number;
  stock: number;
  imagen: string | null;
  etiqueta?: string;
  /** 'api' = viene de la base de datos; 'demo' = producto de muestra (sin backend). */
  origen: 'api' | 'demo';
}

export interface ItemCarrito {
  /** Identificador único en el carrito: `${origen}-${id}` */
  clave: string;
  productoId: number;
  origen: ProductoTienda['origen'];
  nombre: string;
  precio: number;
  imagen: string | null;
  stock: number;
  cantidad: number;
}

export type MetodoPagoTienda = 'efectivo' | 'transferencia';

export interface DatosComprador {
  tipo_documento: 'CC' | 'CE' | 'NIT' | 'PASAPORTE';
  numero_documento: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion: string;
  ciudad: string;
  departamento: string;
}

export interface PedidoTiendaPayload {
  cliente: DatosComprador;
  metodoPago: MetodoPagoTienda;
  items: { productoId: number; cantidad: number }[];
}

export interface PedidoTiendaRespuesta {
  ventaId: number;
  folio: string;
  estado: string;
  metodoPago: MetodoPagoTienda;
  total: number;
  items: { productoId: number; nombre: string; cantidad: number; precioUnitario: number; subtotal: number }[];
  cliente: { nombres: string; email: string };
  /** Solo si el pago es por transferencia y la tienda configuró sus datos bancarios. */
  datosTransferencia?: DatosTransferencia;
  /** Número de WhatsApp de la tienda (solo dígitos, formato internacional), si está configurado. */
  whatsappTienda?: string;
}

export interface DatosTransferencia {
  banco: string;
  tipoCuenta?: string;
  numeroCuenta: string;
  titular: string;
  documento?: string;
}

/** Datos públicos de la tienda (GET /tienda/info). Los campos vacíos no se muestran. */
export interface InfoTienda {
  nombre: string;
  whatsapp?: string;
  email?: string;
  telefono?: string;
  ciudad?: string;
  horario?: string;
  /** false si el backend no tiene correo configurado: el formulario de contacto no puede enviar. */
  contactoDisponible: boolean;
}
