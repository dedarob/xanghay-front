import { Controller, useForm } from "react-hook-form";
import { useCallback, useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";
import Container from "../../components/Container";
import Header from "../../components/Header";
import Modal from "../../components/Modal";
import Tabela from "../../components/Tabela";
import TelefoneInput from "../../components/TelefoneInput";
import axios from "axios";
import { formatarTelefone } from "../../utils/formatadores";
import { invalidarCacheClientes } from "../../services/clientes";
import styles from "./VerClientes.module.css";
import { useNavigate } from "react-router-dom";

const apiPath = "/cliente";

// Colunas fixas fora do componente. O telefone é só formatado (antes cada linha montava um input).
const columns = [
  { field: "id", headerName: "Identificador Cliente", width: 150 },
  { field: "nomeCliente", headerName: "Nome do Cliente", width: 290 },
  { field: "cidadeCliente", headerName: "Cidade", width: 150 },
  { field: "enderecoCliente", headerName: "Endereço", width: 280 },
  {
    field: "telefoneCliente",
    headerName: "Telefone",
    width: 180,
    valueFormatter: (value) => formatarTelefone(value),
  },
];

// Mesmos campos que o modal já mostrava (os rótulos continuam sendo o nome do campo).
const camposTexto = ["nomeCliente", "cidadeCliente", "enderecoCliente"];

function VerClientes() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [estadoModal, setEstadoModal] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [modalDeleteConfirm, setModalDeleteConfirm] = useState(false);

  // Sem watch(): digitar no modal não redesenha mais a página inteira (e a tabela).
  const { register, handleSubmit, control, reset } = useForm();

  const buscarClientes = () => {
    axios
      .get(import.meta.env.VITE_BACKEND_KEY + apiPath)
      .then((response) => setClientes(response.data))
      .catch((error) => console.log(error.message));
  };
  useEffect(() => {
    buscarClientes();
  }, []);

  const handleRowClick = (params) => {
    setClienteSelecionado(params.row);
    reset(params.row);
  };

  const onSubmit = (data) => {
    const payload = {
      id: data.id,
      nomeCliente: data.nomeCliente,
      cidadeCliente: data.cidadeCliente,
      enderecoCliente: data.enderecoCliente,
      telefoneCliente: data.telefoneCliente,
    };

    axios
      .put(
        `${import.meta.env.VITE_BACKEND_KEY}/cliente/${clienteSelecionado.id}`,
        payload,
      )
      .then(() => {
        invalidarCacheClientes();
        alert("Cliente editado com sucesso");
        buscarClientes();
      })
      .catch((err) => console.log(err));
    setEstadoModal(false);
  };

  const deletarCliente = () => {
    axios
      .delete(
        `${import.meta.env.VITE_BACKEND_KEY}/cliente/${clienteSelecionado.id}`,
      )
      .then(() => {
        invalidarCacheClientes();
        alert(
          `Cliente "${clienteSelecionado.nomeCliente}" excluído com sucesso`,
        );
        setModalDeleteConfirm(false);
        buscarClientes();
      })
      .catch((error) => console.log(error.message));
  };

  const classeLinhaSelecionada = useCallback(
    (params) =>
      params.id === clienteSelecionado?.id ? styles.selectedRow : "",
    [clienteSelecionado],
  );

  const mensagemDelete = `Tem certeza que deseja apagar o cliente: ${
    clienteSelecionado?.nomeCliente ?? ""
  }?`;

  return (
    <>
      <Header />
      <BotaoVoltar />
      <Container>
        <div className={styles.viewVerClientes}>
          <Tabela
            columns={columns}
            rows={clientes}
            onAddClick={() => navigate("/registro-cliente")}
            onEditClick={() => {
              if (!clienteSelecionado) {
                alert("Selecione um cliente");
                return;
              }
              setEstadoModal(true);
            }}
            onDeleteClick={() => {
              alert("Resolva o erro de parse que deixa nota orfã - Roberto");
              /*if (clienteSelecionado) {
                setModalDeleteConfirm(true);
              } else {
                alert("Selecione um cliente");
              }*/
            }}
            onRowClick={handleRowClick}
            getRowClassName={classeLinhaSelecionada}
          />
          <Modal aberto={estadoModal} onFechar={() => setEstadoModal(false)}>
            <form
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              onSubmit={handleSubmit(onSubmit)}
            >
              {camposTexto.map((campo) => (
                <div key={campo} className={styles.modalInputGroup}>
                  <label htmlFor={campo}>{campo}</label>
                  <input id={campo} type="text" {...register(campo)} />
                </div>
              ))}
              <div className={styles.modalInputGroup}>
                <label htmlFor="telefoneCliente">telefoneCliente</label>
                <Controller
                  control={control}
                  name="telefoneCliente"
                  render={({ field }) => (
                    <TelefoneInput
                      id="telefoneCliente"
                      value={field.value}
                      onValueChange={field.onChange}
                    />
                  )}
                />
              </div>

              <button type="submit" className={styles.botaoModal}>
                Salvar
              </button>
            </form>
          </Modal>
          <ConfirmDeleteModal
            aberto={modalDeleteConfirm}
            onFechar={() => setModalDeleteConfirm(false)}
            headerMessage={mensagemDelete}
            onConfirmarDelete={() => {
              deletarCliente();
              setModalDeleteConfirm(false);
            }}
          />
        </div>
      </Container>
    </>
  );
}

export default VerClientes;
