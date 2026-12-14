import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { lugarOpcional, nombrePersona, numeroDocumento, revisarDocumentoPorTipo, telefono } from '../validations/reglas';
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
  tipo_documento: z.string().refine((v) => ['CC', 'NIT', 'CE', 'PASAPORTE'].includes(v), 'Tipo de documento inválido'),
  numero_documento: numeroDocumento,
  nombres: nombrePersona('Nombres'),
  apellidos: nombrePersona('Apellidos'),
  email: z.string().trim().email('Correo electrónico inválido').max(100, 'Máximo 100 caracteres'),
  telefono,
  direccion: z.string().max(200, 'Máximo 200 caracteres').optional(),
  ciudad: lugarOpcional('Ciudad'),
  departamento: lugarOpcional('Departamento'),
  estado: z.string().min(1, 'Estado requerido'),
}).superRefine(revisarDocumentoPorTipo);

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
      render: (c) => <span className="font-mono text-xs text-muted">#{c.id}</span>,
    },
    {
      key: 'cliente',
      header: 'Cliente',
      render: (c) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-paper-3 text-ink-2 flex items-center justify-center font-bold text-xs shrink-0">
            {c.nombres.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-ink text-sm">
              {c.nombres} {c.apellidos}
            </p>
            <p className="text-xs text-muted font-mono">
              {c.tipo_documento}: {c.numero_documento}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (c) => <span className="text-xs text-ink-2">{c.email}</span>,
    },
    {
      key: 'telefono',
      header: 'Teléfono',
      render: (c) => <span className="text-xs text-ink-2">{c.telefono}</span>,
    },
    {
      key: 'ubicacion',
      header: 'Ubicación',
      render: (c) => (
        <span className="text-xs text-muted">
          {c.ciudad || 'N/A'}{c.departamento ? `, ${c.departamento}` : ''}
        </span>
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
          Cartera de Clientes
        </h1>
        <p className="text-sm text-muted mt-1">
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
              <label htmlFor="f-nombres" className="etiqueta">Nombres<span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="text"
                {...register('nombres')}
              id="f-nombres"
                className="campo"
              />
              {errors.nombres && (
                <p className="campo-error">{errors.nombres.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="f-apellidos" className="etiqueta">Apellidos<span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="text"
                {...register('apellidos')}
              id="f-apellidos"
                className="campo"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-tipo_documento" className="etiqueta">Tipo Doc.<span className="requerido" aria-hidden="true">*</span></label>
              <select
                {...register('tipo_documento')}
              id="f-tipo_documento"
                className="campo"
              >
                <option value="CC">Cédula de Ciudadanía (CC)</option>
                <option value="NIT">NIT Empresa</option>
                <option value="CE">Cédula de Extranjería (CE)</option>
                <option value="PASAPORTE">Pasaporte</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-numero_documento" className="etiqueta">Número Doc.<span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="text"
                {...register('numero_documento')}
              id="f-numero_documento"
                className="campo"
              />
              {errors.numero_documento && (
                <p className="campo-error">{errors.numero_documento.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-email" className="etiqueta">Correo Electrónico<span className="requerido" aria-hidden="true">*</span></label>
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

            <div>
              <label htmlFor="f-telefono" className="etiqueta">Teléfono<span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="text"
                {...register('telefono')}
              id="f-telefono"
                className="campo"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="f-ciudad" className="etiqueta">Ciudad</label>
              <input
                type="text"
                {...register('ciudad')}
              id="f-ciudad"
                className="campo"
              />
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
            <div className="bg-paper-2 p-4 rounded-xl space-y-2 border border-rule">
              <div className="flex justify-between">
                <span className="text-muted">Documento:</span>
                <span className="font-medium text-ink">
                  {viewingItem.tipo_documento} {viewingItem.numero_documento}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Email:</span>
                <span className="text-ink">{viewingItem.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Teléfono:</span>
                <span className="text-ink">{viewingItem.telefono}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Ciudad:</span>
                <span className="text-ink">{viewingItem.ciudad || 'N/A'}</span>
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
        title="Eliminar Cliente"
        message="¿Estás seguro de que deseas eliminar a este cliente?"
      />
    </div>
  );
};
