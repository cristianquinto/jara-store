import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { ImagenProducto } from '../components/tienda/ImagenProducto';
import { ProductCard } from '../components/tienda/ProductCard';
import { unsplash } from '../data/productosDemo';
import { tiendaService } from '../services/tiendaService';
import type { ProductoTienda } from '../types/tienda';
import { POLITICAS } from '../config/politicasTienda';

const beneficios = [
  { icon: Truck, titulo: 'Envío a todo el país', texto: 'Recibe tu pedido en la puerta de tu casa.' },
  { icon: RotateCcw, titulo: 'Cambios fáciles', texto: `Tienes ${POLITICAS.diasCambio} días para cambiar tu prenda.` },
  { icon: ShieldCheck, titulo: 'Pago seguro', texto: 'Tus datos protegidos en cada compra.' },
];

const TODAS = 'Todas';

const CardSkeleton: React.FC = () => (
  <div className="flex flex-col bg-paper rounded-xl border border-rule overflow-hidden animate-pulse">
    <div className="aspect-4/5 bg-paper-3" />
    <div className="p-5 space-y-3">
      <div className="h-3 w-1/3 bg-paper-3 rounded" />
      <div className="h-4 w-3/4 bg-paper-3 rounded" />
      <div className="h-6 w-1/2 bg-paper-3 rounded" />
      <div className="h-11 w-full bg-paper-3 rounded-xl mt-5" />
    </div>
  </div>
);

export const LandingPage: React.FC = () => {
  const [productos, setProductos] = useState<ProductoTienda[]>([]);
  const [cargando, setCargando] = useState(true);
  const [categoria, setCategoria] = useState(TODAS);

  useEffect(() => {
    let activo = true;
    tiendaService.getCatalogo().then(({ productos }) => {
      if (!activo) return;
      setProductos(productos);
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, []);

  const categorias = useMemo(
    () => [TODAS, ...Array.from(new Set(productos.map((p) => p.categoria)))],
    [productos]
  );

  const productosVisibles =
    categoria === TODAS ? productos : productos.filter((p) => p.categoria === categoria);

  return (
    <div className="min-h-dvh bg-paper-2 flex flex-col font-sans text-ink">
      <PublicNavbar />

      {/* 1. Hero principal */}
      <section className="bg-inverse text-inverse-ink">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Texto */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] max-w-[16ch] mx-auto lg:mx-0">
              Descubre las últimas
              <br />
              tendencias en moda
            </h1>

            <p className="mt-6 text-base md:text-lg text-inverse-muted max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Renueva tu estilo con nuestras prendas exclusivas. Diseños actuales, materiales de
              calidad y precios pensados para ti.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <a
                href="#coleccion"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 min-h-12 rounded-full bg-paper hover:bg-paper-3 text-ink text-base font-medium transition-colors whitespace-nowrap"
              >
                <span>Ver colección</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Collage de imágenes */}
          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto lg:max-w-none w-full">
            <ImagenProducto
              src={unsplash('1483985988355-763728e1935b', 900)}
              alt="Mujer con bolsas de compras"
              prioridad
              className="row-span-2 w-full h-full min-h-88 rounded-xl ring-1 ring-inverse-rule"
            />
            <ImagenProducto
              src={unsplash('1490481651871-ab68de25d43d', 600)}
              alt="Perchero con prendas de temporada"
              className="w-full aspect-square rounded-xl ring-1 ring-inverse-rule"
            />
            <ImagenProducto
              src={unsplash('1441986300917-64674bd600d8', 600)}
              alt="Interior de tienda de ropa"
              className="w-full aspect-square rounded-xl ring-1 ring-inverse-rule"
            />
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="border-y border-rule bg-paper">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {beneficios.map(({ icon: Icon, titulo, texto }) => (
            <div key={titulo} className="flex items-center gap-4">
              <Icon className="w-6 h-6 shrink-0 text-ink" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-ink">{titulo}</p>
                <p className="text-sm text-muted">{texto}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Productos destacados */}
      <section id="coleccion" className="py-20 md:py-28 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Lo más buscado de la temporada
            </h2>
            <p className="mt-4 text-muted">
              Prendas seleccionadas para que armes tus mejores outfits.
            </p>
          </div>

          {/* Filtro por categoría */}
          {!cargando && categorias.length > 2 && (
            <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Filtrar por categoría">
              {categorias.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoria(cat)}
                  aria-pressed={categoria === cat}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                    categoria === cat
                      ? 'bg-marca border-marca text-accent-ink'
                      : 'bg-paper border-rule text-ink-2 hover:border-rule-2 hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* 1 col celular · 2 tablet · 3 laptop · 4 escritorio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {cargando
              ? Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)
              : productosVisibles.map((producto) => (
                  <ProductCard key={`${producto.origen}-${producto.id}`} producto={producto} />
                ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="px-6 pb-20 md:pb-28">
        <div className="max-w-7xl mx-auto rounded-xl bg-inverse text-inverse-ink px-8 py-16 md:py-20 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mx-auto">
            Compra fácil, rápido y con estilo
          </h2>
          <p className="mt-4 text-inverse-muted max-w-xl mx-auto">
            Encuentra tu próxima prenda favorita y recíbela sin complicaciones.
          </p>
          <a
            href="#coleccion"
            className="mt-8 inline-flex items-center gap-2 px-8 min-h-12 rounded-full bg-paper hover:bg-paper-3 text-ink font-medium transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Comprar ahora</span>
          </a>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
