import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PRECIO_MAXIMO } from '../validations/reglas';
import { Package } from 'lucide-react';
import { DataTable, Column } from '../components/ui/DataTable';
import { runMutation } from '../utils/http';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../context/authContext';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { inventariosService } from '../services/inventariosService';
import { productosService } from '../services/productosService';
import { Inventario, Producto } from '../types';

const inventarioSchema = z.object({
  productoId: z.coerce.number().min(1, 'Selecciona un producto'),
  precio_compra: z.coerce.number().positive('El precio de compra debe ser mayor que 0').max(PRECIO_MAXIMO, 'Precio de compra demasiado alto'),
  precio_venta: z.coerce.number().positive('El precio de venta debe ser mayor que 0').max(PRECIO_MAXIMO, 'Precio de venta demasiado alto'),
  cantidad: z.coerce.number().int('La cantidad debe ser un número entero').min(0, 'Cantidad no negativa'),
  estado: z.string().min(1, 'Selecciona un estado'),
});

type InventarioFormValues = z.infer<typeof inventarioSchema>;

export const InventarioPage: React.FC = () => {
  const [inventarios, setInventarios] = useState<Inventario[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Inventario | null>(null);
  const [viewingItem, setViewingItem] = useState<Inventario | null>(null);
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
  } = useForm<z.input<typeof inventarioSchema>, unknown, InventarioFormValues>({
    resolver: zodResolver(inventarioSchema),
    defaultValues: {
      productoId: 1,
      precio_compra: 0,
      precio_venta: 0,
      cantidad: 1,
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
        const [invList, prodList] = await Promise.all([
          inventariosService.getAll(),
          productosService.getAll(),
        ]);
        if (!vigente) return;
        setInventarios(invList);
        setProductos(prodList);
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
      productoId: productos[0]?.id || 1,
      precio_compra: 0,
      precio_venta: 0,
      cantidad: 1,
      estado: 'activo',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Inventario) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      productoId: item.productoId,
      precio_compra: item.precio_compra,
      precio_venta: item.precio_venta,
      cantidad: item.cantidad,
      estado: item.estado,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: InventarioFormValues) => {
    const guardado = await runMutation(
      () => (editingItem ? inventariosService.update(editingItem.id, data) : inventariosService.create(data)),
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
    const eliminado = await runMutation(() => inventariosService.delete(id), setErrorAccion);
    if (eliminado !== null) loadData();
  };

  const columns: Column<Inventario>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (i) => <span className="font-mono text-xs text-muted">#{i.id}</span>,
    },
    {
      key: 'producto',
      header: 'Producto',
      render: (i) => {
        const prod = i.productos || productos.find((p) => p.id === i.productoId);
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-paper-3 text-marca flex items-center justify-center font-bold text-xs shrink-0">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <p className="font-medium text-ink text-sm">
                {prod?.nombreProducto || `Producto #${i.productoId}`}
              </p>
              <span className="text-xs text-muted font-mono">
                {prod?.referencia || 'N/A'}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: 'cantidad',
      header: 'Existencias',
      render: (i) => (
        <span
          className={`font-medium ${
            i.cantidad <= 2 ? 'text-warning' : 'text-ink-2'
          }`}
        >
          {i.cantidad} unidades
        </span>
      ),
    },
    {
      key: 'precio_compra',
      header: 'P. compra',
      render: (i) => <span>${Number(i.precio_compra).toFixed(2)}</span>,
    },
    {
      key: 'precio_venta',
      header: 'P. venta',
      render: (i) => (
        <span className="font-medium text-ink">
          ${Number(i.precio_venta).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'margen',
      header: 'Margen est.',
      render: (i) => {
        const diff = Number(i.precio_venta) - Number(i.precio_compra);
        return (
          <span className="text-xs text-success font-medium">
            +${diff.toFixed(2)}
          </span>
        );
      },
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (i) => <Badge status={i.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Gestión de Inventario
        </h1>
        <p className="text-sm text-muted mt-1">
          Control de existencias en almacén, precios de costo y margen de ganancia
        </p>
      </div>

      <Alert message={errorAccion} />
      <DataTable
        loading={loading}
        title="Inventario Activo"
        columns={columns}
        data={inventarios}
        searchField={(i) => {
          const prod = i.productos || productos.find((p) => p.id === i.productoId);
          return `${prod?.nombreProducto || ''} ${prod?.referencia || ''} ${i.estado}`;
        }}
        onAddNew={puedeEditar ? handleOpenCreate : undefined}
        addNewLabel="Nuevo Registro"
        onView={(i) => setViewingItem(i)}
        onEdit={puedeEditar ? handleOpenEdit : undefined}
        onDelete={puedeEliminar ? (i) => setDeletingId(i.id) : undefined}
      />

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Editar Registro de Inventario' : 'Registrar Existencias'}
        subtitle="Completa los datos del producto y sus valores de comercialización"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div>
            <label htmlFor="f-productoId" className="etiqueta">
              Producto Relacionado
            <span className="requerido" aria-hidden="true">*</span></label>
            <select
              {...register('productoId')}
              id="f-productoId"
              className="campo"
            >
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombreProducto} ({p.referencia})
                </option>
              ))}
            </select>
            {errors.productoId && (
              <p className="campo-error">{errors.productoId.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-precio_compra" className="etiqueta">
                Precio de Compra ($)
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="number"
                step="0.01"
                {...register('precio_compra')}
              id="f-precio_compra"
                className="campo"
              />
              {errors.precio_compra && (
                <p className="campo-error">{errors.precio_compra.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="f-precio_venta" className="etiqueta">
                Precio de Venta ($)
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="number"
                step="0.01"
                {...register('precio_venta')}
              id="f-precio_venta"
                className="campo"
              />
              {errors.precio_venta && (
                <p className="campo-error">{errors.precio_venta.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-cantidad" className="etiqueta">
                Cantidad en Stock
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="number"
                {...register('cantidad')}
              id="f-cantidad"
                className="campo"
              />
              {errors.cantidad && (
                <p className="campo-error">{errors.cantidad.message}</p>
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
              {editingItem ? 'Guardar Cambios' : 'Crear Registro'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Ver Detalles */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Detalle de Inventario"
          subtitle={`Registro #${viewingItem.id}`}
        >
          <div className="space-y-4 text-sm">
            <div className="bg-paper-2 p-4 rounded-xl space-y-2 border border-rule">
              <div className="flex justify-between">
                <span className="text-muted">Producto:</span>
                <span className="font-medium text-ink">
                  {viewingItem.productos?.nombreProducto || `Producto #${viewingItem.productoId}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Referencia:</span>
                <span className="font-mono text-ink-2">
                  {viewingItem.productos?.referencia || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Cantidad:</span>
                <span className="font-bold text-ink">{viewingItem.cantidad} u.</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Precio de Compra:</span>
                <span>${Number(viewingItem.precio_compra).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Precio de Venta:</span>
                <span className="font-bold text-success">
                  ${Number(viewingItem.precio_venta).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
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
        title="Eliminar Registro de Inventario"
        message="¿Estás seguro de que deseas eliminar este registro de existencias? Esta acción no se puede deshacer."
      />
    </div>
  );
};
