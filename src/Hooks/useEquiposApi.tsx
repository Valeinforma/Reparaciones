import { useState, useEffect, useCallback } from "react";
import type { EstadoOrden } from "./useOrdenesApi";
import { pedirApi } from "../utils/api";
import useCarga from "./useCarga";
import useEliminados from "./useEliminados";

export interface IEquipo {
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

const URL_BASE = "/api/equipos";

export default function useEquiposApi() {
  const [equipos, setEquipos] = useState<IEquipo[]>([]);
  const { cargando, error, ejecutar } = useCarga();
  const eliminados = useEliminados("equipos");
  const [verEliminados, setVerEliminados] = useState(false);

  const [busqueda, setBusqueda] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [equipoSeleccionado, setEquipoSeleccionado] = useState<IEquipo | null>(null);

  const obtenerEquipos = useCallback(
    (clienteId?: number) =>
      ejecutar(async () => {
        const url = clienteId ? `${URL_BASE}?clienteId=${clienteId}` : URL_BASE;
        const datos = await pedirApi<IEquipo[]>(url, "Error al obtener los equipos");
        setEquipos(datos);
        return datos;
      }).catch(() => undefined),
    [ejecutar],
  );

  const agregarEquipo = useCallback(
    (equipo: IEquipoInput) =>
      ejecutar(async () => {
        const nuevo = await pedirApi<IEquipo>(URL_BASE, "Error al crear el equipo", {
          method: "POST",
          body: equipo,
        });
        setEquipos((actuales) => [nuevo, ...actuales]);
        await obtenerEquipos();
        return nuevo;
      }),
    [ejecutar, obtenerEquipos],
  );

  const editarEquipo = useCallback(
    (id: number, equipo: IEquipoInput) =>
      ejecutar(async () => {
        await pedirApi(`${URL_BASE}/${id}`, "Error al actualizar el equipo", {
          method: "PUT",
          body: equipo,
        });
        await obtenerEquipos();
      }),
    [ejecutar, obtenerEquipos],
  );


  useEffect(() => {
    obtenerEquipos();
  }, [obtenerEquipos]);

  return {
    equipos,
    cargando,
    error,
    obtenerEquipos,
    agregarEquipo,
    editarEquipo,
    eliminarEquipo: eliminados.eliminar,
    restaurarEquipo: eliminados.restaurar,
    estaEliminado: eliminados.estaEliminado,
    eliminados: eliminados.ids,
    verEliminados,
    setVerEliminados,
    busqueda,
    setBusqueda,
    openModal,
    setOpenModal,
    equipoSeleccionado,
    setEquipoSeleccionado,
  };
}
