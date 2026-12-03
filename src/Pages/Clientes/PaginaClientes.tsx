import { ClienteProvider } from "../../Components/ClienteContext/ClienteProvider";
import ClientesList from "../../Components/ClientesList/ClientesList";

export default function PaginaClientes() {
  return (
    <ClienteProvider>
      <ClientesList />
    </ClienteProvider>
  );
}
