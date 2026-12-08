import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, Plus, Eye, Edit2, Trash2 } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  title?: string;
  subtitle?: string;
  columns: Column<T>[];
  data: T[];
  searchField?: (item: T) => string;
  onAddNew?: () => void;
  addNewLabel?: string;
  onView?: (item: T) => void;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  itemsPerPage?: number;
  filterComponent?: React.ReactNode;
  loading?: boolean;
}

const alineacion = (align?: Column<unknown>['align']) =>
  align === 'center' ? 'md:text-center' : align === 'right' ? 'md:text-right' : 'text-left';

// Libro de registros de cada módulo: una tabla sobre el papel, con reglas finas entre filas.
// En pantallas pequeñas cada fila se apila como una ficha con la etiqueta de cada columna,
// para que el nombre del registro y sus acciones siempre queden a la vista.
export function DataTable<T extends { id: number | string }>({
  title,
  subtitle,
  columns,
  data,
  searchField,
  onAddNew,
  addNewLabel = 'Nuevo',
  onView,
  onEdit,
  onDelete,
  itemsPerPage = 8,
  filterComponent,
  loading = false,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredData = useMemo(() => {
    if (!searchTerm.trim() || !searchField) return data;
    const term = searchTerm.toLowerCase();
    return data.filter((item) => searchField(item).toLowerCase().includes(term));
  }, [data, searchTerm, searchField]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);

  const hasActions = onView || onEdit || onDelete;
  const totalColumnas = columns.length + (hasActions ? 1 : 0);

  return (
    <section className="min-w-0">
      {/* Encabezado: título a la izquierda, búsqueda, filtros y la acción principal a la derecha */}
      <div className="flex flex-col gap-4 pb-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          {title && <h2 className="text-lg font-bold text-ink">{title}</h2>}
          {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {searchField && (
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label={title ? `Buscar en ${title.toLowerCase()}` : 'Buscar'}
                placeholder="Buscar…"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="campo pl-9"
              />
            </div>
          )}

          {filterComponent}

          {onAddNew && (
            <button type="button" onClick={onAddNew} className="boton">
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{addNewLabel}</span>
            </button>
          )}
        </div>
      </div>

      <div className="md:overflow-x-auto border-t border-ink">
        <table className="w-full text-left text-sm">
          <thead className="max-md:hidden border-b border-rule">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 first:pl-0 py-3 text-xs font-medium text-muted whitespace-nowrap ${alineacion(col.align)}`}
                >
                  {col.header}
                </th>
              ))}
              {hasActions && (
                <th scope="col" className="pl-4 pr-0 py-3 text-xs font-medium text-muted text-right whitespace-nowrap">
                  Acciones
                </th>
              )}
            </tr>
          </thead>
          <tbody className="text-ink-2">
            {loading ? (
              Array.from({ length: 3 }, (_, i) => (
                <tr key={i} className="border-b border-rule" aria-hidden="true">
                  <td colSpan={totalColumnas} className="py-4">
                    <div className="flex items-center gap-4">
                      <div className="h-3 w-1/4 rounded bg-paper-3" />
                      <div className="h-3 w-1/3 rounded bg-paper-3" />
                      <div className="h-3 w-1/6 rounded bg-paper-3" />
                    </div>
                  </td>
                </tr>
              ))
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={totalColumnas} className="py-12 text-center">
                  <p className="font-medium text-ink">No se encontraron registros</p>
                  <p className="text-sm text-muted mt-1">
                    {searchTerm.trim()
                      ? 'Ningún registro coincide con la búsqueda. Prueba con otras palabras.'
                      : onAddNew
                        ? `Usa «${addNewLabel}» para registrar el primero.`
                        : 'Cuando haya registros, aparecerán aquí.'}
                  </p>
                </td>
              </tr>
            ) : (
              paginatedData.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-rule hover:bg-paper-2 transition-colors max-md:block max-md:py-3"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      data-label={col.header}
                      className={`px-4 first:pl-0 py-3 align-middle ${alineacion(col.align)} max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1.5 max-md:text-right max-md:before:content-[attr(data-label)] max-md:before:text-xs max-md:before:text-muted max-md:before:text-left max-md:before:shrink-0`}
                    >
                      {col.render ? col.render(item) : ((item as Record<string, unknown>)[col.key] as React.ReactNode)}
                    </td>
                  ))}

                  {hasActions && (
                    <td className="pl-4 pr-0 py-3 text-right max-md:block max-md:pt-2 max-md:pl-0">
                      <div className="inline-flex items-center justify-end gap-1">
                        {onView && (
                          <button
                            type="button"
                            onClick={() => onView(item)}
                            title="Ver detalles"
                            aria-label="Ver detalles"
                            className="boton-icono"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            title="Editar"
                            aria-label="Editar"
                            className="boton-icono"
                          >
                            <Edit2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(item)}
                            title="Eliminar"
                            aria-label="Eliminar"
                            className="boton-icono peligro"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
        {loading && (
          <p className="visually-hidden" role="status">
            Cargando registros…
          </p>
        )}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <span className="num">
            {(currentPage - 1) * itemsPerPage + 1} a {Math.min(currentPage * itemsPerPage, filteredData.length)} de{' '}
            {filteredData.length} registros
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              aria-label="Página anterior"
              className="boton-icono"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="num px-2 text-ink-2">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              aria-label="Página siguiente"
              className="boton-icono"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
