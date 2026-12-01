// Formato de fechas y moneda de las pantallas de órdenes.

const FORMATO_FECHA = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const FORMATO_FECHA_HORA = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const FORMATO_MONEDA = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatear(formato: Intl.DateTimeFormat, iso: string | null | undefined): string {
  const fecha = iso ? new Date(iso) : null;
  return fecha && !Number.isNaN(fecha.getTime()) ? formato.format(fecha) : "—";
}

export const formatearFecha = (iso: string | null | undefined) => formatear(FORMATO_FECHA, iso);
export const formatearFechaHora = (iso: string | null | undefined) =>
  formatear(FORMATO_FECHA_HORA, iso);

export function formatearMoneda(valor: number): string {
  return FORMATO_MONEDA.format(valor);
}

// <input type="date"> trabaja con "YYYY-MM-DD"
export function paraInputFecha(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 10) : "";
}

export function describirEquipo(
  tipo: string | null,
  marca: string | null,
  modelo: string | null,
): string {
  return [tipo, marca, modelo].filter(Boolean).join(" ") || "Equipo sin datos";
}
