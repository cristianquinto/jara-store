import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Briefcase } from 'lucide-react';
import { DataTable, Column } from '../components/ui/DataTable';
import { runMutation } from '../utils/http';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { empleadosService } from '../services/empleadosService';
import { Empleado } from '../types';

const empleadoSchema = z.object({
  tipo_documento: z.string().min(1, 'Tipo de documento requerido'),
  numero_documento: z.string().min(5, 'Mínimo 5 caracteres'),
  nombres: z.string().min(2, 'Nombres requeridos'),
  apellidos: z.string().min(2, 'Apellidos requeridos'),
  email: z.string().email('Correo electrónico no válido'),
  cargo: z.string().min(2, 'Cargo requerido'),
  salario: z.coerce.number().min(0, 'Salario inválido'),
  telefono: z.string().min(7, 'Teléfono requerido'),
  direccion: z.string().optional(),
  ciudad: z.string().optional(),
  departamento: z.string().optional(),
  estado: z.string().min(1, 'Estado requerido'),
});

type EmpleadoFormValues = z.infer<typeof empleadoSchema>;

export const EmpleadosPage: React.FC = () => {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Empleado | null>(null);
  const [viewingItem, setViewingItem] = useState<Empleado | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof empleadoSchema>, unknown, EmpleadoFormValues>({
    resolver: zodResolver(empleadoSchema),
    defaultValues: {
      tipo_documento: 'CC',
      numero_documento: '',
      nombres: '',
      apellidos: '',
      email: '',
      cargo: 'Vendedor',
      salario: 1500,
      telefono: '',
      ciudad: 'Bogotá',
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
        const list = await empleadosService.getAll();
        if (!vigente) return;
        setEmpleados(list);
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
      tipo_documento: 'CC',
      numero_documento: `${Math.floor(1000000000 + Math.random() * 900000000)}`,
      nombres: '',
      apellidos: '',
      email: '',
      cargo: 'Asesor Comercial',
      salario: 1800,
      telefono: '+57 300 000 0000',
      ciudad: 'Bogotá',
      departamento: 'Cundinamarca',
      estado: 'activo',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Empleado) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      tipo_documento: item.tipo_documento,
      numero_documento: item.numero_documento,
      nombres: item.nombres,
      apellidos: item.apellidos,
      email: item.email,
      cargo: item.cargo,
      salario: item.salario,
      telefono: item.telefono,
      direccion: item.direccion || '',
      ciudad: item.ciudad || '',
      departamento: item.departamento || '',
      estado: item.estado,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: EmpleadoFormValues) => {
    const guardado = await runMutation(
      () => (editingItem ? empleadosService.update(editingItem.id, data) : empleadosService.create(data)),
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
    const eliminado = await runMutation(() => empleadosService.delete(id), setErrorAccion);
    if (eliminado !== null) loadData();
  };

  const columns: Column<Empleado>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (e) => <span className="font-mono text-xs text-slate-400">#{e.id}</span>,
    },
    {
      key: 'colaborador',
      header: 'COLABORADOR',
      render: (e) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-teal-50 text-[#0D786A] flex items-center justify-center font-bold text-xs shrink-0">
            {e.nombres.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">
              {e.nombres} {e.apellidos}
            </p>
            <p className="text-[11px] text-slate-400 font-mono">
              {e.tipo_documento}: {e.numero_documento}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'cargo',
      header: 'CARGO',
      render: (e) => (
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-700 font-medium">
          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
          {e.cargo}
        </span>
      ),
    },
    {
      key: 'salario',
      header: 'SALARIO',
      render: (e) => (
        <span className="font-medium text-slate-800">${Number(e.salario).toFixed(2)}</span>
      ),
    },
    {
      key: 'contacto',
      header: 'CONTACTO',
      render: (e) => (
        <div className="text-xs text-slate-500">
          <p>{e.email}</p>
          <p className="text-slate-400">{e.telefono}</p>
        </div>
      ),
    },
    {
      key: 'estado',
      header: 'ESTADO',
      render: (e) => <Badge status={e.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Gestión de Personal & Empleados
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Directorio de colaboradores, asignación de cargos, nómina y estados laborales
        </p>
      </div>

      <Alert message={errorAccion} />
      <DataTable
        loading={loading}
        title="Directorio de Empleados"
        columns={columns}
        data={empleados}
        searchField={(e) =>
          `${e.nombres} ${e.apellidos} ${e.cargo} ${e.numero_documento} ${e.email}`
        }
        onAddNew={handleOpenCreate}
        addNewLabel="Nuevo Empleado"
        onView={(e) => setViewingItem(e)}
        onEdit={handleOpenEdit}
        onDelete={(e) => setDeletingId(e.id)}
      />

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Editar Empleado' : 'Registrar Nuevo Empleado'}
        subtitle="Ingresa la información personal y laboral del colaborador"
        maxWidth="xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombres</label>
              <input
                type="text"
                {...register('nombres')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
              {errors.nombres && (
                <p className="text-xs text-rose-500 mt-1">{errors.nombres.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Apellidos</label>
              <input
                type="text"
                {...register('apellidos')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
              {errors.apellidos && (
                <p className="text-xs text-rose-500 mt-1">{errors.apellidos.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo Doc.</label>
              <select
                {...register('tipo_documento')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              >
                <option value="CC">Cédula de Ciudadanía (CC)</option>
                <option value="CE">Cédula de Extranjería (CE)</option>
                <option value="PASAPORTE">Pasaporte</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Número Doc.</label>
              <input
                type="text"
                {...register('numero_documento')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
              {errors.numero_documento && (
                <p className="text-xs text-rose-500 mt-1">{errors.numero_documento.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cargo</label>
              <input
                type="text"
                {...register('cargo')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
              {errors.cargo && (
                <p className="text-xs text-rose-500 mt-1">{errors.cargo.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico</label>
              <input
                type="email"
                {...register('email')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
              {errors.email && (
                <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Teléfono</label>
              <input
                type="text"
                {...register('telefono')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Salario ($)</label>
              <input
                type="number"
                step="0.01"
                {...register('salario')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ciudad</label>
              <input
                type="text"
                {...register('ciudad')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select
                {...register('estado')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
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
              {editingItem ? 'Guardar Cambios' : 'Registrar Empleado'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Ficha del Empleado"
          subtitle={`${viewingItem.nombres} ${viewingItem.apellidos}`}
        >
          <div className="space-y-3 text-sm">
            <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Documento:</span>
                <span className="font-semibold text-slate-800">
                  {viewingItem.tipo_documento} {viewingItem.numero_documento}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Cargo:</span>
                <span className="font-semibold text-slate-800">{viewingItem.cargo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Salario Mensual:</span>
                <span className="font-bold text-slate-900">${Number(viewingItem.salario).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email:</span>
                <span className="text-slate-700">{viewingItem.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Teléfono:</span>
                <span className="text-slate-700">{viewingItem.telefono}</span>
              </div>
              <div className="flex justify-between">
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
        title="Eliminar Empleado"
        message="¿Estás seguro de que deseas eliminar a este empleado?"
      />
    </div>
  );
};
