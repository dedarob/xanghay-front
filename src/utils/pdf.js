import cabecalho from "../assets/cabecalho.png";

// jsPDF só é baixado quando alguém clica para gerar um PDF (antes vinha no carregamento inicial).
export async function carregarJsPDF() {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  return { jsPDF, autoTable };
}

let cabecalhoPromise = null;

// A imagem do cabeçalho é convertida para data URL uma vez e reaproveitada nos próximos PDFs.
export function carregarCabecalho() {
  if (!cabecalhoPromise) {
    cabecalhoPromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Não foi possível obter contexto do canvas"));
          return;
        }
        ctx.drawImage(img, 0, 0);
        try {
          resolve(canvas.toDataURL("image/png"));
        } catch (e) {
          reject(e);
        }
      };
      img.onerror = (e) => reject(new Error("Falha ao carregar a imagem: " + e));
      img.src = cabecalho;
    }).catch((erro) => {
      cabecalhoPromise = null; // permite tentar de novo
      throw erro;
    });
  }
  return cabecalhoPromise;
}
