import { test } from "node:test";
import assert from "node:assert/strict";
import type { NextFunction, Request, Response } from "express";
import { personalEliminaAdmin, soloAdmin, soloPersonal } from "../src/middlewares/rolesMiddleware";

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

test("soloAdmin bloquea al Empleado", () => {
  assert.equal(ejecutar(soloAdmin, "GET", "Empleado"), 403);
});

test("soloPersonal deja pasar a Admin y Empleado, y bloquea a Cliente", () => {
  assert.equal(ejecutar(soloPersonal, "GET", "Admin"), 200);
  assert.equal(ejecutar(soloPersonal, "GET", "empleado"), 200);
  assert.equal(ejecutar(soloPersonal, "GET", "Cliente"), 403);
  assert.equal(ejecutar(soloPersonal, "GET"), 403);
});

test("módulos operativos: el Cliente no entra ni a consultar", () => {
  for (const metodo of ["GET", "POST", "PUT", "PATCH", "DELETE"]) {
    assert.equal(ejecutar(personalEliminaAdmin, metodo, "Cliente"), 403, metodo);
  }
});

test("módulos operativos: el Empleado consulta, crea y edita pero no elimina", () => {
  for (const metodo of ["GET", "POST", "PUT", "PATCH"]) {
    assert.equal(ejecutar(personalEliminaAdmin, metodo, "Empleado"), 200, metodo);
  }
  assert.equal(ejecutar(personalEliminaAdmin, "DELETE", "Empleado"), 403);
});

test("módulos operativos: el Admin puede todo", () => {
  for (const metodo of ["GET", "POST", "PUT", "PATCH", "DELETE"]) {
    assert.equal(ejecutar(personalEliminaAdmin, metodo, "Admin"), 200, metodo);
  }
});
