import type { EstadoOrden } from "../Interfaces/IOrden";

// Orden en que avanza una reparación. "Cancelado" queda fuera: es una salida, no un paso.
export const FLUJO_ESTADOS: EstadoOrden[] = [
  "Recibido",
  "EnDiagnostico",
  "Presupuestado",
  "EnReparacion",
  "Listo",
  "Entregado",
];

export const ETIQUETAS_ESTADO: Record<EstadoOrden, string> = {
  Recibido: "Recibido",
  EnDiagnostico: "Diagnóstico",
  Presupuestado: "Presupuesto",
  EnReparacion: "Reparación",
  Listo: "Listo",
  Entregado: "Entregado",
  Cancelado: "Cancelado",
};
