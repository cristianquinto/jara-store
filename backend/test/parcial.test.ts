import { test } from "node:test";
import assert from "node:assert/strict";
import { actualizarVentaSchema, ventaSchema } from "../src/validations/ventasValidation";
import { actualizarProductoSchema } from "../src/validations/productosValidation";
import { actualizarUsuarioSchema } from "../src/validations/usuariosValidation";

test("al crear una venta se aplican los valores por defecto", () => {
  const venta = ventaSchema.parse({ empleadoId: 1, clientesId: 1, productos: [{ productoId: 1 }] });
  assert.equal(venta.estado, "activa");
  assert.equal(venta.total, 0);
});

test("editar solo el estado de una venta no rellena total ni método de pago", () => {
  const cambios = actualizarVentaSchema.parse({ estado: "anulada" });
  assert.deepEqual(cambios, { estado: "anulada" });
});

test("editar la descripción de un producto no toca el stock", () => {
  const cambios = actualizarProductoSchema.parse({ descripcion: "Nueva" });
  assert.equal("stock" in cambios, false);
  assert.equal("estado" in cambios, false);
});

test("las ediciones siguen validando los campos que sí llegan", () => {
  assert.equal(actualizarVentaSchema.safeParse({ total: -5 }).success, false);
});

test("al editar un usuario, una contraseña vacía significa no cambiarla", () => {
  // Prisma ignora los campos undefined en un update: la contraseña guardada no cambia.
  assert.equal(actualizarUsuarioSchema.parse({ nombre: "Ana María", contrase_a: "" }).contrase_a, undefined);
  assert.equal(actualizarUsuarioSchema.safeParse({ contrase_a: "123" }).success, false);
});
