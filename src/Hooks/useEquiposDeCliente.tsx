import { useEffect, useState } from "react";
import type IEquipo from "../Interfaces/IEquipo";
import { pedirApi, mensajeDeError } from "../Utils/api";

/**
 * Equipos de un cliente, con su propio estado de carga.
 * Cada pantalla que lo usa tiene su copia, así dos modales abiertos no se pisan.
 * clienteId = 0 significa "todavía no eligieron cliente".
 */
export default function useEquiposDeCliente(clienteId: number) {
  const [equipos, setEquipos] = useState<IEquipo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Al cambiar de cliente, lo cargado antes ya no aplica. Se descarta durante el render
  // y no en un efecto, para no mostrar un frame con los equipos del cliente anterior.
  const [clienteAnterior, setClienteAnterior] = useState(clienteId);
  if (clienteId !== clienteAnterior) {
    setClienteAnterior(clienteId);
    setEquipos(null);
    setError(null);
  }

  // Está cargando mientras hay un cliente elegido y no llegó ni la lista ni el error.
  const cargando = clienteId !== 0 && equipos === null && error === null;

  useEffect(() => {
    if (!clienteId) return;

    // `vivo` evita setear estado si el modal se cerró antes de que llegue la respuesta.
    let vivo = true;

    pedirApi<IEquipo[]>(
      `/api/equipos?clienteId=${clienteId}`,
      "Error al obtener los equipos",
    )
      .then((datos) => vivo && setEquipos(datos))
      .catch((err) => vivo && setError(mensajeDeError(err)));

    return () => {
      vivo = false;
    };
  }, [clienteId]);

  return { equipos, cargando, error };
}
