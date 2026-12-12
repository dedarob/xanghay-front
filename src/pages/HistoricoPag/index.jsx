import { formatarData, formatarMoeda } from "../../utils/formatadores";
import { useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import Container from "../../components/Container";
import Header from "../../components/Header";
import { Link } from "react-router-dom";
import Tabela from "../../components/Tabela";
import axios from "axios";
import styles from "./HistoricoPag.module.css";
import { useLocation } from "react-router-dom";

const CORES_SITUACAO = {
  PAGO: "green",
  "PARCIALMENTE PAGO": "blue",
};

// Colunas fixas fora do componente; valores só formatados (antes cada célula montava um input).
const columns = [
  { field: "idNota", headerName: "ID Nota", width: 70 },
  {
    field: "id", // esse id agora representa o pagamento
    headerName: "ID Pagamento",
    width: 70,
  },
  {
    field: "dataEmissao",
    headerName: "Data de Emissão",
    width: 150,
    valueFormatter: (value) => formatarData(value),
  },
  {
    field: "valorTotal",
    headerName: "Valor Nota",
    width: 130,
    valueFormatter: (value) => formatarMoeda(value),
  },
  {
    field: "ultimoPagamentoData",
    headerName: "Data Do Pagamento",
    width: 150,
    valueFormatter: (value) => formatarData(value),
  },
  {
    field: "valorPag",
    headerName: "Valor Do Pagamento",
    width: 130,
    valueFormatter: (value) => formatarMoeda(value),
  },
  {
    field: "resto",
    headerName: "Valor Restante No Momento",
    width: 130,
    valueFormatter: (value) => formatarMoeda(value),
  },
  {
    field: "situacao",
    headerName: "Situação Nota",
    width: 200,
    renderCell: (params) => (
      <span
        style={{
          color: CORES_SITUACAO[params.value] || "red",
          fontWeight: "bold",
          padding: "0 4px",
          borderRadius: "2px",
          display: "inline",
        }}
      >
        {params.value}
      </span>
    ),
  },
];

export default function HistoricoPag() {
  const location = useLocation();
  const idNota = location.state?.idNota;
  const idCliente = location.state?.idCliente;
  const nomeCliente = location.state?.nomeCliente;
  const [txtId, setTxtId] = useState();
  const [txtCliente, setTxtCliente] = useState();

  const [notasSortadas, setNotasSortadas] = useState([]);

  useEffect(() => {
    if (!idCliente) return;

    const fetchNotas = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/sortado/${idCliente}`
        );
        const data = res.data;

        const payloadFiltrado = data
          .filter((item) => !idNota || item.idNota === idNota)
          .map((item) => ({
            id: item.idPagamento,
            idNota: item.idNota,
            dataEmissao: item.dataNota,
            nomeCliente: item.nomeCliente,
            valorTotal: item.valorDebito,
            ultimoPagamentoData: item.dataPagamento,
            valorPag: item.valorPago,
            situacao: item.situacao,
            resto: item.valorRestanteDebito,
          }));

        setNotasSortadas(payloadFiltrado);
        setTxtId(idNota);
        setTxtCliente(nomeCliente);
      } catch (err) {
        console.log(err);
      }
    };

    fetchNotas();
  }, [idCliente, idNota, nomeCliente]);

  return (
    <>
      <Header />
      <BotaoVoltar />
      <div className={styles.bordaVerde}>
        <Container>
          <Link to={"/notas"}>Clique para voltar a visualização de notas</Link>
          <h1 style={{ color: "saddlebrown" }}>
            Visualizando Pagamentos Por Nota
          </h1>
          <label htmlFor="">Mostrando nota ID: {txtId}</label>
          <label htmlFor="">do cliente: {txtCliente}</label>
          <Tabela
            className={styles.tabelaFinanceiro}
            columns={columns}
            rows={notasSortadas}
          />
        </Container>
      </div>
    </>
  );
}
