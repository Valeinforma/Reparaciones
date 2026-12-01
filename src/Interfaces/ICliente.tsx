export default interface ICliente {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  fechaAlta: string;
  totalEquipos: number;
}

// Lo que acepta el backend al crear o actualizar un cliente.
export type IClienteInput = Omit<ICliente, "id" | "fechaAlta" | "totalEquipos">;
