import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Shield, Heart } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-100 text-slate-500 text-sm">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0D786A] flex items-center justify-center shadow-xs">
                <BookOpen className="w-4 h-4 text-white stroke-[2.2]" />
              </div>
              <span className="font-bold text-slate-900 text-base">GesCom</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Plataforma integral para gestión de inventarios, facturación, contabilidad y nómina
              empresarial. Diseñado para optimizar procesos comerciales.
            </p>
          </div>

          {/* Links Col 1 */}
          <div>
            <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-wider mb-4">
              Módulos Principales
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/inventario" className="hover:text-[#0D786A] transition-colors">
                  Control de Inventario
                </Link>
              </li>
              <li>
                <Link to="/ventas" className="hover:text-[#0D786A] transition-colors">
                  Punto de Ventas & Facturación
                </Link>
              </li>
              <li>
                <Link to="/contabilidad" className="hover:text-[#0D786A] transition-colors">
                  Libro Contable & Egresos
                </Link>
              </li>
              <li>
                <Link to="/cobranza" className="hover:text-[#0D786A] transition-colors">
                  Gestión de Cobranzas
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Col 2 */}
          <div>
            <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-wider mb-4">
              Recursos
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/planes" className="hover:text-[#0D786A] transition-colors">
                  Planes & Tarifas
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#0D786A] transition-colors">
                  Acceso al Sistema
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-[#0D786A] transition-colors">
                  Contacto
                </Link>
              </li>
              <li>
                <span className="text-slate-400">Términos del Servicio</span>
              </li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-wider mb-4">
              Seguridad & Soporte
            </h4>
            <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl mb-3 border border-emerald-100">
              <Shield className="w-4 h-4 shrink-0 text-[#0D786A]" />
              <span>Conexión cifrada JWT con Prisma ORM</span>
            </div>
            <p className="text-xs text-slate-400">soporte@gescom.com</p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} GesCom - Sistema de Gestión Empresarial. Todos los derechos reservados.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Diseñado con precisión en React & Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
};
