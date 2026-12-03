import { useMemo } from "react";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { useEquipoContext } from "../EquipoContext/EquipoContext";
import Buscador from "../Buscador/Buscador";
import EstadoListado from "../EstadoListado/EstadoListado";
import Equipo from "../TarjetaEquipo/Equipo";
import AgregarEditarEquipo from "../AgregarEditarEquipo/AgregarEditarEquipo";

export default function EquiposList() {
  const {
    equipos,
    cargando,
    error,
    obtenerEquipos,
    busqueda,
    setBusqueda,
    openModal,
    setOpenModal,
    equipoSeleccionado,
    setEquipoSeleccionado,
    eliminados,
    verEliminados,
    setVerEliminados,
  } = useEquipoContext();

  const equiposVisibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return equipos
      .filter((equipo) => eliminados.has(equipo.id) === verEliminados)
      .filter(
        (equipo) =>
          !termino ||
          [
            equipo.tipo,
            equipo.marca,
            equipo.modelo,
            equipo.numeroSerie,
            equipo.clienteNombre,
          ]
            .filter((campo): campo is string => Boolean(campo))
            .some((campo) => campo.toLowerCase().includes(termino)),
      );
  }, [equipos, busqueda, eliminados, verEliminados]);

  function abrirModal(equipo: (typeof equipos)[number] | null) {
    setEquipoSeleccionado(equipo);
    setOpenModal(true);
  }

  return (
    <section>
      <div className="listado-barra">
        <Buscador
          valor={busqueda}
          onCambio={setBusqueda}
          placeholder="Buscar por tipo, marca, modelo, serie o cliente…"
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
            <Button variant="contained" onClick={() => abrirModal(null)}>
              + Nuevo equipo
            </Button>
          )}
        </Stack>
      </div>

      {verEliminados && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Papelera: los equipos eliminados. Solo se ocultan en este navegador; podés restaurarlos cuando quieras.
        </Alert>
      )}

      <EstadoListado
        cargando={cargando}
        error={error}
        total={equipos.length}
        visibles={equiposVisibles.length}
        mensajeVacio={busqueda ? "Ningún equipo coincide con la búsqueda." : verEliminados ? "No hay equipos en la papelera." : "Todavía no hay equipos cargados."}
        onReintentar={() => obtenerEquipos()}
      />

      <Box className="grilla">
        {equiposVisibles.map((equipo) => (
          <Equipo
            key={equipo.id}
            equipo={equipo}
            onEditar={() => abrirModal(equipo)}
          />
        ))}
      </Box>

      {openModal && (
        <AgregarEditarEquipo
          inicial={equipoSeleccionado}
          onCerrar={() => setOpenModal(false)}
        />
      )}
    </section>
  );
}
