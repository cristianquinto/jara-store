import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { DataTable, Column } from '../components/ui/DataTable';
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
      render: (c) => <span className="font-mono text-xs text-slate-400">#{c.id}</span>,
    },
    {
      key: 'fecha',
      header: 'FECHA',
      render: (c) => <span className="text-slate-600 text-xs">{c.fecha}</span>,
    },
    {
      key: 'referenciaId',
      header: 'REFERENCIA',
      render: (c) => (
        <span className="font-mono font-medium text-slate-700 text-xs">
          {c.referenciaId || (c.ventaId ? `VTA-REF-${c.ventaId}` : 'MOV-INTERNO')}
        </span>
      ),
    },
    {
      key: 'tipo_movimiento',
      header: 'TIPO',
      render: (c) => <Badge status={c.tipo_movimiento} />,
    },
    {
      key: 'empleado',
      header: 'RESPONSABLE',
      render: (c) => {
        const emp = c.empleados || empleados.find((e) => e.id === c.empleadoId);
        return (
          <span className="text-slate-600 text-xs">
            {emp ? `${emp.nombres} ${emp.apellidos}` : 'Sistema GesCom'}
          </span>
        );
      },
    },
    {
      key: 'monto',
      header: 'MONTO',
      align: 'right',
      render: (c) => {
        const isIngreso = c.tipo_movimiento === 'ingreso';
        return (
          <span
            className={`font-bold ${
              isIngreso ? 'text-emerald-600' : 'text-rose-600'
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
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Libro Contable & Tesorería
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Registro cronológico de movimientos financieros, conciliación de ingresos y egresos
        </p>
      </div>

      {/* Mini KPI summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Total Ingresos</span>
            <p className="text-xl font-bold text-emerald-600 mt-1">
              ${totalIngresos.toFixed(2)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Total Egresos</span>
            <p className="text-xl font-bold text-rose-600 mt-1">
              ${totalEgresos.toFixed(2)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Balance Neto</span>
            <p
              className={`text-xl font-bold mt-1 ${
                balanceNeto >= 0 ? 'text-[#0D786A]' : 'text-rose-600'
              }`}
            >
              ${balanceNeto.toFixed(2)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0D786A] flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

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
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none"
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fecha del Movimiento
              </label>
              <input
                type="date"
                {...register('fecha')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
              {errors.fecha && (
                <p className="text-xs text-rose-500 mt-1">{errors.fecha.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tipo de Movimiento
              </label>
              <select
                {...register('tipo_movimiento')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              >
                <option value="ingreso">Ingreso (+)</option>
                <option value="egreso">Egreso (-)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monto ($)
              </label>
              <input
                type="number"
                step="0.01"
                {...register('monto')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
              {errors.monto && (
                <p className="text-xs text-rose-500 mt-1">{errors.monto.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Referencia / Comprobante
              </label>
              <input
                type="text"
                placeholder="MOV-001"
                {...register('referenciaId')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Responsable / Empleado
            </label>
            <select
              {...register('empleadoId')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
            >
              {empleados.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombres} {e.apellidos} ({e.cargo})
                </option>
              ))}
            </select>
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
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0D786A] hover:bg-[#0a5f54] rounded-xl shadow-xs cursor-pointer"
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
            <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Fecha:</span>
                <span className="font-semibold text-slate-800">{viewingItem.fecha}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tipo de Flujo:</span>
                <Badge status={viewingItem.tipo_movimiento} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Referencia:</span>
                <span className="font-mono text-slate-800">{viewingItem.referenciaId || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Monto:</span>
                <span className="font-bold text-base text-slate-900">
                  ${Number(viewingItem.monto).toFixed(2)}
                </span>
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
        title="Eliminar Asiento Contable"
        message="¿Estás seguro de que deseas eliminar este movimiento financiero?"
      />
    </div>
  );
};
