import { useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";
import Container from "../../components/Container";
import DinheiroInput from "../../components/DinheiroInput";
import Header from "../../components/Header";
import Tabela from "../../components/Tabela";
import axios from "axios";
import { formatarDataBrasileira } from "../../components/formatarDataBrasileira";
import styles from "./VisualizarVendas.module.css";
import { useNavigate } from "react-router-dom";

function VisualizarVendas() {
  const navigate = useNavigate();
  const [vendas, setVendas] = useState([]);
  const [vendasFiltradas, setVendasFiltradas] = useState([]);
  const [modalDelete, setModalDelete] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState(null);
  const [periodoSelecionado, setPeriodoSelecionado] = useState("todos");
  const [somaTotal, setSomaTotal] = useState(0);

  const columns = [
    { field: "id", headerName: "ID Nota", width: 100 },
    {
      field: "dataEmissao",
      headerName: "Data de Emissão",
      width: 180,
      renderCell: (params) => (
        <span>{formatarDataBrasileira(params.value)}</span>
      ),
    },
    { field: "idCliente", headerName: "ID Cliente", width: 120 },
    { field: "nomeCliente", headerName: "Nome Cliente", width: 250 },
    {
      field: "valorTotal",
      headerName: "Valor Total",
      width: 150,
      renderCell: (params) => (
        <DinheiroInput
          className={styles.dinheiroFormatado}
          value={params.value}
          onValueChange={() => {}}
          disabled={true}
        />
      ),
    },
  ];

  const buscarVendas = () => {
    axios
      .get(import.meta.env.VITE_BACKEND_KEY + "/notas/todos")
      .then((res) => {
        setVendas(res.data);
      })
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    buscarVendas();
  }, []);

  // Helper: parsear strings "YYYY-MM-DD" como data LOCAL para evitar shift de timezone.
  const parseDatePreservingLocal = (dateLike) => {
    if (!dateLike) return null;

    // Se já for Date, retorna como está
    if (dateLike instanceof Date) return dateLike;

    // Se for número (timestamp)
    if (typeof dateLike === "number") return new Date(dateLike);

    // String: detectar formato YYYY-MM-DD (date-only)
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateLike)) {
      const [y, m, d] = dateLike.split("-").map(Number);
      return new Date(y, m - 1, d); // cria em horário local
    }

    // para outros formatos ISO com hora, deixar o Date normal (ele já lida com timezone)
    return new Date(dateLike);
  };

  const filtrarVendasPorPeriodo = (vendas, periodo) => {
    const agora = new Date();

    return vendas.filter((venda) => {
      if (!venda.dataEmissao) return false;

      const dataVenda = parseDatePreservingLocal(venda.dataEmissao);
      if (!dataVenda || isNaN(dataVenda.getTime())) return false;

      const dataVendaStr = new Date(
        dataVenda.getFullYear(),
        dataVenda.getMonth(),
        dataVenda.getDate()
      );
      const hoje = new Date(
        agora.getFullYear(),
        agora.getMonth(),
        agora.getDate()
      );

      switch (periodo) {
        case "hoje":
          return dataVendaStr.getTime() === hoje.getTime();

        case "semana": {
          const inicioSemana = new Date(hoje);
          inicioSemana.setDate(hoje.getDate() - hoje.getDay());
          const fimSemana = new Date(inicioSemana);
          fimSemana.setDate(inicioSemana.getDate() + 7);
          return dataVendaStr >= inicioSemana && dataVendaStr < fimSemana;
        }

        case "mes":
          return (
            dataVenda.getMonth() === agora.getMonth() &&
            dataVenda.getFullYear() === agora.getFullYear()
          );

        case "todos":
        default:
          return true;
      }
    });
  };

  useEffect(() => {
    const vendas_filtradas = filtrarVendasPorPeriodo(
      vendas,
      periodoSelecionado
    );
    setVendasFiltradas(vendas_filtradas);

    const soma = vendas_filtradas.reduce((acc, venda) => {
      return acc + (parseFloat(venda.valorTotal) || 0);
    }, 0);
    setSomaTotal(soma);
  }, [vendas, periodoSelecionado]);

  const handleRowClickInDeleteMode = (params) => {
    setSelectedRowId(params.row.id);
  };

  const deletarVenda = (selectedRowId) => {
    axios
      .delete(
        `${
          import.meta.env.VITE_BACKEND_KEY
        }/notas/deletar-nota/${selectedRowId}`
      )
      .then(() => {
        alert(`Venda de ID ${selectedRowId} excluída com sucesso`);
        setModalDelete(false);
        buscarVendas();
      })
      .catch((error) => {
        console.log(error.message);
        alert("Erro ao excluir venda");
      });
  };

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
            rows={vendasFiltradas}
            onRowClick={(params) => {
              console.log("ID da venda:", params.row.id);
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
