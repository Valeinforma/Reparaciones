
import { useState, useEffect, useCallback } from "react";
import type {
  EstadoOrden,
  IOrden,
  IOrdenEstadoInput,
  IOrdenUpdateInput,
  IRepuesto,
  IServicio,
} from "./useOrdenesApi";
import { headersSesion } from "./useSesion";
import { API_BASE } from "../utils/config";
import useEliminados from "./useEliminados";
import { pedirApi, mensajeDeError } from "../utils/api";

const URL_BASE = "/api/ordenes";

export type TipoLinea = "servicio" | "repuesto";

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
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [openEditar, setOpenEditar] = useState(false);
  const [lineaNueva, setLineaNueva] = useState<TipoLinea | null>(null);

  const cargarOrden = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setOrden(await pedirApi<IOrden>(`${URL_BASE}/${id}`, "Error al obtener la orden"));
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }, [id]);

  const cargarCatalogos = useCallback(async () => {
    const opciones = { headers: headersSesion() };
    const [resServicios, resRepuestos] = await Promise.all([
      fetch(API_BASE + "/api/servicios?soloActivos=true", opciones).catch(() => null),
      fetch(API_BASE + "/api/repuestos?soloActivos=true", opciones).catch(() => null),
    ]);
    if (resServicios?.ok) setServicios(await resServicios.json());
    if (resRepuestos?.ok) setRepuestos(await resRepuestos.json());
    else if (resRepuestos?.status === 403) setSinPermisoRepuestos(true);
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
