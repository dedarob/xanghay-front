import "react-datepicker/dist/react-datepicker.css";

import DatePicker, { registerLocale } from "react-datepicker";
import { useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import Container from "../../components/Container";
import { Controller } from "react-hook-form";
import DinheiroInput from "../../components/DinheiroInput";
import { FaInfo } from "react-icons/fa";
import Header from "../../components/Header";
import { IoIosSave } from "react-icons/io";
import SelectBox from "../../components/SelectBox";
import axios from "axios";
import { buscarOpcoesClientes } from "../../services/clientes";
import { dataISO } from "../../utils/formatadores";
import ptBR from "date-fns/locale/pt-BR";
import styles from "./AddPagamentos.module.css";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

registerLocale("pt-BR", ptBR);

const metodosDePagamento = [
  { value: "pix", label: "Pix" },
  { value: "dinheiro", label: "Dinheiro" },
  { value: "debito", label: "Débito" },
  { value: "credito", label: "Crédito" },
  { value: "cheque", label: "Cheque" },
];

export default function AddPagamentos() {
  const navigate = useNavigate();
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm();
  const [comboBox, setComboBox] = useState([]);
  // Só chega aqui com cliente, data, método e valor preenchidos (regras nos campos abaixo):
  // antes dava para salvar um pagamento vazio, que quebrava o Modo Financeiro do cliente.
  const onSubmit = (data) => {
    const confirmacao = window.confirm(
      "Tem certeza que deseja adicionar o pagamento?",
    );
    if (!confirmacao) return alert("Pagamento cancelado");
    let valorPago = data.vlrPagamento;

    if (typeof valorPago === "string") {
      valorPago = parseFloat(
        valorPago.replace(/[^\d,.-]/g, "").replace(",", "."),
      );
    }

    const payload = {
      // data local (toISOString convertia para UTC e, depois das 21h, gravava o dia seguinte)
      dataPagamento: dataISO(data.dataPagamento),
      valorPago,
      clienteId: data.cliente?.value,
      metodoPagamento: data.metodoDePagamentoSelect?.value.toUpperCase(),
    };

    const clienteId = payload.clienteId;

    axios
      .post(
        `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/${clienteId}`,
        payload,
      )
      .then(() => {
        alert("Pagamento registrado com sucesso");
        navigate("/");
      })
      .catch((error) => {
        console.error("Erro ao enviar pagamento:", error.message);
        alert("Erro ao registrar o pagamento. Nada foi salvo.");
      });
  };

  useEffect(() => {
    buscarOpcoesClientes()
      .then(setComboBox)
      .catch((error) => {
        console.log(error.message);
      });
  }, []);
  return (
    <>
      <Header />
      <BotaoVoltar />
      <Container>
        <div className={styles.areaFormPagamentos}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className={styles.formPagamentos}
          >
            <label htmlFor=""> Nome do Cliente </label>
            <Controller
              control={control}
              name={"cliente"}
              rules={{ required: "Selecione o cliente" }}
              render={({ field }) => (
                <SelectBox
                  options={comboBox}
                  isSearchable={true}
                  onChange={(selected) => {
                    field.onChange(selected);
                  }}
                  value={field.value}
                  placeholder="Clique para pesquisar o cliente"
                />
              )}
            />
            {errors.cliente && (
              <span className={styles.erroCampo}>{errors.cliente.message}</span>
            )}
            <label htmlFor="">
              <FaInfo />
              Pagamento será aplicado as notas em aberto mais antigas do cliente
            </label>
            <label htmlFor="">Selecione a data de pagamento</label>
            <Controller
              control={control}
              name="dataPagamento"
              defaultValue={new Date()}
              rules={{ required: "Selecione a data do pagamento" }}
              render={({ field }) => (
                <DatePicker
                  selected={field.value}
                  onChange={(date) => field.onChange(date)}
                  locale="pt-BR"
                  dateFormat="dd/MM/yyyy"
                />
              )}
            />
            {errors.dataPagamento && (
              <span className={styles.erroCampo}>
                {errors.dataPagamento.message}
              </span>
            )}
            <label htmlFor="">Selecione o método de pagamento</label>
            <Controller
              control={control}
              name={"metodoDePagamentoSelect"}
              rules={{ required: "Selecione o método de pagamento" }}
              render={({ field }) => (
                <SelectBox
                  options={metodosDePagamento}
                  isSearchable={true}
                  onChange={(selected) => {
                    field.onChange(selected);
                  }}
                  value={field.value}
                  placeholder="Clique para escolher o método"
                />
              )}
            />
            {errors.metodoDePagamentoSelect && (
              <span className={styles.erroCampo}>
                {errors.metodoDePagamentoSelect.message}
              </span>
            )}
            <div className={styles.acaoPagamentos}>
              <label htmlFor="">Valor do Pagamento</label>
              <Controller
                control={control}
                name={"vlrPagamento"}
                rules={{
                  validate: (valor) =>
                    Number(valor) > 0 || "Informe o valor do pagamento",
                }}
                render={({ field }) => (
                  <DinheiroInput
                    value={field.value}
                    onValueChange={field.onChange}
                  />
                )}
              />
            </div>
            {errors.vlrPagamento && (
              <span className={styles.erroCampo}>
                {errors.vlrPagamento.message}
              </span>
            )}
            <button type="submit" className={styles.botaoSave}>
              <IoIosSave />
            </button>
          </form>
        </div>
      </Container>
    </>
  );
}
