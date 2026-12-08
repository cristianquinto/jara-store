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
  nombre: z.string().min(2, 'Mínimo 2 caracteres').max(30, 'Máximo 30 caracteres'),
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
}

export const SimpleCatalogPage: React.FC<SimpleCatalogPageProps> = ({
  title,
  subtitle,
  tableTitle,
  addLabel,
  service,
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
      render: (item) => <span className="font-mono text-xs text-slate-400">#{item.id}</span>,
    },
    {
      key: 'nombre',
      header: 'Nombre',
      render: (item) => <span className="font-semibold text-slate-800">{item.nombre}</span>,
    },
    {
      key: 'descripcion',
      header: 'Descripción',
      render: (item) => <span className="text-slate-500 text-xs">{item.descripcion || '—'}</span>,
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
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre</label>
            <input
              type="text"
              {...register('nombre')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-[#0D786A]/20 focus:border-[#0D786A] focus:outline-none"
            />
            {errors.nombre && <p className="text-xs text-rose-500 mt-1">{errors.nombre.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción</label>
            <textarea
              rows={2}
              {...register('descripcion')}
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
          <div className="space-y-2 text-sm bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-500">Descripción</span>
              <span className="text-slate-800">{viewingItem.descripcion || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Estado</span>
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
