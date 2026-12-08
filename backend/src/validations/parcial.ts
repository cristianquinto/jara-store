import { z } from "zod";

/**
 * Versión "para editar" de un esquema de creación: todos los campos opcionales y
 * SIN sus valores por defecto.
 *
 * `esquema.partial()` no basta en zod 4: los `.default()` se siguen aplicando, así que
 * un PUT con solo { estado: "anulada" } llegaba con total: 0, stock: 0, estado: "activo", etc.
 * y pisaba los datos guardados.
 */
export function parcialSinDefaults<T extends z.ZodRawShape>(esquema: z.ZodObject<T>) {
  const forma = Object.fromEntries(
    Object.entries(esquema.shape).map(([clave, campo]) => [
      clave,
      campo instanceof z.ZodDefault ? campo.unwrap() : campo,
    ])
  );
  // El tipo es el mismo que el de .partial(); solo cambia que no se rellenan valores.
  return z.object(forma).partial() as unknown as ReturnType<z.ZodObject<T>["partial"]>;
}
