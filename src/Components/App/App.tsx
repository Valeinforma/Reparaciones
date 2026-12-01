import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "../../Pages/Layout/Layout";
import Login from "../../Pages/Login/Login";
import PaginaOrdenes from "../../Pages/PaginaOrdenes/PaginaOrdenes";
import PaginaOrdenDetalle from "../../Pages/PaginaOrdenDetalle/PaginaOrdenDetalle";
import PaginaClientes from "../../Pages/PaginaClientes/PaginaClientes";
import PaginaEquipos from "../../Pages/PaginaEquipos/PaginaEquipos";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/ordenes" replace />} />
        <Route path="/ordenes" element={<PaginaOrdenes />} />
        <Route path="/ordenes/:id" element={<PaginaOrdenDetalle />} />
        <Route path="/clientes" element={<PaginaClientes />} />
        <Route path="/equipos" element={<PaginaEquipos />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
