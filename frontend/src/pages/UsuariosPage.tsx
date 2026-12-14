import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AYUDA_CONTRASENA, contrasenaSegura } from '../validations/reglas';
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
  // Vacía al editar = no cambiarla; si se escribe, debe ser segura. Al crear es obligatoria (ver onSubmit).
  contrase_a: contrasenaSegura.or(z.literal('')).optional(),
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
      contrase_a: '',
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
    if (!editingItem && !data.contrase_a) {
      setFormError('La contraseña inicial es obligatoria. ' + AYUDA_CONTRASENA);
      return;
    }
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
      render: (u) => <span className="font-mono text-xs text-muted">#{u.id}</span>,
    },
    {
      key: 'nombre',
      header: 'Usuario',
      render: (u) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-paper-3 text-marca flex items-center justify-center font-bold text-xs shrink-0">
            {u.nombre.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-ink text-sm">{u.nombre}</p>
            <p className="text-xs text-muted">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'rol',
      header: 'Rol asignado',
      render: (u) => {
        const r = u.roles || roles.find((rol) => rol.id === u.rolId);
        const rolName = r?.nombre || 'Admin';
        return <Badge status={rolName} />;
      },
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (u) => <Badge status={u.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Usuarios & Permisos de Acceso
        </h1>
        <p className="text-sm text-muted mt-1">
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
            <label htmlFor="f-nombre" className="etiqueta">
              Nombre Completo
            <span className="requerido" aria-hidden="true">*</span></label>
            <input
              type="text"
              {...register('nombre')}
              id="f-nombre"
              className="campo"
            />
            {errors.nombre && (
              <p className="campo-error">{errors.nombre.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="f-email" className="etiqueta">
              Correo Electrónico
            <span className="requerido" aria-hidden="true">*</span></label>
            <input
              type="email"
              {...register('email')}
              id="f-email"
              className="campo"
            />
            {errors.email && (
              <p className="campo-error">{errors.email.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-rolId" className="etiqueta">
                Rol del Sistema
              <span className="requerido" aria-hidden="true">*</span></label>
              <select
                {...register('rolId')}
              id="f-rolId"
                className="campo"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-estado" className="etiqueta">Estado<span className="requerido" aria-hidden="true">*</span></label>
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
            <label htmlFor="f-contrase_a" className="etiqueta">
              {editingItem ? 'Nueva Contraseña (dejar vacío para no cambiar)' : 'Contraseña Inicial'}
            </label>
            <input
              type="password"
              placeholder="••••••••"
              {...register('contrase_a')}
              id="f-contrase_a"
              className="campo"
            />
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
            <div className="bg-paper-2 p-4 rounded-xl space-y-2 border border-rule">
              <div className="flex justify-between">
                <span className="text-muted">Nombre:</span>
                <span className="font-medium text-ink">{viewingItem.nombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Email:</span>
                <span className="text-ink">{viewingItem.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Rol:</span>
                <Badge status={viewingItem.roles?.nombre || 'Admin'} />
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
        title="Eliminar Usuario"
        message="¿Estás seguro de que deseas eliminar este usuario del sistema?"
      />
    </div>
  );
};
