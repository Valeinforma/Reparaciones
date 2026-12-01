export type EstadoOrden =
  | "Recibido"
  | "EnDiagnostico"
  | "Presupuestado"
  | "EnReparacion"
  | "Listo"
  | "Entregado"
  | "Cancelado";

export type TipoLinea = "servicio" | "repuesto";

export interface IOrdenDetalle {
  id: number;
  servicioId: number;
  servicioNombre: string;
  cantidad: number;
  precio: number;
  subtotal: number;
}

export interface IOrdenRepuestoDetalle {
  id: number;
  repuestoId: number;
  repuestoNombre: string;
  cantidad: number;
  precio: number;
  subtotal: number;
}

export default interface IOrden {
  id: number;
  numeroOrden: string;
  equipoId: number;
  equipoTipo: string | null;
  equipoMarca: string | null;
  equipoModelo: string | null;
  equipoNumeroSerie: string | null;
  clienteId: number;
  clienteNombre: string;
  usuarioId: number;
  usuarioNombre: string;
  fechaIngreso: string;
  fechaEstimada: string | null;
  problemaReportado: string | null;
  diagnostico: string | null;
  solucion: string | null;
  estado: EstadoOrden;
  costo: number;
  observaciones: string | null;
  fechaEntrega: string | null;
  detallesServicios: IOrdenDetalle[];
  detallesRepuestos: IOrdenRepuestoDetalle[];
}

// POST /api/ordenes
export interface IOrdenInput {
  equipoId: number;
  usuarioId: number;
  problemaReportado?: string | null;
  fechaEstimada?: string | null;
  observaciones?: string | null;
}

// PUT /api/ordenes/{id}
export interface IOrdenUpdateInput {
  problemaReportado?: string | null;
  fechaEstimada?: string | null;
  observaciones?: string | null;
  costo?: number;
  detallesServicios?: { servicioId: number; cantidad: number }[];
  detallesRepuestos?: { repuestoId: number; cantidad: number }[];
}

// PUT /api/ordenes/{id}/estado
export interface IOrdenEstadoInput {
  estado: EstadoOrden;
  diagnostico?: string | null;
  solucion?: string | null;
  observaciones?: string | null;
}
