import { useState, useEffect, useCallback } from "react";
import type IOrden from "../Interfaces/IOrden";
import type { IOrdenInput } from "../Interfaces/IOrden";
import { pedirApi } from "../Utils/api";
import useCarga from "./useCarga";
import useEliminados from "./useEliminados";

const URL_BASE = "/api/ordenes";

export default function useOrdenesApi() {
  const [ordenes, setOrdenes] = useState<IOrden[]>([]);
  const { cargando, error, ejecutar } = useCarga();
  const eliminados = useEliminados("ordenes");
  const [verEliminados, setVerEliminados] = useState(false);

  // Estado de UI
  const [busqueda, setBusqueda] = useState("");
  const [openModal, setOpenModal] = useState(false);

  const obtenerOrdenes = useCallback(
    () =>
      ejecutar(async () => {
        const datos = await pedirApi<IOrden[]>(URL_BASE, "Error al obtener las órdenes");
        setOrdenes(datos);
        return datos;
      }).catch(() => undefined),
    [ejecutar],
  );

  // La orden nueva entra en estado Recibido.
  const agregarOrden = useCallback(
    (orden: IOrdenInput) =>
      ejecutar(async () => {
        const nueva = await pedirApi<IOrden>(URL_BASE, "Error al crear la orden", {
          method: "POST",
          body: orden,
        });
        setOrdenes((actuales) => [nueva, ...actuales]);
        return nueva;
      }),
    [ejecutar],
  );

  useEffect(() => {
    obtenerOrdenes();
  }, [obtenerOrdenes]);

  return {
    ordenes,
    cargando,
    error,
    obtenerOrdenes,
    agregarOrden,
    eliminarOrden: eliminados.eliminar,
    restaurarOrden: eliminados.restaurar,
    estaEliminado: eliminados.estaEliminado,
    eliminados: eliminados.ids,
    verEliminados,
    setVerEliminados,
    busqueda,
    setBusqueda,
    openModal,
    setOpenModal,
  };
}
