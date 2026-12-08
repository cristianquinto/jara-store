import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataTable, Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { usuariosService } from '../services/usuariosService';
import { rolesService } from '../services/rolesService';
import { Usuario, Rol } from '../types';
import { Alert } from '../components/ui/Alert';
import { runMutation } from '../utils/http';

const usuarioSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres').max(30),
  email: z.string().email('Correo electrónico no válido'),
  rolId: z.coerce.number().min(1, 'Selecciona un rol'),
  contrase_a: z.string().optional(),
  estado: z.string().min(1, 'Selecciona estado'),
});

type UsuarioFormValues = z.infer<typeof usuarioSchema>;

export const UsuariosPage: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Usuario | null>(null);
  const [viewingItem, setViewingItem] = useState<Usuario | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof usuarioSchema>, unknown, UsuarioFormValues>({
    resolver: zodResolver(usuarioSchema),
    defaultValues: {
      nombre: '',
      email: '',
      rolId: 1,
      contrase_a: '',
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
        const [uList, rList] = await Promise.all([usuariosService.getAll(), rolesService.getAll()]);
        if (!vigente) return;
        setUsuarios(uList);
        setRoles(rList);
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
      nombre: '',
      email: '',
      rolId: roles[0]?.id || 1,
      contrase_a: 'password123',
      estado: 'activo',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Usuario) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      nombre: item.nombre,
      email: item.email,
      rolId: item.rolId,
      contrase_a: '',
      estado: item.estado,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: UsuarioFormValues) => {
    const guardado = await runMutation(
      () => (editingItem ? usuariosService.update(editingItem.id, data) : usuariosService.create(data)),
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
    const eliminado = await runMutation(() => usuariosService.delete(id), setErrorAccion);
    if (eliminado !== null) loadData();
  };

  const columns: Column<Usuario>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (u) => <span className="font-mono text-xs text-slate-400">#{u.id}</span>,
    },
    {
      key: 'nombre',
      header: 'USUARIO',
      render: (u) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-teal-50 text-[#0D786A] flex items-center justify-center font-bold text-xs shrink-0">
            {u.nombre.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">{u.nombre}</p>
            <p className="text-xs text-slate-400">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'rol',
      header: 'ROL ASIGNADO',
      render: (u) => {
        const r = u.roles || roles.find((rol) => rol.id === u.rolId);
        const rolName = r?.nombre || 'Admin';
        return <Badge status={rolName} />;
      },
    },
    {
      key: 'estado',
      header: 'ESTADO',
      render: (u) => <Badge status={u.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Usuarios & Permisos de Acceso
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Control de credenciales, roles asignados y seguridad en la plataforma
        </p>
      </div>

      <Alert message={errorAccion} />
      <DataTable
        loading={loading}
        title="Cuentas del Sistema"
        columns={columns}
        data={usuarios}
        searchField={(u) => `${u.nombre} ${u.email} ${u.roles?.nombre || ''}`}
        onAddNew={handleOpenCreate}
        addNewLabel="Nuevo Usuario"
        onView={(u) => setViewingItem(u)}
        onEdit={handleOpenEdit}
        onDelete={(u) => setDeletingId(u.id)}
      />

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Editar Usuario' : 'Crear Nueva Cuenta'}
        subtitle="Asigna permisos y datos de acceso para el usuario"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre Completo
            </label>
            <input
              type="text"
              {...register('nombre')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
            />
            {errors.nombre && (
              <p className="text-xs text-rose-500 mt-1">{errors.nombre.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              {...register('email')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
            />
            {errors.email && (
              <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rol del Sistema
              </label>
              <select
                {...register('rolId')}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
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

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {editingItem ? 'Nueva Contraseña (dejar vacío para no cambiar)' : 'Contraseña Inicial'}
            </label>
            <input
              type="password"
              placeholder="••••••••"
              {...register('contrase_a')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
            />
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
              {editingItem ? 'Guardar Cambios' : 'Crear Usuario'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Ficha del Usuario"
          subtitle={viewingItem.nombre}
        >
          <div className="space-y-3 text-sm">
            <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Nombre:</span>
                <span className="font-semibold text-slate-800">{viewingItem.nombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email:</span>
                <span className="text-slate-800">{viewingItem.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Rol:</span>
                <Badge status={viewingItem.roles?.nombre || 'Admin'} />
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
        title="Eliminar Usuario"
        message="¿Estás seguro de que deseas eliminar este usuario del sistema?"
      />
    </div>
  );
};
