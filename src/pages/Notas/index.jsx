import { formatarData, formatarMoeda } from "../../utils/formatadores";
import { useCallback, useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";
import Container from "../../components/Container";
import Header from "../../components/Header";
import SelectBox from "../../components/SelectBox";
import Tabela from "../../components/Tabela";
import axios from "axios";
import { buscarOpcoesClientes } from "../../services/clientes";
import styles from "./Notas.module.css";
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
  { field: "nomeCliente", headerName: "Nome Cliente", width: 200 },
  {
    field: "valorTotal",
    headerName: "Valor Total",
    width: 150,
    valueFormatter: (value) => formatarMoeda(value),
  },
];

function Notas() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [notas, setNotas] = useState([]);
  const [modalDelete, setModalDelete] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState(null);

  useEffect(() => {
    buscarOpcoesClientes()
      .then(setClientes)
      .catch((err) => console.log(err));
  }, []);

  const buscarNotas = useCallback(() => {
    if (!clienteSelecionado) return;
    axios
      .get(
        `${import.meta.env.VITE_BACKEND_KEY}/notas/detailed/${
          clienteSelecionado.value
        }`,
      )
      .then((res) => setNotas(res.data))
      .catch((err) => console.log(err));
  }, [clienteSelecionado]);

  useEffect(() => {
    buscarNotas();
  }, [buscarNotas]);

  const deletarNota = (idNota) => {
    if (!idNota) {
      alert("Selecione a nota que deseja apagar");
      return;
    }
    axios
      .delete(
        `${import.meta.env.VITE_BACKEND_KEY}/notas/deletar-nota/${idNota}`,
      )
      .then(() => {
        alert(`Nota de ID ${idNota} excluída com sucesso`);
        setSelectedRowId(null);
        buscarNotas();
      })
      .catch((error) => console.log(error.message));
  };

  return (
    <>
      <Header />
      <BotaoVoltar />
      <Container>
        <h2>Notas por Cliente</h2>
        <div className={styles.areaDadosCliente}>
          <SelectBox
            options={clientes}
            isSearchable={true}
            onChange={setClienteSelecionado}
            value={clienteSelecionado}
            placeholder="Clique para pesquisar o cliente"
          />
        </div>
        <div className={styles.viewVerClientes}>
          <Tabela
            columns={columns}
            rows={notas}
            onRowClick={(params) => {
              navigate(
                `/itens-nota/${params.row.id}/${clienteSelecionado.value}`,
              );
            }}
            onDeleteClick={() => setModalDelete(true)}
            onDollarClick={() => navigate("/nota-fin")}
          />
        </div>
      </Container>
      <ConfirmDeleteModal
        aberto={modalDelete}
        onFechar={() => setModalDelete(false)}
        className={styles.deleteModal}
        onConfirmarDelete={() => {
          deletarNota(selectedRowId);
          setModalDelete(false);
        }}
      >
        <div className={styles.areaTabelaModal}>
          <Tabela
            columns={columns}
            rows={notas}
            onRowClick={(params) => setSelectedRowId(params.row.id)}
          />
        </div>
      </ConfirmDeleteModal>
    </>
  );
}

export default Notas;
