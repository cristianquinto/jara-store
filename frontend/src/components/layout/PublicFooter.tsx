import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { enlaceWhatsapp, useInfoTienda } from '../../hooks/useInfoTienda';
import { POLITICAS } from '../../config/politicasTienda';
import { Logo, NOMBRE_MARCA } from '../marca/Logo';

const enlaceCls = 'hover:text-inverse-ink transition-colors';

export const PublicFooter: React.FC = () => {
  const info = useInfoTienda();
  const nombre = info?.nombre || NOMBRE_MARCA;

  return (
    <footer className="bg-inverse text-inverse-muted text-sm">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/" className="inline-block" aria-label={`${nombre}, inicio`}>
              <Logo variante="claro" className="w-28 h-28" />
            </Link>
            <p className="leading-relaxed">
              Descubre las últimas tendencias en moda y renueva tu estilo con nuestras prendas.
            </p>
          </div>

          <nav aria-label="Tienda">
            <h2 className="font-medium text-inverse-ink text-sm mb-4">Tienda</h2>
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
            <h2 className="font-medium text-inverse-ink text-sm mb-4">Ayuda</h2>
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
            <h2 className="font-medium text-inverse-ink text-sm mb-4">Contáctanos</h2>
            <ul className="space-y-2.5">
              {info?.whatsapp && (
                <li>
                  <a
                    href={enlaceWhatsapp(info.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 ${enlaceCls}`}
                  >
                    <MessageCircle className="w-4 h-4 text-inverse-ink" aria-hidden="true" />
                    WhatsApp
                  </a>
                </li>
              )}
              {info?.telefono && (
                <li className="inline-flex items-center gap-2">
                  <Phone className="w-4 h-4 text-inverse-ink" aria-hidden="true" />
                  {info.telefono}
                </li>
              )}
              {info?.email && (
                <li>
                  <a href={`mailto:${info.email}`} className={`inline-flex items-center gap-2 ${enlaceCls}`}>
                    <Mail className="w-4 h-4 text-inverse-ink" aria-hidden="true" />
                    {info.email}
                  </a>
                </li>
              )}
              {info?.ciudad && (
                <li className="inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-inverse-ink" aria-hidden="true" />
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

        <div className="border-t border-inverse-rule mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-inverse-muted">
          <p>
            © {new Date().getFullYear()} {nombre}. Todos los derechos reservados.
          </p>
          <Link to="/login" className="hover:text-inverse-ink transition-colors">
            Iniciar sesión
          </Link>
        </div>
      </div>
    </footer>
  );
};
