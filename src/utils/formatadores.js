// Formatadores criados uma única vez e reaproveitados (criar Intl.NumberFormat ou montar
// um <input> formatado em cada célula da tabela custa caro).

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const numeroDuasCasas = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatarMoeda(valor) {
  if (valor === null || valor === undefined || valor === "") return "";
  const numero = Number(valor);
  return Number.isFinite(numero) ? moeda.format(numero) : "";
}

// "1.234,50" (sem o "R$"), usado nos PDFs que já escrevem "R$ " antes.
export function formatarNumero(valor) {
  const numero = Number(valor);
  return numeroDuasCasas.format(Number.isFinite(numero) ? numero : 0);
}

// "2026-01-31" -> "31/01/2026"
export function formatarData(dataString) {
  if (!dataString) return "";
  const [ano, mes, dia] = String(dataString).split("-");
  return `${dia}/${mes}/${ano}`;
}

// Mesmo padrão do TelefoneInput: "+55 (##) #-####-####"
export function formatarTelefone(valor) {
  let digitos = String(valor ?? "").replace(/\D/g, "");
  if (digitos.length > 11 && digitos.startsWith("55")) digitos = digitos.slice(2);
  let i = 0;
  return "+55 (##) #-####-####".replace(/#/g, () =>
    i < digitos.length ? digitos[i++] : "_",
  );
}

// Data local no formato aceito pelo backend: yyyy-MM-dd
export function dataISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}
