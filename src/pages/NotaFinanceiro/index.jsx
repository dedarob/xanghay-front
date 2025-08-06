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
import { formatarDataBrasileira } from "../../components/formatarDataBrasileira";
import jsPDF from "jspdf";
import styles from "./NotaFinanceiro.module.css";

export default function NotaFinanceiro() {
  const navigate = useNavigate();

  const columns = [
    {
      field: "id",
      headerName: "ID Nota",
      width: 70,
      renderCell: (params) => <span>{params.value}</span>,
    },
    {
      field: "idPagamento",
      headerName: "ID Pagamento",
      width: 70,
      renderCell: (params) =>
        typeof params.value === "string" && params.value.includes("*") ? (
          <span style={{ color: "#666", fontSize: "14px" }}>
            {params.value}
          </span>
        ) : (
          <span>{params.value}</span>
        ),
    },
    {
      field: "dataEmissao",
      headerName: "Data de Emissão",
      width: 150,
      renderCell: (params) => <span>{params.value}</span>,
    },
    { field: "nomeCliente", headerName: "Nome Cliente", width: 170 },
    {
      field: "valorTotal",
      headerName: "Valor Nota",
      width: 130,
      renderCell: (params) =>
        params.value === "*" ? (
          <span style={{ color: "#666", fontSize: "14px" }}>*</span>
        ) : (
          <DinheiroInput
            className={styles.dinheiroFormatado}
            value={params.value}
            onValueChange={() => {}}
            disabled={true}
          />
        ),
    },
    {
      field: "ultimoPagamentoData",
      headerName: "Data Pagamento",
      width: 150,
      renderCell: (params) =>
        params.value === "*" ? (
          <span style={{ color: "#666", fontSize: "14px" }}>*</span>
        ) : (
          <span>{formatarDataBrasileira(params.value)}</span>
        ),
    },
    {
      field: "valorPag",
      headerName: "Valor Pagamento",
      width: 130,
      renderCell: (params) =>
        params.value === "*" ? (
          <span style={{ color: "#666", fontSize: "14px" }}>*</span>
        ) : (
          <DinheiroInput
            className={styles.dinheiroFormatado}
            value={params.value}
            onValueChange={() => {}}
            disabled={true}
          />
        ),
    },
    {
      field: "resto",
      headerName: "Valor Restante",
      width: 130,
      renderCell: (params) => (
        <DinheiroInput
          className={styles.dinheiroFormatado}
          value={params.value}
          onValueChange={() => {}}
          disabled={true}
        />
      ),
    },
    {
      field: "situacao",
      headerName: "Situação Nota",
      width: 200,
      renderCell: (params) => {
        let cor = "";

        switch (params.value) {
          case "CREDITO DISPONIVEL":
            cor = "cornflowerblue";
            break;
          case "PAGO":
            cor = "green";
            break;
          case "PARCIALMENTE PAGO":
            cor = "blue";
            break;
          case "EM ABERTO":
          default:
            cor = "red";
            break;
        }

        return (
          <span
            style={{
              color: cor,
              fontWeight: "bold",
              padding: "0 4px",
              borderRadius: "2px",
              display: "inline",
            }}
          >
            {params.value}
          </span>
        );
      },
    },
  ];

  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [notasSortadas, setNotasSortadas] = useState([]);

  useEffect(() => {
    const fetchClientes = async () => {
      try {
        const res = await axios.get(
          import.meta.env.VITE_BACKEND_KEY + "/cliente",
          {
            params: { returnTypes: "idAndNome" },
          }
        );
        const mapped = res.data.map((c) => ({
          value: c.id,
          label: c.nomeCliente,
        }));
        setClientes(mapped);
      } catch (err) {
        console.log(err);
      }
    };
    fetchClientes();
  }, []);

  function processarNotasComAgrupamento(data) {
    const notasVistas = new Set();
    const pagamentosVistos = new Set();

    return data.map((item, index) => {
      const idNota = item.idNota;
      const idPagamento = item.idPagamento;
      const isNotaRepetida = idNota !== null && notasVistas.has(idNota);
      const isPagamentoRepetido =
        idPagamento !== null &&
        idPagamento !== undefined &&
        pagamentosVistos.has(idPagamento);

      if (idNota !== null) {
        notasVistas.add(idNota);
      }
      if (idPagamento !== null && idPagamento !== undefined) {
        pagamentosVistos.add(idPagamento);
      }

      return {
        id: isNotaRepetida ? `* ${idNota}` : idNota || "CRÉDITO",
        idPagamento: isPagamentoRepetido ? `* ${idPagamento}` : idPagamento,
        dataEmissao: isNotaRepetida ? "*" : item.dataNota || "-",
        nomeCliente: item.nomeCliente,
        valorTotal: isNotaRepetida ? "*" : item.valorDebito || 0,
        ultimoPagamentoData: isPagamentoRepetido ? "*" : item.dataPagamento,
        valorPag: isPagamentoRepetido ? "*" : item.valorPagoOriginal,
        situacao: item.situacao,
        resto: item.valorRestanteDebito || 0,
        originalIdNota: idNota,
        originalIdPagamento: idPagamento,
      };
    });
  }

  useEffect(() => {
    if (!clienteSelecionado) return;

    const fetchNotas = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/sortado/${
            clienteSelecionado.value
          }`
        );

        const payload = processarNotasComAgrupamento(res.data);
        setNotasSortadas(payload);
      } catch (err) {
        console.log(err);
      }
    };

    fetchNotas();
  }, [clienteSelecionado]);

  function processarDadosPDF(data) {
    const notasVistas = new Set();
    const pagamentosVistos = new Set();

    return data.map((item) => {
      const idNota = item.idNota;
      const idPagamento = item.idPagamento;
      const isNotaRepetida = idNota !== null && notasVistas.has(idNota);
      const isPagamentoRepetido =
        idPagamento !== null &&
        idPagamento !== undefined &&
        pagamentosVistos.has(idPagamento);

      if (idNota !== null) {
        notasVistas.add(idNota);
      }
      if (idPagamento !== null && idPagamento !== undefined) {
        pagamentosVistos.add(idPagamento);
      }

      return [
        isNotaRepetida ? `* ${idNota}` : idNota || "CREDITO",
        isPagamentoRepetido ? `* ${idPagamento}` : idPagamento,
        isNotaRepetida
          ? "*"
          : item.dataNota
          ? item.dataNota.split("-").reverse().join("/")
          : "-",
        isNotaRepetida
          ? "*"
          : item.valorDebito
          ? `R$ ${Number(item.valorDebito).toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
            })}`
          : "-",
        isPagamentoRepetido
          ? "*"
          : item.dataPagamento
          ? item.dataPagamento.split("-").reverse().join("/")
          : "-",
        isPagamentoRepetido
          ? "*"
          : `R$ ${Number(item.valorPagoOriginal || 0).toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
            })}`,
        `R$ ${Number(item.valorRestanteDebito || 0).toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
        })}`,
        item.situacao,
      ];
    });
  }

  function sanitizeNomeCliente(nome) {
    const semAcento = nome.normalize("NFD").replace(/\p{Diacritic}/gu, "");
    return semAcento
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^A-Za-z0-9\-]/g, "")
      .toUpperCase();
  }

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

  function formatarTelefoneGenerico(telefone) {
    if (!telefone) return "";
    const nums = telefone.replace(/\D/g, "");
    const match = nums.match(/^(\d{2})(\d)(\d{4})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}-${match[4]}`;
    }
    return telefone;
  }

  async function handleGerarRelatorioPDF() {
    try {
      if (!clienteSelecionado) {
        alert("Selecione um cliente antes de gerar o relatório.");
        return;
      }

      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/sortado/${
          clienteSelecionado.value
        }`
      );

      const clienteRes = await axios.get(
        `${import.meta.env.VITE_BACKEND_KEY}/cliente/pelo-id/${
          clienteSelecionado.value
        }`
      );
      const saldoClienteRes = await axios.get(
        `${import.meta.env.VITE_BACKEND_KEY}/pagamentos/pegar-credito/${
          clienteSelecionado.value
        }`
      );
      const dadosDoCliente = clienteRes.data;

      let saldoClienteValue = saldoClienteRes.data;
      if (typeof saldoClienteValue === "string") {
        saldoClienteValue = Number(saldoClienteValue.replace(",", "."));
      }

      const imagemDataUrl = await getImageDataUrl(cabecalho);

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
      doc.text("Relatório Financeiro", pageWidth / 2, y, { align: "center" });
      y += 10;

      doc.setFontSize(11);
      doc.setFont(undefined, "normal");
      doc.text(`Cliente: ${dadosDoCliente.nomeCliente}`, 10, y);
      doc.text(`Cidade: ${dadosDoCliente.cidadeCliente}`, 10, y + 6);
      doc.text(`Endereço: ${dadosDoCliente.enderecoCliente}`, 10, y + 12);
      if (dadosDoCliente.telefoneCliente) {
        const telefoneFormatado = formatarTelefoneGenerico(
          dadosDoCliente.telefoneCliente
        );
        doc.text(`Telefone: ${telefoneFormatado}`, 10, y + 18);
      }
      const dataEmissao = new Date().toLocaleDateString("pt-BR");
      doc.text(`Data de emissão: ${dataEmissao}`, 10, y + 24);

      y += 30;

      const headers = [
        [
          "ID Nota",
          "ID Pag",
          "Emissão",
          "Valor",
          "Data Pag.",
          "Pago",
          "Restante",
          "Situação",
        ],
      ];

      const data = processarDadosPDF(res.data);

      autoTable(doc, {
        head: headers,
        body: data,
        startY: y,
        styles: {
          fontSize: 10,
          lineWidth: 0.2,
          lineColor: [0, 0, 0],
        },
        headStyles: {
          fillColor: [255, 255, 255],
          textColor: [0, 0, 0],
          lineWidth: 0.5,
          lineColor: [0, 0, 0],
          halign: "left",
          valign: "middle",
        },
        didParseCell: function (dataCell) {
          if (dataCell.column.index === 7) {
            const situacao = dataCell.cell.text[0];
            if (situacao === "PAGO")
              dataCell.cell.styles.textColor = [0, 128, 0];
            else if (situacao === "PARCIALMENTE PAGO")
              dataCell.cell.styles.textColor = [0, 0, 255];
            else if (situacao === "EM ABERTO")
              dataCell.cell.styles.textColor = [255, 0, 0];
            else if (situacao === "CREDITO DISPONIVEL")
              dataCell.cell.styles.textColor = [100, 149, 237];
          }

          if (
            (dataCell.column.index === 0 ||
              dataCell.column.index === 2 ||
              dataCell.column.index === 3) &&
            dataCell.cell.text[0] &&
            dataCell.cell.text[0].includes("*")
          ) {
            dataCell.cell.styles.textColor = [102, 102, 102];
          }

          if (
            (dataCell.column.index === 1 ||
              dataCell.column.index === 4 ||
              dataCell.column.index === 5) &&
            dataCell.cell.text[0] &&
            dataCell.cell.text[0].includes("*")
          ) {
            dataCell.cell.styles.textColor = [102, 102, 102];
          }
        },
        margin: { left: 10, right: 10 },
      });

      const yAfterTable = doc.lastAutoTable?.finalY || y;

      const isCredito = saldoClienteValue > 0;
      const label = isCredito ? "Crédito" : "Débito";
      const valorFormatado = `R$ ${Number(
        Math.abs(saldoClienteValue)
      ).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      })}`;
      const creditText = `${label}: ${valorFormatado}`;

      if (isCredito) {
        doc.setTextColor(0, 128, 0);
      } else {
        doc.setTextColor(255, 0, 0);
      }
      doc.setFont(undefined, "bold");

      const textWidth = doc.getTextWidth(creditText);
      doc.text(creditText, pageWidth - 10 - textWidth, yAfterTable + 8);

      doc.setTextColor(0, 0, 0);
      doc.setFont(undefined, "normal");

      const nomeSanitizado = sanitizeNomeCliente(
        dadosDoCliente.nomeCliente || "SEM-NOME"
      );
      const fileName = `${nomeSanitizado}-RELATORIO.pdf`;

      doc.save(fileName);
    } catch (err) {
      console.error("Erro gerando PDF financeiro:", err);
      alert(
        "Falha ao gerar o relatório financeiro. Veja o console para mais detalhes."
      );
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

          <SelectBox
            options={clientes}
            isSearchable={true}
            onChange={setClienteSelecionado}
            value={clienteSelecionado}
            placeholder="Clique para pesquisar o cliente"
          />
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
          <Tabela
            className={styles.tabelaFinanceiro}
            columns={columns}
            rows={notasSortadas}
            onRowClick={(params) => {
              console.log(
                "ID da nota:",
                params.row.originalIdNota || params.row.id
              );
              console.log("nome cliente:", clienteSelecionado?.label);
              navigate("/historico-pag", {
                state: {
                  idNota: params.row.originalIdNota || params.row.id,
                  idCliente: clienteSelecionado?.value,
                  nomeCliente: clienteSelecionado?.label,
                },
              });
            }}
            getRowId={(row) =>
              `${row.originalIdNota || row.id}-${
                row.originalIdPagamento || row.idPagamento
              }`
            }
          />
        </Container>
      </div>
    </>
  );
}
