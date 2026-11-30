import { headersSesion, leerError } from "../Hooks/useSesion";
import { API_BASE } from "./config";

interface OpcionesApi {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
}


export async function pedirApi<T = unknown>(
  url: string,
  mensajeError: string,
  { method = "GET", body }: OpcionesApi = {},
): Promise<T> {
  const respuesta = await fetch(API_BASE + url, {
    method,
    headers:
      body === undefined
        ? headersSesion()
        : { "Content-Type": "application/json", ...headersSesion() },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!respuesta.ok) {
    throw await leerError(respuesta, mensajeError);
  }

  return respuesta.json().catch(() => undefined) as Promise<T>;
}

export function mensajeDeError(err: unknown): string {
  return err instanceof Error ? err.message : "Ocurrió un error desconocido";
}
