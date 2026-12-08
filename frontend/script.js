// Projeto de exemplo: tudo fica salvo no localStorage.
// Autenticação temporária, com senhas sem criptografia.

// ---------- Funções auxiliares ----------

const $ = (id) => document.getElementById(id);

const ler = (chave, padrao) =>
  JSON.parse(localStorage.getItem(chave)) ?? padrao;

const salvar = (chave, valor) =>
  localStorage.setItem(chave, JSON.stringify(valor));

const plural = (n, singular, plurais) =>
  `${n} ${n === 1 ? singular : plurais}`;

const aviso = (el, texto, erro) => {
  el.textContent = texto;
  el.classList.toggle('err', Boolean(erro));
};

const valor = (id) => $(id).value.trim();

const limparCampos = (ids) =>
  ids.forEach((id) => ($(id).value = ''));

function formatarData(data) {
  return data ? data.split('-').reverse().join('/') : '—';
}

function hojeLocal() {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return hoje;
}

function dataFutura(data) {
  return data && new Date(data + 'T00:00:00') > hojeLocal();
}

// ---------- Armazenamento ----------

let usuario = ler('sessao', null);

let animais = usuario
  ? ler('animais:' + usuario, [])
  : [];

let vacinas = usuario
  ? ler('vacinas:' + usuario, [])
  : [];

let doencas = usuario
  ? ler('doencas:' + usuario, [])
  : [];

let medicamentos = usuario
  ? ler('medicamentos:' + usuario, [])
  : [];

let consultas = usuario
  ? ler('consultas:' + usuario, [])
  : [];

let pesos = usuario
  ? ler('pesos:' + usuario, [])
  : [];

let modo = 'entrar';

const salvarAnimais = () =>
  salvar('animais:' + usuario, animais);

const salvarVacinas = () =>
  salvar('vacinas:' + usuario, vacinas);

const salvarDoencas = () =>
  salvar('doencas:' + usuario, doencas);

const salvarMedicamentos = () =>
  salvar('medicamentos:' + usuario, medicamentos);

const salvarConsultas = () =>
  salvar('consultas:' + usuario, consultas);

const salvarPesos = () =>
  salvar('pesos:' + usuario, pesos);

// ---------- Controle dos gráficos ----------

const graficos = {};

const coresGraficos = {
  verde: '#3f6b3a',
  verdeClaro: '#a6c48a',
  azul: '#5289b5',
  vermelho: '#c66b5b',
  amarelo: '#d5a64a',
  roxo: '#9274b5',
  cinza: '#9ca3af',
  laranja: '#d88a45'
};
