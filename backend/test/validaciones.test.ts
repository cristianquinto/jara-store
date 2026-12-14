import { test } from "node:test";
import assert from "node:assert/strict";
import { clienteSchema, actualizarClienteSchema } from "../src/validations/clientesValidation";
import { empleadoSchema } from "../src/validations/empleadosValidation";
import { usuarioSchema, actualizarUsuarioSchema } from "../src/validations/usuariosValidation";
import { cambioContrasenaSchema, perfilSchema } from "../src/validations/miCuentaValidation";
import { categoriaSchema } from "../src/validations/categoriasValidation";
import { productoSchema } from "../src/validations/productosValidation";
import { rolSchema } from "../src/validations/rolesValidation";
import { ventaSchema, actualizarVentaSchema } from "../src/validations/ventasValidation";
import { pedidoTiendaSchema } from "../src/validations/tiendaValidation";

const cliente = {
  tipo_documento: "CC",
  numero_documento: "1000000001",
  nombres: "María José",
  apellidos: "O'Neill-Pérez",
  email: "maria@correo.com",
  telefono: "+57 300 000 0001",
  ciudad: "Bogotá, D.C.",
  departamento: "Cundinamarca",
};

const mensajes = (r: { success: boolean; error?: { issues: { message: string }[] } }) =>
  r.success ? [] : r.error!.issues.map((i) => i.message);

test("un cliente válido pasa y su estado por defecto es activo", () => {
  assert.equal(clienteSchema.parse(cliente).estado, "activo");
});

test("el número de documento se valida según el tipo", () => {
  assert.equal(clienteSchema.safeParse({ ...cliente, numero_documento: "AB12345" }).success, false);
  assert.equal(clienteSchema.safeParse({ ...cliente, tipo_documento: "PASAPORTE", numero_documento: "AB12345" }).success, true);
  assert.equal(clienteSchema.safeParse({ ...cliente, tipo_documento: "NIT", numero_documento: "12345678" }).success, false);
  assert.equal(clienteSchema.safeParse({ ...cliente, tipo_documento: "NIT", numero_documento: "900123456" }).success, true);
  assert.equal(clienteSchema.safeParse({ ...cliente, tipo_documento: "cedula" }).success, false);
});

test("al editar, la regla del documento solo se aplica si llegan tipo y número", () => {
  assert.equal(actualizarClienteSchema.safeParse({ numero_documento: "AB12345" }).success, true);
  assert.equal(actualizarClienteSchema.safeParse({ tipo_documento: "CC", numero_documento: "AB12345" }).success, false);
  assert.deepEqual(actualizarClienteSchema.parse({ telefono: "3001234567" }), { telefono: "3001234567" });
});

test("nombres y apellidos solo admiten letras, espacios, guiones y apóstrofes", () => {
  assert.equal(clienteSchema.safeParse({ ...cliente, nombres: "Juan2" }).success, false);
  assert.equal(perfilSchema.safeParse({ nombres: "Ana$", apellidos: "Ruiz", telefono: "3001234567" }).success, false);
});

test("ciudad y departamento vacíos se guardan como null; con símbolos se rechazan", () => {
  const r = clienteSchema.parse({ ...cliente, ciudad: "  ", departamento: "" });
  assert.equal(r.ciudad, null);
  assert.equal(r.departamento, null);
  assert.equal(clienteSchema.safeParse({ ...cliente, ciudad: "Cali#1" }).success, false);
});

test("teléfono con letras se rechaza", () => {
  assert.equal(clienteSchema.safeParse({ ...cliente, telefono: "300-ABC-1234" }).success, false);
});

test("empleados no aceptan NIT y solo estados activo/inactivo", () => {
  const empleado = { ...cliente, cargo: "Vendedor", salario: 1500000 };
  assert.equal(empleadoSchema.safeParse(empleado).success, true);
  assert.equal(empleadoSchema.safeParse({ ...empleado, tipo_documento: "NIT", numero_documento: "900123456" }).success, false);
  assert.equal(empleadoSchema.safeParse({ ...empleado, estado: "vacaciones" }).success, false);
});

