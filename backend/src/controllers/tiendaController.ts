import { Request, Response } from "express";
import { pedidoTiendaSchema } from "../validations/tiendaValidation";
import { crearPedidoTiendaService, PedidoTiendaError } from "../services/tiendaService";
import { avisarPedidoNuevo, contactoDisponible } from "../services/notificacionesService";
import {
  CIUDAD_TIENDA,
  DATOS_TRANSFERENCIA,
  EMAIL_CONTACTO,
  HORARIO_TIENDA,
  NOMBRE_TIENDA,
  TELEFONO_TIENDA,
  WHATSAPP_TIENDA,
} from "../config/tienda";

export const crearPedidoTienda = async (req: Request, res: Response) => {
  const resultado = pedidoTiendaSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Revisa los datos del pedido", errores: resultado.error.issues });
  }

  try {
    const pedido = await crearPedidoTiendaService(resultado.data);

    // Los correos salen después de guardar el pedido y sin hacer esperar al comprador.
    void avisarPedidoNuevo({ ...pedido, cliente: resultado.data.cliente });

    res.status(201).json({
      ...pedido,
      datosTransferencia: pedido.metodoPago === "transferencia" ? DATOS_TRANSFERENCIA : undefined,
      whatsappTienda: WHATSAPP_TIENDA,
    });
  } catch (error: any) {
    if (error instanceof PedidoTiendaError) {
      return res.status(error.status).json({ mensaje: error.message });
    }
    console.error(error);
    if (error?.code === "P2002") {
      return res.status(409).json({ mensaje: "Ya existe un registro con ese documento o correo." });
    }
    res.status(500).json({ mensaje: "No pudimos registrar tu pedido. Intenta de nuevo en unos minutos." });
  }
};

// Datos públicos de la tienda para las páginas de contacto y ayuda (GET /tienda/info).
export const getInfoTienda = (_req: Request, res: Response) => {
  res.json({
    nombre: NOMBRE_TIENDA,
    whatsapp: WHATSAPP_TIENDA,
    email: EMAIL_CONTACTO,
    telefono: TELEFONO_TIENDA,
    ciudad: CIUDAD_TIENDA,
    horario: HORARIO_TIENDA,
    contactoDisponible: contactoDisponible(),
  });
};
