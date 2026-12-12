import { Controller, useForm, useWatch } from "react-hook-form";
import { carregarCabecalho, carregarJsPDF } from "../../utils/pdf";
import { formatarMoeda, formatarNumero } from "../../utils/formatadores";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { BotaoVoltar } from "../../components/Container";
import ConfirmDeleteModal from "../../components/ConfirmDeleteModal";
import DinheiroInput from "../../components/DinheiroInput";
import Modal from "../../components/Modal";
import { PiFilePdf } from "react-icons/pi";
import Tabela from "../../components/Tabela";
import axios from "axios";
import styles from "./ItensNota.module.css";

// Colunas fixas fora do componente; valores só formatados (antes cada célula montava um input).
const columns = [
  { field: "notaId", headerName: "Identificador Nota", width: 130 },
  { field: "descricao", headerName: "Produto/Serviço", width: 290 },
  { field: "quantidade", headerName: "Quantidade", width: 120 },
  {
    field: "precoUnitario",
    headerName: "Preco Unitario",
    width: 250,
    valueFormatter: (value) => formatarMoeda(value),
  },
  {
    field: "precoTotal",
    headerName: "Preco Total Por Item",
    width: 250,
    valueFormatter: (value) => formatarMoeda(value),
  },
];

const evitarEnvioComEnter = (e) => {
  if (e.key === "Enter") e.preventDefault();
};

function sanitizeNomeCliente(nome) {
  const semAcento = nome.normalize("NFD").replace(/\p{Diacritic}/gu, "");

  return semAcento
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^A-Za-z0-9-]/g, "")
    .toUpperCase();
}

// Formulário de edição com estado próprio: digitar aqui redesenha só o modal,
// e não a página inteira com a tabela (antes um watch() no formulário todo fazia isso a cada tecla).
function FormEditarItem({ item, onSalvar }) {
  const { register, handleSubmit } = useForm({ defaultValues: item });
  return (
    <form onKeyDown={evitarEnvioComEnter} onSubmit={handleSubmit(onSalvar)}>
      {["descricao", "quantidade", "precoUnitario"].map((campo) => (
        <div key={campo} className={styles.modalInputGroup}>
          <label htmlFor={campo}>{campo}</label>
          <input id={campo} type="text" {...register(campo)} />
        </div>
      ))}
      <button type="submit" className={styles.botaoModal}>
        Salvar
      </button>
    </form>
  );
}

function FormAdicionarItem({ idNota, onSalvar }) {
  const { register, handleSubmit, control } = useForm({
    defaultValues: {
      descricao: "",
      quantidade: 0,
      precoUnitario: 0,
      precoTotal: 0,
      notaId: idNota,
    },
  });
  const [precoUnitario, quantidade] = useWatch({
    control,
    name: ["precoUnitario", "quantidade"],
  });

  return (
    <form onKeyDown={evitarEnvioComEnter} onSubmit={handleSubmit(onSalvar)}>
      <label>Adicionando a nota de Identificador ({idNota})</label>
      <div className={styles.modalInputGroup}>
        <label htmlFor="descricao">descricao</label>
        <input id="descricao" type="text" {...register("descricao")} />
      </div>
      <div className={styles.modalInputGroup}>
        <label htmlFor="quantidade">quantidade</label>
        <input id="quantidade" type="text" {...register("quantidade")} />
      </div>
      <div className={styles.modalInputGroup}>
        <label htmlFor="precoUnitario">precoUnitario</label>
        <Controller
          control={control}
          name="precoUnitario"
          render={({ field }) => (
            <DinheiroInput value={field.value} onValueChange={field.onChange} />
          )}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <label>
          Preço Total: R$ {formatarNumero((precoUnitario || 0) * (quantidade || 0))}
        </label>
        <button type="submit" className={styles.botaoModal}>
          Salvar
        </button>
      </div>
    </form>
  );
}

