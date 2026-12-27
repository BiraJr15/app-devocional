import { test } from "node:test";
import assert from "node:assert/strict";
import { estadoInicial } from "../js/core/storage.js";
import {
  validarAvulsa, salvarAvulsa, apagarAvulsa, avulsasOrdenadas, buscarAvulsas, avulsasDaSemana,
} from "../js/core/avulsas.js";

const hoje = new Date(2026, 11, 27, 16, 0);
const dados = (x = {}) => ({ oque: "Efésios 1-6", data: "2026-12-27", motivo: "Pregação do pastor", anotacao: "Graça", versiculo: "Efésios 2:8", ...x });

test("validarAvulsa exige o que leu e uma data até hoje", () => {
  assert.equal(validarAvulsa(dados(), hoje), null);
  assert.equal(validarAvulsa(dados({ oque: "  " }), hoje), "Escreva o que você leu.");
  assert.equal(validarAvulsa(dados({ data: "" }), hoje), "Escolha a data da leitura.");
  assert.equal(validarAvulsa(dados({ data: "2026-12-28" }), hoje), "A data não pode ser depois de hoje.");
});

test("salvarAvulsa cria um registro novo sem mexer no resto do estado", () => {
  const e0 = { ...estadoInicial(), concluidas: { "mt-01": { data: "2026-11-24", respostas: {} } } };
  const { estado, id } = salvarAvulsa(e0, dados(), hoje);
  assert.equal(estado.avulsas.length, 1);
  assert.equal(estado.avulsas[0].id, id);
  assert.equal(estado.avulsas[0].oque, "Efésios 1-6");
  assert.equal(estado.avulsas[0].criadoEm, "2026-12-27");
  assert.deepEqual(estado.concluidas, e0.concluidas);
  assert.deepEqual(e0.avulsas, [], "não altera o estado recebido");
});

test("salvarAvulsa com id existente edita e mantém a data de criação", () => {
  const { estado: e1, id } = salvarAvulsa(estadoInicial(), dados(), hoje);
  const { estado: e2 } = salvarAvulsa(e1, { ...dados({ anotacao: "Editado" }), id }, new Date(2026, 11, 28));
  assert.equal(e2.avulsas.length, 1);
  assert.equal(e2.avulsas[0].anotacao, "Editado");
  assert.equal(e2.avulsas[0].criadoEm, "2026-12-27");
});

test("dois registros no mesmo instante têm ids diferentes", () => {
  const { estado: e1, id: a } = salvarAvulsa(estadoInicial(), dados(), hoje);
  const { id: b } = salvarAvulsa(e1, dados(), hoje);
  assert.notEqual(a, b);
});

test("apagarAvulsa remove só aquele registro", () => {
  let { estado, id } = salvarAvulsa(estadoInicial(), dados(), hoje);
  ({ estado } = salvarAvulsa(estado, dados({ oque: "Salmo 23" }), hoje));
  const depois = apagarAvulsa(estado, id);
  assert.deepEqual(depois.avulsas.map((a) => a.oque), ["Salmo 23"]);
});

test("avulsasOrdenadas: mais recente primeiro", () => {
  let e = estadoInicial();
  ({ estado: e } = salvarAvulsa(e, dados({ oque: "A", data: "2026-12-20" }), hoje));
  ({ estado: e } = salvarAvulsa(e, dados({ oque: "B", data: "2026-12-26" }), hoje));
  assert.deepEqual(avulsasOrdenadas(e).map((a) => a.oque), ["B", "A"]);
});

test("buscarAvulsas acha por livro, motivo ou anotação, sem acento", () => {
  let e = estadoInicial();
  ({ estado: e } = salvarAvulsa(e, dados(), hoje));
  ({ estado: e } = salvarAvulsa(e, dados({ oque: "Salmo 23", motivo: "", anotacao: "Pastor", versiculo: "" }), hoje));
  const l = avulsasOrdenadas(e);
  assert.deepEqual(buscarAvulsas(l, "efesios").map((a) => a.oque), ["Efésios 1-6"]);
  assert.deepEqual(buscarAvulsas(l, "pregacao").map((a) => a.oque), ["Efésios 1-6"]);
  assert.equal(buscarAvulsas(l, "pastor").length, 2);
  assert.equal(buscarAvulsas(l, " ").length, 2);
});

test("avulsasDaSemana: últimos 7 dias", () => {
  let e = estadoInicial();
  ({ estado: e } = salvarAvulsa(e, dados({ oque: "Velha", data: "2026-12-19" }), hoje));
  ({ estado: e } = salvarAvulsa(e, dados({ oque: "Nova", data: "2026-12-21" }), hoje));
  assert.deepEqual(avulsasDaSemana(e, hoje).map((a) => a.oque), ["Nova"]);
});
