// Tela Outras leituras: leituras fora do plano, com busca.
import { el, irPara, getEstado } from "../app.js";
import { avulsasOrdenadas, buscarAvulsas } from "../core/avulsas.js";
import { dataCurta } from "../core/datas.js";

export function render(raiz) {
  const todas = avulsasOrdenadas(getEstado());
  const lista = el("div", {});
  const busca = el("input", { type: "search", placeholder: "Buscar por livro, motivo ou anotação", "aria-label": "Buscar nas outras leituras" });

  const desenhar = () => {
    const achadas = buscarAvulsas(todas, busca.value);
    lista.replaceChildren(...(achadas.length ? achadas.map((a) => cartao(a, "outras")) : [el("p", { class: "vazio" },
      todas.length ? "Nada encontrado com essa palavra." : "Nenhuma leitura avulsa ainda. Quando ler algo fora do plano, registre aqui.")]));
  };
  busca.addEventListener("input", desenhar);
  desenhar();

  raiz.append(
    el("div", { class: "topo" },
      el("button", { class: "link", onclick: () => irPara("inicio") }, "Início"),
      el("button", { class: "link", onclick: () => irPara("diario") }, "Meu diário"),
    ),
    el("h1", {}, "Outras leituras"),
    el("p", { class: "acolhe" }, "Contam para a sua semana e para os dias seguidos, mas não avançam o plano de Mateus."),
    el("button", { class: "primario largo", onclick: () => irPara("avulsa", { voltar: "outras" }) }, "Li outra coisa"),
    todas.length > 0 && el("div", { style: "margin-top:1.25rem" }, busca),
    el("div", { style: "margin-top:1rem" }, lista),
  );
}

export function cartao(a, voltar = "outras") {
  return el("button", { class: "entrada", onclick: () => irPara("avulsa", { id: a.id, voltar }) },
    el("span", { class: "leve" }, dataCurta(a.data)), " ",
    el("strong", {}, a.oque),
    el("span", { class: "etiqueta" }, "Leitura avulsa"),
    a.motivo && el("p", {}, a.motivo),
    a.anotacao && el("p", {}, a.anotacao),
    a.versiculo && el("p", { class: "versiculo" }, a.versiculo),
    el("span", { class: "editar" }, "Toque para ver ou editar"),
  );
}
