export function toNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function money(value: unknown): string {
  return `$${toNumber(value).toFixed(2)}`;
}

export function formatDate(value?: string | Date | null, fallback = '—'): string {
  if (!value) return fallback;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Mismo formato que usa el backend (contabilidad, tienda y correos): VTA-<id>.
export function folioVenta(id: number): string {
  return `VTA-${id}`;
}

export function fullName(
  person?: { nombres?: string; apellidos?: string } | null,
  fallback = 'N/A'
): string {
  if (!person) return fallback;
  const name = `${person.nombres || ''} ${person.apellidos || ''}`.trim();
  return name || fallback;
}

export function randomDocumento(): string {
  return String(1000000000 + Math.floor(Math.random() * 899999999)).slice(0, 10);
}