function ItensNota() {
  const { idNota, idCliente } = useParams();
  const navigate = useNavigate();
  const [itens, setItens] = useState([]);
  const [itemSelecionado, setItemSelecionado] = useState(null);
  const [estadoModal, setEstadoModal] = useState(false);
  const [estadoModalAdicionar, setEstadoModalAdicionar] = useState(false);
  const [modalDeleteConfirm, setModalDeleteConfirm] = useState(false);

  const buscarItensPorNota = useCallback(() => {
    axios
      .get(`${import.meta.env.VITE_BACKEND_KEY}/notas/itens/${idNota}`)
      .then((res) =>
        setItens(
          res.data.map((obj) => ({
            ...obj,
            precoTotal: (obj?.precoUnitario || 0) * (obj?.quantidade || 0),
          })),
        ),
      )
      .catch((err) => console.log(err));
  }, [idNota]);

  useEffect(() => {
    if (!idNota) return;
    buscarItensPorNota();
  }, [idNota, buscarItensPorNota]);

  const totalNota = useMemo(
    () => itens.reduce((acc, item) => acc + item.precoTotal, 0),
    [itens],
  );

  const onSubmitEdicao = (data) => {
    axios
      .put(
        `${import.meta.env.VITE_BACKEND_KEY}/notas/modificar-item/${
          data.notaId
        }/item/${data.id}`,
        data,
      )
      .then(() => {
        alert("Item registrado com sucesso!");
        navigate("/");
      })
      .catch((error) => {
        console.log(error.message);
      });
  };

  const onSubmitAdicao = (data) => {
    axios
      .post(
        `${import.meta.env.VITE_BACKEND_KEY}/notas/colocar-item/${idNota}`,
        data,
      )
      .then(() => {
        alert("Registro realizado com sucesso!");
        navigate("/");
      })
      .catch((error) => {
        console.log(error.message);
      });
  };

  const deletarItem = (item) => {
    axios
      .delete(`${import.meta.env.VITE_BACKEND_KEY}/notas/deletar-item/${item.id}`)
      .then(() => {
        alert(`Item "${item.descricao}" excluído com sucesso`);
        setModalDeleteConfirm(false);
        setItemSelecionado(null);
        buscarItensPorNota();
      })
      .catch((error) => console.log(error.message));
  };

  const exigirSelecao = (acao) => () => {
    if (!itemSelecionado) {
      alert("Selecione um item na tabela");
      return;
    }
    acao();
  };

  async function handleGerarPDF() {
    try {
      // jsPDF só é carregado agora; a imagem do cabeçalho fica em cache após o primeiro PDF.
      const [clienteRes, imagemDataUrl, { jsPDF, autoTable }] =
        await Promise.all([
          axios.get(
            `${
              import.meta.env.VITE_BACKEND_KEY
            }/cliente/pelo-id/${idCliente}/data/${idNota}`,
          ),
          carregarCabecalho(),
          carregarJsPDF(),
        ]);

      const dadosDoCliente = clienteRes.data;

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      let y = 10;

      const imgProps = doc.getImageProperties(imagemDataUrl);
      const maxImgWidth = pageWidth - 20;
      const ratio = imgProps.width / imgProps.height;
      const imgWidth = Math.min(maxImgWidth, imgProps.width);
      const imgHeight = imgWidth / ratio;
      doc.addImage(imagemDataUrl, "PNG", 10, y, imgWidth, imgHeight);
      y += imgHeight + 6;

      doc.setFontSize(16);
      doc.setFont(undefined, "bold");
      y += 8;

      doc.setFontSize(11);
      doc.setFont(undefined, "normal");
      doc.text(`Cliente: ${dadosDoCliente.nomeCliente}`, 10, y);
      y += 6;
      doc.text(`Cidade: ${dadosDoCliente.cidadeCliente}`, 10, y);
      y += 6;
      doc.text(`Endereço: ${dadosDoCliente.enderecoCliente}`, 10, y);
      y += 6;
      doc.text(`Telefone: ${dadosDoCliente.telefoneCliente}`, 10, y);
      y += 6;
      const dataFormatada = new Date(
        dadosDoCliente.dataDaNota,
      ).toLocaleDateString("pt-BR", { timeZone: "UTC" });
      doc.text(`Data da Nota: ${dataFormatada}`, 10, y);
      y += 6;

      doc.setFont(undefined, "bold");
      doc.text(`Nota ID: ${idNota}`, 10, y);
      y += 8;
      doc.setFont(undefined, "normal");

      const headers = [["Qtd", "Descrição", "Unitário", "Total"]];
      const data = itens.map((item) => [
        item.quantidade,
        item.descricao,
        `R$ ${formatarNumero(item.precoUnitario)}`,
        `R$ ${formatarNumero(item.precoTotal)}`,
      ]);

      autoTable(doc, {
        head: headers,
        body: data,
        startY: y,
        styles: {
          fontSize: 10,
          cellPadding: 2,
          lineColor: [0, 0, 0],
          lineWidth: 0.3,
        },
        headStyles: {
          fillColor: [255, 255, 255],
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.5,
          fontStyle: "bold",
        },
        columnStyles: {
          0: { cellWidth: 15 },
          1: { cellWidth: 90 },
          2: { cellWidth: 35 },
          3: { cellWidth: 35 },
        },
        margin: { left: 10, right: 10 },
        didDrawPage: (data) => {
          y = data.cursor.y + 6;
        },
      });

      doc.setFont(undefined, "bold");
      const totalText = `Total Geral: R$ ${formatarNumero(totalNota)}`;

      const textWidth = doc.getTextWidth(totalText);
      doc.text(totalText, pageWidth - 10 - textWidth, y);

      const nomeSanitizado = sanitizeNomeCliente(
        dadosDoCliente.nomeCliente || "SEM-NOME",
      );
      const fileName = `${nomeSanitizado}-${idNota}-.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("Erro gerando PDF:", err);
      alert("Falha ao gerar PDF. Veja o console para mais detalhes.");
    }
  }

  return (
    <>
      <BotaoVoltar />
      <button onClick={handleGerarPDF} className={styles.botaoPdf}>
        <PiFilePdf />
      </button>
      <Tabela
        columns={columns}
        rows={itens}
        onAddClick={() => setEstadoModalAdicionar(true)}
        onEditClick={exigirSelecao(() => setEstadoModal(true))}
        onDeleteClick={exigirSelecao(() => setModalDeleteConfirm(true))}
        onRowClick={(params) => setItemSelecionado(params.row)}
      />
      <DinheiroInput
        className={styles.dinheiroFormatado}
        value={totalNota}
        onValueChange={() => {}}
        disabled={true}
      />
      <Modal aberto={estadoModal} onFechar={() => setEstadoModal(false)}>
        <FormEditarItem
          key={itemSelecionado?.id}
          item={itemSelecionado}
          onSalvar={onSubmitEdicao}
        />
      </Modal>
      <Modal
        aberto={estadoModalAdicionar}
        onFechar={() => setEstadoModalAdicionar(false)}
      >
        <FormAdicionarItem idNota={idNota} onSalvar={onSubmitAdicao} />
      </Modal>
      <ConfirmDeleteModal
        aberto={modalDeleteConfirm}
        onFechar={() => setModalDeleteConfirm(false)}
        headerMessage={
          itemSelecionado
            ? `Tem certeza que deseja deletar o item ${itemSelecionado.descricao}?`
            : ""
        }
        onConfirmarDelete={() => {
          deletarItem(itemSelecionado);
          setModalDeleteConfirm(false);
        }}
        className={styles.modalDeDeletar}
      ></ConfirmDeleteModal>
    </>
  );
}

export default ItensNota;
