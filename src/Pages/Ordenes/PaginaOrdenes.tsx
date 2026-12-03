import { ClienteProvider } from "../../Components/ClienteContext/ClienteProvider";
import { OrdenProvider } from "../../Components/OrdenContext/OrdenProvider";
import OrdenesList from "../../Components/OrdenesList/OrdenesList";

export default function PaginaOrdenes() {
  return (
    <ClienteProvider>
      <OrdenProvider>
        <OrdenesList />
      </OrdenProvider>
    </ClienteProvider>
  );
}
