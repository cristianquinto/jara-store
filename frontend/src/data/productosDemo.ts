import type { ProductoTienda } from '../types/tienda';

export const unsplash = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Productos de muestra: se usan cuando el backend no responde o aún no hay productos cargados. */
export const productosDemo: ProductoTienda[] = [
  { id: 1, nombre: 'Camisa oversize blanca', categoria: 'Camisas', precio: 89900, stock: 12, imagen: unsplash('1521572163474-6864f9cf17ab'), etiqueta: 'Nuevo', origen: 'demo' },
  { id: 2, nombre: 'Jean slim azul clásico', categoria: 'Pantalones', precio: 129900, stock: 8, imagen: unsplash('1542272604-787c3835535d'), origen: 'demo' },
  { id: 3, nombre: 'Chaqueta de cuero negra', categoria: 'Chaquetas', precio: 249900, stock: 4, imagen: unsplash('1551028719-00167b16eac5'), etiqueta: 'Top ventas', origen: 'demo' },
  { id: 4, nombre: 'Hoodie básico gris', categoria: 'Buzos', precio: 109900, stock: 15, imagen: unsplash('1556821840-3a63f95609a7'), origen: 'demo' },
  { id: 5, nombre: 'Vestido floral de verano', categoria: 'Vestidos', precio: 159900, stock: 6, imagen: unsplash('1595777457583-95e059d581b8'), etiqueta: 'Nuevo', origen: 'demo' },
  { id: 6, nombre: 'Tenis urbanos blancos', categoria: 'Calzado', precio: 199900, stock: 10, imagen: unsplash('1549298916-b41d501d3772'), origen: 'demo' },
  { id: 7, nombre: 'Chaqueta denim', categoria: 'Chaquetas', precio: 179900, stock: 5, imagen: unsplash('1591047139829-d91aecb6caea'), origen: 'demo' },
  { id: 8, nombre: 'Camisa a cuadros', categoria: 'Camisas', precio: 99900, stock: 9, imagen: unsplash('1596755094514-f87e34085b2c'), origen: 'demo' },
];
