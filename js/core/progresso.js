// Regras de progresso: qual a próxima leitura, como foi a semana, saudação.
import { dataLocal, diasEntre } from "./datas.js";

export const META_SEMANAL = 5;

export function proximaLeitura(livro, estado) {
  return livro.leituras.find((l) => !estado.concluidas[l.id]) ?? null;
}

export function progressoLivro(livro, estado) {
  const feitas = livro.leituras.filter((l) => estado.concluidas[l.id]).length;
  return { feitas, total: livro.leituras.length };
}

// Devolve um NOVO estado (não altera o original).
// Refazer ou editar uma leitura substitui as respostas, mas mantém o dia
// em que ela foi feita pela primeira vez (para a semana não mudar).
export function concluirLeitura(estado, leituraId, respostas, hoje) {
  const data = estado.concluidas[leituraId]?.data ?? dataLocal(hoje);
  return {
    ...estado,
    concluidas: {
      ...estado.concluidas,
      [leituraId]: { data, respostas: { ...respostas } },
    },
  };
}

// Data (AAAA-MM-DD) do domingo da semana de "hoje".
export function inicioDaSemana(hoje) {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - hoje.getDay());
  return dataLocal(d);
}

// Datas (AAAA-MM-DD) com alguma leitura: do plano ou avulsa.
export function diasComLeitura(estado) {
  const dias = new Set(Object.values(estado.concluidas).map((c) => c.data));
  for (const a of estado.avulsas ?? []) dias.add(a.data);
  return dias;
}

export function leuNoDia(estado, data) {
  return diasComLeitura(estado).has(data);
}

// Data da bolinha i (0 = domingo) da semana de "hoje".
export function dataDoDiaDaSemana(hoje, i) {
  return dataLocal(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - hoje.getDay() + i));
}

// 7 posições, domingo a sábado: true se houve leitura (plano ou avulsa) naquele dia.
export function diasDaSemana(estado, hoje) {
  const dias = diasComLeitura(estado);
  return Array.from({ length: 7 }, (_, i) => dias.has(dataDoDiaDaSemana(hoje, i)));
}

// O que foi lido num dia: leituras do plano (na ordem do livro) e avulsas.
export function oQueFoiLidoNoDia(livro, estado, data) {
  const plano = livro.leituras
    .filter((l) => estado.concluidas[l.id]?.data === data)
    .map((l) => ({ tipo: "plano", ref: l.ref, titulo: l.titulo }));
  const avulsas = (estado.avulsas ?? [])
    .filter((a) => a.data === data)
    .map((a) => ({ tipo: "avulsa", ref: a.oque, titulo: "Leitura avulsa" }));
  return [...plano, ...avulsas];
}

// Número do capítulo, se esta leitura fechou o capítulo; senão null.
// Se o conteúdo do livro ainda está incompleto (completo: false), a última
// leitura disponível não fecha capítulo: o resto dele ainda não foi escrito.
export function capituloTerminado(livro, estado, leituraId) {
  const leitura = livro.leituras.find((l) => l.id === leituraId);
  if (!leitura) return null;
  if (livro.completo === false && livro.leituras.at(-1).id === leituraId) return null;
  const doCapitulo = livro.leituras.filter((l) => l.capitulo === leitura.capitulo);
  const ultima = doCapitulo[doCapitulo.length - 1];
  const todas = doCapitulo.every((l) => estado.concluidas[l.id]);
  return ultima.id === leituraId && todas ? leitura.capitulo : null;
}

// Leituras dos últimos 7 dias (hoje incluído), da mais recente para a mais antiga.
export function entradasDaSemana(livro, estado, hoje) {
  const hojeTexto = dataLocal(hoje);
  return livro.leituras
    .filter((l) => estado.concluidas[l.id])
    .map((l) => ({ leitura: l, ...estado.concluidas[l.id] }))
    .filter((x) => {
      const dias = diasEntre(x.data, hojeTexto);
      return dias >= 0 && dias <= 6;
    })
    .sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
}

export function saudacao(estado, hoje, nome = "Bira") {
  if (estado.ultimaVisita && diasEntre(estado.ultimaVisita, dataLocal(hoje)) >= 3) {
    return `Que bom te ver de volta, ${nome}!`;
  }
  const h = hoje.getHours();
  const periodo = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  return `${periodo}, ${nome}!`;
}

export function registrarVisita(estado, hoje) {
  return { ...estado, ultimaVisita: dataLocal(hoje) };
}

// Leituras concluídas hoje (para o atalho "Editar respostas" no Início).
export function leiturasDeHoje(livro, estado, hoje) {
  const hojeTexto = dataLocal(hoje);
  return livro.leituras.filter((l) => estado.concluidas[l.id]?.data === hojeTexto);
}

// Quantos dias seguidos com leitura (plano ou avulsa), terminando hoje.
// Se ainda não leu hoje mas leu ontem, a sequência continua valendo.
export function sequenciaDeDias(estado, hoje) {
  const dias = diasComLeitura(estado);
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  if (!dias.has(dataLocal(d))) d.setDate(d.getDate() - 1);
  let total = 0;
  while (dias.has(dataLocal(d))) {
    total++;
    d.setDate(d.getDate() - 1);
  }
  return total;
}

// Mensagem só para encorajar. Sem sequência, não mostra nada (nunca culpa).
export function mensagemSequencia(dias, leuHoje) {
  if (dias === 0) return null;
  if (leuHoje) {
    return dias === 1 ? "Primeiro dia da sequência. Volte amanhã!" : `${dias} dias seguidos. Continue assim!`;
  }
  return `${dias} ${dias === 1 ? "dia seguido" : "dias seguidos"}. Faça a leitura de hoje para continuar.`;
}
