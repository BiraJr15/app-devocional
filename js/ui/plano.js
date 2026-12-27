// Tela Plano de leitura: as leituras do livro, o que já foi lido e onde você está.
import { el, irPara, getEstado, livroAtual } from "../app.js";
import { proximaLeitura, progressoLivro } from "../core/progresso.js";
import { dataCurta } from "../core/datas.js";

export function render(raiz) {
  const estado = getEstado();
  const livro = livroAtual();
  const atual = proximaLeitura(livro, estado);
  const { feitas, total } = progressoLivro(livro, estado);

  raiz.append(
    el("div", { class: "topo" },
      el("button", { class: "link", onclick: () => irPara("inicio") }, "Início"),
    ),
    el("h1", {}, "Plano de leitura"),
    el("p", { class: "leve" }, `${livro.nome}: ${feitas} de ${total} leituras`),
    el("p", { class: "acolhe" },
      "Pulou alguns dias? Tudo bem. O plano não acumula atraso: a próxima leitura é sempre a seguinte da lista. É só continuar de onde parou."),
    el("ol", { class: "lista-plano" },
      livro.leituras.map((l) => item(l, estado, l === atual)),
    ),
  );
  // Leva a lista até "você está aqui".
  requestAnimationFrame(() => document.querySelector(".lista-plano .atual")?.scrollIntoView({ block: "center" }));
}

function item(l, estado, ehAtual) {
  const feita = estado.concluidas[l.id];
  const conteudo = [
    el("span", { class: "marca", "aria-hidden": "true" }, feita ? "✓" : ehAtual ? "●" : "○"),
    el("span", { class: "dados" },
      el("strong", {}, l.ref),
      el("span", {}, l.titulo),
      feita && el("span", { class: "leve" }, `Lida em ${dataCurta(feita.data)}`),
      ehAtual && el("span", { class: "aqui" }, "Você está aqui"),
    ),
  ];
  if (feita) {
    return el("li", { class: "feita" },
      el("button", { class: "item-plano", "aria-label": `${l.ref}, lida. Ver ou editar respostas`, onclick: () => irPara("leitura", { id: l.id, passo: 4, voltar: "plano" }) }, conteudo));
  }
  if (ehAtual) {
    return el("li", { class: "atual" },
      el("button", { class: "item-plano", "aria-label": `${l.ref}, próxima leitura. Começar`, onclick: () => irPara("leitura", { id: l.id, voltar: "plano" }) }, conteudo));
  }
  return el("li", { class: "futura" }, el("div", { class: "item-plano" }, conteudo));
}
