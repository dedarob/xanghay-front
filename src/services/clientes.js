import axios from "axios";

// A lista de clientes (id + nome) é usada em várias telas. Em vez de buscá-la de novo a cada
// navegação, ela fica guardada por pouco tempo e é descartada sempre que um cliente muda aqui.
const VALIDADE_MS = 30_000;
let cache = null;
let buscadoEm = 0;

export function buscarOpcoesClientes() {
  if (!cache || Date.now() - buscadoEm > VALIDADE_MS) {
    buscadoEm = Date.now();
    cache = axios
      .get(import.meta.env.VITE_BACKEND_KEY + "/cliente", {
        params: { returnTypes: "idAndNome" },
      })
      .then((res) => res.data.map((c) => ({ value: c.id, label: c.nomeCliente })))
      .catch((erro) => {
        cache = null;
        throw erro;
      });
  }
  return cache;
}

export function invalidarCacheClientes() {
  cache = null;
}
