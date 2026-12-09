import "dotenv/config";
import type { SignOptions } from "jsonwebtoken";

const VALORES_DE_EJEMPLO = [
  "una_clave_larga_y_secreta_que_solo_tu_conozcas",
  "cambia-esto-por-un-valor-aleatorio-de-al-menos-32-caracteres",
];

const secreto = process.env.JWT_SECRET?.trim();

// Sin un secreto propio, cualquiera que lea el código podría firmar tokens de Admin.
if (!secreto || VALORES_DE_EJEMPLO.includes(secreto) || secreto.length < 32) {
  throw new Error(
    "JWT_SECRET no está configurado o es inseguro. Define en backend/.env un valor aleatorio de al menos 32 caracteres " +
      "(por ejemplo, el resultado de: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\")."
  );
}

export const JWT_SECRET: string = secreto;
export const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN?.trim() || "8h") as SignOptions["expiresIn"];
