import { Route, Routes } from "react-router-dom";
import { Suspense, lazy } from "react";

// Cada tela vira um arquivo separado, baixado só quando é aberta
// (antes todas as telas, o DataGrid, o jsPDF etc. vinham no carregamento inicial).
const AddBoletos = lazy(() => import("./pages/AddBoletos"));
const AddPagamentos = lazy(() => import("./pages/AddPagamentos"));
const CriarNota = lazy(() => import("./pages/CriarNota"));
const EditarBoletos = lazy(() => import("./pages/EditarBoletos"));
const HistoricoPag = lazy(() => import("./pages/HistoricoPag"));
const Home = lazy(() => import("./pages/Home"));
const ItensNota = lazy(() => import("./pages/ItensNota"));
const NotaFinanceiro = lazy(() => import("./pages/NotaFinanceiro"));
const Notas = lazy(() => import("./pages/Notas"));
const RegistroCliente = lazy(() => import("./pages/RegistroCliente"));
const VerBoletos = lazy(() => import("./pages/VerBoletos"));
const VerClientes = lazy(() => import("./pages/VerClientes"));
const VisualizarVendas = lazy(() => import("./pages/VisualizarVendas"));

function AppRoutes() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/criar-nota" element={<CriarNota />} />
        <Route path="/registro-cliente" element={<RegistroCliente />} />
        <Route path="/ver-clientes" element={<VerClientes />} />
        <Route path="/notas" element={<Notas />} />
        <Route path="/itens-nota/:idNota/:idCliente" element={<ItensNota />} />
        <Route path="/add-pag" element={<AddPagamentos />} />
        <Route path="/nota-fin" element={<NotaFinanceiro />} />
        <Route path="/historico-pag" element={<HistoricoPag />} />
        <Route path="/add-boleto" element={<AddBoletos />} />
        <Route path="/ver-boleto" element={<VerBoletos />} />
        <Route path="/editar-boleto/:idBoleto" element={<EditarBoletos />} />
        <Route path="/ver-vendas" element={<VisualizarVendas />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
