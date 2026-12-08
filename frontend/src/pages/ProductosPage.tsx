import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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
  nombreProducto: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  referencia: z.string().min(2, 'La referencia es requerida'),
  categoriaId: z.coerce.number().min(1, 'Selecciona una categoría'),
  descripcion: z.string().optional(),
  imagenUrl: z.string().trim().url('Ingresa una URL válida (https://...)').or(z.literal('')).optional(),
  precio: z.coerce.number().min(0, 'El precio no puede ser negativo'),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo'),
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
      render: (p) => <span className="font-mono text-xs text-slate-400">#{p.id}</span>,
    },
    {
      key: 'nombreProducto',
      header: 'Producto',
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-neutral-100 text-marca flex items-center justify-center font-bold text-xs shrink-0">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">{p.nombreProducto}</p>
            <p className="text-xs text-slate-400 font-mono">{p.referencia}</p>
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
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
            <Tag className="w-3 h-3 text-slate-400" />
            {cat?.nombre || 'General'}
          </span>
        );
      },
    },
    {
      key: 'precio',
      header: 'Precio',
      render: (p) => (
        <span className="font-semibold text-slate-900">${Number(p.precio).toFixed(2)}</span>
      ),
    },
    {
      key: 'stock',
      header: 'Stock Actual',
      render: (p) => (
        <span
          className={`font-semibold ${
            p.stock <= 2 ? 'text-amber-600 flex items-center gap-1' : 'text-slate-700'
          }`}
        >
          {p.stock <= 2 && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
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
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Catálogo de Productos
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre del Producto
              </label>
              <input
                type="text"
                {...register('nombreProducto')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
                placeholder="Ej. dcas"
              />
              {errors.nombreProducto && (
                <p className="text-xs text-rose-500 mt-1">{errors.nombreProducto.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Referencia / SKU
              </label>
              <input
                type="text"
                {...register('referencia')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
                placeholder="REF-001"
              />
              {errors.referencia && (
                <p className="text-xs text-rose-500 mt-1">{errors.referencia.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Categoría
              </label>
              <select
                {...register('categoriaId')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
              {errors.categoriaId && (
                <p className="text-xs text-rose-500 mt-1">{errors.categoriaId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Precio de Venta ($)
              </label>
              <input
                type="number"
                step="0.01"
                {...register('precio')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              />
              {errors.precio && (
                <p className="text-xs text-rose-500 mt-1">{errors.precio.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Stock Inicial
              </label>
              <input
                type="number"
                {...register('stock')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              />
              {errors.stock && (
                <p className="text-xs text-rose-500 mt-1">{errors.stock.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Estado
              </label>
              <select
                {...register('estado')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Descripción Opcional
            </label>
            <textarea
              rows={2}
              {...register('descripcion')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              placeholder="Características y detalles técnicos..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              URL de la imagen (se muestra en la tienda)
            </label>
            <input
              type="url"
              {...register('imagenUrl')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              placeholder="https://..."
            />
            {errors.imagenUrl && (
              <p className="text-xs text-rose-500 mt-1">{errors.imagenUrl.message}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-marca hover:bg-marca-hover rounded-xl shadow-xs cursor-pointer"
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
            <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Nombre:</span>
                <span className="font-semibold text-slate-800">{viewingItem.nombreProducto}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Referencia:</span>
                <span className="font-mono text-slate-700">{viewingItem.referencia}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Precio de Venta:</span>
                <span className="font-bold text-slate-900">
                  ${Number(viewingItem.precio).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Stock Actual:</span>
                <span className="font-semibold text-slate-800">{viewingItem.stock} u.</span>
              </div>
              {viewingItem.descripcion && (
                <div className="border-t border-slate-200/60 pt-2">
                  <span className="text-slate-500 block text-xs mb-1">Descripción:</span>
                  <p className="text-xs text-slate-700">{viewingItem.descripcion}</p>
                </div>
              )}
              <div className="flex justify-between pt-1">
                <span className="text-slate-500">Estado:</span>
                <Badge status={viewingItem.estado} />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 cursor-pointer"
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
