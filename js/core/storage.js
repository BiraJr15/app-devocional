// Guarda o estado do app no próprio aparelho (localStorage).
const CHAVE = "devocional:v1";

// v2 acrescentou "avulsas" e "desafios". Estados antigos ganham esses campos
// vazios ao carregar; nada do que já existia muda.
export function estadoInicial() {
  return {
    versao: 1, livroAtual: "Mateus", ultimaVisita: null, concluidas: {}, revisoes: {},
    avulsas: [], desafios: {},
  };
}

function ehObjeto(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function avulsaValida(a) {
  return ehObjeto(a) && typeof a.id === "string" && typeof a.oque === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(a.data ?? "");
}

// Só a parte principal (v1) decide se os dados são válidos.
function valido(e) {
  return ehObjeto(e) && e.versao === 1 && ehObjeto(e.concluidas);
}

// Campos novos (v2) com defeito nunca derrubam o resto: avulsa ruim é descartada
// e "desafios" ruim vira vazio. O progresso antigo fica intacto.
function normalizar(e) {
  const base = { ...estadoInicial(), ...e };
  base.avulsas = Array.isArray(e.avulsas) ? e.avulsas.filter(avulsaValida) : [];
  base.desafios = ehObjeto(e.desafios) ? e.desafios : {};
  return base;
}

// Lê o localStorage dentro do try: em alguns navegadores, só acessar já dá erro.
function armazenamento(store) {
  return store === undefined ? globalThis.localStorage : store;
}

// Devolve o estado e se foi preciso guardar uma cópia de dados danificados.
export function carregarComAviso(store) {
  let texto = null;
  try {
    const s = armazenamento(store);
    texto = s.getItem(CHAVE);
    if (!texto) return { estado: estadoInicial(), recuperado: false };
    const e = JSON.parse(texto);
    if (valido(e)) return { estado: normalizar(e), recuperado: false };
  } catch {
    if (texto === null) return { estado: estadoInicial(), recuperado: false };
  }
  // Dados existem mas não são válidos: guarda uma cópia antes que sejam substituídos.
  try {
    armazenamento(store).setItem(`${CHAVE}:corrompido`, texto);
  } catch { /* sem como guardar */ }
  return { estado: estadoInicial(), recuperado: true };
}

export function carregarEstado(store) {
  return carregarComAviso(store).estado;
}

export function salvarEstado(estado, store) {
  try {
    armazenamento(store).setItem(CHAVE, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

export function exportarEstado(estado) {
  return JSON.stringify(estado, null, 2);
}

export function importarEstado(texto) {
  let e;
  try {
    e = JSON.parse(texto);
  } catch {
    throw new Error("Arquivo de backup inválido");
  }
  if (!valido(e)) throw new Error("Arquivo de backup inválido");
  return normalizar(e);
}
