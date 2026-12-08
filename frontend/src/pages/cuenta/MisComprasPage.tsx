import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageOpen, Receipt, Truck } from 'lucide-react';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { ImagenProducto } from '../../components/tienda/ImagenProducto';
import { miCuentaService, type CompraPropia } from '../../services/miCuentaService';
import { formatoPrecio } from '../../services/tiendaService';
import { enlaceWhatsapp, useInfoTienda } from '../../hooks/useInfoTienda';
import { apiMessage } from '../../utils/http';
import { EstadoCompra, METODO_PAGO } from './componentes';

const fecha = (valor: string) =>
  new Date(valor).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

const unidades = (c: CompraPropia) => c.items.reduce((n, i) => n + i.cantidad, 0);

// Ficha de una compra. Se vuelve a pedir al servidor por ID: si no es del cliente, responde 404.
const DetalleCompra: React.FC<{ id: number | null; onCerrar: () => void }> = ({ id, onCerrar }) => {
  const info = useInfoTienda();
  const [compra, setCompra] = useState<CompraPropia | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id === null) return;
    let vigente = true;
    miCuentaService
      .compra(id)
      .then((c) => {
        if (vigente) {
          setCompra(c);
          setError(null);
        }
      })
      .catch((e) => vigente && setError(apiMessage(e, 'No se pudo cargar la compra')));
    return () => {
      vigente = false;
      setCompra(null);
    };
  }, [id]);

  const pendienteTransferencia = compra?.estado === 'pendiente' && compra.metodoPago === 'transferencia';

  return (
    <Modal isOpen={id !== null} onClose={onCerrar} title={compra ? `Pedido ${compra.folio}` : 'Detalle'} subtitle={compra ? fecha(compra.fecha) : undefined} maxWidth="xl">
      <Alert message={error} />
      {!compra && !error && <div className="h-40 animate-pulse bg-slate-50 rounded-xl" />}
      {compra && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 justify-between">
            <EstadoCompra estado={compra.estado} />
            <p className="text-sm text-slate-600">
              Pago: <span className="font-semibold text-slate-800">{METODO_PAGO[compra.metodoPago] ?? compra.metodoPago}</span>
            </p>
          </div>

          <ul className="divide-y divide-slate-100 border border-slate-100 rounded-xl">
            {compra.items.map((item) => (
              <li key={item.productoId} className="flex items-center gap-3 p-3">
                <ImagenProducto src={item.imagenUrl} alt={item.nombre} className="w-14 h-14 rounded-lg shrink-0" iconClassName="w-6 h-6" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 truncate">{item.nombre}</p>
                  <p className="text-xs text-slate-500">
                    {item.cantidad} × {formatoPrecio.format(item.precioUnitario)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-slate-800 tabular-nums">{formatoPrecio.format(item.subtotal)}</p>
              </li>
            ))}
          </ul>

          <div className="flex justify-between items-center text-base">
            <span className="font-semibold text-slate-700">Total</span>
            <span className="font-bold text-slate-900 tabular-nums">{formatoPrecio.format(compra.total)}</span>
          </div>

          {pendienteTransferencia && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
              Usa <strong>{compra.folio}</strong> como referencia de la transferencia. Los datos de la cuenta te llegaron por correo
              al hacer el pedido; despachamos cuando confirmemos el pago.
              {info?.whatsapp && (
                <>
                  {' '}
                  <a
                    href={enlaceWhatsapp(info.whatsapp, `Hola, quiero confirmar el pago del pedido ${compra.folio}.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline"
                  >
                    Escríbenos por WhatsApp
                  </a>
                  .
                </>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

const ListaCompras: React.FC<{
  titulo: string;
  descripcion: string;
  cargar: () => Promise<CompraPropia[]>;
  vacio: string;
  icono: React.ElementType;
}> = ({ titulo, descripcion, cargar, vacio, icono: Icono }) => {
  const [compras, setCompras] = useState<CompraPropia[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [abierta, setAbierta] = useState<number | null>(null);

  useEffect(() => {
    let vigente = true;
    cargar()
      .then((lista) => vigente && setCompras(lista))
      .catch((e) => vigente && setError(apiMessage(e, 'No se pudo cargar la información')));
    return () => {
      vigente = false;
    };
  }, [cargar]);

  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">{titulo}</h1>
        <p className="text-sm text-slate-500 mt-1">{descripcion}</p>
      </header>

      <Alert message={error} />

      {!compras && !error && (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-slate-100 animate-pulse" />
          ))}
        </div>
      )}

      {compras && compras.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center">
          <PackageOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm text-slate-600 mb-5">{vacio}</p>
          <Link to="/" className="inline-flex px-5 py-2.5 rounded-xl bg-marca hover:bg-marca-hover text-white text-sm font-semibold transition-colors">
            Ir a la tienda
          </Link>
        </div>
      )}

      {compras && compras.length > 0 && (
        <ul className="space-y-3">
          {compras.map((c) => (
            <li key={c.id} className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex flex-wrap items-center gap-4">
              <Icono className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">Pedido {c.folio}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {fecha(c.fecha)}, {unidades(c)} {unidades(c) === 1 ? 'prenda' : 'prendas'}
                </p>
              </div>
              <EstadoCompra estado={c.estado} />
              <p className="w-28 text-right font-bold text-slate-900 tabular-nums">{formatoPrecio.format(c.total)}</p>
              <button
                type="button"
                onClick={() => setAbierta(c.id)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Ver detalle
              </button>
            </li>
          ))}
        </ul>
      )}

      <DetalleCompra id={abierta} onCerrar={() => setAbierta(null)} />
    </div>
  );
};

export const MisPedidosPage: React.FC = () => (
  <ListaCompras
    titulo="Mis pedidos"
    descripcion="Pedidos en curso: aún no se han entregado o estamos confirmando el pago."
    cargar={miCuentaService.pedidos}
    vacio="No tienes pedidos en curso."
    icono={Truck}
  />
);

export const MisComprasPage: React.FC = () => (
  <ListaCompras
    titulo="Mis compras"
    descripcion="Historial de tus compras completadas y canceladas."
    cargar={miCuentaService.compras}
    vacio="Todavía no tienes compras en tu historial."
    icono={Receipt}
  />
);
