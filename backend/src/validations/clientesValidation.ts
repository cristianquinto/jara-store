import { z } from "zod";
import { parcialSinDefaults } from "./parcial";
import {
  TIPOS_DOCUMENTO,
  estadoRegistro,
  lugarOpcional,
  nombrePersona,
  numeroDocumento,
  revisarDocumentoPorTipo,
  telefono,
} from "./comunes";

const camposCliente = z.object({
  tipo_documento: z.enum(TIPOS_DOCUMENTO, { message: `Tipo de documento inválido. Use: ${TIPOS_DOCUMENTO.join(", ")}` }),
  numero_documento: numeroDocumento,
  nombres: nombrePersona("Nombres"),
  apellidos: nombrePersona("Apellidos"),
  email: z.string().trim().email("Correo electrónico inválido").max(100),
  telefono,
  direccion: z.string().max(200, "Máximo 200 caracteres").optional().nullable(),
  ciudad: lugarOpcional(50, "Ciudad"),
  departamento: lugarOpcional(50, "Departamento"),
  estado: estadoRegistro.optional().default("activo"),
});

// parcialSinDefaults parte de la forma del objeto: por eso la regla del documento se añade a cada esquema.
export const clienteSchema = camposCliente.superRefine(revisarDocumentoPorTipo);
export const actualizarClienteSchema = parcialSinDefaults(camposCliente).superRefine(revisarDocumentoPorTipo);

export type CrearClienteDTO = z.infer<typeof clienteSchema>;
export type ActualizarClienteDTO = z.infer<typeof actualizarClienteSchema>;
