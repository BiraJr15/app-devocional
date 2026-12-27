import { test } from "node:test";
import assert from "node:assert/strict";
import { estadoInicial } from "../js/core/storage.js";
import { concluirLeitura } from "../js/core/progresso.js";
import { devocionalDoDia, marcarDesafio, desafioCumprido } from "../js/core/devocional.js";

const livro = { nome: "Falso", leituras: [{ id: "fa-01", capitulo: 1 }, { id: "fa-02", capitulo: 1 }, { id: "fa-03", capitulo: 2 }] };
const devs = { "fa-01": { titulo: "D1" }, "fa-02": { titulo: "D2" } };
const r = { aconteceu: "", aprendi: "", praticar: "", versiculo: "" };

test("devocional do dia é o da próxima leitura quando ainda não leu hoje", () => {
  const e = concluirLeitura(estadoInicial(), "fa-01", r, new Date(2026, 11, 26, 9));
  assert.equal(devocionalDoDia(livro, e, new Date(2026, 11, 27, 9), devs).devocional.titulo, "D2");
});

test("depois de ler hoje, continua mostrando o devocional da leitura de hoje", () => {
  const e = concluirLeitura(estadoInicial(), "fa-01", r, new Date(2026, 11, 27, 9));
  const d = devocionalDoDia(livro, e, new Date(2026, 11, 27, 20), devs);
  assert.equal(d.leitura.id, "fa-01");
  assert.equal(d.devocional.titulo, "D1");
});

test("sem devocional escrito para a leitura, não mostra nada", () => {
  let e = estadoInicial();
  for (const id of ["fa-01", "fa-02"]) e = concluirLeitura(e, id, r, new Date(2026, 11, 20));
  assert.equal(devocionalDoDia(livro, e, new Date(2026, 11, 27), devs), null);
});

test("marcar e desmarcar desafio", () => {
  const e1 = marcarDesafio(estadoInicial(), "fa-01", true, new Date(2026, 11, 27, 23, 30));
  assert.equal(desafioCumprido(e1, "fa-01"), "2026-12-27");
  const e2 = marcarDesafio(e1, "fa-01", false, new Date(2026, 11, 28));
  assert.equal(desafioCumprido(e2, "fa-01"), null);
  assert.deepEqual(estadoInicial().desafios, {}, "não altera o estado original");
});

test("marcar desafio funciona com estado antigo sem o campo desafios", () => {
  const antigo = { versao: 1, livroAtual: "Mateus", ultimaVisita: null, concluidas: {}, revisoes: {} };
  assert.equal(desafioCumprido(marcarDesafio(antigo, "fa-01", true, new Date(2026, 11, 27)), "fa-01"), "2026-12-27");
});
