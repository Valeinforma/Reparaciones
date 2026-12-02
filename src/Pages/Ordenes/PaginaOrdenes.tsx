import { ClienteProvider } from "../../Components/ContextClientes/ClienteProvider";
import { OrdenProvider } from "../../Components/ContextOrdenes/OrdenProvider";
import OrdenesList from "../../Components/ListaOrdenes/OrdenesList";

export default function PaginaOrdenes() {
  return (
    <ClienteProvider>
      <OrdenProvider>
        <OrdenesList />
      </OrdenProvider>
    </ClienteProvider>
  );
}
