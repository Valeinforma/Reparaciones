import { borrarSesion, headersSesion } from "./sesion";
import { API_BASE } from "./config";

interface OpcionesApi {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
}

const MENSAJE_SIN_CONEXION =
  "No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.";

// Guarda el código HTTP para que quien llama pueda distinguir un 403 de un 500.
export class ErrorApi extends Error {
  readonly estado: number;

  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = "ErrorApi";
    this.estado = estado;
  }
}

async function leerError(respuesta: Response, mensajePorDefecto: string): Promise<ErrorApi> {
  if (respuesta.status === 401) {
    borrarSesion();
  }

  const datos = await respuesta.json().catch(() => null);
  const mensaje =
    datos && typeof datos.mensaje === "string" ? datos.mensaje : mensajePorDefecto;

  return new ErrorApi(mensaje, respuesta.status);
}

// Único punto del front que llama a fetch.
export async function pedirApi<T = unknown>(
  url: string,
  mensajeError: string,
  { method = "GET", body }: OpcionesApi = {},
): Promise<T> {
  let respuesta: Response;

  try {
    respuesta = await fetch(API_BASE + url, {
      method,
      headers:
        body === undefined
          ? headersSesion()
          : { "Content-Type": "application/json", ...headersSesion() },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(MENSAJE_SIN_CONEXION);
  }

  if (!respuesta.ok) {
    throw await leerError(respuesta, mensajeError);
  }

  return respuesta.json().catch(() => undefined) as Promise<T>;
}

export function mensajeDeError(err: unknown): string {
  return err instanceof Error ? err.message : "Ocurrió un error desconocido";
}
