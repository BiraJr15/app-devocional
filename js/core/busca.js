// Lista e busca do diário.

export function todasEntradas(livro, estado) {
  return livro.leituras
    .filter((l) => estado.concluidas[l.id])
    .map((l) => ({ leitura: l, ...estado.concluidas[l.id] }))
    .sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
}

// "Adoração" e "adoracao" viram a mesma coisa.
export function normalizar(texto) {
  return String(texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Diário completo: leituras do plano e leituras avulsas, mais recente primeiro.
export function entradasDoDiario(livro, estado) {
  const plano = todasEntradas(livro, estado).map((e) => ({ tipo: "plano", ...e }));
  const avulsas = (estado.avulsas ?? []).map((a) => ({ tipo: "avulsa", avulsa: a, data: a.data }));
  return [...plano, ...avulsas].sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
}

function textoDaEntrada(e) {
  if (e.tipo === "avulsa") {
    const a = e.avulsa;
    return [a.oque, a.motivo, a.anotacao, a.versiculo, "leitura avulsa"].join(" ");
  }
  return [e.leitura.ref, e.leitura.titulo, ...Object.values(e.respostas)].join(" ");
}

export function filtrarEntradas(entradas, busca) {
  const termo = normalizar(busca).trim();
  if (!termo) return entradas;
  return entradas.filter((e) => normalizar(textoDaEntrada(e)).includes(termo));
}
