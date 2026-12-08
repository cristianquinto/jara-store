import { test } from "node:test";
import assert from "node:assert/strict";
import type { NextFunction, Request, Response } from "express";
import { lecturaLibreEscrituraAdmin, soloAdmin } from "../src/middlewares/rolesMiddleware";

// Ejecuta un middleware y devuelve el código HTTP con el que respondió (200 si dejó pasar).
function ejecutar(
  middleware: (req: Request, res: Response, next: NextFunction) => unknown,
  method: string,
  rol?: string
) {
  let status = 200;
  const req = { method, usuarios: rol === undefined ? undefined : { id: 1, email: "", nombre: "", rolId: 1, rol } } as Request;
  const res = {
    status(code: number) {
      status = code;
      return this;
    },
    json() {
      return this;
    },
  } as unknown as Response;
  middleware(req, res, () => {});
  return status;
}

test("soloAdmin deja pasar al Admin sin importar mayúsculas", () => {
  assert.equal(ejecutar(soloAdmin, "GET", "Admin"), 200);
  assert.equal(ejecutar(soloAdmin, "DELETE", "admin"), 200);
});

test("soloAdmin bloquea a Cliente, a otros roles y a quien no tiene sesión", () => {
  assert.equal(ejecutar(soloAdmin, "GET", "Cliente"), 403);
  assert.equal(ejecutar(soloAdmin, "GET", "Vendedor"), 403);
  assert.equal(ejecutar(soloAdmin, "GET", ""), 403);
  assert.equal(ejecutar(soloAdmin, "GET"), 403);
});

test("en el catálogo un Cliente puede consultar pero no modificar", () => {
  assert.equal(ejecutar(lecturaLibreEscrituraAdmin, "GET", "Cliente"), 200);
  for (const metodo of ["POST", "PUT", "PATCH", "DELETE"]) {
    assert.equal(ejecutar(lecturaLibreEscrituraAdmin, metodo, "Cliente"), 403, metodo);
    assert.equal(ejecutar(lecturaLibreEscrituraAdmin, metodo, "Admin"), 200, metodo);
  }
});
