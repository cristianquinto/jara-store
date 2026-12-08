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
import { contabilidadService } from '../services/contabilidadService';
import { empleadosService } from '../services/empleadosService';
import { Contabilidad, Empleado } from '../types';

const contabilidadSchema = z.object({
  fecha: z.string().min(1, 'Selecciona la fecha'),
  tipo_movimiento: z.enum(['ingreso', 'egreso']),
  monto: z.coerce.number().min(0.01, 'El monto debe ser mayor a 0'),
  referenciaId: z.string().optional(),
  empleadoId: z.coerce.number().optional(),
});

type ContabilidadFormValues = z.infer<typeof contabilidadSchema>;

export const ContabilidadPage: React.FC = () => {
  const [registros, setRegistros] = useState<Contabilidad[]>([]);
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'todos' | 'ingreso' | 'egreso'>('todos');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Contabilidad | null>(null);
  const [viewingItem, setViewingItem] = useState<Contabilidad | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof contabilidadSchema>, unknown, ContabilidadFormValues>({
    resolver: zodResolver(contabilidadSchema),
    defaultValues: {
      fecha: new Date().toISOString().split('T')[0],
      tipo_movimiento: 'ingreso',
      monto: 0,
      referenciaId: '',
    },
  });

  // loadData() pide una recarga; el efecto hace la consulta y descarta respuestas viejas.
  const [recarga, setRecarga] = useState(0);
  const loadData = () => setRecarga((n) => n + 1);

  useEffect(() => {
    let vigente = true;
    const cargar = async () => {
      try {
        const [cList, eList] = await Promise.all([
          contabilidadService.getAll(),
          empleadosService.getAll(),
        ]);
        if (!vigente) return;
        setRegistros(cList);
        setEmpleados(eList);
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

  const totalIngresos = registros
    .filter((r) => r.tipo_movimiento === 'ingreso')
    .reduce((acc, r) => acc + Number(r.monto), 0);

  const totalEgresos = registros
    .filter((r) => r.tipo_movimiento === 'egreso')
    .reduce((acc, r) => acc + Number(r.monto), 0);

  const balanceNeto = totalIngresos - totalEgresos;

  const filteredData = registros.filter((r) => {
    if (filterType === 'todos') return true;
    return r.tipo_movimiento === filterType;
  });

  const handleOpenCreate = () => {
    setFormError(null);
    setEditingItem(null);
    reset({
      fecha: new Date().toISOString().split('T')[0],
      tipo_movimiento: 'egreso',
      monto: 0,
      referenciaId: `MOV-${Math.floor(1000 + Math.random() * 9000)}`,
      empleadoId: empleados[0]?.id || 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Contabilidad) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      fecha: item.fecha.split('T')[0],
      tipo_movimiento: item.tipo_movimiento as 'ingreso' | 'egreso',
      monto: item.monto,
      referenciaId: item.referenciaId || '',
      empleadoId: item.empleadoId || undefined,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: ContabilidadFormValues) => {
    const guardado = await runMutation(
      () => (editingItem ? contabilidadService.update(editingItem.id, data) : contabilidadService.create(data)),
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
    const eliminado = await runMutation(() => contabilidadService.delete(id), setErrorAccion);
    if (eliminado !== null) loadData();
  };

  const columns: Column<Contabilidad>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (c) => <span className="font-mono text-xs text-muted">#{c.id}</span>,
    },
    {
      key: 'fecha',
      header: 'Fecha',
      render: (c) => <span className="text-ink-2 text-xs">{c.fecha}</span>,
    },
    {
      key: 'referenciaId',
      header: 'Referencia',
      render: (c) => (
        <span className="font-mono font-medium text-ink-2 text-xs">
          {c.referenciaId || (c.ventaId ? `VTA-REF-${c.ventaId}` : 'MOV-INTERNO')}
        </span>
      ),
    },
    {
      key: 'tipo_movimiento',
      header: 'Tipo',
      render: (c) => <Badge status={c.tipo_movimiento} />,
    },
    {
      key: 'empleado',
      header: 'Responsable',
      render: (c) => {
        const emp = c.empleados || empleados.find((e) => e.id === c.empleadoId);
        return (
          <span className="text-ink-2 text-xs">
            {emp ? `${emp.nombres} ${emp.apellidos}` : 'Sistema'}
          </span>
        );
      },
    },
    {
      key: 'monto',
      header: 'Monto',
      align: 'right',
      render: (c) => {
        const isIngreso = c.tipo_movimiento === 'ingreso';
        return (
          <span
            className={`font-bold ${
              isIngreso ? 'text-success' : 'text-error'
            }`}
          >
            {isIngreso ? '+' : '-'}${Number(c.monto).toFixed(2)}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Libro Contable & Tesorería
        </h1>
        <p className="text-sm text-muted mt-1">
          Registro cronológico de movimientos financieros, conciliación de ingresos y egresos
        </p>
      </div>

      <Cifras
        cifras={[
          { etiqueta: 'Total ingresos', valor: money(totalIngresos) },
          { etiqueta: 'Total egresos', valor: money(totalEgresos) },
          { etiqueta: 'Balance neto', valor: money(balanceNeto), tono: balanceNeto < 0 ? 'error' : 'normal' },
        ]}
      />

      <Alert message={errorAccion} />
      <DataTable
        loading={loading}
        title="Movimientos Contables"
        columns={columns}
        data={filteredData}
        searchField={(c) => `${c.referenciaId || ''} ${c.tipo_movimiento} ${c.monto}`}
        onAddNew={handleOpenCreate}
        addNewLabel="Nuevo Movimiento"
        onView={(c) => setViewingItem(c)}
        onEdit={handleOpenEdit}
        onDelete={(c) => setDeletingId(c.id)}
        filterComponent={
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'todos' | 'ingreso' | 'egreso')}
            aria-label="Filtrar por tipo de movimiento"
            className="campo w-auto pr-8"
          >
            <option value="todos">Todos los Tipos</option>
            <option value="ingreso">Sólo Ingresos</option>
            <option value="egreso">Sólo Egresos</option>
          </select>
        }
      />

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Editar Movimiento Contable' : 'Registrar Movimiento'}
        subtitle="Ingresa la fecha, tipo de flujo y monto financiero"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-fecha" className="etiqueta">
                Fecha del Movimiento
              <span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="date"
                {...register('fecha')}
              id="f-fecha"
                className="campo"
              />
              {errors.fecha && (
                <p className="campo-error">{errors.fecha.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="f-tipo_movimiento" className="etiqueta">
                Tipo de Movimiento
              <span className="requerido" aria-hidden="true">*</span></label>
              <select
                {...register('tipo_movimiento')}
              id="f-tipo_movimiento"
                className="campo"
              >
                <option value="ingreso">Ingreso (+)</option>
                <option value="egreso">Egreso (-)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-monto" className="etiqueta">
                Monto ($)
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
              <label htmlFor="f-referenciaId" className="etiqueta">
                Referencia / Comprobante
              </label>
              <input
                type="text"
                placeholder="MOV-001"
                {...register('referenciaId')}
              id="f-referenciaId"
                className="campo"
              />
            </div>
          </div>

          <div>
            <label htmlFor="f-empleadoId" className="etiqueta">
              Responsable / Empleado
            </label>
            <select
              {...register('empleadoId')}
              id="f-empleadoId"
              className="campo"
            >
              {empleados.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombres} {e.apellidos} ({e.cargo})
                </option>
              ))}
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
              {editingItem ? 'Guardar Cambios' : 'Registrar'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Detalle del Movimiento"
          subtitle={`Asiento contable #${viewingItem.id}`}
        >
          <div className="space-y-4 text-sm">
            <div className="bg-paper-2 p-4 rounded-xl space-y-2 border border-rule">
              <div className="flex justify-between">
                <span className="text-muted">Fecha:</span>
                <span className="font-medium text-ink">{viewingItem.fecha}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Tipo de Flujo:</span>
                <Badge status={viewingItem.tipo_movimiento} />
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Referencia:</span>
                <span className="font-mono text-ink">{viewingItem.referenciaId || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Monto:</span>
                <span className="font-bold text-base text-ink">
                  ${Number(viewingItem.monto).toFixed(2)}
                </span>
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
        title="Eliminar Asiento Contable"
        message="¿Estás seguro de que deseas eliminar este movimiento financiero?"
      />
    </div>
  );
};
