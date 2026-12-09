import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataTable, Column } from '../components/ui/DataTable';
import { Cifras } from '../components/ui/Cifras';
import { money } from '../utils/format';
import { runMutation } from '../utils/http';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { cobranzasService } from '../services/cobranzasService';
import { clientesService } from '../services/clientesService';
import { Cobranza, Cliente } from '../types';
import { useAuth } from '../context/authContext';

const cobranzaSchema = z.object({
  clienteId: z.coerce.number().min(1, 'Selecciona un cliente'),
  fecha_ingreso: z.string().min(1, 'Fecha de ingreso requerida'),
  fecha_cobro: z.string().min(1, 'Fecha límite de cobro requerida'),
  monto: z.coerce.number().min(0, 'Monto inválido'),
  metodo_pago: z.string().min(1, 'Selecciona método de pago'),
  estado: z.string().min(1, 'Selecciona estado'),
});

type CobranzaFormValues = z.infer<typeof cobranzaSchema>;

// Fecha de hoy y fecha de cobro a 30 días (formato del <input type="date">).
function fechasPorDefecto() {
  const hoy = new Date();
  const cobro = new Date(hoy);
  cobro.setDate(cobro.getDate() + 30);
  const iso = (d: Date) => d.toISOString().split('T')[0];
  return { fecha_ingreso: iso(hoy), fecha_cobro: iso(cobro) };
}

