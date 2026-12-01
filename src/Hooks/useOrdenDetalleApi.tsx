import { useState, useEffect, useCallback } from "react";
import type IOrden from "../Interfaces/IOrden";
import type {
  EstadoOrden,
  IOrdenEstadoInput,
  IOrdenUpdateInput,
  TipoLinea,
} from "../Interfaces/IOrden";
import type IRepuesto from "../Interfaces/IRepuesto";
import type IServicio from "../Interfaces/IServicio";
import useCarga from "./useCarga";
import useEliminados from "./useEliminados";
import { ErrorApi, pedirApi } from "../Utils/api";

const URL_BASE = "/api/ordenes";

interface LineaEnvio {
  itemId: number;
  cantidad: number;
}

function lineasParaEnviar(orden: IOrden, quitar?: { tipo: TipoLinea; detalleId: number }) {
  const seQueda = (tipo: TipoLinea, id: number) =>
    !(quitar && quitar.tipo === tipo && quitar.detalleId === id);
  return {
    detallesServicios: orden.detallesServicios
      .filter((d) => seQueda("servicio", d.id))
      .map((d): LineaEnvio => ({ itemId: d.servicioId, cantidad: d.cantidad })),
    detallesRepuestos: orden.detallesRepuestos
      .filter((d) => seQueda("repuesto", d.id))
      .map((d): LineaEnvio => ({ itemId: d.repuestoId, cantidad: d.cantidad })),
  };
}

function aCuerpo(lineas: ReturnType<typeof lineasParaEnviar>): IOrdenUpdateInput {
  return {
    detallesServicios: lineas.detallesServicios.map((l) => ({ servicioId: l.itemId, cantidad: l.cantidad })),
    detallesRepuestos: lineas.detallesRepuestos.map((l) => ({ repuestoId: l.itemId, cantidad: l.cantidad })),
  };
}

export default function useOrdenDetalleApi(id: number) {
  const [orden, setOrden] = useState<IOrden | null>(null);
  const [servicios, setServicios] = useState<IServicio[]>([]);
  const [repuestos, setRepuestos] = useState<IRepuesto[]>([]);
  const [sinPermisoRepuestos, setSinPermisoRepuestos] = useState(false);
  const { cargando, error, ejecutar } = useCarga(true);

  const [openEditar, setOpenEditar] = useState(false);
  const [lineaNueva, setLineaNueva] = useState<TipoLinea | null>(null);

  const cargarOrden = useCallback(
    () =>
      ejecutar(async () => {
        const datos = await pedirApi<IOrden>(`${URL_BASE}/${id}`, "Error al obtener la orden");
        setOrden(datos);
        return datos;
      }).catch(() => undefined),
    [ejecutar, id],
  );

  // Los catálogos son opcionales: si fallan, el detalle igual se muestra.
  // Un 403 en repuestos significa que este usuario no los tiene habilitados.
  const cargarCatalogos = useCallback(async () => {
    const [resServicios, resRepuestos] = await Promise.allSettled([
      pedirApi<IServicio[]>("/api/servicios?soloActivos=true", "Error al obtener los servicios"),
      pedirApi<IRepuesto[]>("/api/repuestos?soloActivos=true", "Error al obtener los repuestos"),
    ]);

    if (resServicios.status === "fulfilled" && Array.isArray(resServicios.value)) {
      setServicios(resServicios.value);
    }

    if (resRepuestos.status === "fulfilled" && Array.isArray(resRepuestos.value)) {
      setRepuestos(resRepuestos.value);
    } else if (
      resRepuestos.status === "rejected" &&
      resRepuestos.reason instanceof ErrorApi &&
      resRepuestos.reason.estado === 403
    ) {
      setSinPermisoRepuestos(true);
    }
  }, []);

  const editarOrden = useCallback(
    async (cuerpo: IOrdenUpdateInput) => {
      await pedirApi(`${URL_BASE}/${id}`, "Error al actualizar la orden", {
        method: "PUT",
        body: cuerpo,
      });
      await cargarOrden();
    },
    [id, cargarOrden],
  );

  const cambiarEstado = useCallback(
    async (estado: EstadoOrden, nota: string) => {
      const texto = nota.trim() || null;
      const cuerpo: IOrdenEstadoInput = { estado };
      if (estado === "EnDiagnostico") cuerpo.diagnostico = texto;
      else if (estado === "Listo") cuerpo.solucion = texto;
      else cuerpo.observaciones = texto;

      await pedirApi(`${URL_BASE}/${id}/estado`, "Error al cambiar el estado", {
        method: "PUT",
        body: cuerpo,
      });
      await cargarOrden();
    },
    [id, cargarOrden],
  );

  const agregarLinea = useCallback(
    async (tipo: TipoLinea, itemId: number, cantidad: number) => {
      if (!orden) return;
      const lineas = lineasParaEnviar(orden);
      const lista = tipo === "servicio" ? lineas.detallesServicios : lineas.detallesRepuestos;
      const existente = lista.find((l) => l.itemId === itemId);
      if (existente) existente.cantidad += cantidad;
      else lista.push({ itemId, cantidad });
      await editarOrden(aCuerpo(lineas));
    },
    [orden, editarOrden],
  );

  const quitarLinea = useCallback(
    async (tipo: TipoLinea, detalleId: number) => {
      if (!orden) return;
      await editarOrden(aCuerpo(lineasParaEnviar(orden, { tipo, detalleId })));
    },
    [orden, editarOrden],
  );

  const { eliminar, restaurar, estaEliminado } = useEliminados("ordenes");
  const eliminada = estaEliminado(id);
  const eliminarOrden = useCallback(() => eliminar(id), [eliminar, id]);
  const restaurarOrden = useCallback(() => restaurar(id), [restaurar, id]);

  useEffect(() => {
    cargarOrden();
    cargarCatalogos();
  }, [cargarOrden, cargarCatalogos]);

  return {
    orden,
    servicios,
    repuestos,
    sinPermisoRepuestos,
    cargando,
    error,
    cargarOrden,
    editarOrden,
    cambiarEstado,
    agregarLinea,
    quitarLinea,
    eliminarOrden,
    restaurarOrden,
    eliminada,
    openEditar,
    setOpenEditar,
    lineaNueva,
    setLineaNueva,
  };
}
