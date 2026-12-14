import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { lugarOpcional, nombrePersona, numeroDocumento, revisarDocumentoPorTipo, telefono } from '../validations/reglas';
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
  tipo_documento: z.string().refine((v) => ['CC', 'CE', 'PASAPORTE'].includes(v), 'Tipo de documento inválido'),
  numero_documento: numeroDocumento,
  nombres: nombrePersona('Nombres'),
  apellidos: nombrePersona('Apellidos'),
  email: z.string().trim().email('Correo electrónico no válido').max(100, 'Máximo 100 caracteres'),
  cargo: z.string().trim().min(2, 'Cargo requerido').max(30, 'Máximo 30 caracteres'),
  salario: z.coerce.number().positive('El salario debe ser mayor que 0'),
  telefono,
  direccion: z.string().max(200, 'Máximo 200 caracteres').optional(),
  ciudad: lugarOpcional('Ciudad'),
  departamento: lugarOpcional('Departamento'),
  estado: z.string().min(1, 'Estado requerido'),
}).superRefine(revisarDocumentoPorTipo);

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
      render: (e) => <span className="font-mono text-xs text-muted">#{e.id}</span>,
    },
    {
      key: 'colaborador',
      header: 'Colaborador',
      render: (e) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-paper-3 text-marca flex items-center justify-center font-bold text-xs shrink-0">
            {e.nombres.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-ink text-sm">
              {e.nombres} {e.apellidos}
            </p>
            <p className="text-xs text-muted font-mono">
              {e.tipo_documento}: {e.numero_documento}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'cargo',
      header: 'Cargo',
      render: (e) => (
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-2 font-medium">
          <Briefcase className="w-3.5 h-3.5 text-muted" />
          {e.cargo}
        </span>
      ),
    },
    {
      key: 'salario',
      header: 'Salario',
      render: (e) => (
        <span className="font-medium text-ink">${Number(e.salario).toFixed(2)}</span>
      ),
    },
    {
      key: 'contacto',
      header: 'Contacto',
      render: (e) => (
        <div className="text-xs text-muted">
          <p>{e.email}</p>
          <p className="text-muted">{e.telefono}</p>
        </div>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (e) => <Badge status={e.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Gestión de Personal & Empleados
        </h1>
        <p className="text-sm text-muted mt-1">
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
              {errors.apellidos && (
                <p className="campo-error">{errors.apellidos.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="f-tipo_documento" className="etiqueta">Tipo Doc.<span className="requerido" aria-hidden="true">*</span></label>
              <select
                {...register('tipo_documento')}
              id="f-tipo_documento"
                className="campo"
              >
                <option value="CC">Cédula de Ciudadanía (CC)</option>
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

            <div>
              <label htmlFor="f-cargo" className="etiqueta">Cargo<span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="text"
                {...register('cargo')}
              id="f-cargo"
                className="campo"
              />
              {errors.cargo && (
                <p className="campo-error">{errors.cargo.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

            <div>
              <label htmlFor="f-salario" className="etiqueta">Salario ($)<span className="requerido" aria-hidden="true">*</span></label>
              <input
                type="number"
                step="0.01"
                {...register('salario')}
              id="f-salario"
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
            <div className="bg-paper-2 p-4 rounded-xl space-y-2 border border-rule">
              <div className="flex justify-between">
                <span className="text-muted">Documento:</span>
                <span className="font-medium text-ink">
                  {viewingItem.tipo_documento} {viewingItem.numero_documento}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Cargo:</span>
                <span className="font-medium text-ink">{viewingItem.cargo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Salario Mensual:</span>
                <span className="font-bold text-ink">${Number(viewingItem.salario).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Email:</span>
                <span className="text-ink-2">{viewingItem.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Teléfono:</span>
                <span className="text-ink-2">{viewingItem.telefono}</span>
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
        title="Eliminar Empleado"
        message="¿Estás seguro de que deseas eliminar a este empleado?"
      />
    </div>
  );
};
