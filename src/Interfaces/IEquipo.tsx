import type { EstadoOrden } from "./IOrden";

export default interface IEquipo {
  id: number;
  clienteId: number;
  tipo: string | null;
  marca: string | null;
  modelo: string | null;
  numeroSerie: string | null;
  descripcion: string | null;
  clienteNombre: string;
  ordenEstado: EstadoOrden | null;
}

export interface IEquipoInput {
  clienteId: number;
  tipo?: string | null;
  marca?: string | null;
  modelo?: string | null;
  numeroSerie?: string | null;
  descripcion?: string | null;
}
