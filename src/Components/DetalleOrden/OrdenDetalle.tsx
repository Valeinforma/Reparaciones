import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useOrdenDetalleContext } from "../ContextDetalleOrden/OrdenDetalleContext";
import { useSesion } from "../../Hooks/useSesion";
import EstadoBadge from "../EtiquetaEstado/EstadoBadge";
import ModalEditarOrden from "../ModalEditarOrden/ModalEditarOrden";
import ModalAgregarLinea from "../ModalAgregarConcepto/ModalAgregarLinea";
import { describirEquipo, formatearMoneda } from "../../Utils/formato";
import { ETIQUETAS_ESTADO, FLUJO_ESTADOS } from "../../Utils/estados";
import type { EstadoOrden, TipoLinea } from "../../Interfaces/IOrden";
import { avisoError, avisoExito, confirmar } from "../../Utils/dialogos";
import { mensajeDeError } from "../../Utils/api";

interface LineaVista {
  id: number;
  tipo: TipoLinea;
  nombre: string;
  cantidad: number;
  precio: number;
  subtotal: number;
}

export default function OrdenDetalle() {
  const {
    orden,
    sinPermisoRepuestos,
    cargando,
    error,
    cargarOrden,
    cambiarEstado,
    quitarLinea,
    eliminarOrden,
    restaurarOrden,
    eliminada,
    openEditar,
    setOpenEditar,
    lineaNueva,
    setLineaNueva,
  } = useOrdenDetalleContext();

  const sesion = useSesion();
  const navigate = useNavigate();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  if (cargando && !orden) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!orden) {
    return (
      <Stack spacing={2} sx={{ alignItems: "center", py: 6 }}>
        <Alert severity="error">{error ?? "La orden no existe."}</Alert>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => cargarOrden()}>
            Reintentar
          </Button>
          <Button variant="contained" component={Link} to="/ordenes">
            Volver al listado
          </Button>
        </Stack>
      </Stack>
    );
  }

  const ocultarRepuestos = sinPermisoRepuestos || sesion?.rol === "Recepcion";
  const todosLosEstados: EstadoOrden[] = [...FLUJO_ESTADOS, "Cancelado"];

  const lineas: LineaVista[] = [
    ...orden.detallesServicios.map((d) => ({
      ...d,
      tipo: "servicio" as const,
      nombre: d.servicioNombre,
    })),
    ...(ocultarRepuestos
      ? []
      : orden.detallesRepuestos.map((d) => ({
          ...d,
          tipo: "repuesto" as const,
          nombre: d.repuestoNombre,
        }))),
  ];

  async function confirmarYEjecutar(
    texto: string,
    textoBoton: string,
    accion: () => Promise<void>,
    exito: string,
  ) {
    if (!(await confirmar(texto, textoBoton))) return;
    setErrorAccion(null);
    try {
      await accion();
      avisoExito(exito);
    } catch (err) {
      const mensaje = mensajeDeError(err);
      setErrorAccion(mensaje);
      avisoError(mensaje);
    }
  }

  const pedirCambioEstado = (estado: EstadoOrden) =>
    confirmarYEjecutar(
      `¿Pasar la orden a ${ETIQUETAS_ESTADO[estado]}?`,
      estado === "Cancelado" ? "Sí, cancelarla" : "Sí, cambiar",
      () => cambiarEstado(estado, ""),
      `Orden en estado ${ETIQUETAS_ESTADO[estado]}`,
    );

  const pedirQuitar = (linea: LineaVista) =>
    confirmarYEjecutar(
      `¿Quitar "${linea.nombre}" de la orden? El total se recalcula automáticamente.`,
      "Sí, quitarlo",
      () => quitarLinea(linea.tipo, linea.id),
      "Línea quitada",
    );

  const pedirEliminar = () =>
    confirmarYEjecutar(
      `¿Eliminar la orden ${orden.numeroOrden}? Podés restaurarla desde la Papelera.`,
      "Sí, eliminarla",
      async () => {
        eliminarOrden();
        navigate("/ordenes", { replace: true });
      },
      "Orden eliminada",
    );

  return (
    <section>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 3,
        }}
      >
        <Box>
          <Button component={Link} to="/ordenes" size="small" sx={{ mb: 1 }}>
            ← Volver a órdenes
          </Button>

          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Typography variant="h2">{orden.numeroOrden}</Typography>
            <EstadoBadge estado={orden.estado} />
          </Stack>

          <Typography sx={{ mt: 0.5 }}>
            {orden.clienteNombre} ·{" "}
            {describirEquipo(orden.equipoTipo, orden.equipoMarca, orden.equipoModelo)}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => setOpenEditar(true)}>
            Editar datos
          </Button>
          {!eliminada && (
            <Button variant="contained" color="error" onClick={pedirEliminar}>
              Eliminar
            </Button>
          )}
        </Stack>
      </Box>

      {eliminada && (
        <Alert
          severity="warning"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                restaurarOrden();
                avisoExito("Orden restaurada");
              }}
            >
              Restaurar
            </Button>
          }
        >
          Esta orden está en la papelera.
        </Alert>
      )}

      {errorAccion && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorAccion(null)}>
          {errorAccion}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <TextField
          select
          size="small"
          label="Estado"
          value={orden.estado}
          onChange={(e) => pedirCambioEstado(e.target.value as EstadoOrden)}
          sx={{ minWidth: 220, mb: 2 }}
        >
          {todosLosEstados.map((estado) => (
            <MenuItem key={estado} value={estado} disabled={estado === orden.estado}>
              {ETIQUETAS_ESTADO[estado]}
            </MenuItem>
          ))}
        </TextField>

        <Divider sx={{ mb: 2 }} />

        <Stack
          direction="row"
          useFlexGap
          spacing={1}
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            mb: 1,
          }}
        >
          <Typography variant="h3">Trabajo</Typography>
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="outlined" onClick={() => setLineaNueva("servicio")}>
              + Servicio
            </Button>
            {!ocultarRepuestos && (
              <Button size="small" variant="outlined" onClick={() => setLineaNueva("repuesto")}>
                + Repuesto
              </Button>
            )}
          </Stack>
        </Stack>

        {lineas.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
            Sin servicios ni repuestos cargados.
          </Typography>
        ) : (
          <Stack divider={<Divider />}>
            {lineas.map((linea) => (
              <Stack
                key={`${linea.tipo}-${linea.id}`}
                direction="row"
                sx={{ alignItems: "center", gap: 2, py: 1 }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 500 }}>{linea.nombre}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {linea.cantidad} × {formatearMoneda(linea.precio)} · {linea.tipo}
                  </Typography>
                </Box>

                <Typography sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                  {formatearMoneda(linea.subtotal)}
                </Typography>

                <IconButton
                  size="small"
                  color="error"
                  aria-label={`Quitar ${linea.nombre}`}
                  onClick={() => pedirQuitar(linea)}
                >
                  ✕
                </IconButton>
              </Stack>
            ))}
          </Stack>
        )}

        <Divider sx={{ my: 2 }} />

        <Stack
          direction="row"
          sx={{ justifyContent: "space-between", alignItems: "baseline" }}
        >
          <Typography variant="h3">Total</Typography>
          <Typography variant="h2" color="primary">
            {formatearMoneda(orden.costo)}
          </Typography>
        </Stack>
      </Paper>

      {openEditar && <ModalEditarOrden onCerrar={() => setOpenEditar(false)} />}

      {lineaNueva && (
        <ModalAgregarLinea tipo={lineaNueva} onCerrar={() => setLineaNueva(null)} />
      )}
    </section>
  );
}
