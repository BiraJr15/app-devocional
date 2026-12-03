import { test } from "node:test";
import assert from "node:assert/strict";
import { LIVROS_DISPONIVEIS } from "../conteudo/livros.js";

const frases = (t) => (t.match(/[.!?]+/g) || []).length;

for (const [nome, livro] of Object.entries(LIVROS_DISPONIVEIS)) {
  test(`${nome}: estrutura das leituras`, () => {
    assert.equal(livro.nome, nome);
    assert.ok(livro.leituras.length > 0);
    let capAnterior = 0;
    livro.leituras.forEach((l, i) => {
      const prefixo = l.id.slice(0, 2);
      assert.match(l.id, /^[a-z]{2}-\d{2}$/);
      assert.equal(l.id, `${prefixo}-${String(i + 1).padStart(2, "0")}`);
      assert.ok(l.capitulo >= capAnterior, `${l.id}: capítulo diminuiu`);
      capAnterior = l.capitulo;
      for (const campo of ["ref", "titulo", "contexto", "oracao"]) {
        assert.ok(l[campo]?.trim(), `${l.id}: falta ${campo}`);
      }
      assert.ok(l.ref.startsWith(`${nome} ${l.capitulo}:`), `${l.id}: ref não bate com capítulo`);
      assert.ok(l.palavra?.termo?.trim() && l.palavra?.explicacao?.trim(), `${l.id}: falta palavra`);
      assert.ok(frases(l.contexto) <= 3, `${l.id}: contexto com mais de 3 frases`);
      assert.ok(l.palavra.explicacao.length <= 300, `${l.id}: explicação longa`);
    });
  });
}

test("Mateus está disponível", () => {
  assert.ok(LIVROS_DISPONIVEIS.Mateus);
});

test("Mateus está completo: capítulos 1 a 28 e termina em 28:20", () => {
  const m = LIVROS_DISPONIVEIS.Mateus;
  assert.equal(m.completo, true);
  const caps = new Set(m.leituras.map((l) => l.capitulo));
  for (let c = 1; c <= 28; c++) assert.ok(caps.has(c), `falta o capítulo ${c}`);
  assert.ok(m.leituras.at(-1).ref.endsWith("28:1-20"), "última leitura deve terminar em 28:20");
});

test("Mateus: cada leitura começa onde a anterior terminou (sem pular versículos)", () => {
  const m = LIVROS_DISPONIVEIS.Mateus;
  const VERSOS = [25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 27, 35, 30, 34, 46, 46, 39, 51, 46, 75, 66, 20];
  let cap = 1, verso = 1;
  for (const l of m.leituras) {
    const [, c, v1, v2] = l.ref.match(/(\d+):(\d+)-(\d+)$/).map(Number);
    assert.equal(c, cap, `${l.id}: capítulo esperado ${cap}`);
    assert.equal(v1, verso, `${l.id}: deveria começar no versículo ${verso}`);
    assert.ok(v2 >= v1 && v2 <= VERSOS[c - 1], `${l.id}: fim inválido`);
    if (v2 === VERSOS[c - 1]) { cap = c + 1; verso = 1; } else { verso = v2 + 1; }
  }
  assert.equal(cap, 29, "deve cobrir até o fim do capítulo 28");
});
