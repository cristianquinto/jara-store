import { test } from "node:test";
import assert from "node:assert/strict";
import { correoParaComprador, correoParaTienda, type PedidoParaAviso } from "../src/services/notificacionesService";

const pedido: PedidoParaAviso = {
  folio: "VTA-7",
  metodoPago: "efectivo",
  total: 89900,
  items: [{ nombre: "Camisa <script>alert(1)</script>", cantidad: 1, subtotal: 89900 }],
  cliente: {
    tipo_documento: "CC",
    numero_documento: "123456",
    nombres: 'Ana "<img src=x onerror=alert(1)>"',
    apellidos: "Pérez",
    email: "ana@example.com",
    telefono: "3000000000",
    direccion: "Calle 1 & 2",
    ciudad: "Cali",
    departamento: "Valle",
  },
};

test("los datos del formulario se escapan en los correos", () => {
  const html = correoParaComprador(pedido).html + correoParaTienda(pedido).html;
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("<img"), false);
  assert.ok(html.includes("Calle 1 &amp; 2"));
});

test("el asunto lleva el folio del pedido", () => {
  assert.match(correoParaComprador(pedido).subject, /VTA-7/);
  assert.match(correoParaTienda(pedido).subject, /VTA-7/);
});

test("el pago contra entrega no muestra instrucciones de transferencia", () => {
  assert.match(correoParaComprador(pedido).html, /efectivo al recibir/);
});
