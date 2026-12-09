/**
 * Políticas de la tienda que se muestran en la landing y en "Cómo comprar".
 * Ajusta estos textos a las condiciones reales de tu negocio: es el único lugar donde están.
 */
export const POLITICAS = {
  /** Días que tiene el cliente para cambiar una prenda desde que la recibe. */
  diasCambio: 30,
  condicionesCambio: [
    'La prenda debe estar sin usar, sin lavar y con sus etiquetas.',
    'Puedes cambiarla por otra talla, color o prenda.',
    'Escríbenos con tu número de pedido y te indicamos cómo enviarla.',
  ],
  envio: {
    cobertura: 'Hacemos envíos a todo el país.',
    // Sin tarifas fijas: el valor y el tiempo se confirman al coordinar la entrega.
    coordinacion:
      'Después de tu compra te contactamos para confirmar la dirección, el valor del envío y la fecha de entrega.',
  },
} as const;