test("la contraseña exige 8 caracteres, mayúscula, número y carácter especial", () => {
  const base = { nombre: "Ana Ruiz", email: "ana@correo.com", rolId: 1 };
  assert.deepEqual(mensajes(usuarioSchema.safeParse({ ...base, contrase_a: "password123" })), [
    "La contraseña debe contener al menos una letra mayúscula",
    "La contraseña debe contener al menos un carácter especial (!@#$%...)",
  ]);
  assert.equal(usuarioSchema.safeParse({ ...base, contrase_a: "Clave#2026" }).success, true);
  assert.equal(actualizarUsuarioSchema.safeParse({ contrase_a: "corta" }).success, false);
  assert.equal(cambioContrasenaSchema.safeParse({ actual: "x", nueva: "sinmayus1!" }).success, false);
});

test("categoría: máximo 2 números y 1 carácter especial en el nombre", () => {
  assert.equal(categoriaSchema.safeParse({ nombre: "Camisas 2026" }).success, false);
  assert.equal(categoriaSchema.safeParse({ nombre: "Camisas (hombre)" }).success, false);
  assert.equal(categoriaSchema.safeParse({ nombre: "Camisas-hombre" }).success, true);
  assert.equal(categoriaSchema.safeParse({ nombre: "Camisas", descripcion: "Oferta <b>" }).success, false);
  assert.equal(categoriaSchema.safeParse({ nombre: "Camisas", descripcion: "¡100% algodón!" }).success, true);
});

test("producto: referencia, precio máximo e imagen solo http(s)", () => {
  const producto = { nombreProducto: "Jean slim azul clásico", referencia: "JN-001", categoriaId: 1, precio: 129900 };
  assert.equal(productoSchema.safeParse(producto).success, true);
  assert.equal(productoSchema.safeParse({ ...producto, referencia: "JN 001" }).success, false);
  assert.equal(productoSchema.safeParse({ ...producto, precio: 100_000_000 }).success, false);
  assert.equal(productoSchema.safeParse({ ...producto, imagenUrl: "javascript:alert(1)" }).success, false);
  assert.equal(productoSchema.safeParse({ ...producto, imagenUrl: "no es una url" }).success, false);
  assert.equal(productoSchema.parse({ ...producto, imagenUrl: "" }).imagenUrl, null);
  assert.equal(
    productoSchema.safeParse({ ...producto, imagenUrl: "https://images.unsplash.com/photo-1?w=800" }).success,
    true
  );
});

test("rol: no más de 2 números o caracteres especiales", () => {
  assert.equal(rolSchema.safeParse({ nombre: "Bodega-2" }).success, true);
  assert.equal(rolSchema.safeParse({ nombre: "Bodega-123" }).success, false);
  assert.equal(rolSchema.safeParse({ nombre: "Rol@" }).success, false);
});

test("venta: al menos un producto, precios mayores a 0 y valores de catálogo", () => {
  const venta = { empleadoId: 1, clientesId: 1, productos: [{ productoId: 1, cantidad: 2 }] };
  assert.equal(ventaSchema.safeParse(venta).success, true);
  assert.equal(ventaSchema.safeParse({ ...venta, productos: [] }).success, false);
  assert.equal(ventaSchema.safeParse({ ...venta, productos: [{ productoId: 1, precioUnitario: 0 }] }).success, false);
  assert.equal(ventaSchema.safeParse({ ...venta, metodoPago: "bitcoin" }).success, false);
  assert.equal(actualizarVentaSchema.safeParse({ estado: "cerrada" }).success, false);
});

test("checkout de la tienda: documento según tipo y ciudad sin símbolos", () => {
  const pedido = {
    cliente: { ...cliente, direccion: "Calle 1 # 2-3" },
    metodoPago: "efectivo",
    items: [{ productoId: 1, cantidad: 1 }],
  };
  assert.equal(pedidoTiendaSchema.safeParse(pedido).success, true);
  assert.equal(pedidoTiendaSchema.safeParse({ ...pedido, cliente: { ...pedido.cliente, numero_documento: "AB12345" } }).success, false);
  assert.equal(pedidoTiendaSchema.safeParse({ ...pedido, cliente: { ...pedido.cliente, ciudad: "Cali@" } }).success, false);
});
