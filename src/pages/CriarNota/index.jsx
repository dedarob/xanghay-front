import "react-datepicker/dist/react-datepicker.css";

import DatePicker, { registerLocale } from "react-datepicker";
import FormDinamico, { TotalGeral } from "../../components/FormDinamico";
import { useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import Container from "../../components/Container";
import { Controller } from "react-hook-form";
import Header from "../../components/Header";
import { IoIosSave } from "react-icons/io";
import SelectBox from "../../components/SelectBox";
import axios from "axios";
import { buscarOpcoesClientes } from "../../services/clientes";
import { dataISO } from "../../utils/formatadores";
import ptBR from "date-fns/locale/pt-BR";
import styles from "./CriarNota.module.css";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

// Registrado uma vez ao carregar o módulo (antes era registrado a cada renderização).
registerLocale("pt-BR", ptBR);

function CriarNota() {
  const postApiPath = "/notas";
  const navigate = useNavigate();
  const [comboBox, setComboBox] = useState([]);
  // A página não acompanha mais os campos digitados (sem useWatch aqui): só as células de total
  // acompanham, então digitar um item não redesenha a página inteira.
  const { register, handleSubmit, control } = useForm();

  useEffect(() => {
    buscarOpcoesClientes()
      .then(setComboBox)
      .catch((error) => {
        console.log(error.message);
      });
  }, []);
  const onSubmit = (data) => {
    const payload = {
      notaSimples: {
        clienteId: data.cliente.value,
        // data local (toISOString convertia para UTC e, depois das 21h, gravava o dia seguinte)
        dataEmissao: dataISO(data.dataEmissao),
      },
      itens: data.arrayNota.map((item) => ({
        descricao: item.produto,
        quantidade: item.quantidade,
        precoUnitario: item.valorUni,
      })),
    };

    axios
      .post(import.meta.env.VITE_BACKEND_KEY + postApiPath, payload)
      .then(() => {
        alert("Registro realizado com sucesso!");
        navigate("/");
      })
      .catch((error) => {
        console.log("erro no fetch de insercao de notas", error.message);
      });
  };

  return (
    <>
      <Header />
      <BotaoVoltar />
      <Container>
        <span>Tabela de Serviços</span>
        <form
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          className={styles.areaForm}
        >
          <div className={styles.areaDadosCliente}>
            <label htmlFor="nomeCliente">Nome do Cliente</label>

            <Controller
              control={control}
              name={"cliente"}
              render={({ field }) => (
                <SelectBox
                  className={styles.preencherDadosCliente}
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
          </div>
          <label htmlFor="">Selecione a data</label>
          <Controller
            control={control}
            name="dataEmissao"
            defaultValue={new Date()}
            render={({ field }) => (
              <DatePicker
                selected={field.value}
                onChange={(date) => field.onChange(date)}
                locale="pt-BR"
                dateFormat="dd/MM/yyyy"
              />
            )}
          />
          ;
          <div>
            <table className={styles.tabela_criar_nota}>
              <thead className={styles.thead_criar_nota}>
                <tr className={styles.tr_criar_nota}>
                  <th className={styles.th_criar_nota}>Quantidade</th>
                  <th className={styles.th_criar_nota}>Produto/Serviço</th>
                  <th className={styles.th_criar_nota}>Valor Unitário</th>
                  <th className={styles.th_criar_nota}>Valor Total</th>
                  <th className={styles.th_criar_nota}>Ação</th>
                </tr>
              </thead>
              <tbody>
                <FormDinamico control={control} register={register} />
              </tbody>
            </table>
          </div>
          <div className={styles.areaTotalePDF}>
            <TotalGeral control={control} className={styles.primeiroElemento} />
            <button type="submit" className={styles.botaoGerarNota}>
              <IoIosSave />
            </button>
          </div>
        </form>
      </Container>
    </>
  );
}

export default CriarNota;
