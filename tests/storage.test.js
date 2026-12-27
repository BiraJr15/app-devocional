import { test } from "node:test";
import assert from "node:assert/strict";
import {
  estadoInicial, carregarEstado, salvarEstado, exportarEstado, importarEstado,
} from "../js/core/storage.js";

function storeFalso() {
  return {
    dados: {},
    getItem(k) { return k in this.dados ? this.dados[k] : null; },
    setItem(k, v) { this.dados[k] = String(v); },
  };
}

test("estadoInicial tem os campos padrão (v2 só acrescenta avulsas e desafios)", () => {
  assert.deepEqual(estadoInicial(), {
    versao: 1, livroAtual: "Mateus", ultimaVisita: null, concluidas: {}, revisoes: {},
    avulsas: [], desafios: {},
  });
});

test("carregarEstado com store vazio devolve estado inicial", () => {
  assert.deepEqual(carregarEstado(storeFalso()), estadoInicial());
});

test("carregarEstado com JSON corrompido devolve estado inicial", () => {
  const s = storeFalso();
  s.setItem("devocional:v1", "{lixo");
  assert.deepEqual(carregarEstado(s), estadoInicial());
});

test("carregarEstado quando o store lança erro devolve estado inicial", () => {
  const s = { getItem() { throw new Error("bloqueado"); } };
  assert.deepEqual(carregarEstado(s), estadoInicial());
});

test("carregarEstado sem store disponível devolve estado inicial", () => {
  assert.deepEqual(carregarEstado(undefined), estadoInicial());
});

test("salvarEstado devolve false quando setItem falha", () => {
  const s = { setItem() { throw new Error("cheio"); } };
  assert.equal(salvarEstado(estadoInicial(), s), false);
});

test("salvar e carregar devolve o mesmo estado", () => {
  const s = storeFalso();
  const e = { ...estadoInicial(), ultimaVisita: "2026-11-24",
    concluidas: { "mt-01": { data: "2026-11-24", respostas: { aconteceu: "a", aprendi: "b", praticar: "c", versiculo: "" } } } };
  assert.equal(salvarEstado(e, s), true);
  assert.deepEqual(carregarEstado(s), e);
});

test("exportar e importar preserva o estado", () => {
  const e = { ...estadoInicial(), revisoes: { "2026-11-22": "Gostei" } };
  assert.deepEqual(importarEstado(exportarEstado(e)), e);
});

test("importarEstado rejeita arquivos inválidos", () => {
  for (const texto of ["oi", '{"versao":2}', '{"versao":1}', '{"versao":1,"concluidas":[]}']) {
    assert.throws(() => importarEstado(texto), { message: "Arquivo de backup inválido" });
  }
});

import { carregarComAviso } from "../js/core/storage.js";

test("navegador bloqueando localStorage não derruba o app", () => {
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("SecurityError"); } });
  try {
    assert.deepEqual(carregarEstado(), estadoInicial());
    assert.equal(salvarEstado(estadoInicial()), false);
  } finally {
    delete globalThis.localStorage;
  }
});

test("dados danificados são guardados numa cópia antes de serem substituídos", () => {
  const s = storeFalso();
  s.setItem("devocional:v1", '{"versao":2,"x":1}');
  const r = carregarComAviso(s);
  assert.deepEqual(r.estado, estadoInicial());
  assert.equal(r.recuperado, true);
  assert.equal(s.dados["devocional:v1:corrompido"], '{"versao":2,"x":1}');
});

test("carregarComAviso sem problema não avisa", () => {
  const s = storeFalso();
  assert.equal(carregarComAviso(s).recuperado, false);
});


// Estado no formato salvo hoje no celular (antes da v2): nada pode mudar ao carregar.
const ESTADO_ATUAL = {
  versao: 1, livroAtual: "Mateus", ultimaVisita: "2026-12-26",
  concluidas: {
    "mt-01": { data: "2026-11-24", respostas: { aconteceu: "A família de Jesus", aprendi: "Deus cumpre promessas", praticar: "Confiar", versiculo: "Mt 1:21" } },
    "mt-02": { data: "2026-11-25", respostas: { aconteceu: "Nascimento", aprendi: "Emanuel", praticar: "Obedecer", versiculo: "" } },
  },
  revisoes: { "2026-11-22": "Semana boa" },
};

test("migração v2: estado atual carrega com todos os dados intactos", () => {
  const s = storeFalso();
  s.setItem("devocional:v1", JSON.stringify(ESTADO_ATUAL));
  const { estado, recuperado } = carregarComAviso(s);
  assert.equal(recuperado, false);
  for (const campo of Object.keys(ESTADO_ATUAL)) {
    assert.deepEqual(estado[campo], ESTADO_ATUAL[campo], `campo ${campo} mudou`);
  }
  assert.deepEqual(estado.avulsas, []);
  assert.deepEqual(estado.desafios, {});
});

test("migração v2: backup antigo importa com todos os dados intactos", () => {
  const e = importarEstado(JSON.stringify(ESTADO_ATUAL));
  for (const campo of Object.keys(ESTADO_ATUAL)) assert.deepEqual(e[campo], ESTADO_ATUAL[campo]);
  assert.deepEqual(e.avulsas, []);
});

test("backup com avulsas e desafios ida e volta", () => {
  const e = { ...estadoInicial(), avulsas: [{ id: "av-1", oque: "Efésios 1-6", data: "2026-12-20", motivo: "Pregação do pastor", anotacao: "", versiculo: "", criadoEm: "2026-12-20" }], desafios: { "mt-03": "2026-11-26" } };
  assert.deepEqual(importarEstado(exportarEstado(e)), e);
});

// Um campo novo (v2) com defeito nunca pode derrubar o progresso antigo:
// o registro ruim é descartado e todo o resto é mantido.
test("campo novo com defeito não apaga o progresso ao abrir o app", () => {
  for (const extra of [{ avulsas: {} }, { avulsas: [{ oque: "x" }, { id: "av-1", oque: "Efésios", data: "2026-12-20" }] }, { desafios: null }, { desafios: [] }]) {
    const st = storeFalso();
    st.setItem("devocional:v1", JSON.stringify({ ...ESTADO_ATUAL, ...extra }));
    const { estado, recuperado } = carregarComAviso(st);
    assert.equal(recuperado, false);
    assert.deepEqual(estado.concluidas, ESTADO_ATUAL.concluidas);
    assert.deepEqual(estado.revisoes, ESTADO_ATUAL.revisoes);
    assert.ok(Array.isArray(estado.avulsas) && estado.avulsas.every((a) => a.id && a.data));
    assert.ok(estado.desafios && typeof estado.desafios === "object" && !Array.isArray(estado.desafios));
  }
});

test("backup com avulsa com defeito importa o resto e descarta só ela", () => {
  const e = importarEstado(JSON.stringify({ ...ESTADO_ATUAL, avulsas: [{ oque: "sem id" }, { id: "av-1", oque: "Efésios", data: "2026-12-20" }], desafios: [] }));
  assert.deepEqual(e.concluidas, ESTADO_ATUAL.concluidas);
  assert.deepEqual(e.avulsas.map((a) => a.id), ["av-1"]);
  assert.deepEqual(e.desafios, {});
});

test("backup sem a parte principal continua recusado", () => {
  for (const t of ['{"versao":1}', '{"versao":2,"concluidas":{}}', '{"versao":1,"concluidas":[]}']) {
    assert.throws(() => importarEstado(t), { message: "Arquivo de backup inválido" });
  }
});
