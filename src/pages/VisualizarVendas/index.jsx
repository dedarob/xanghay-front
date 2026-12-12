import { dataISO, formatarData, formatarMoeda } from "../../utils/formatadores";
import { useCallback, useEffect, useMemo, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import Container from "../../components/Container";
import DinheiroInput from "../../components/DinheiroInput";
import Header from "../../components/Header";
import Tabela from "../../components/Tabela";
import axios from "axios";
import styles from "./VisualizarVendas.module.css";
import { useNavigate } from "react-router-dom";

// Colunas fixas fora do componente; valores só formatados (antes cada célula montava um input).
const columns = [
  { field: "id", headerName: "ID Nota", width: 100 },
  {
    field: "dataEmissao",
    headerName: "Data de Emissão",
    width: 180,
    valueFormatter: (value) => formatarData(value),
  },
  { field: "idCliente", headerName: "ID Cliente", width: 120 },
  { field: "nomeCliente", headerName: "Nome Cliente", width: 250 },
  {
    field: "valorTotal",
    headerName: "Valor Total",
    width: 150,
    valueFormatter: (value) => formatarMoeda(value),
  },
];

// Intervalo de datas (local) de cada período. O filtro agora é feito no banco:
// só as notas do período vêm pela rede, em vez de todas as notas toda vez.
function intervaloDoPeriodo(periodo) {
  const agora = new Date();
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());

  switch (periodo) {
    case "hoje":
      return { inicio: dataISO(hoje), fim: dataISO(hoje) };
    case "semana": {
      const inicioSemana = new Date(hoje);
      inicioSemana.setDate(hoje.getDate() - hoje.getDay());
      const fimSemana = new Date(inicioSemana);
      fimSemana.setDate(inicioSemana.getDate() + 6);
      return { inicio: dataISO(inicioSemana), fim: dataISO(fimSemana) };
    }
    case "mes": {
      const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
      return { inicio: dataISO(inicioMes), fim: dataISO(fimMes) };
    }
    case "todos":
    default:
      return {};
  }
}

function VisualizarVendas() {
  const navigate = useNavigate();
  const [vendas, setVendas] = useState([]);
  const [periodoSelecionado, setPeriodoSelecionado] = useState("todos");

  const buscarVendas = useCallback(() => {
    axios
      .get(import.meta.env.VITE_BACKEND_KEY + "/notas/todos", {
        params: intervaloDoPeriodo(periodoSelecionado),
      })
      .then((res) => setVendas(res.data))
      .catch((err) => console.log(err));
  }, [periodoSelecionado]);

  useEffect(() => {
    buscarVendas();
  }, [buscarVendas]);

  // Valor derivado: calculado na renderização (antes era copiado para outro state via useEffect,
  // o que causava uma renderização extra).
  const somaTotal = useMemo(
    () =>
      vendas.reduce((acc, venda) => acc + (parseFloat(venda.valorTotal) || 0), 0),
    [vendas],
  );

  return (
    <>
      <Header />
      <BotaoVoltar />
      <Container>
        <h2>Todas as Vendas</h2>

        <div className={styles.filtroContainer}>
          <label htmlFor="periodo">Período:</label>
          <select
            id="periodo"
            value={periodoSelecionado}
            onChange={(e) => setPeriodoSelecionado(e.target.value)}
            className={styles.seletorPeriodo}
          >
            <option value="hoje">Hoje</option>
            <option value="semana">Essa semana</option>
            <option value="mes">Esse mês</option>
            <option value="todos">Todos</option>
          </select>

          <div className={styles.totalContainer}>
            <span className={styles.totalLabel}>Total:</span>
            <DinheiroInput
              className={styles.totalValor}
              value={somaTotal}
              onValueChange={() => {}}
              disabled={true}
            />
          </div>
        </div>

        <div className={styles.viewVerVendas}>
          <Tabela
            columns={columns}
            rows={vendas}
            onRowClick={(params) => {
              navigate(`/itens-nota/${params.row.id}/${params.row.idCliente}`);
            }}
            onDollarClick={() => navigate("/nota-fin")}
          />
        </div>
      </Container>
    </>
  );
}

export default VisualizarVendas;
