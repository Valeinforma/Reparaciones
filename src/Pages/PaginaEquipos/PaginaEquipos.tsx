import { ClienteProvider } from "../../Components/ClienteContext/ClienteProvider";
import { EquipoProvider } from "../../Components/EquipoContext/EquipoProvider";
import EquiposList from "../../Components/EquiposList/EquiposList";

export default function PaginaEquipos() {
  return (
    <ClienteProvider>
      <EquipoProvider>
        <EquiposList />
      </EquipoProvider>
    </ClienteProvider>
  );
}
