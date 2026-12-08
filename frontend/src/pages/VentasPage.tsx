import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { DataTable, Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { runMutation } from '../utils/http';
import { primerErrorDeFormulario } from '../utils/formErrors';
import { ventasService, type Vendedor } from '../services/ventasService';
import { clientesService } from '../services/clientesService';
import { productosService } from '../services/productosService';
import { Venta, Cliente, Producto } from '../types';
import { useAuth } from '../context/authContext';

const ventaSchema = z.object({
  clientesId: z.coerce.number().min(1, 'Selecciona un cliente'),
  empleadoId: z.coerce.number().min(1, 'Selecciona un vendedor'),
  metodoPago: z.string().min(1, 'Selecciona método de pago'),
  tipoVenta: z.string().min(1, 'Selecciona tipo de venta'),
  estado: z.string().min(1, 'Selecciona estado'),
  items: z
    .array(
      z.object({
        productoId: z.coerce.number().min(1, 'Selecciona producto'),
        cantidad: z.coerce.number().min(1, 'Mínimo 1 unidad'),
        precioUnitario: z.coerce.number().min(0, 'Precio inválido'),
      })
    )
    .min(1, 'Debe incluir al menos un producto'),
});

type VentaFormValues = z.infer<typeof ventaSchema>;

export const VentasPage: React.FC = () => {
  // Eliminar es solo del Admin (el backend también lo exige); el Empleado consulta, crea y edita.
  const { rolActivo } = useAuth();
  const puedeEliminar = rolActivo === 'Admin';
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [empleados, setEmpleados] = useState<Vendedor[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Venta | null>(null);
  const [viewingItem, setViewingItem] = useState<Venta | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof ventaSchema>, unknown, VentaFormValues>({
    resolver: zodResolver(ventaSchema),
    defaultValues: {
      clientesId: 1,
      empleadoId: 1,
      metodoPago: 'efectivo',
      tipoVenta: 'detal',
      estado: 'activa',
      items: [{ productoId: 1, cantidad: 1, precioUnitario: 11.00 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchedItems = useWatch({ control, name: 'items' }) ?? [];

  const calculatedTotal = watchedItems.reduce((acc, item) => {
    return acc + (Number(item.cantidad) || 0) * (Number(item.precioUnitario) || 0);
  }, 0);

  // loadData() pide una recarga; el efecto hace la consulta y descarta respuestas viejas.
  const [recarga, setRecarga] = useState(0);
  const loadData = () => setRecarga((n) => n + 1);

  useEffect(() => {
    let vigente = true;
    const cargar = async () => {
      try {
        const [vList, cList, eList, pList] = await Promise.all([
          ventasService.getAll(),
          clientesService.getAll(),
          ventasService.vendedores(),
          productosService.getAll(),
        ]);
        if (!vigente) return;
        setVentas(vList);
        setClientes(cList);
        setEmpleados(eList);
        setProductos(pList);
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
    const firstProd = productos[0];
    reset({
      clientesId: clientes[0]?.id || 1,
      empleadoId: empleados[0]?.id || 1,
      metodoPago: 'efectivo',
      tipoVenta: 'detal',
      estado: 'activa',
      items: [
        {
          productoId: firstProd?.id || 1,
          cantidad: 1,
          precioUnitario: firstProd?.precio || 11.00,
        },
      ],
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Venta) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      clientesId: item.clientesId,
      empleadoId: item.empleadoId,
      metodoPago: item.metodoPago,
      tipoVenta: item.tipoVenta,
      estado: item.estado,
      items:
        item.venta_producto && item.venta_producto.length > 0
          ? item.venta_producto.map((vp) => ({
              productoId: vp.productoId,
              cantidad: vp.cantidad || 1,
              precioUnitario: vp.precioUnitario || Number(item.total),
            }))
          : [{ productoId: 1, cantidad: 1, precioUnitario: Number(item.total) }],
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: VentaFormValues) => {
    const totalAmount = data.items.reduce(
      (acc, item) => acc + item.cantidad * item.precioUnitario,
      0
    );

    const result = await runMutation(
      () =>
        editingItem
          ? ventasService.update(editingItem.id, {
              clientesId: data.clientesId,
              empleadoId: data.empleadoId,
              metodoPago: data.metodoPago,
              tipoVenta: data.tipoVenta,
              total: Number(totalAmount.toFixed(2)),
              estado: data.estado,
            })
          : ventasService.create({
              clientesId: Number(data.clientesId),
              empleadoId: Number(data.empleadoId),
              fecha: new Date().toISOString(),
              metodoPago: data.metodoPago,
              tipoVenta: data.tipoVenta,
              total: Number(totalAmount.toFixed(2)),
              estado: data.estado,
              productos: data.items.map((it) => ({
                productoId: Number(it.productoId),
                cantidad: Number(it.cantidad),
                precioUnitario: Number(it.precioUnitario),
              })),
            }),
      setFormError
    );

    if (result) {
      setIsModalOpen(false);
      loadData();
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    const id = deletingId;
    setDeletingId(null);
    // El error se muestra sobre la tabla: el modal de edición está cerrado al borrar.
    const result = await runMutation(() => ventasService.delete(id), setErrorAccion);
    if (result !== null) loadData();
  };

  const columns: Column<Venta>[] = [
    {
      key: 'folio',
      header: 'FOLIO',
      render: (v) => (
        <span className="font-semibold text-slate-900 font-mono text-xs">
          {v.folio || `VTA-20260914-${v.id}`}
        </span>
      ),
    },
    {
      key: 'cliente',
      header: 'CLIENTE',
      render: (v) => {
        const c = v.clientes || clientes.find((cl) => cl.id === v.clientesId);
        return (
          <span className="text-slate-600">
            {c ? `${c.nombres} ${c.apellidos}`.trim() : 'N/A'}
          </span>
        );
      },
    },
    {
      key: 'fecha',
      header: 'FECHA',
      render: (v) => {
        const d = new Date(v.fecha);
        return (
          <span className="text-slate-500 text-xs">
            {!isNaN(d.getTime())
              ? d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
              : '14 sep 2026'}
          </span>
        );
      },
    },
    {
      key: 'metodoPago',
      header: 'MÉTODO PAGO',
      render: (v) => (
        <span className="capitalize text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
          {v.metodoPago}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'TOTAL',
      align: 'right',
      render: (v) => (
        <span className="font-bold text-slate-900">${Number(v.total).toFixed(2)}</span>
      ),
    },
    {
      key: 'estado',
      header: 'ESTADO',
      align: 'right',
      render: (v) => <Badge status={v.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Punto de Ventas & Facturación
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Emisión de comprobantes, control de folios y registro comercial
        </p>
      </div>

      <Alert message={errorAccion} />
      <DataTable
        title="Historial de Ventas"
        columns={columns}
        data={ventas}
        loading={loading}
        searchField={(v) => {
          const c = v.clientes || clientes.find((cl) => cl.id === v.clientesId);
          return `${v.folio || ''} ${c?.nombres || ''} ${v.metodoPago} ${v.estado}`;
        }}
        onAddNew={handleOpenCreate}
        addNewLabel="Nueva Venta"
        onView={(v) => setViewingItem(v)}
        onEdit={handleOpenEdit}
        onDelete={puedeEliminar ? (v) => setDeletingId(v.id) : undefined}
      />

      {/* Modal Crear / Editar Venta */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Editar Venta ${editingItem.folio}` : 'Registrar Nueva Venta'}
        subtitle="Ingresa el cliente, vendedor y los ítems comercializados"
        maxWidth="xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError ?? primerErrorDeFormulario(errors)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cliente
              </label>
              <select
                {...register('clientesId')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombres} {c.apellidos} ({c.numero_documento})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Empleado Vendedor
              </label>
              <select
                {...register('empleadoId')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              >
                {empleados.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombres} {e.apellidos} - {e.cargo}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Método de Pago
              </label>
              <select
                {...register('metodoPago')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              >
                <option value="efectivo">Efectivo</option>
                <option value="tarjeta">Tarjeta de Débito/Crédito</option>
                <option value="transferencia">Transferencia Bancaria</option>
                <option value="credito">Crédito Comercial</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tipo de Venta
              </label>
              <select
                {...register('tipoVenta')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              >
                <option value="detal">Al Detal</option>
                <option value="mayorista">Mayorista</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Estado
              </label>
              <select
                {...register('estado')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              >
                <option value="activa">activa / completed</option>
                <option value="pendiente">pendiente</option>
                <option value="anulada">anulada</option>
              </select>
            </div>
          </div>

          {/* Dynamic Item list */}
          <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Productos a facturar
              </span>
              <button
                type="button"
                onClick={() => {
                  const firstP = productos[0];
                  append({
                    productoId: firstP?.id || 1,
                    cantidad: 1,
                    precioUnitario: firstP?.precio || 11.00,
                  });
                }}
                className="inline-flex items-center gap-1 text-xs text-marca font-semibold hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Agregar Ítem
              </button>
            </div>

            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                  <div className="flex-1">
                    <select
                      {...register(`items.${index}.productoId` as const, {
                        onChange: (e) => {
                          const selId = Number(e.target.value);
                          const selP = productos.find((p) => p.id === selId);
                          if (selP) {
                            setValue(`items.${index}.precioUnitario`, Number(selP.precio));
                          }
                        },
                      })}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 focus:outline-none"
                    >
                      {productos.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nombreProducto} (${Number(p.precio).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-20">
                    <input
                      type="number"
                      min="1"
                      placeholder="Cant."
                      {...register(`items.${index}.cantidad` as const)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 focus:outline-none text-center"
                    />
                  </div>

                  <div className="w-24">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Precio"
                      {...register(`items.${index}.precioUnitario` as const)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 focus:outline-none text-right font-medium"
                    />
                  </div>

                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-200 text-sm font-bold text-slate-800">
              <span>Total Calculado:</span>
              <span className="text-base text-marca">${calculatedTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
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
              {editingItem ? 'Guardar Cambios' : 'Emitir Venta'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Ver Ticket / Detalle de Venta */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Comprobante de Venta"
          subtitle={`Folio: ${viewingItem.folio || `VTA-20260914-${viewingItem.id}`}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-xs font-sans">
            <div className="text-center pb-3 border-b border-dashed border-slate-200">
              <h4 className="font-bold text-slate-900 text-sm">GESCOM S.A.S.</h4>
              <p className="text-slate-400">NIT: 900.123.456-7 • Régimen Ordinario</p>
              <p className="text-slate-400">Tel: +57 300 123 4567 • Bogotá D.C.</p>
            </div>

            <div className="space-y-1 text-slate-600">
              <div className="flex justify-between">
                <span>Cliente:</span>
                <span className="font-semibold text-slate-800">
                  {viewingItem.clientes
                    ? `${viewingItem.clientes.nombres} ${viewingItem.clientes.apellidos}`
                    : 'N/A - Mostrador'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Vendedor:</span>
                <span>
                  {viewingItem.empleados
                    ? `${viewingItem.empleados.nombres} ${viewingItem.empleados.apellidos}`
                    : 'Carlos Admin'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Fecha:</span>
                <span>{new Date(viewingItem.fecha).toLocaleString('es-ES')}</span>
              </div>
              <div className="flex justify-between">
                <span>Método de Pago:</span>
                <span className="capitalize">{viewingItem.metodoPago}</span>
              </div>
            </div>

            <div className="border-t border-b border-slate-200 py-3 space-y-2">
              <span className="font-bold text-slate-700 block text-[11px] uppercase">
                Artículos facturados
              </span>
              {viewingItem.venta_producto && viewingItem.venta_producto.length > 0 ? (
                viewingItem.venta_producto.map((vp, i) => (
                  <div key={i} className="flex justify-between items-center text-slate-700">
                    <span>
                      {vp.cantidad || 1}x {vp.productos?.nombreProducto || `Producto #${vp.productoId}`}
                    </span>
                    <span className="font-semibold font-mono">
                      ${Number(vp.subtotal || vp.precioUnitario || viewingItem.total).toFixed(2)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400">Sin detalle de productos en este comprobante.</p>
              )}
            </div>

            <div className="flex justify-between items-center text-sm font-bold text-slate-900 pt-1">
              <span>TOTAL PAGADO:</span>
              <span className="text-base text-marca">${Number(viewingItem.total).toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span>Estado del Ticket:</span>
              <Badge status={viewingItem.estado} />
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 cursor-pointer"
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
        title="Anular / Eliminar Venta"
        message="¿Estás seguro de que deseas eliminar este registro de venta? Se revertirá en contabilidad."
      />
    </div>
  );
};
