import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Tags } from 'lucide-react';
import { DataTable, Column } from '../components/ui/DataTable';
import { runMutation } from '../utils/http';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Badge } from '../components/ui/Badge';
import { categoriasService } from '../services/categoriasService';
import { Categoria } from '../types';
import { useAuth } from '../context/authContext';

const categoriaSchema = z.object({
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  descripcion: z.string().optional(),
  estado: z.string().min(1, 'Estado requerido'),
});

type CategoriaFormValues = z.infer<typeof categoriaSchema>;

export const CategoriasPage: React.FC = () => {
  // Eliminar es solo del Admin (el backend también lo exige); el Empleado consulta, crea y edita.
  const { rolActivo } = useAuth();
  const puedeEliminar = rolActivo === 'Admin';
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Categoria | null>(null);
  const [viewingItem, setViewingItem] = useState<Categoria | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof categoriaSchema>, unknown, CategoriaFormValues>({
    resolver: zodResolver(categoriaSchema),
    defaultValues: {
      nombre: '',
      descripcion: '',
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
        const list = await categoriasService.getAll();
        if (!vigente) return;
        setCategorias(list);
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
      descripcion: '',
      estado: 'activo',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Categoria) => {
    setFormError(null);
    setEditingItem(item);
    reset({
      nombre: item.nombre,
      descripcion: item.descripcion || '',
      estado: item.estado,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: CategoriaFormValues) => {
    const guardado = await runMutation(
      () => (editingItem ? categoriasService.update(editingItem.id, data) : categoriasService.create(data)),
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
    const eliminado = await runMutation(() => categoriasService.delete(id), setErrorAccion);
    if (eliminado !== null) loadData();
  };

  const columns: Column<Categoria>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (c) => <span className="font-mono text-xs text-slate-400">#{c.id}</span>,
    },
    {
      key: 'nombre',
      header: 'CATEGORÍA',
      render: (c) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-neutral-100 text-marca flex items-center justify-center font-bold text-xs shrink-0">
            <Tags className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">{c.nombre}</p>
            <p className="text-xs text-slate-400">{c.descripcion || 'Sin descripción'}</p>
          </div>
        </div>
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
          Categorías de Productos
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Familias y clasificaciones para segmentar el inventario y catálogo comercial
        </p>
      </div>

      <Alert message={errorAccion} />
      <DataTable
        loading={loading}
        title="Familias de Productos"
        columns={columns}
        data={categorias}
        searchField={(c) => `${c.nombre} ${c.descripcion || ''}`}
        onAddNew={handleOpenCreate}
        addNewLabel="Nueva Categoría"
        onView={(c) => setViewingItem(c)}
        onEdit={handleOpenEdit}
        onDelete={puedeEliminar ? (c) => setDeletingId(c.id) : undefined}
      />

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Editar Categoría' : 'Nueva Categoría'}
        subtitle="Ingresa el nombre y descripción para la familia de productos"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert message={formError} />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre de la Categoría
            </label>
            <input
              type="text"
              {...register('nombre')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              placeholder="Ej. Tecnología"
            />
            {errors.nombre && (
              <p className="text-xs text-rose-500 mt-1">{errors.nombre.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Descripción
            </label>
            <textarea
              rows={2}
              {...register('descripcion')}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-marca/20 focus:border-marca focus:outline-none"
              placeholder="Breve reseña del tipo de artículos incluidos..."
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
              {editingItem ? 'Guardar Cambios' : 'Crear Categoría'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {viewingItem && (
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title="Ficha de Categoría"
          subtitle={viewingItem.nombre}
        >
          <div className="space-y-3 text-sm">
            <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Nombre:</span>
                <span className="font-semibold text-slate-800">{viewingItem.nombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Descripción:</span>
                <span className="text-slate-800">{viewingItem.descripcion || 'Sin descripción'}</span>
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
        title="Eliminar Categoría"
        message="¿Estás seguro de que deseas eliminar esta categoría?"
      />
    </div>
  );
};
