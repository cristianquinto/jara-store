import { useEffect, useState } from 'react';
import { tiendaService } from '../services/tiendaService';
import type { InfoTienda } from '../types/tienda';

// Una sola consulta por visita: el navbar, el pie de página y las páginas comparten el resultado.
let pedido: Promise<InfoTienda> | null = null;

/** Datos públicos de la tienda (contacto, horario...). Devuelve null mientras carga. */
export function useInfoTienda(): InfoTienda | null {
  const [info, setInfo] = useState<InfoTienda | null>(null);

  useEffect(() => {
    let vigente = true;
    pedido ??= tiendaService.getInfo();
    pedido.then((datos) => {
      if (vigente) setInfo(datos);
    });
    return () => {
      vigente = false;
    };
  }, []);

  return info;
}

/** Enlace de WhatsApp con un mensaje inicial opcional. */
export const enlaceWhatsapp = (numero: string, texto?: string) =>
  `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
