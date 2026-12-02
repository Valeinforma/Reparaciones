import { ClienteProvider } from "../../Components/ContextClientes/ClienteProvider";
import ClientesList from "../../Components/ListaClientes/ClientesList";

export default function PaginaClientes() {
  return (
    <ClienteProvider>
      <ClientesList />
    </ClienteProvider>
  );
}
