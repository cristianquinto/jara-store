import { z } from 'zod';

/**
 * Reglas de formulario compartidas. Son las mismas del backend (backend/src/validations/comunes.ts):
 * si cambias una, cambia la otra.
 */

const REGEX_NOMBRE_PERSONA = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/;
const REGEX_LUGAR = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'.,-]+$/;
const REGEX_TELEFONO = /^[0-9+()\s-]{7,17}$/;
const REGEX_DESCRIPCION = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s\-.,();:'"!?¿¡%/]*$/;
const REGEX_ESPECIAL_CONTRASENA = /[!@#$%^&*()\-_=+[\]{};':",.<>?/\\|`~]/;

export const PRECIO_MAXIMO = 99_999_999.99;

export const nombrePersona = (campo = 'Este campo') =>
  z
    .string()
    .trim()
    .min(2, 'Escribe al menos 2 caracteres')
    .max(30, 'Máximo 30 caracteres')
    .regex(REGEX_NOMBRE_PERSONA, `${campo}: solo letras, espacios, guiones y apóstrofes`);

export const telefono = z
  .string()
  .trim()
  .regex(REGEX_TELEFONO, 'Teléfono inválido: entre 7 y 17 dígitos (puede llevar +, espacios, guiones o paréntesis)');

/** Ciudad o departamento obligatorio. */
export const lugar = (campo: string, max = 50) =>
  z
    .string()
    .trim()
    .min(2, `${campo}: mínimo 2 caracteres`)
    .max(max, `Máximo ${max} caracteres`)
    .regex(REGEX_LUGAR, `${campo}: solo letras, espacios, puntos, comas y guiones`);

/** Ciudad o departamento que puede quedar vacío. */
export const lugarOpcional = (campo: string, max = 50) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .refine((v) => v === '' || v.length >= 2, `${campo}: mínimo 2 caracteres`)
    .refine((v) => v === '' || REGEX_LUGAR.test(v), `${campo}: solo letras, espacios, puntos, comas y guiones`)
    .optional();

export const descripcion = (max = 255) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .regex(REGEX_DESCRIPCION, 'La descripción contiene caracteres no permitidos ($, @, #, *, <, >, etc.)')
    .optional();

export const contrasenaSegura = z
  .string()
  .min(8, 'Usa al menos 8 caracteres')
  .max(72, 'Máximo 72 caracteres')
  .regex(/[A-Z]/, 'Incluye al menos una letra mayúscula')
  .regex(/[0-9]/, 'Incluye al menos un número')
  .regex(REGEX_ESPECIAL_CONTRASENA, 'Incluye al menos un carácter especial (!@#$%...)');

export const AYUDA_CONTRASENA = 'Mínimo 8 caracteres, con una mayúscula, un número y un carácter especial.';

export const numeroDocumento = z
  .string()
  .trim()
  .min(5, 'Entre 5 y 10 caracteres')
  .max(10, 'Entre 5 y 10 caracteres');

/** Formato del número según el tipo de documento (para usar con .superRefine). */
export function revisarDocumentoPorTipo(
  datos: { tipo_documento?: string; numero_documento?: string },
  ctx: z.RefinementCtx
) {
  const { tipo_documento: tipo, numero_documento: numero } = datos;
  if (!tipo || !numero) return;
  const doc = numero.trim();
  let mensaje: string | null = null;
  if ((tipo === 'CC' || tipo === 'CE') && !/^\d+$/.test(doc)) {
    mensaje = 'Para cédula y cédula de extranjería el número solo puede contener dígitos';
  } else if (tipo === 'NIT' && !/^\d{9,10}$/.test(doc)) {
    mensaje = 'El NIT debe tener 9 o 10 dígitos, sin puntos ni guion';
  } else if (tipo === 'PASAPORTE' && !/^[a-zA-Z0-9]+$/.test(doc)) {
    mensaje = 'El pasaporte solo puede contener letras y números';
  }
  if (mensaje) ctx.addIssue({ code: 'custom', message: mensaje, path: ['numero_documento'] });
}
