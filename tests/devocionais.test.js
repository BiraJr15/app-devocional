import { test } from "node:test";
import assert from "node:assert/strict";
import mateus from "../conteudo/mateus.js";
import devocionais from "../conteudo/devocionais-mateus.js";

const palavras = (t) => t.trim().split(/\s+/).length;

test("há um devocional para cada uma das 65 leituras de Mateus", () => {
  const faltando = mateus.leituras.filter((l) => !devocionais[l.id]).map((l) => l.id);
  assert.deepEqual(faltando, []);
  const sobrando = Object.keys(devocionais).filter((id) => !mateus.leituras.some((l) => l.id === id));
  assert.deepEqual(sobrando, []);
});

for (const l of mateus.leituras) {
  const d = devocionais[l.id];
  if (!d) continue;
  test(`${l.id}: formato do devocional`, () => {
    for (const c of ["titulo", "guardar", "frase", "desafio"]) assert.ok(d[c]?.trim(), `falta ${c}`);
    assert.ok(Array.isArray(d.reflexao) && d.reflexao.length >= 2, "reflexão em parágrafos");
    const total = palavras(d.reflexao.join(" "));
    assert.ok(total >= 150 && total <= 330, `reflexão com ${total} palavras (1 a 2 minutos: 150 a 330)`);
    assert.ok(d.frase.length <= 160, "frase curta");
    assert.ok(d.desafio.length <= 160, "desafio curto");
  });
  test(`${l.id}: referência para guardar é só referência e fica dentro do trecho`, () => {
    const m = d.guardar.match(/^Mateus (\d+):(\d+)(?:-(\d+))?$/);
    assert.ok(m, `"${d.guardar}" deve ser só uma referência, ex.: Mateus 1:20`);
    const [, cap, v1, v2] = m.map(Number);
    const [, rc, ra, rb] = l.ref.match(/(\d+):(\d+)-(\d+)$/).map(Number);
    assert.equal(cap, rc, "capítulo da leitura");
    assert.ok(v1 >= ra && (v2 || v1) <= rb, `${d.guardar} fora de ${l.ref}`);
  });
}

// Regra do app: nenhum texto bíblico, só referências. Os devocionais contam o que
// aconteceu com outras palavras. Este teste barra falas citadas e trechos conhecidos.
const FALA_DIRETA = /\b(disse|disseste|disseram|diz|dizes|dizia|diziam|dizendo|respondeu|respondeste|responderam|perguntou|perguntaste|oraste|clamou|completa|declarou)\s*:/i;
const TRECHOS = [
  "venham a mim", "filho amado, em quem", "ouçam-no", "tu és o cristo", "setenta vezes sete",
  "quem se exalta", "não veio para ser servido", "o que é de césar", "triste até a morte",
  "afasta de mim este cálice", "a carne é fraca", "isto é o meu corpo", "este é o meu sangue",
  "salvou os outros", "estou com vocês todos os dias", "tive fome e vocês", "seja feita a tua vontade",
  "jugo é suave", "servo bom e fiel", "quem pede recebe", "felizes são os que choram",
];

for (const [id, d] of Object.entries(devocionais)) {
  test(`${id}: sem texto bíblico citado`, () => {
    const texto = [d.titulo, ...d.reflexao, d.frase, d.desafio].join(" ");
    assert.doesNotMatch(texto, FALA_DIRETA, "fala citada: reescreva como paráfrase");
    for (const t of TRECHOS) assert.ok(!texto.toLowerCase().includes(t), `trecho bíblico: "${t}"`);
  });
}
