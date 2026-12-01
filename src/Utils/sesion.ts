import type ISesion from "../Interfaces/ISesion";

const CLAVE_SESION = "techfix_sesion";

export const ROL_PERMITIDO = "Admin";

// `undefined` = todavía no se leyó de localStorage; `null` = no hay sesión.
let cacheSesion: ISesion | null | undefined;

export function obtenerSesion(): ISesion | null {
  if (cacheSesion !== undefined) return cacheSesion;
  const crudo = localStorage.getItem(CLAVE_SESION);
  const guardada = crudo ? (JSON.parse(crudo) as ISesion) : null;

  if (guardada && guardada.rol !== ROL_PERMITIDO) {
    localStorage.removeItem(CLAVE_SESION);
    cacheSesion = null;
    return cacheSesion;
  }

  cacheSesion = guardada;
  return cacheSesion;
}

export function guardarSesion(sesion: ISesion): void {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  cacheSesion = sesion;
  window.dispatchEvent(new Event(CLAVE_SESION));
}

export function borrarSesion(): void {
  localStorage.removeItem(CLAVE_SESION);
  cacheSesion = null;
  window.dispatchEvent(new Event(CLAVE_SESION));
}

// El backend identifica al usuario con este header, no con un token.
export function headersSesion(): Record<string, string> {
  const sesion = obtenerSesion();
  return sesion ? { "X-Usuario-Id": String(sesion.id) } : {};
}

// Avisa cuando cambia la sesión, acá o en otra pestaña. Lo consume useSesion().
export function suscribirSesion(alCambiar: () => void) {
  const oyente = () => {
    cacheSesion = undefined;
    alCambiar();
  };

  window.addEventListener(CLAVE_SESION, oyente);
  window.addEventListener("storage", oyente);

  return () => {
    window.removeEventListener(CLAVE_SESION, oyente);
    window.removeEventListener("storage", oyente);
  };
}