export const CobranzaPage: React.FC = () => {
  // Eliminar es solo del Admin (el backend también lo exige); el Empleado consulta, crea y edita.
  const { rolActivo } = useAuth();
  const puedeEliminar = rolActivo === 'Admin';
  const [cobranzas, setCobranzas] = useState<Cobranza[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Cobranza | null>(null);
  const [viewingItem, setViewingItem] = useState<Cobranza | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof cobranzaSchema>, unknown, CobranzaFormValues>({
    resolver: zodResolver(cobranzaSchema),
    defaultValues: {
      clienteId: 1,
      ...fechasPorDefecto(),
      monto: 0,
      metodo_pago: 'transferencia',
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
        const [cobList, clList] = await Promise.all([
          cobranzasService.getAll(),
          clientesService.getAll(),
        ]);
        if (!vigente) return;
        setCobranzas(cobList);
        setClientes(clList);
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

  const totalPorCobrar = cobranzas
    .filter((c) => c.estado === 'activo' || c.estado === 'pendiente')
    .reduce((acc, c) => acc + Number(c.monto), 0);

  const totalCobrado = cobranzas
    .filter((c) => c.estado === 'cobrado')
    .reduce((acc, c) => acc + Number(c.monto), 0);

  const handleOpenCreate = () => {
    setFormError(null);
    setEditingItem(null);
    reset({
      clienteId: clientes[0]?.id || 1,
      ...fechasPorDefecto(),
      monto: 0,
      metodo_pago: 'transferencia',
      estado: 'activo',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Cobranza) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      clienteId: item.clienteId,
      fecha_ingreso: item.fecha_ingreso.split('T')[0],
      fecha_cobro: item.fecha_cobro.split('T')[0],
      monto: item.monto,
      metodo_pago: item.metodo_pago,
      estado: item.estado,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: CobranzaFormValues) => {
    const guardado = await runMutation(
      () => (editingItem ? cobranzasService.update(editingItem.id, data) : cobranzasService.create(data)),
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
    const eliminado = await runMutation(() => cobranzasService.delete(id), setErrorAccion);
    if (eliminado !== null) loadData();
  };

  const columns: Column<Cobranza>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (c) => <span className="font-mono text-xs text-muted">#{c.id}</span>,
    },
    {
      key: 'cliente',
      header: 'Cliente',
      render: (c) => {
        const cl = c.clientes || clientes.find((cli) => cli.id === c.clienteId);
        return (
          <span className="font-medium text-ink text-sm">
            {cl ? `${cl.nombres} ${cl.apellidos}` : `Cliente #${c.clienteId}`}
          </span>
        );
      },
    },
    {
      key: 'fecha_cobro',
      header: 'Fecha límite',
      render: (c) => <span className="text-muted text-xs">{c.fecha_cobro}</span>,
    },
    {
      key: 'metodo_pago',
      header: 'Método esperado',
      render: (c) => (
        <span className="capitalize text-xs font-medium text-ink-2 bg-paper-3 px-2 py-0.5 rounded-md">
          {c.metodo_pago}
        </span>
      ),
    },
    {
      key: 'monto',
      header: 'Monto',
      render: (c) => (
        <span className="font-bold text-ink">${Number(c.monto).toFixed(2)}</span>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (c) => <Badge status={c.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Gestión de Cobranza & Cartera
        </h1>
        <p className="text-sm text-muted mt-1">
          Monitoreo de cuentas por cobrar, calendario de vencimientos y acuerdos de pago
        </p>
      </div>

      <Cifras
        cifras={[
          { etiqueta: 'Por cobrar', valor: money(totalPorCobrar) },
          { etiqueta: 'Total cobrado', valor: money(totalCobrado) },
        ]}
      />

      <Alert message={errorAccion} />
      <DataTable
        loading={loading}
        title="Cuentas por Cobrar"
        columns={columns}
        data={cobranzas}
        searchField={(c) => {
          const cl = c.clientes || clientes.find((cli) => cli.id === c.clienteId);
          return `${cl?.nombres || ''} ${c.metodo_pago} ${c.estado}`;
        }}
        onAddNew={handleOpenCreate}
        addNewLabel="Nueva Cuenta"
        onView={(c) => setViewingItem(c)}
        onEdit={handleOpenEdit}
        onDelete={puedeEliminar ? (c) => setDeletingId(c.id) : undefined}
      />

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Editar Cuenta de Cobro' : 'Registrar Cuenta por Cobrar'}
        subtitle="Asigna el cliente y condiciones del compromiso de pago"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div>
            <label htmlFor="f-clienteId" className="etiqueta">
              Cliente Deudor
            <span className="requerido" aria-hidden="true">*</span></label>
            <select
              {...register('clienteId')}
              id="f-clienteId"
              className="campo"
            >
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombres} {c.apellidos} - {c.numero_documento}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-fecha_ingreso" className="etiqueta">
                Fecha de Emisión
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="date"
                {...register('fecha_ingreso')}
              id="f-fecha_ingreso"
                className="campo"
              />
            </div>

            <div>
              <label htmlFor="f-fecha_cobro" className="etiqueta">
                Fecha Límite de Cobro
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="date"
                {...register('fecha_cobro')}
              id="f-fecha_cobro"
                className="campo"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-monto" className="etiqueta">
                Monto Pendiente ($)
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="number"
                step="0.01"
                {...register('monto')}
              id="f-monto"
                className="campo"
              />
              {errors.monto && (
                <p className="campo-error">{errors.monto.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="f-metodo_pago" className="etiqueta">
                Método de Pago
              <span className="requerido" aria-hidden="true">*</span></label>
              <select
                {...register('metodo_pago')}
              id="f-metodo_pago"
                className="campo"
              >
                <option value="transferencia">Transferencia</option>
                <option value="efectivo">Efectivo</option>
                <option value="tarjeta">Tarjeta</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="f-estado" className="etiqueta">
              Estado de la Cartera
            <span className="requerido" aria-hidden="true">*</span></label>
            <select
              {...register('estado')}
              id="f-estado"
              className="campo"
            >
              <option value="activo">Activo (Pendiente)</option>
              <option value="cobrado">Cobrado</option>
              <option value="vencido">Vencido</option>
            </select>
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
              {editingItem ? 'Guardar Cambios' : 'Registrar Cuenta'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Ficha de Cobranza"
          subtitle={`Registro #${viewingItem.id}`}
        >
          <div className="space-y-3 text-sm">
            <div className="bg-paper-2 p-4 rounded-xl space-y-2 border border-rule">
              <div className="flex justify-between">
                <span className="text-muted">Cliente:</span>
                <span className="font-medium text-ink">
                  {viewingItem.clientes
                    ? `${viewingItem.clientes.nombres} ${viewingItem.clientes.apellidos}`
                    : `Cliente #${viewingItem.clienteId}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Monto:</span>
                <span className="font-bold text-ink">${Number(viewingItem.monto).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Fecha Límite:</span>
                <span className="text-ink-2">{viewingItem.fecha_cobro}</span>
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
        title="Eliminar Cuenta de Cobranza"
        message="¿Estás seguro de que deseas eliminar este registro de cobranza?"
      />
    </div>
  );
};
