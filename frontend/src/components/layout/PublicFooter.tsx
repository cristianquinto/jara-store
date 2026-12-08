import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { enlaceWhatsapp, useInfoTienda } from '../../hooks/useInfoTienda';
import { POLITICAS } from '../../config/politicasTienda';

const enlaceCls = 'hover:text-[#0D786A] transition-colors';

export const PublicFooter: React.FC = () => {
  const info = useInfoTienda();
  const nombre = info?.nombre || 'GesCom';

  return (
    <footer className="bg-white border-t border-stone-200/70 text-slate-500 text-sm">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#0D786A] flex items-center justify-center shadow-xs">
                <BookOpen className="w-4 h-4 text-white stroke-[2.2]" />
              </span>
              <span className="font-bold text-slate-900 text-base">{nombre}</span>
            </Link>
            <p className="leading-relaxed">
              Descubre las últimas tendencias en moda y renueva tu estilo con nuestras prendas.
            </p>
          </div>

          <nav aria-label="Tienda">
            <h2 className="font-semibold text-slate-900 text-xs uppercase tracking-wider mb-4">Tienda</h2>
            <ul className="space-y-2.5">
              <li>
                <a href="/#coleccion" className={enlaceCls}>
                  Colección
                </a>
              </li>
              <li>
                <Link to="/checkout" className={enlaceCls}>
                  Mi carrito
                </Link>
              </li>
              <li>
                <Link to="/como-comprar" className={enlaceCls}>
                  Cómo comprar
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Ayuda">
            <h2 className="font-semibold text-slate-900 text-xs uppercase tracking-wider mb-4">Ayuda</h2>
            <ul className="space-y-2.5">
              <li>
                <Link to="/como-comprar#pagos" className={enlaceCls}>
                  Medios de pago
                </Link>
              </li>
              <li>
                <Link to="/como-comprar#envios" className={enlaceCls}>
                  Envíos
                </Link>
              </li>
              <li>
                <Link to="/como-comprar#cambios" className={enlaceCls}>
                  Cambios ({POLITICAS.diasCambio} días)
                </Link>
              </li>
              <li>
                <Link to="/contacto" className={enlaceCls}>
                  Contacto
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="font-semibold text-slate-900 text-xs uppercase tracking-wider mb-4">Contáctanos</h2>
            <ul className="space-y-2.5">
              {info?.whatsapp && (
                <li>
                  <a
                    href={enlaceWhatsapp(info.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 ${enlaceCls}`}
                  >
                    <MessageCircle className="w-4 h-4 text-[#0D786A]" />
                    WhatsApp
                  </a>
                </li>
              )}
              {info?.telefono && (
                <li className="inline-flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#0D786A]" />
                  {info.telefono}
                </li>
              )}
              {info?.email && (
                <li>
                  <a href={`mailto:${info.email}`} className={`inline-flex items-center gap-2 ${enlaceCls}`}>
                    <Mail className="w-4 h-4 text-[#0D786A]" />
                    {info.email}
                  </a>
                </li>
              )}
              {info?.ciudad && (
                <li className="inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0D786A]" />
                  {info.ciudad}
                </li>
              )}
              <li>
                <Link to="/contacto" className={enlaceCls}>
                  Escríbenos un mensaje
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-100 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {nombre}. Todos los derechos reservados.
          </p>
          <Link to="/login" className="hover:text-slate-600 transition-colors">
            Acceso empleados
          </Link>
        </div>
      </div>
    </footer>
  );
};
