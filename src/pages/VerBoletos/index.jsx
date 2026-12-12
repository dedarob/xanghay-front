import { formatarData, formatarMoeda } from "../../utils/formatadores";
import { useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import Container from "../../components/Container";
import Header from "../../components/Header";
import Tabela from "../../components/Tabela";
import axios from "axios";
import styles from "./VerBoletos.module.css";
import { useNavigate } from "react-router-dom";

// Colunas fixas fora do componente: não são recriadas a cada render.
const columns = [
  { field: "id", headerName: "Identificador Boleto", width: 150 },
  { field: "descricao", headerName: "Descrição", width: 200 },
  {
    field: "dataVencimento",
    headerName: "Data de Vencimento",
    width: 180,
    valueFormatter: (value) => formatarData(value),
  },
  { field: "situacao", headerName: "Situação", width: 120 },
  {
    field: "valor",
    headerName: "Valor",
    width: 120,
    valueFormatter: (value) => formatarMoeda(value),
  },
  { field: "observacoes", headerName: "Observações", width: 250 },
  {
    field: "dataPagamento",
    headerName: "Data de Pagamento",
    width: 180,
    valueFormatter: (value) => formatarData(value),
  },
  { field: "banco", headerName: "Banco", width: 150 },
];

export default function VerBoletos() {
  const navigate = useNavigate();
  const [boletos, setBoletos] = useState([]);
  useEffect(() => {
    axios
      .get(import.meta.env.VITE_BACKEND_KEY + "/boletos")
      .then((response) => setBoletos(response.data));
  }, []);
  return (
    <>
      <Header />
      <BotaoVoltar />
      <Container>
        <div className={styles.pagBoletos}>
          <div className={styles.areaTitulo}>
            <h2>Boletos</h2>
            <h3>Vendo página das duplicatas da loja</h3>
          </div>
          <Tabela
            columns={columns}
            rows={boletos}
            onRowClick={(params) => {
              navigate(`/editar-boleto/${params.row.id}`);
            }}
          />
        </div>
      </Container>
    </>
  );
}
