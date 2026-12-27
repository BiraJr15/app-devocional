// Leituras fora do plano ("Li outra coisa"). Contam para a semana e para os
// dias seguidos, mas não avançam o plano do livro.
import { dataLocal, diasEntre } from "./datas.js";
import { normalizar } from "./busca.js";

export function validarAvulsa(dados, hoje) {
  if (!dados.oque?.trim()) return "Escreva o que você leu.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dados.data ?? "")) return "Escolha a data da leitura.";
  if (diasEntre(dataLocal(hoje), dados.data) > 0) return "A data não pode ser depois de hoje.";
  return null;
}

function limpar(dados) {
  const t = (v) => String(v ?? "").trim();
  return { oque: t(dados.oque), data: dados.data, motivo: t(dados.motivo), anotacao: t(dados.anotacao), versiculo: t(dados.versiculo) };
}

// Cria (sem id) ou edita (com id). Devolve o novo estado e o id do registro.
export function salvarAvulsa(estado, dados, agora) {
  const lista = estado.avulsas ?? [];
  if (dados.id) {
    const avulsas = lista.map((a) => (a.id === dados.id ? { ...a, ...limpar(dados) } : a));
    return { estado: { ...estado, avulsas }, id: dados.id };
  }
  let id = `av-${agora.getTime()}`;
  for (let n = 2; lista.some((a) => a.id === id); n++) id = `av-${agora.getTime()}-${n}`;
  const nova = { id, ...limpar(dados), criadoEm: dataLocal(agora) };
  return { estado: { ...estado, avulsas: [...lista, nova] }, id };
}

export function apagarAvulsa(estado, id) {
  return { ...estado, avulsas: (estado.avulsas ?? []).filter((a) => a.id !== id) };
}

export function avulsasOrdenadas(estado) {
  return [...(estado.avulsas ?? [])].sort((a, b) =>
    a.data !== b.data ? (a.data < b.data ? 1 : -1) : (a.id < b.id ? 1 : -1));
}

export function buscarAvulsas(lista, busca) {
  const termo = normalizar(busca).trim();
  if (!termo) return lista;
  return lista.filter((a) => normalizar([a.oque, a.motivo, a.anotacao, a.versiculo].join(" ")).includes(termo));
}

// Avulsas dos últimos 7 dias (hoje incluído), mais recente primeiro.
export function avulsasDaSemana(estado, hoje) {
  const h = dataLocal(hoje);
  return avulsasOrdenadas(estado).filter((a) => {
    const d = diasEntre(a.data, h);
    return d >= 0 && d <= 6;
  });
}
