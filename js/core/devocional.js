// Devocional do dia e desafio marcado como cumprido.
import { dataLocal } from "./datas.js";
import { proximaLeitura, leiturasDeHoje } from "./progresso.js";

// Se já leu hoje, mostra o devocional da leitura de hoje; senão, o da próxima.
export function devocionalDoDia(livro, estado, hoje, devocionais) {
  const feitas = leiturasDeHoje(livro, estado, hoje);
  const leitura = feitas.at(-1) ?? proximaLeitura(livro, estado);
  const devocional = leitura && devocionais[leitura.id];
  return devocional ? { leitura, devocional } : null;
}

export function marcarDesafio(estado, leituraId, feito, hoje) {
  const desafios = { ...(estado.desafios ?? {}) };
  if (feito) desafios[leituraId] = dataLocal(hoje);
  else delete desafios[leituraId];
  return { ...estado, desafios };
}

export function desafioCumprido(estado, leituraId) {
  return estado.desafios?.[leituraId] ?? null;
}
