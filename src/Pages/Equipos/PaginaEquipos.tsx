import { ClienteProvider } from "../../Components/ContextClientes/ClienteProvider";
import { EquipoProvider } from "../../Components/ContextEquipos/EquipoProvider";
import EquiposList from "../../Components/ListaEquipos/EquiposList";

export default function PaginaEquipos() {
  return (
    <ClienteProvider>
      <EquipoProvider>
        <EquiposList />
      </EquipoProvider>
    </ClienteProvider>
  );
}
