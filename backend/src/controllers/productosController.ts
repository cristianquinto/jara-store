import { Request, Response } from "express";
import {
  obtenerProductosService,
  obtenerProductosTiendaService,
  obtenerProductoPorIdService,
  obtenerProductoPorReferenciaService,
  crearProductoService,
  actualizarProductoService,
  eliminarProductoService,
  buscarProductoDuplicadoService,
} from "../services/productosService";
import { productoSchema, actualizarProductoSchema } from "../validations/productosValidation";

export const getProductos = async (req: Request, res: Response) => {
  try {
    const { referencia } = req.query;
    if (referencia && typeof referencia === "string") {
      const producto = await obtenerProductoPorReferenciaService(referencia);
      if (!producto) {
        return res.status(404).json({ mensaje: "Producto no encontrado con esa referencia" });
      }
      return res.status(200).json(producto);
    }

    const productos = await obtenerProductosService();
    res.status(200).json(productos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener los productos" });
  }
};

export const getProducto = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const producto = await obtenerProductoPorIdService(id);
    if (!producto) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

    res.status(200).json(producto);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el producto" });
  }
};

export const crearProducto = async (req: Request, res: Response) => {
  const resultado = productoSchema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
  }

  try {
    const duplicado = await buscarProductoDuplicadoService(resultado.data);
    if (duplicado) return res.status(409).json({ mensaje: duplicado });

    const producto = await crearProductoService(resultado.data);
    res.status(201).json(producto);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2002") {
      const target = (error.meta?.target as string[]) || [];
      if (target.includes("nombreProducto")) {
        return res.status(409).json({ mensaje: "El nombre del producto ya existe" });
      }
      if (target.includes("referencia")) {
        return res.status(409).json({ mensaje: "La referencia del producto ya existe" });
      }
      return res.status(409).json({ mensaje: "Ya existe un producto con estos datos únicos" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "La categoría especificada no existe" });
    }
    res.status(500).json({ mensaje: "Error al crear el producto" });
  }
};

export const actualizarProducto = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const resultado = actualizarProductoSchema.safeParse(req.body);
    if (!resultado.success) {
      return res.status(400).json({ mensaje: "Datos inválidos", errores: resultado.error.issues });
    }

    const duplicado = await buscarProductoDuplicadoService(resultado.data, id);
    if (duplicado) return res.status(409).json({ mensaje: duplicado });

    const producto = await actualizarProductoService(id, resultado.data);
    res.status(200).json(producto);
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }
    if (error.code === "P2002") {
      return res.status(409).json({ mensaje: "El nombre o referencia ya se encuentra en uso" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ mensaje: "La categoría especificada no existe" });
    }
    res.status(500).json({ mensaje: "Error al actualizar el producto" });
  }
};

export const eliminarProducto = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ mensaje: "El ID debe ser un número" });
    }

    const producto = await eliminarProductoService(id);
    res.status(200).json({
      mensaje: "Producto eliminado correctamente",
      producto,
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "No se puede eliminar el producto porque tiene inventarios o ventas asociadas",
      });
    }
    res.status(500).json({ mensaje: "Error al eliminar el producto" });
  }
};

export const getProductosTienda = async (_req: Request, res: Response) => {
  try {
    const productos = await obtenerProductosTiendaService();
    res.status(200).json(productos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener el catálogo de la tienda" });
  }
};
