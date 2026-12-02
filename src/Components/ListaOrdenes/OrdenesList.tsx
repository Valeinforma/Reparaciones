import { useMemo } from "react";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { useOrdenContext } from "../ContextOrdenes/OrdenContext";
import Buscador from "../Buscador/Buscador";
import EstadoListado from "../EstadoLista/EstadoListado";
import Orden from "../TarjetaOrden/Orden";
import ModalAltaOrden from "../ModalNuevaOrden/ModalAltaOrden";

export default function OrdenesList() {
  const {
    ordenes,
    cargando,
    error,
    obtenerOrdenes,
    busqueda,
    setBusqueda,
    openModal,
    setOpenModal,
    eliminados,
    verEliminados,
    setVerEliminados,
  } = useOrdenContext();

  const ordenesVisibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return ordenes.filter((orden) => {
      if (eliminados.has(orden.id) !== verEliminados) return false;

      if (!termino) return true;

      return [
        orden.numeroOrden,
        orden.clienteNombre,
        orden.equipoTipo,
        orden.equipoMarca,
        orden.equipoModelo,
        orden.equipoNumeroSerie,
      ]
        .filter((campo): campo is string => Boolean(campo))
        .some((campo) => campo.toLowerCase().includes(termino));
    });
  }, [ordenes, busqueda, eliminados, verEliminados]);

  return (
    <section>
      <div className="listado-barra">
        <Buscador
          valor={busqueda}
          onCambio={setBusqueda}
          placeholder="Buscar por número, cliente o número de serie…"
        />

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            color={verEliminados ? "primary" : "inherit"}
            onClick={() => setVerEliminados(!verEliminados)}
          >
            {verEliminados ? "← Volver al listado" : `Restaurar (${eliminados.size})`}
          </Button>
          {!verEliminados && (
            <Button variant="contained" onClick={() => setOpenModal(true)}>
              + Nueva orden
            </Button>
          )}
        </Stack>
      </div>

      {verEliminados && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Papelera: las órdenes eliminados. Solo se ocultan en este navegador; podés restaurarlos cuando quieras.
        </Alert>
      )}

      <EstadoListado
        cargando={cargando}
        error={error}
        total={ordenes.length}
        visibles={ordenesVisibles.length}
        mensajeVacio={busqueda ? "Ninguna orden coincide con la búsqueda." : verEliminados ? "No hay órdenes en la papelera." : "Todavía no hay órdenes cargadas."}
        onReintentar={() => obtenerOrdenes()}
      />

      <Box className="grilla">
        {ordenesVisibles.map((orden) => (
          <Orden key={orden.id} orden={orden} />
        ))}
      </Box>

      {openModal && <ModalAltaOrden onCerrar={() => setOpenModal(false)} />}
    </section>
  );
}
