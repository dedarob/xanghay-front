import { Link } from "react-router-dom";
import { carregarCabecalho, carregarJsPDF } from "../../utils/pdf";
import {
  formatarData,
  formatarMoeda,
  formatarNumero,
} from "../../utils/formatadores";
import { useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import Container from "../../components/Container";
import Header from "../../components/Header";
import { PiFilePdf } from "react-icons/pi";
import SelectBox from "../../components/SelectBox";
import Tabela from "../../components/Tabela";
import axios from "axios";
import { buscarOpcoesClientes } from "../../services/clientes";
import styles from "./NotaFinanceiro.module.css";

// Colunas fixas fora do componente; valores só formatados (antes cada célula montava um input).
const columnsPagamentos = [
  { field: "id", headerName: "ID Pagamento", width: 90 },
  { field: "nomeCliente", headerName: "Cliente", width: 140 },
  {
    field: "dataPagamento",
    headerName: "Data Pagamento",
    width: 140,
    valueFormatter: (value) => formatarData(value) || "-",
  },
  {
    field: "valorPago",
    headerName: "Valor Pago",
    width: 130,
    // Pagamentos antigos gravados sem valor aparecem marcados, em vez de uma célula vazia.
    valueFormatter: (value) => formatarMoeda(value) || "sem valor",
  },
  { field: "metodoPagamento", headerName: "Metodo Pagamento", width: 100 },
];

const columnsDebitos = [
  { field: "id", headerName: "ID Nota", width: 100 },
  { field: "nomeCliente", headerName: "Cliente", width: 150 },
  {
    field: "dataEmissao",
    headerName: "Data Emissão",
    width: 150,
    valueFormatter: (value) => formatarData(value) || "-",
  },
  {
    field: "valorTotal",
    headerName: "Valor Total",
    width: 130,
    valueFormatter: (value) => formatarMoeda(value),
  },
];

const getRowId = (row) => row.id;

function textoCredito(credito) {
  if (credito > 0) return `Crédito: R$ ${formatarNumero(credito)}`;
  if (credito < 0) return `Débito: R$ ${formatarNumero(Math.abs(credito))}`;
  return "Quitado";
}

export default function NotaFinanceiro() {
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [pagamentosSortados, setPagamentosSortados] = useState([]);
  const [debitosSortados, setDebitosSortados] = useState([]);
  // null = ainda não carregou (ou deu erro). Antes começava em 0, e 0 aparece como "Quitado":
  // qualquer falha na requisição fazia o cliente parecer quitado.
  const [creditoAtual, setCreditoAtual] = useState(null);
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    buscarOpcoesClientes()
      .then(setClientes)
      .catch((err) => console.error(err));
  }, []);

  // Uma requisição (antes eram 3, que refaziam as mesmas consultas no backend).
  useEffect(() => {
    if (!clienteSelecionado) return;
    let ignorar = false;
    // Limpa o cliente anterior: sem isso, se a nova busca falhasse, ficavam na tela
    // as tabelas e o saldo do cliente selecionado antes.
    setPagamentosSortados([]);
    setDebitosSortados([]);
    setCreditoAtual(null);
    setErro(null);
    axios
      .get(
        `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/resumo-financeiro/${
          clienteSelecionado.value
        }`,
      )
      .then((res) => {
        if (ignorar) return;
        setPagamentosSortados(res.data.pagamentos);
        setDebitosSortados(res.data.debitos);
        setCreditoAtual(Number(res.data.credito));
      })
      .catch((err) => {
        if (ignorar) return;
        console.error(err);
        setErro(
          "Não foi possível carregar o resumo financeiro deste cliente. Os valores abaixo não estão disponíveis.",
        );
      });
    // Se o usuário trocar de cliente antes da resposta chegar, a resposta antiga é descartada.
    return () => {
      ignorar = true;
    };
  }, [clienteSelecionado, tentativa]);

  const resumoCarregado = clienteSelecionado && !erro && creditoAtual !== null;

  // O PDF usa os dados que já estão na tela: não refaz as requisições.
  async function handleGerarRelatorioPDF() {
    try {
      if (!clienteSelecionado) {
        alert("Selecione um cliente antes de gerar o relatório.");
        return;
      }
      if (!resumoCarregado) {
        alert(
          "Os dados deste cliente não foram carregados; o relatório não foi gerado.",
        );
        return;
      }

      const [{ jsPDF, autoTable }, imagemDataUrl] = await Promise.all([
        carregarJsPDF(),
        carregarCabecalho(),
      ]);
      const nomeCliente = clienteSelecionado.label;
      const doc = new jsPDF({ orientation: "landscape" });
      const pageWidth = doc.internal.pageSize.getWidth();
      let y = 10;

      // Cabeçalho estendido
      const imgProps = doc.getImageProperties(imagemDataUrl);
      const ratio = imgProps.width / imgProps.height;
      const imgHeight = 30; // altura máxima da imagem
      const imgWidth = imgHeight * ratio; // largura proporcional
      doc.addImage(imagemDataUrl, "PNG", 10, y, imgWidth, imgHeight);
      y += imgHeight + 6;

      doc.setFontSize(16).setFont(undefined, "bold");
      doc.text("Relatório Financeiro", pageWidth / 2, y, { align: "center" });
      y += 10;

      doc.setFontSize(11).setFont(undefined, "normal");
      doc.text(`Cliente: ${nomeCliente}`, 10, y);
      const dataEmissao = new Date().toLocaleDateString("pt-BR");
      doc.text(`Data de emissão: ${dataEmissao}`, 10, y + 8);
      y += 20;

      // Tabela Pagamentos
      doc.setTextColor(0, 128, 0);
      doc.setFont(undefined, "bold");
      doc.text("Tabela de Pagamentos", 10, y);
      doc.setFont(undefined, "normal");
      autoTable(doc, {
        startY: y + 5,
        head: [["ID", "Cliente", "Data Pagamento", "Valor Pago", "MetPag"]],
        body: pagamentosSortados.map((p) => [
          p.id,
          p.nomeCliente,
          formatarData(p.dataPagamento),
          p.valorPago == null ? "sem valor" : `R$ ${formatarNumero(p.valorPago)}`,
          p.metodoPagamento,
        ]),
        styles: {
          fontSize: 9,
          lineWidth: 0.2,
          lineColor: [0, 0, 0],
        },
        headStyles: {
          fillColor: [255, 255, 255],
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.5,
        },
        margin: { left: 10 },
        tableWidth: 130,
        theme: "grid",
      });
      const yPagamentos = doc.lastAutoTable.finalY;

      // Tabela Débitos
      doc.setTextColor(255, 0, 0);
      doc.setFont(undefined, "bold");
      doc.text("Tabela Débitos", 150, y);
      doc.setFont(undefined, "normal");
      autoTable(doc, {
        startY: y + 5,
        head: [["ID Nota", "Cliente", "Data Emissão", "Valor Total"]],
        body: debitosSortados.map((d) => [
          d.id,
          d.nomeCliente,
          formatarData(d.dataEmissao),
          `R$ ${formatarNumero(d.valorTotal)}`,
        ]),
        styles: {
          fontSize: 9,
          lineWidth: 0.2,
          lineColor: [0, 0, 0],
        },
        headStyles: {
          fillColor: [255, 255, 255],
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.5,
        },
        margin: { left: 150 },
        tableWidth: 130,
        theme: "grid",
      });
      const yDebitos = doc.lastAutoTable.finalY;

      // Crédito/Débito
      if (creditoAtual > 0) {
        doc.setTextColor(0, 128, 0);
      } else if (creditoAtual < 0) {
        doc.setTextColor(255, 0, 0);
      }
      const posFinal = Math.max(yPagamentos, yDebitos);
      doc.setFont(undefined, "bold");
      doc.text(textoCredito(creditoAtual), 10, posFinal + 20);

      doc.save(`${nomeCliente}-RELATORIO.pdf`);
    } catch (err) {
      console.error("Erro gerando PDF:", err);
      alert("Erro ao gerar relatório.");
    }
  }

  return (
    <>
      <Header />
      <BotaoVoltar />
      <div className={styles.bordaVerde}>
        <Container>
          <Link to={"/notas"}>Clique para voltar a visualização de notas</Link>
          <h1 className={styles.titulo}>Modo Financeiro</h1>
          <div className={styles.selectBoxCliente}>
            <SelectBox
              options={clientes}
              isSearchable={true}
              onChange={setClienteSelecionado}
              value={clienteSelecionado}
              placeholder="Clique para pesquisar o cliente"
            />
          </div>
          {erro && (
            <div className={styles.erro} role="alert">
              <span>{erro}</span>
              <button type="button" onClick={() => setTentativa((t) => t + 1)}>
                Tentar de novo
              </button>
            </div>
          )}
          {resumoCarregado && (
            <div style={{ marginTop: 10, fontWeight: "bold" }}>
              {textoCredito(creditoAtual)}
            </div>
          )}

          <button onClick={handleGerarRelatorioPDF} className={styles.botaoPdf}>
            <PiFilePdf />
          </button>

          {/* Duas tabelas lado a lado */}
          <div className={styles.divTabelas}>
            <div style={{ flex: 1 }}>
              <h2 className={styles.tituloPagamentos}>Tabela Pagamentos</h2>
              <Tabela
                className={styles.tabelaFinanceiro}
                columns={columnsPagamentos}
                rows={pagamentosSortados}
                getRowId={getRowId}
              />
            </div>
            <div style={{ flex: 1 }}>
              <h2 className={styles.tituloDebitos}>Tabela Débitos</h2>
              <Tabela
                className={styles.tabelaFinanceiro}
                columns={columnsDebitos}
                rows={debitosSortados}
                getRowId={getRowId}
              />
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}
