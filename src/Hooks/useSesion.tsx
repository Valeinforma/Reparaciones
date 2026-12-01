import { useSyncExternalStore } from "react";
import type ISesion from "../Interfaces/ISesion";
import { ErrorApi, pedirApi } from "../Utils/api";
import {
  guardarSesion,
  obtenerSesion,
  ROL_PERMITIDO,
  suscribirSesion,
} from "../Utils/sesion";

export async function iniciarSesion(email: string, password: string): Promise<ISesion> {
  let datos: ISesion | undefined;

  try {
    datos = await pedirApi<ISesion | undefined>(
      "/api/auth/login",
      "No se pudo iniciar sesión.",
      { method: "POST", body: { email, password } },
    );
  } catch (err) {
    if (err instanceof ErrorApi && err.estado >= 500) {
      throw new Error(
        "El servidor no responde en este momento. Esperá unos segundos y volvé a intentar.",
      );
    }
    throw err;
  }

  if (typeof datos?.id !== "number") {
    throw new Error("Respuesta inválida del servidor.");
  }

  if (datos.rol !== ROL_PERMITIDO) {
    throw new Error("Solo el usuario administrador puede ingresar.");
  }

  guardarSesion(datos);
  return datos;
}

export function useSesion(): ISesion | null {
  return useSyncExternalStore(suscribirSesion, obtenerSesion, () => null);
}
