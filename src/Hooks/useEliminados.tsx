import { useCallback, useSyncExternalStore } from "react";

export type TipoEliminado = "ordenes" | "clientes" | "equipos";

const EVENTO = "reparaciones_eliminados";
const VACIO: ReadonlySet<number> = new Set();
const cache = new Map<TipoEliminado, ReadonlySet<number>>();

function clave(tipo: TipoEliminado) {
  return `reparaciones_eliminados_${tipo}`;
}

function leer(tipo: TipoEliminado): ReadonlySet<number> {
  const guardado = cache.get(tipo);
  if (guardado) return guardado;

  let ids: ReadonlySet<number> = VACIO;
  try {
    const crudo = localStorage.getItem(clave(tipo));
    const lista = crudo ? JSON.parse(crudo) : [];
    if (Array.isArray(lista)) ids = new Set(lista.filter((id) => typeof id === "number"));
  } catch {
    ids = VACIO;
  }

  cache.set(tipo, ids);
  return ids;
}

function escribir(tipo: TipoEliminado, ids: ReadonlySet<number>) {
  cache.set(tipo, ids);
  try {
    localStorage.setItem(clave(tipo), JSON.stringify([...ids]));
  } catch {
    return;
  } finally {
    window.dispatchEvent(new Event(EVENTO));
  }
}

function suscribir(avisar: () => void) {
  const alCambiarOtraPestania = (e: StorageEvent) => {
    if (e.key?.startsWith("reparaciones_eliminados_")) {
      cache.clear();
      avisar();
    }
  };
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", alCambiarOtraPestania);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", alCambiarOtraPestania);
  };
}

export default function useEliminados(tipo: TipoEliminado) {
  const ids = useSyncExternalStore(suscribir, () => leer(tipo));

  const eliminar = useCallback(
    (id: number) => {
      const nuevos = new Set(leer(tipo));
      nuevos.add(id);
      escribir(tipo, nuevos);
    },
    [tipo],
  );

  const restaurar = useCallback(
    (id: number) => {
      const nuevos = new Set(leer(tipo));
      nuevos.delete(id);
      escribir(tipo, nuevos);
    },
    [tipo],
  );

  const estaEliminado = useCallback((id: number) => ids.has(id), [ids]);

  return { ids, eliminar, restaurar, estaEliminado };
}
