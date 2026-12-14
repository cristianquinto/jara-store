import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PRECIO_MAXIMO, descripcion } from '../validations/reglas';
import { Package, Tag, AlertTriangle } from 'lucide-react';
import { DataTable, Column } from '../components/ui/DataTable';
import { runMutation } from '../utils/http';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../context/authContext';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { productosService } from '../services/productosService';
import { categoriasService } from '../services/categoriasService';
import { Producto, Categoria } from '../types';

const productoSchema = z.object({
  nombreProducto: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(60, 'Máximo 60 caracteres')
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s\-.,()]+$/, 'El nombre no puede contener caracteres especiales'),
  referencia: z
    .string()
    .trim()
    .min(2, 'La referencia es requerida')
    .max(50, 'Máximo 50 caracteres')
    .regex(/^[a-zA-Z0-9\-_./]+$/, 'La referencia solo puede contener letras, números, guiones, _, . y /'),
  categoriaId: z.coerce.number().min(1, 'Selecciona una categoría'),
  descripcion: descripcion(255),
  imagenUrl: z.string().trim().url('Ingresa una URL válida (https://...)').or(z.literal('')).optional(),
  precio: z.coerce
    .number()
    .positive('El precio debe ser mayor que 0')
    .max(PRECIO_MAXIMO, 'El precio no puede superar 99.999.999,99'),
  stock: z.coerce.number().int('El stock debe ser un número entero').min(0, 'El stock no puede ser negativo').max(999_999, 'El stock no puede superar 999.999'),
  estado: z.string().min(1, 'Selecciona un estado'),
});

type ProductoFormValues = z.infer<typeof productoSchema>;

