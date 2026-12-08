import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataTable, Column } from '../components/ui/DataTable';
import { runMutation } from '../utils/http';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { clientesService } from '../services/clientesService';
import { Cliente } from '../types';
import { useAuth } from '../context/authContext';

const clienteSchema = z.object({
  tipo_documento: z.string().min(1, 'Tipo de documento requerido'),
  numero_documento: z.string().min(5, 'Mínimo 5 caracteres'),
  nombres: z.string().min(2, 'Nombres requeridos'),
  apellidos: z.string().min(2, 'Apellidos requeridos'),
  email: z.string().email('Correo electrónico inválido'),
  telefono: z.string().min(7, 'Teléfono requerido'),
  direccion: z.string().optional(),
  ciudad: z.string().optional(),
  departamento: z.string().optional(),
  estado: z.string().min(1, 'Estado requerido'),
});

type ClienteFormValues = z.infer<typeof clienteSchema>;

export const ClientesPage: React.FC = () => {
  // Eliminar es solo del Admin (el backend también lo exige); el Empleado consulta, crea y edita.
  const { rolActivo } = useAuth();
  const puedeEliminar = rolActivo === 'Admin';
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Cliente | null>(null);
  const [viewingItem, setViewingItem] = useState<Cliente | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof clienteSchema>, unknown, ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
    defaultValues: {
      tipo_documento: 'CC',
      numero_documento: '',
      nombres: '',
      apellidos: '',
      email: '',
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
        const list = await clientesService.getAll();
        if (!vigente) return;
        setClientes(list);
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
      telefono: '+57 300 123 4567',
      direccion: 'Calle Comercial #12-34',
      ciudad: 'Bogotá',
      departamento: 'Cundinamarca',
      estado: 'activo',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Cliente) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      tipo_documento: item.tipo_documento,
      numero_documento: item.numero_documento,
      nombres: item.nombres,
      apellidos: item.apellidos,
      email: item.email,
      telefono: item.telefono,
      direccion: item.direccion || '',
      ciudad: item.ciudad || '',
      departamento: item.departamento || '',
      estado: item.estado,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: ClienteFormValues) => {
    const guardado = await runMutation(
      () => (editingItem ? clientesService.update(editingItem.id, data) : clientesService.create(data)),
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
    const eliminado = await runMutation(() => clientesService.delete(id), setErrorAccion);
    if (eliminado !== null) loadData();
  };

  const columns: Column<Cliente>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (c) => <span className="font-mono text-xs text-slate-400">#{c.id}</span>,
    },
    {
      key: 'cliente',
      header: 'CLIENTE',
      render: (c) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
            {c.nombres.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">
              {c.nombres} {c.apellidos}
            </p>
            <p className="text-[11px] text-slate-400 font-mono">
              {c.tipo_documento}: {c.numero_documento}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'EMAIL',
      render: (c) => <span className="text-xs text-slate-600">{c.email}</span>,
    },
    {
      key: 'telefono',
      header: 'TELÉFONO',
      render: (c) => <span className="text-xs text-slate-600">{c.telefono}</span>,
    },
    {
      key: 'ubicacion',
      header: 'UBICACIÓN',
      render: (c) => (
        <span className="text-xs text-slate-500">
          {c.ciudad || 'N/A'}{c.departamento ? `, ${c.departamento}` : ''}
        </span>
      ),
    },
    {
      key: 'estado',
      header: 'ESTADO',
      render: (c) => <Badge status={c.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Cartera de Clientes
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Base de datos de compradores, números de identificación fiscal y canales de contacto
        </p>
      </div>

      <Alert message={errorAccion} />
      <DataTable
        loading={loading}
        title="Directorio de Clientes"
        columns={columns}
        data={clientes}
        searchField={(c) =>
          `${c.nombres} ${c.apellidos} ${c.numero_documento} ${c.email} ${c.telefono}`
        }
        onAddNew={handleOpenCreate}
        addNewLabel="Nuevo Cliente"
        onView={(c) => setViewingItem(c)}
        onEdit={handleOpenEdit}
        onDelete={puedeEliminar ? (c) => setDeletingId(c.id) : undefined}
      />

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
        subtitle="Ingresa los datos fiscales y de contacto"
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombres</label>
              <input
                type="text"
                {...register('nombres')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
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
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo Doc.</label>
              <select
                {...register('tipo_documento')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              >
                <option value="CC">Cédula de Ciudadanía (CC)</option>
                <option value="NIT">NIT Empresa</option>
                <option value="CE">Cédula de Extranjería (CE)</option>
                <option value="PASAPORTE">Pasaporte</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Número Doc.</label>
              <input
                type="text"
                {...register('numero_documento')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              />
              {errors.numero_documento && (
                <p className="text-xs text-rose-500 mt-1">{errors.numero_documento.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico</label>
              <input
                type="email"
                {...register('email')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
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
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ciudad</label>
              <input
                type="text"
                {...register('ciudad')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select
                {...register('estado')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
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
              className="px-5 py-2 text-sm font-semibold text-white bg-marca hover:bg-marca-hover rounded-xl shadow-xs cursor-pointer"
            >
              {editingItem ? 'Guardar Cambios' : 'Registrar Cliente'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Ficha del Cliente"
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
                <span className="text-slate-500">Email:</span>
                <span className="text-slate-800">{viewingItem.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Teléfono:</span>
                <span className="text-slate-800">{viewingItem.telefono}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ciudad:</span>
                <span className="text-slate-800">{viewingItem.ciudad || 'N/A'}</span>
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
        title="Eliminar Cliente"
        message="¿Estás seguro de que deseas eliminar a este cliente?"
      />
    </div>
  );
};
