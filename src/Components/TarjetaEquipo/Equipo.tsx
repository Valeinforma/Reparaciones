import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import EstadoBadge from "../EstadoBadge/EstadoBadge";
import type IEquipo from "../../Interfaces/IEquipo";
import { useEquipoContext } from "../EquipoContext/EquipoContext";
import { avisoExito, confirmar } from "../../Utils/dialogos";

interface EquipoProps {
  equipo: IEquipo;
  onEditar: () => void;
}

export default function Equipo({ equipo, onEditar }: EquipoProps) {
  const { eliminarEquipo, restaurarEquipo, estaEliminado } = useEquipoContext();
  const eliminado = estaEliminado(equipo.id);

  const nombre =
    [equipo.tipo, equipo.marca, equipo.modelo].filter(Boolean).join(" ") ||
    `Equipo #${equipo.id}`;

  async function onEliminar() {
    const confirmado = await confirmar(
      `¿Eliminar el equipo "${nombre}"? Podés restaurarlo con el botón Restaurar.`,
    );

    if (!confirmado) return;

    eliminarEquipo(equipo.id);
    avisoExito("Equipo eliminado");
  }

  function onRestaurar() {
    restaurarEquipo(equipo.id);
    avisoExito("Equipo restaurado");
  }

  return (
    <Card sx={{ display: "flex", flexDirection: "column" }}>
      <CardHeader
        title={nombre}
        subheader={equipo.clienteNombre}
        action={equipo.ordenEstado && <EstadoBadge estado={equipo.ordenEstado} />}
      />

      <CardContent sx={{ flexGrow: 1, pt: 0 }}>
        <Stack spacing={0.5}>
          {equipo.numeroSerie && (
            <Typography variant="body2" color="text.secondary">
              Numero de Serie: {equipo.numeroSerie}
            </Typography>
          )}
          {equipo.descripcion && (
            <Typography variant="body2" color="text.secondary">
              {equipo.descripcion}
            </Typography>
          )}
          {!equipo.numeroSerie && !equipo.descripcion && (
            <Typography variant="body2" color="text.secondary">
              Sin datos adicionales.
            </Typography>
          )}
        </Stack>
      </CardContent>

      <CardActions sx={{ justifyContent: "center", flexWrap: "wrap", gap: 1 }}>
        {!eliminado && (
          <Button size="small" variant="contained" onClick={onEditar}>
            Editar
          </Button>
        )}
        {eliminado ? (
          <Button size="small" variant="contained" color="success" onClick={onRestaurar}>
            Restaurar
          </Button>
        ) : (
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={onEliminar}
          >
            Eliminar
          </Button>
        )}
      </CardActions>
    </Card>
  );
}