export const ProductosPage: React.FC = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Producto | null>(null);
  const [viewingItem, setViewingItem] = useState<Producto | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  // Admin y Empleado crean y editan; eliminar es solo del Admin (el backend aplica lo mismo).
  const { rolActivo } = useAuth();
  const puedeEditar = rolActivo === 'Admin' || rolActivo === 'Empleado';
  const puedeEliminar = rolActivo === 'Admin';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof productoSchema>, unknown, ProductoFormValues>({
    resolver: zodResolver(productoSchema),
    defaultValues: {
      nombreProducto: '',
      referencia: '',
      categoriaId: 1,
      descripcion: '',
      imagenUrl: '',
      precio: 0,
      stock: 0,
      estado: 'activo',
    },
  });

  // loadData() pide una recarga; el efecto hace la consulta y descarta respuestas viejas.
  const [recarga, setRecarga] = useState(0);
  const loadData = () => setRecarga((n) => n + 1);

  useEffect(() => {
    let vigente = true;
    const cargar = async () => {
      try {
        const [pList, cList] = await Promise.all([
          productosService.getAll(),
          categoriasService.getAll(),
        ]);
        if (!vigente) return;
        setProductos(pList);
        setCategorias(cList);
      } catch (e) {
        console.error(e);
      } finally {
        if (vigente) setLoading(false);
      }
    };
    cargar();
    return () => {
      vigente = false;
    };
  }, [recarga]);

  const handleOpenCreate = () => {
    setFormError(null);
    setEditingItem(null);
    reset({
      nombreProducto: '',
      referencia: `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      categoriaId: categorias[0]?.id || 1,
      descripcion: '',
      imagenUrl: '',
      precio: 0,
      stock: 1,
      estado: 'activo',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Producto) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      nombreProducto: item.nombreProducto,
      referencia: item.referencia,
      categoriaId: item.categoriaId,
      descripcion: item.descripcion || '',
      imagenUrl: item.imagenUrl || '',
      precio: item.precio,
      stock: item.stock,
      estado: item.estado,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: ProductoFormValues) => {
    const guardado = await runMutation(
      () => (editingItem ? productosService.update(editingItem.id, data) : productosService.create(data)),
      setFormError
    );
    if (guardado) {
      setIsModalOpen(false);
      loadData();
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    const id = deletingId;
    setDeletingId(null);
    // runMutation devuelve null si falló (p. ej. el registro tiene ventas asociadas).
    const eliminado = await runMutation(() => productosService.delete(id), setErrorAccion);
    if (eliminado !== null) loadData();
  };

  const columns: Column<Producto>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (p) => <span className="font-mono text-xs text-muted">#{p.id}</span>,
    },
    {
      key: 'nombreProducto',
      header: 'Producto',
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-paper-3 text-marca flex items-center justify-center font-bold text-xs shrink-0">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <p className="font-medium text-ink text-sm">{p.nombreProducto}</p>
            <p className="text-xs text-muted font-mono">{p.referencia}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'categoria',
      header: 'Categoría',
      render: (p) => {
        const cat = p.categorias || categorias.find((c) => c.id === p.categoriaId);
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-paper-3 text-ink-2 text-xs font-medium">
            <Tag className="w-3 h-3 text-muted" />
            {cat?.nombre || 'General'}
          </span>
        );
      },
    },
    {
      key: 'precio',
      header: 'Precio',
      render: (p) => (
        <span className="font-medium text-ink">${Number(p.precio).toFixed(2)}</span>
      ),
    },
    {
      key: 'stock',
      header: 'Stock actual',
      render: (p) => (
        <span
          className={`font-medium ${
            p.stock <= 2 ? 'text-warning flex items-center gap-1' : 'text-ink-2'
          }`}
        >
          {p.stock <= 2 && <AlertTriangle className="w-3.5 h-3.5 text-warning" />}
          {p.stock} unidades
        </span>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (p) => <Badge status={p.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Catálogo de Productos
        </h1>
        <p className="text-sm text-muted mt-1">
          Registro maestro de artículos, referencias comerciales y niveles de stock
        </p>
      </div>

      <Alert message={errorAccion} />
      <DataTable
        loading={loading}
        title="Listado de Artículos"
        columns={columns}
        data={productos}
        searchField={(p) => `${p.nombreProducto} ${p.referencia} ${p.descripcion || ''}`}
        onAddNew={puedeEditar ? handleOpenCreate : undefined}
        addNewLabel="Nuevo Producto"
        onView={(p) => setViewingItem(p)}
        onEdit={puedeEditar ? handleOpenEdit : undefined}
        onDelete={puedeEliminar ? (p) => setDeletingId(p.id) : undefined}
      />

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Editar Producto' : 'Crear Nuevo Producto'}
        subtitle="Ingresa las especificaciones comerciales del artículo"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-nombreProducto" className="etiqueta">
                Nombre del Producto
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="text"
                {...register('nombreProducto')}
              id="f-nombreProducto"
                className="campo"
                placeholder="Ej. dcas"
              />
              {errors.nombreProducto && (
                <p className="campo-error">{errors.nombreProducto.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="f-referencia" className="etiqueta">
                Referencia / SKU
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="text"
                {...register('referencia')}
              id="f-referencia"
                className="campo"
                placeholder="REF-001"
              />
              {errors.referencia && (
                <p className="campo-error">{errors.referencia.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-categoriaId" className="etiqueta">
                Categoría
              <span className="requerido" aria-hidden="true">*</span></label>
              <select
                {...register('categoriaId')}
              id="f-categoriaId"
                className="campo"
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
              {errors.categoriaId && (
                <p className="campo-error">{errors.categoriaId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="f-precio" className="etiqueta">
                Precio de Venta ($)
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="number"
                step="0.01"
                {...register('precio')}
              id="f-precio"
                className="campo"
              />
              {errors.precio && (
                <p className="campo-error">{errors.precio.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-stock" className="etiqueta">
                Stock Inicial
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="number"
                {...register('stock')}
              id="f-stock"
                className="campo"
              />
              {errors.stock && (
                <p className="campo-error">{errors.stock.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="f-estado" className="etiqueta">
                Estado
              <span className="requerido" aria-hidden="true">*</span></label>
              <select
                {...register('estado')}
              id="f-estado"
                className="campo"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="f-descripcion" className="etiqueta">
              Descripción Opcional
            </label>
            <textarea
              rows={2}
              {...register('descripcion')}
              id="f-descripcion"
              className="campo"
              placeholder="Características y detalles técnicos..."
            />
          </div>

          <div>
            <label htmlFor="f-imagenUrl" className="etiqueta">
              URL de la imagen (se muestra en la tienda)
            </label>
            <input
              type="url"
              {...register('imagenUrl')}
              id="f-imagenUrl"
              className="campo"
              placeholder="https://..."
            />
            {errors.imagenUrl && (
              <p className="campo-error">{errors.imagenUrl.message}</p>
            )}
          </div>

          <div className="acciones-form">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="boton-sec"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="boton"
            >
              {editingItem ? 'Guardar Cambios' : 'Crear Producto'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Ver Detalles */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Ficha del Producto"
          subtitle={viewingItem.nombreProducto}
        >
          <div className="space-y-4 text-sm">
            <div className="bg-paper-2 p-4 rounded-xl space-y-2 border border-rule">
              <div className="flex justify-between">
                <span className="text-muted">Nombre:</span>
                <span className="font-medium text-ink">{viewingItem.nombreProducto}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Referencia:</span>
                <span className="font-mono text-ink-2">{viewingItem.referencia}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Precio de Venta:</span>
                <span className="font-bold text-ink">
                  ${Number(viewingItem.precio).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Stock Actual:</span>
                <span className="font-medium text-ink">{viewingItem.stock} u.</span>
              </div>
              {viewingItem.descripcion && (
                <div className="border-t border-rule pt-2">
                  <span className="text-muted block text-xs mb-1">Descripción:</span>
                  <p className="text-xs text-ink-2">{viewingItem.descripcion}</p>
                </div>
              )}
              <div className="flex justify-between pt-1">
                <span className="text-muted">Estado:</span>
                <Badge status={viewingItem.estado} />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="boton-sec"
              >
                Cerrar
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Eliminar Producto"
        message="¿Estás seguro de que deseas eliminar este producto? Se eliminará del catálogo de ventas."
      />
    </div>
  );
};
