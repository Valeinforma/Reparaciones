import { useMemo } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useOrdenContext } from "../OrdenContext/OrdenContext";
import Buscador from "../Buscador/Buscador";
import EstadoListado from "../EstadoListado/EstadoListado";
import Orden from "../Orden/Orden";
import ModalAltaOrden from "../ModalAltaOrden/ModalAltaOrden";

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
  } = useOrdenContext();

  const ordenesVisibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return ordenes.filter((orden) => {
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
  }, [ordenes, busqueda]);

  return (
    <section>
      <div className="listado-barra">
        <Buscador
          valor={busqueda}
          onCambio={setBusqueda}
          placeholder="Buscar por número, cliente o número de serie…"
        />

        <Button variant="contained" onClick={() => setOpenModal(true)}>
          + Nueva orden
        </Button>
      </div>

      <EstadoListado
        cargando={cargando}
        error={error}
        total={ordenes.length}
        visibles={ordenesVisibles.length}
        mensajeVacio={busqueda ? "Ninguna orden coincide con la búsqueda." : "Todavía no hay órdenes cargadas."}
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
