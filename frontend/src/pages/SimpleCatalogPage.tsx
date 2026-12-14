import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataTable, Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { runMutation } from '../utils/http';

const catalogSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'Mínimo 2 caracteres')
    .max(30, 'Máximo 30 caracteres')
    .regex(/^[\w\sáéíóúÁÉÍÓÚñÑüÜ\-()+]+$/, 'Solo letras, números, espacios y guiones'),
  descripcion: z.string().max(255).optional(),
  estado: z.string().min(1, 'Estado requerido'),
});

type CatalogFormValues = z.infer<typeof catalogSchema>;

export interface CatalogItem {
  id: number;
  nombre: string;
  descripcion?: string | null;
  estado: string;
}

interface SimpleCatalogPageProps {
  title: string;
  subtitle: string;
  tableTitle: string;
  addLabel: string;
  service: {
    getAll: () => Promise<CatalogItem[]>;
    create: (payload: unknown) => Promise<CatalogItem>;
    update: (id: number, payload: unknown) => Promise<CatalogItem>;
    delete: (id: number) => Promise<void>;
  };
  /** Registros cuyo nombre no se puede cambiar al editarlos (p. ej. los roles del sistema). */
  nombreProtegido?: (item: CatalogItem) => boolean;
}

export const SimpleCatalogPage: React.FC<SimpleCatalogPageProps> = ({
  title,
  subtitle,
  tableTitle,
  addLabel,
  service,
  nombreProtegido,
}) => {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [viewingItem, setViewingItem] = useState<CatalogItem | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof catalogSchema>, unknown, CatalogFormValues>({
    resolver: zodResolver(catalogSchema),
    defaultValues: { nombre: '', descripcion: '', estado: 'activo' },
  });

  // loadData() pide una recarga; el efecto hace la consulta y descarta respuestas viejas.
  const [recarga, setRecarga] = useState(0);
  const loadData = () => setRecarga((n) => n + 1);

  useEffect(() => {
    let vigente = true;
    const cargar = async () => {
      try {
        const lista = await service.getAll();
        if (vigente) setItems(lista);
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
  }, [service, recarga]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormError(null);
    reset({ nombre: '', descripcion: '', estado: 'activo' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: CatalogItem) => {
    setEditingItem(item);
    setFormError(null);
    reset({
      nombre: item.nombre,
      descripcion: item.descripcion || '',
      estado: item.estado,
    });
    setIsModalOpen(true);
  };

  const nombreBloqueado = !!editingItem && !!nombreProtegido?.(editingItem);

  const onSubmit = async (data: CatalogFormValues) => {
    const result = await runMutation(async () => {
      if (editingItem) return service.update(editingItem.id, data);
      return service.create(data);
    }, setFormError);
    if (result) {
      setIsModalOpen(false);
      loadData();
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    const result = await runMutation(() => service.delete(deletingId), setFormError);
    if (result !== null) {
      setDeletingId(null);
      loadData();
    }
  };

  const columns: Column<CatalogItem>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (item) => <span className="font-mono text-xs text-muted">#{item.id}</span>,
    },
    {
      key: 'nombre',
      header: 'Nombre',
      render: (item) => <span className="font-medium text-ink">{item.nombre}</span>,
    },
    {
      key: 'descripcion',
      header: 'Descripción',
      render: (item) => <span className="text-muted text-xs">{item.descripcion || 'Sin descripción'}</span>,
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (item) => <Badge status={item.estado} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        <p className="text-sm text-muted mt-1">{subtitle}</p>
      </div>

      <DataTable
        title={tableTitle}
        columns={columns}
        data={items}
        loading={loading}
        searchField={(item) => `${item.nombre} ${item.descripcion || ''} ${item.estado}`}
        onAddNew={handleOpenCreate}
        addNewLabel={addLabel}
        onView={(item) => setViewingItem(item)}
        onEdit={handleOpenEdit}
        onDelete={(item) => setDeletingId(item.id)}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Editar ${title}` : addLabel}
        subtitle="Completa nombre, descripción y estado"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div>
            <label htmlFor="f-nombre" className="etiqueta">Nombre<span className="requerido" aria-hidden="true">*</span></label>
            <input
              type="text"
              {...register('nombre')}
              id="f-nombre"
              className="campo"
              readOnly={nombreBloqueado}
              aria-describedby={nombreBloqueado ? 'f-nombre-ayuda' : undefined}
            />
            {nombreBloqueado && (
              <p id="f-nombre-ayuda" className="mt-1 text-xs text-muted">
                Es un rol del sistema: su nombre no se puede cambiar. Puedes editar la descripción y el estado.
              </p>
            )}
            {errors.nombre && <p className="campo-error">{errors.nombre.message}</p>}
          </div>
          <div>
            <label htmlFor="f-descripcion" className="etiqueta">Descripción</label>
            <textarea
              rows={2}
              {...register('descripcion')}
              id="f-descripcion"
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
              {editingItem ? 'Guardar Cambios' : 'Crear'}
            </button>
          </div>
        </form>
      </Modal>

      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title={viewingItem.nombre}
          subtitle={`${title} #${viewingItem.id}`}
        >
          <div className="space-y-2 text-sm bg-paper-2 p-4 rounded-xl border border-rule">
            <div className="flex justify-between">
              <span className="text-muted">Descripción</span>
              <span className="text-ink">{viewingItem.descripcion || 'Sin descripción'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Estado</span>
              <Badge status={viewingItem.estado} />
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title={`Eliminar registro`}
        message="Esta acción no se puede deshacer."
      />
    </div>
  );
};
