import React, { Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { X } from 'lucide-react';
import { CargandoPagina } from '../CargandoPagina';

export const AppLayout: React.FC = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // El menú móvil se cierra con Escape, como cualquier panel superpuesto.
  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, [mobileSidebarOpen]);

  return (
    <div className="min-h-dvh bg-paper font-sans text-ink">
      {/* Menú lateral de escritorio: fijo a la izquierda, la página se desplaza a su derecha */}
      <div className="hidden lg:block fixed inset-y-0 left-0 w-64 z-[200]">
        <Sidebar />
      </div>

      {/* Menú lateral en pantallas pequeñas: un cajón que se cierra al elegir una opción */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-[400] lg:hidden">
          <div className="fixed inset-0 bg-scrim" onClick={() => setMobileSidebarOpen(false)} />
          <div
            className="modal-entrada fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-paper-2 shadow-overlay flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('a')) setMobileSidebarOpen(false);
            }}
          >
            <div className="flex justify-end px-3 pt-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Cerrar menú"
                className="boton-icono"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <Sidebar />
            </div>
          </div>
        </div>
      )}

      <div className="lg:pl-64 flex flex-col min-h-dvh min-w-0">
        <Navbar onMobileMenuToggle={() => setMobileSidebarOpen(true)} />
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-10">
          {/* El menú y la barra superior quedan visibles mientras carga la página */}
          <Suspense fallback={<CargandoPagina />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};
