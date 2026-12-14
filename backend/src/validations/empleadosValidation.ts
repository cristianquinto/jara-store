import { z } from "zod";
import { parcialSinDefaults } from "./parcial";
import {
  TIPOS_DOCUMENTO_EMPLEADO,
  estadoRegistro,
  lugarOpcional,
  nombrePersona,
  numeroDocumento,
  revisarDocumentoPorTipo,
  telefono,
} from "./comunes";

const camposEmpleado = z.object({
  tipo_documento: z.enum(TIPOS_DOCUMENTO_EMPLEADO, {
    message: `Tipo de documento inválido. Use: ${TIPOS_DOCUMENTO_EMPLEADO.join(", ")}`,
  }),
  numero_documento: numeroDocumento,
  nombres: nombrePersona("Nombres"),
  apellidos: nombrePersona("Apellidos"),
  email: z.string().trim().email("Correo electrónico inválido").max(100),
  cargo: z.string().trim().min(2, "Cargo requerido").max(30, "Máximo 30 caracteres"),
  salario: z.coerce.number().positive("El salario debe ser mayor que 0"),
  telefono,
  direccion: z.string().max(200, "Máximo 200 caracteres").optional().nullable(),
  ciudad: lugarOpcional(50, "Ciudad"),
  departamento: lugarOpcional(50, "Departamento"),
  estado: estadoRegistro.optional().default("activo"),
});

// parcialSinDefaults parte de la forma del objeto: por eso la regla del documento se añade a cada esquema.
export const empleadoSchema = camposEmpleado.superRefine(revisarDocumentoPorTipo);
export const actualizarEmpleadoSchema = parcialSinDefaults(camposEmpleado).superRefine(revisarDocumentoPorTipo);

export type CrearEmpleadoDTO = z.infer<typeof empleadoSchema>;
export type ActualizarEmpleadoDTO = z.infer<typeof actualizarEmpleadoSchema>;
