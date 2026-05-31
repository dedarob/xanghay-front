import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { BotaoVoltar } from "../../components/Container";
import Container from "../../components/Container";
import DinheiroInput from "../../components/DinheiroInput";
import Header from "../../components/Header";
import { PiFilePdf } from "react-icons/pi";
import SelectBox from "../../components/SelectBox";
import Tabela from "../../components/Tabela";
import autoTable from "jspdf-autotable";
import axios from "axios";
import cabecalho from "../../assets/cabecalho.png";
import jsPDF from "jspdf";
import styles from "./NotaFinanceiro.module.css";

export default function NotaFinanceiro() {
  const navigate = useNavigate();

  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [pagamentosSortados, setPagamentosSortados] = useState([]);
  const [debitosSortados, setDebitosSortados] = useState([]);
  const [creditoAtual, setCreditoAtual] = useState(0);

  // Colunas tabela pagamentos
  const columnsPagamentos = [
    { field: "id", headerName: "ID Pagamento", width: 90 },
    { field: "nomeCliente", headerName: "Cliente", width: 140 },
    {
      field: "dataPagamento",
      headerName: "Data Pagamento",
      width: 140,
      renderCell: (params) => (
        <span>
          {params.value ? params.value.split("-").reverse().join("/") : "-"}
        </span>
      ),
    },
    {
      field: "valorPago",
      headerName: "Valor Pago",
      width: 130,
      renderCell: (params) => (
        <DinheiroInput
          className={styles.dinheiroFormatado}
          value={params.value}
          disabled={true}
          onValueChange={() => {}}
        />
      ),
    },
    { field: "metodoPagamento", headerName: "Metodo Pagamento", width: 100 },
  ];

  // Colunas tabela débitos
  const columnsDebitos = [
    { field: "id", headerName: "ID Nota", width: 100 },
    { field: "nomeCliente", headerName: "Cliente", width: 150 },
    {
      field: "dataEmissao",
      headerName: "Data Emissão",
      width: 150,
      renderCell: (params) => (
        <span>
          {params.value ? params.value.split("-").reverse().join("/") : "-"}
        </span>
      ),
    },
    {
      field: "valorTotal",
      headerName: "Valor Total",
      width: 130,
      renderCell: (params) => (
        <DinheiroInput
          className={styles.dinheiroFormatado}
          value={params.value}
          disabled={true}
          onValueChange={() => {}}
        />
      ),
    },
  ];

  useEffect(() => {
    const fetchClientes = async () => {
      try {
        const res = await axios.get(
          import.meta.env.VITE_BACKEND_KEY + "/cliente",
          { params: { returnTypes: "idAndNome" } },
        );
        const mapped = res.data.map((c) => ({
          value: c.id,
          label: c.nomeCliente,
        }));
        setClientes(mapped);
      } catch (err) {
        console.error(err);
      }
    };
    fetchClientes();
  }, []);

  useEffect(() => {
    if (!clienteSelecionado) return;

    const fetchDados = async () => {
      try {
        const [pagRes, debRes, creditoRes] = await Promise.all([
          axios.get(
            `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/pagamento-sortado/${
              clienteSelecionado.value
            }`,
          ),
          axios.get(
            `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/debito-sortado/${
              clienteSelecionado.value
            }`,
          ),
          axios.get(
            `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/pegar-credito/${
              clienteSelecionado.value
            }`,
          ),
        ]);
        setPagamentosSortados(pagRes.data);
        setDebitosSortados(debRes.data);
        setCreditoAtual(creditoRes.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchDados();
  }, [clienteSelecionado]);

  async function getImageDataUrl(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = src;
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx)
          return reject(new Error("Não foi possível obter contexto do canvas"));
        ctx.drawImage(img, 0, 0);
        try {
          const dataUrl = canvas.toDataURL("image/png");
          resolve(dataUrl);
        } catch (e) {
          reject(e);
        }
      };
      img.onerror = (e) =>
        reject(new Error("Falha ao carregar a imagem: " + e));
    });
  }

  async function handleGerarRelatorioPDF() {
    try {
      if (!clienteSelecionado) {
        alert("Selecione um cliente antes de gerar o relatório.");
        return;
      }

      const [pagRes, debRes, clienteRes, creditoRes] = await Promise.all([
        axios.get(
          `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/pagamento-sortado/${
            clienteSelecionado.value
          }`,
        ),
        axios.get(
          `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/debito-sortado/${
            clienteSelecionado.value
          }`,
        ),
        axios.get(
          `${import.meta.env.VITE_BACKEND_KEY}/cliente/cliente-solo/${
            clienteSelecionado.value
          }`,
        ),
        axios.get(
          `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/pegar-credito/${
            clienteSelecionado.value
          }`,
        ),
      ]);

      const dadosDoCliente = clienteRes.data;
      const credito = creditoRes.data;

      const imagemDataUrl = await getImageDataUrl(cabecalho);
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
      doc.text(`Cliente: ${dadosDoCliente.nomeCliente}`, 10, y);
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
        body: pagRes.data.map((p) => [
          p.id,
          p.nomeCliente,
          p.dataPagamento.split("-").reverse().join("/"),
          `R$ ${Number(p.valorPago).toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
          })}`,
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
        body: debRes.data.map((d) => [
          d.id,
          d.nomeCliente,
          d.dataEmissao.split("-").reverse().join("/"),
          `R$ ${Number(d.valorTotal).toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
          })}`,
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
      let creditoLabel = "Quitado";
      if (credito > 0) {
        doc.setTextColor(0, 128, 0);
        creditoLabel = `Crédito: R$ ${credito.toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
        })}`;
      } else if (credito < 0) {
        doc.setTextColor(255, 0, 0);
        creditoLabel = `Débito: R$ ${Math.abs(credito).toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
        })}`;
      }
      const posFinal = Math.max(yPagamentos, yDebitos);
      doc.setFont(undefined, "bold");
      doc.text(creditoLabel, 10, posFinal + 20);

      doc.save(`${dadosDoCliente.nomeCliente}-RELATORIO.pdf`);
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
          <h1 style={{ color: "green" }}>Modo Financeiro</h1>
          <div className={styles.selectBoxCliente}>
            <SelectBox
              options={clientes}
              isSearchable={true}
              onChange={setClienteSelecionado}
              value={clienteSelecionado}
              placeholder="Clique para pesquisar o cliente"
            />
          </div>
          {clienteSelecionado && (
            <div style={{ marginTop: 10, fontWeight: "bold" }}>
              {creditoAtual === 0
                ? "Quitado"
                : creditoAtual > 0
                  ? `Crédito: R$ ${creditoAtual.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                    })}`
                  : `Débito: R$ ${Math.abs(creditoAtual).toLocaleString(
                      "pt-BR",
                      {
                        minimumFractionDigits: 2,
                      },
                    )}`}
            </div>
          )}

          <button
            onClick={handleGerarRelatorioPDF}
            style={{
              padding: "8px 18px",
              borderRadius: 6,
              border: "1px solid #1976d2",
              background: "#1976d2",
              color: "#fff",
              fontWeight: 500,
              fontSize: "1.5rem",
              cursor: "pointer",
              marginLeft: 8,
            }}
          >
            <PiFilePdf />
          </button>

          {/* Duas tabelas lado a lado */}
          <div className={styles.divTabelas}>
            <div style={{ flex: 1 }}>
              <h2 style={{ color: "Green" }}>Tabela Pagamentos</h2>
              <Tabela
                className={styles.tabelaFinanceiro}
                columns={columnsPagamentos}
                rows={pagamentosSortados}
                getRowId={(row) => row.id}
              />
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ color: "red" }}>Tabela Débitos</h2>
              <Tabela
                className={styles.tabelaFinanceiro}
                columns={columnsDebitos}
                rows={debitosSortados}
                getRowId={(row) => row.id}
              />
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}
