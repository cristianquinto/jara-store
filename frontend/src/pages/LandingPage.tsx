import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, ShieldCheck, ShoppingBag, Sparkles, Truck } from 'lucide-react';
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
  <div className="flex flex-col bg-white rounded-2xl border border-stone-100 overflow-hidden animate-pulse">
    <div className="aspect-[4/5] bg-stone-100" />
    <div className="p-5 space-y-3">
      <div className="h-3 w-1/3 bg-stone-100 rounded" />
      <div className="h-4 w-3/4 bg-stone-100 rounded" />
      <div className="h-6 w-1/2 bg-stone-100 rounded" />
      <div className="h-11 w-full bg-stone-100 rounded-xl mt-5" />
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
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans text-slate-900">
      <PublicNavbar />

      {/* 1. Hero principal */}
      <section className="relative overflow-hidden bg-marca text-white">
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Texto */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold uppercase tracking-[0.2em] mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nueva colección disponible</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Descubre las últimas{' '}
              <span className="text-neutral-400">tendencias en moda</span>
            </h1>

            <p className="mt-6 text-base md:text-lg text-neutral-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Renueva tu estilo con nuestras prendas exclusivas. Diseños actuales, materiales de
              calidad y precios pensados para ti.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <a
                href="#coleccion"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white hover:bg-neutral-200 text-marca text-base font-semibold transition-colors"
              >
                <span>Ver colección</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#coleccion"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full border border-white/30 hover:border-white hover:bg-white/5 text-white text-base font-medium transition-colors"
              >
                Comprar ahora
              </a>
            </div>
          </div>

          {/* Collage de imágenes */}
          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto lg:max-w-none w-full">
            <ImagenProducto
              src={unsplash('1483985988355-763728e1935b', 900)}
              alt="Mujer con bolsas de compras"
              className="row-span-2 w-full h-full min-h-[22rem] rounded-3xl ring-1 ring-white/10"
            />
            <ImagenProducto
              src={unsplash('1490481651871-ab68de25d43d', 600)}
              alt="Perchero con prendas de temporada"
              className="w-full aspect-square rounded-3xl ring-1 ring-white/10"
            />
            <ImagenProducto
              src={unsplash('1441986300917-64674bd600d8', 600)}
              alt="Interior de tienda de ropa"
              className="w-full aspect-square rounded-3xl ring-1 ring-white/10"
            />
          </div>
        </div>

        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-white/5 blur-3xl rounded-full pointer-events-none" />
      </section>

      {/* Beneficios */}
      <section className="border-y border-stone-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {beneficios.map(({ icon: Icon, titulo, texto }) => (
            <div key={titulo} className="flex items-center gap-4">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-neutral-100 text-marca flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{titulo}</p>
                <p className="text-sm text-slate-500">{texto}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Productos destacados */}
      <section id="coleccion" className="py-20 md:py-28 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-marca">
              Productos destacados
            </span>
            <h2 className="mt-3 text-3xl md:text-4xl font-extrabold tracking-tight">
              Lo más buscado de la temporada
            </h2>
            <p className="mt-4 text-slate-500">
              Prendas seleccionadas para que armes tus mejores outfits.
            </p>
          </div>

          {/* Filtro por categoría */}
          {!cargando && categorias.length > 2 && (
            <div className="flex flex-wrap justify-center gap-2 mb-12">
              {categorias.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoria(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                    categoria === cat
                      ? 'bg-marca border-marca text-white'
                      : 'bg-white border-stone-200 text-slate-600 hover:border-slate-400 hover:text-slate-900'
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
        <div className="max-w-7xl mx-auto rounded-3xl bg-marca text-white px-8 py-16 md:py-20 text-center relative overflow-hidden">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight relative z-10">
            Compra fácil, rápido y con estilo
          </h2>
          <p className="mt-4 text-neutral-400 max-w-xl mx-auto relative z-10">
            Encuentra tu próxima prenda favorita y recíbela sin complicaciones.
          </p>
          <a
            href="#coleccion"
            className="relative z-10 mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white hover:bg-neutral-200 text-marca font-semibold transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Comprar ahora</span>
          </a>
          <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-white/10 blur-3xl rounded-full pointer-events-none" />
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
