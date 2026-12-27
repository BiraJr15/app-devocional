// Formulário "Li outra coisa": registrar ou editar uma leitura fora do plano.
import { el, irPara, getEstado, tentarSalvar, avisar } from "../app.js";
import { validarAvulsa, salvarAvulsa, apagarAvulsa } from "../core/avulsas.js";
import { dataLocal } from "../core/datas.js";

const AVISO_PLANO = "Leituras avulsas contam para a sua semana e para os dias seguidos, mas não avançam o plano de Mateus.";

export function render(raiz, { id, voltar = "outras" } = {}) {
  const existente = id && (getEstado().avulsas ?? []).find((a) => a.id === id);
  const hoje = dataLocal(new Date());
  const v = existente ?? { oque: "", data: hoje, motivo: "", anotacao: "", versiculo: "" };

  const oque = campo("text", "avulsa-oque", v.oque, { placeholder: "Ex.: Efésios ou Efésios 1-6", required: true });
  const data = campo("date", "avulsa-data", v.data, { max: hoje, required: true });
  const motivo = campo("text", "avulsa-motivo", v.motivo, { placeholder: "Ex.: estudo da célula" });
  const anotacao = el("textarea", { id: "avulsa-anotacao", placeholder: "Opcional" });
  anotacao.value = v.anotacao;
  const versiculo = campo("text", "avulsa-versiculo", v.versiculo, { placeholder: "Só a referência, ex.: Efésios 2:8" });
  const erro = el("p", { class: "erro", role: "alert", hidden: true });

  const salvar = () => {
    const dados = { id: existente?.id, oque: oque.value, data: data.value, motivo: motivo.value, anotacao: anotacao.value, versiculo: versiculo.value };
    const problema = validarAvulsa(dados, new Date());
    if (problema) return mostrarErro(erro, problema);
    const { estado } = salvarAvulsa(getEstado(), dados, new Date());
    // Só sai da tela (e limpa o formulário) depois que o aparelho confirmou o salvamento.
    if (!tentarSalvar(estado)) return mostrarErro(erro, "Não foi possível salvar neste aparelho. Seu texto continua aqui. Tente de novo.");
    avisar(existente ? "Leitura avulsa atualizada." : "Leitura registrada.");
    irPara(voltar === "inicio" ? "outras" : voltar);
  };

  const apagar = () => {
    if (!confirm(`Apagar o registro "${existente.oque}"? Isso não pode ser desfeito.`)) return;
    if (!tentarSalvar(apagarAvulsa(getEstado(), existente.id))) return mostrarErro(erro, "Não foi possível apagar agora. Tente de novo.");
    avisar("Registro apagado.");
    irPara(voltar === "inicio" ? "outras" : voltar);
  };

  raiz.append(
    el("div", { class: "topo" },
      el("button", { class: "link", onclick: () => irPara(voltar) }, "Cancelar"),
    ),
    el("h1", {}, existente ? "Editar leitura avulsa" : "Li outra coisa"),
    el("p", { class: "acolhe" }, AVISO_PLANO),
    el("form", { class: "formulario", novalidate: true },
      rotulo("avulsa-oque", "O que você leu?"), oque,
      rotulo("avulsa-data", "Quando?"), data,
      rotulo("avulsa-motivo", "Motivo ou contexto (opcional)"), motivo,
      el("div", { class: "atalho-chip" },
        el("button", { type: "button", class: "chip", onclick: () => { motivo.value = "Pregação do pastor"; motivo.focus(); } }, "Pregação do pastor"),
      ),
      rotulo("avulsa-anotacao", "O que chamou sua atenção? (opcional)"), anotacao,
      rotulo("avulsa-versiculo", "Versículo para guardar (opcional)"), versiculo,
      erro,
      el("button", { type: "submit", class: "primario largo", style: "margin-top:1.25rem" }, existente ? "Salvar alterações" : "Salvar leitura"),
      existente && el("button", { type: "button", class: "link perigo", onclick: apagar }, "Apagar este registro"),
    ),
  );
  document.querySelector(".formulario").addEventListener("submit", (ev) => { ev.preventDefault(); salvar(); });
}

function campo(tipo, id, valor, extra) {
  const c = el("input", { type: tipo, id, ...extra });
  c.value = valor ?? "";
  return c;
}

function rotulo(para, texto) {
  return el("label", { class: "pergunta", for: para }, texto);
}

function mostrarErro(erro, texto) {
  erro.textContent = texto;
  erro.hidden = false;
  erro.scrollIntoView({ block: "center" });
}
