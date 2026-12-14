import { z } from "zod";

// Mensajes por defecto de zod en español (los que no tienen texto propio, p. ej. un campo que falta).
z.config(z.locales.es());

/**
 * Reglas compartidas por varios módulos (clientes, empleados, tienda, Mi cuenta, catálogos).
 * Mantenerlas en un solo sitio evita que el mismo dato se valide distinto según la pantalla.
 * El frontend repite estas reglas en frontend/src/validations/reglas.ts: si cambias una, cambia la otra.
 */

export const TIPOS_DOCUMENTO = ["CC", "CE", "NIT", "PASAPORTE"] as const;
export const TIPOS_DOCUMENTO_EMPLEADO = ["CC", "CE", "PASAPORTE"] as const;

export const ESTADOS_REGISTRO = ["activo", "inactivo"] as const;
export const estadoRegistro = z.enum(ESTADOS_REGISTRO, { message: 'El estado solo puede ser "activo" o "inactivo"' });

// Letras (con tildes, ñ y ü), espacios, guiones y apóstrofes.
const REGEX_NOMBRE_PERSONA = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/;
// Lo mismo más punto y coma, para nombres como "Bogotá, D.C.".
const REGEX_LUGAR = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'.,-]+$/;
export const REGEX_TELEFONO = /^[0-9+()\s-]{7,17}$/;
// Texto libre de descripciones: bloquea $, @, #, *, <, >, {, }, etc.
const REGEX_DESCRIPCION = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s\-.,();:'"!?¿¡%/]*$/;
const REGEX_ESPECIAL_CONTRASENA = /[!@#$%^&*()\-_=+[\]{};':",.<>?/\\|`~]/;

/** Precio máximo que admite una columna Decimal(10, 2). */
export const PRECIO_MAXIMO = 99_999_999.99;

export const nombrePersona = (campo: string) =>
  z
    .string()
    .trim()
    .min(2, `${campo}: mínimo 2 caracteres`)
    .max(30, `${campo}: máximo 30 caracteres`)
    .regex(REGEX_NOMBRE_PERSONA, `${campo}: solo letras, espacios, guiones y apóstrofes`);

export const telefono = z.string().trim().regex(REGEX_TELEFONO, "Teléfono inválido: entre 7 y 17 dígitos (puede llevar +, espacios, guiones o paréntesis)");

const lugar = (max: number, campo: string) =>
  z
    .string()
    .trim()
    .min(2, `${campo}: mínimo 2 caracteres`)
    .max(max, `${campo}: máximo ${max} caracteres`)
    .regex(REGEX_LUGAR, `${campo}: solo letras, espacios, puntos, comas y guiones`);

/** Ciudad o departamento obligatorio (checkout). */
export const lugarRequerido = lugar;

/** Ciudad o departamento opcional: un texto vacío se guarda como null. */
export const lugarOpcional = (max: number, campo: string) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), lugar(max, campo).nullable().optional());

export const descripcion = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `La descripción no puede superar ${max} caracteres`)
    .regex(REGEX_DESCRIPCION, "La descripción contiene caracteres no permitidos ($, @, #, *, <, >, etc.)")
    .optional()
    .nullable();

/** Mínimo 8 caracteres, una mayúscula, un número y un carácter especial. Máximo 72 (límite de bcrypt). */
export const contrasenaSegura = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(72, "Máximo 72 caracteres")
  .regex(/[A-Z]/, "La contraseña debe contener al menos una letra mayúscula")
  .regex(/[0-9]/, "La contraseña debe contener al menos un número")
  .regex(REGEX_ESPECIAL_CONTRASENA, "La contraseña debe contener al menos un carácter especial (!@#$%...)");

export const numeroDocumento = z
  .string()
  .trim()
  .min(5, "El número de documento debe tener entre 5 y 10 caracteres")
  .max(10, "El número de documento debe tener entre 5 y 10 caracteres");

/**
 * Formato del número según el tipo de documento. Solo se revisa cuando llegan los dos campos
 * (al editar puede llegar uno solo).
 */
export function revisarDocumentoPorTipo(
  datos: { tipo_documento?: string | null; numero_documento?: string | null },
  ctx: z.RefinementCtx
) {
  const { tipo_documento: tipo, numero_documento: numero } = datos;
  if (!tipo || !numero) return;
  const doc = numero.trim();
  let mensaje: string | null = null;
  if ((tipo === "CC" || tipo === "CE") && !/^\d+$/.test(doc)) {
    mensaje = "Para cédula y cédula de extranjería el número solo puede contener dígitos";
  } else if (tipo === "NIT" && !/^\d{9,10}$/.test(doc)) {
    mensaje = "El NIT debe tener 9 o 10 dígitos, sin puntos ni guion";
  } else if (tipo === "PASAPORTE" && !/^[a-zA-Z0-9]+$/.test(doc)) {
    mensaje = "El número de pasaporte solo puede contener letras y números";
  }
  if (mensaje) ctx.addIssue({ code: "custom", message: mensaje, path: ["numero_documento"] });
}
