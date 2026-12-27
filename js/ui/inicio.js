// Tela Início: saudação, devocional do dia, leitura de hoje, semana e progresso.
import { el, irPara, getEstado, tentarSalvar, livroAtual, getVisitaAnterior, avisar } from "../app.js";
import {
  META_SEMANAL, proximaLeitura, progressoLivro, diasDaSemana, saudacao, leiturasDeHoje,
  sequenciaDeDias, mensagemSequencia, leuNoDia, oQueFoiLidoNoDia, dataDoDiaDaSemana,
} from "../core/progresso.js";
import { proximoLivro } from "../core/plano.js";
import { devocionalDoDia, marcarDesafio, desafioCumprido } from "../core/devocional.js";
import { dataLocal, dataCurta } from "../core/datas.js";
import devocionais from "../../conteudo/devocionais-mateus.js";

const NOMES_DIAS = ["D", "S", "T", "Q", "Q", "S", "S"];
const DIAS_EXTENSO = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

// Estado só da tela (não é salvo): devocional começa recolhido a cada abertura do app.
let devocionalAberto = false;
let diaSelecionado = null;

export function render(raiz, params = {}) {
  // O dia tocado na semana só continua aberto enquanto você mexe na semana.
  if (!params.manterDia) diaSelecionado = null;
  const estado = getEstado();
  const livro = livroAtual();
  const hoje = new Date();
  const leitura = proximaLeitura(livro, estado);
  const { feitas, total } = progressoLivro(livro, estado);
  const dias = diasDaSemana(estado, hoje);
  const domingo = hoje.getDay() === 0;
  const dev = devocionalDoDia(livro, estado, hoje, devocionais);

  raiz.append(
    el("h1", { class: "saudacao" }, saudacao({ ...estado, ultimaVisita: getVisitaAnterior() }, hoje)),
    dev && cartaoDevocional(dev, estado),
    leitura ? cartaoHoje(leitura) : cartaoFim(livro),
    feitaHoje(leiturasDeHoje(livro, estado, hoje)),
    el("section", { class: "bloco-semana", "aria-label": "Sua semana" },
      el("div", { class: "linha" },
        el("h2", {}, "Esta semana"),
        el("span", { class: "leve" }, `${dias.filter(Boolean).length} de ${META_SEMANAL} dias`),
      ),
      el("div", { class: "semana-area" },
      el("div", { class: "semana" },
        dias.map((feito, i) => {
          const data = dataDoDiaDaSemana(hoje, i);
          return el("button", {
            class: `dia${i === hoje.getDay() ? " hoje-marcado" : ""}${diaSelecionado === data ? " selecionado" : ""}`,
            "aria-label": `${DIAS_EXTENSO[i]}, ${dataCurta(data)}: ${feito ? "teve leitura" : "sem leitura"}. Toque para ver.`,
            "aria-pressed": diaSelecionado === data ? "true" : "false",
            onclick: () => { diaSelecionado = diaSelecionado === data ? null : data; irPara("inicio", { manterDia: true }); },
          },
            el("span", { class: `bolinha${feito ? " feita" : ""}`, "aria-hidden": "true" }),
            el("span", { "aria-hidden": "true" }, NOMES_DIAS[i]),
          );
        }),
      ),
      diaSelecionado && detalheDoDia(livro, estado, diaSelecionado),
      ),
      sequencia(estado, hoje),
    ),
    el("section", { class: "progresso", "aria-label": "Progresso no livro" },
      el("div", { class: "linha" },
        el("span", { class: "leve" }, livro.nome),
        el("span", { class: "leve" }, `${feitas} de ${total} leituras`),
      ),
      el("div", { class: "barra", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": total, "aria-valuenow": feitas },
        el("div", { style: `width:${total ? (feitas / total) * 100 : 0}%` }),
      ),
    ),
    el("div", { class: "atalhos" },
      el("button", { class: "secundario", onclick: () => irPara("diario") }, "Meu diário"),
      el("button", { class: `secundario${domingo ? " destaque" : ""}`, onclick: () => irPara("revisao") }, "Revisão da semana"),
      el("button", { class: "secundario", onclick: () => irPara("plano") }, "Plano de leitura"),
      el("button", { class: "secundario", onclick: () => irPara("avulsa", { voltar: "inicio" }) }, "Li outra coisa"),
    ),
  );
}

function cartaoDevocional({ leitura, devocional: d }, estado) {
  const alternar = () => { devocionalAberto = !devocionalAberto; irPara("inicio"); };
  const topo = el("button", { class: "devocional-topo", "aria-expanded": devocionalAberto ? "true" : "false", onclick: alternar },
    el("span", { class: "devocional-titulos" },
      el("span", { class: "rotulo" }, devocionalAberto ? "Devocional de hoje" : "Ler devocional"),
      el("span", { class: "devocional-titulo" }, d.titulo),
    ),
    el("span", { class: `seta${devocionalAberto ? " aberta" : ""}`, "aria-hidden": "true" }, "⌄"),
  );
  if (!devocionalAberto) return el("section", { class: "devocional", "aria-label": "Devocional do dia" }, topo);

  const cumprido = Boolean(desafioCumprido(estado, leitura.id));
  const caixa = el("input", { type: "checkbox", id: "desafio-feito" });
  caixa.checked = cumprido;
  caixa.addEventListener("change", () => {
    // Só confirma se salvou no aparelho; se não salvou, desfaz a marcação.
    if (tentarSalvar(marcarDesafio(getEstado(), leitura.id, caixa.checked, new Date()))) {
      avisar(caixa.checked ? "Desafio cumprido!" : "Desafio desmarcado.");
    } else {
      caixa.checked = !caixa.checked;
      avisar("Não foi possível salvar neste aparelho. Tente de novo.");
    }
  });

  return el("section", { class: "devocional aberto", "aria-label": "Devocional do dia" },
    topo,
    el("p", { class: "guardar" }, "Para guardar: ", el("strong", {}, d.guardar),
      el("span", { class: "leve" }, " (leia na sua Bíblia)")),
    d.reflexao.map((p) => el("p", { class: "texto" }, p)),
    el("p", { class: "frase" }, d.frase),
    el("div", { class: "desafio" },
      el("p", { class: "rotulo" }, "Desafio de hoje"),
      el("label", { class: "marcar", for: "desafio-feito" }, caixa, el("span", {}, d.desafio)),
    ),
    el("button", { class: "link", onclick: alternar }, "Recolher devocional"),
  );
}

function cartaoHoje(leitura) {
  return el("section", { class: "hoje", "aria-label": "Leitura de hoje" },
    el("p", { class: "rotulo" }, "Leitura de hoje"),
    el("p", { class: "referencia" }, leitura.ref),
    el("p", { class: "titulo" }, leitura.titulo),
    el("button", { class: "primario largo", onclick: () => irPara("leitura", { id: leitura.id }) }, "Começar"),
  );
}

function cartaoFim(livro) {
  const prox = proximoLivro(livro.nome);
  return el("section", { class: "hoje comemoracao" },
    el("p", { class: "referencia" }, "Parabéns!"),
    el("p", {}, `Você concluiu todas as leituras disponíveis de ${livro.nome}.`),
    prox && el("p", { class: "leve" },
      `Próximo livro sugerido: ${prox.nome}${prox.disponivel ? "" : " (ainda em preparação)"}`),
  );
}

// Uma linha só, mesmo com mais de uma leitura no dia (as outras ficam no diário).
function feitaHoje(leituras) {
  if (!leituras.length) return null;
  const ultima = leituras.at(-1);
  const refs = leituras.length === 1 ? ultima.ref : `${leituras.length} leituras de ${ultima.ref.split(" ")[0]}`;
  return el("div", { class: "feita-hoje" },
    el("p", {}, "Feita hoje: ", el("span", { class: "sem-quebra" }, refs)),
    el("button", { class: "link", onclick: () => irPara(leituras.length === 1 ? "leitura" : "diario", { id: ultima.id, passo: 4, voltar: "inicio" }) },
      leituras.length === 1 ? "Editar respostas" : "Ver no diário"),
  );
}

function sequencia(estado, hoje) {
  const dias = sequenciaDeDias(estado, hoje);
  const texto = mensagemSequencia(dias, leuNoDia(estado, dataLocal(hoje)));
  if (!texto) return null;
  return el("p", { class: "sequencia" },
    el("span", { class: "chama" }, `🔥 ${dias}`),
    el("span", {}, texto.replace(/^\d+ /, "")),
  );
}

function detalheDoDia(livro, estado, data) {
  const itens = oQueFoiLidoNoDia(livro, estado, data);
  const [a, m, d] = data.split("-").map(Number);
  const nome = DIAS_EXTENSO[new Date(a, m - 1, d).getDay()];
  return el("div", { class: "detalhe-dia", role: "status" },
    el("div", { class: "linha" },
      el("strong", {}, `${nome}, ${dataCurta(data)}`),
      el("button", { class: "link", onclick: () => irPara("inicio") }, "Fechar"),
    ),
    itens.length
      ? [
        ...itens.slice(0, 2).map((i) => el("p", {}, i.tipo === "plano" ? `${i.ref}: ${i.titulo}` : `${i.ref} (leitura avulsa)`)),
        itens.length > 2 && el("p", { class: "leve" }, `E mais ${itens.length - 2} no diário.`),
      ]
      : el("p", { class: "leve" }, "Nada registrado neste dia."),
  );
}
