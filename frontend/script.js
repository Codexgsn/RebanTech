// Projeto de exemplo: tudo fica salvo no localStorage (senhas sem criptografia).
const $ = (id) => document.getElementById(id);
const ler = (chave, padrao) => JSON.parse(localStorage.getItem(chave)) ?? padrao;
const salvar = (chave, valor) => localStorage.setItem(chave, JSON.stringify(valor));
const plural = (n, singular, plurais) => `${n} ${n === 1 ? singular : plurais}`;
const aviso = (el, texto, erro) => {
  el.textContent = texto;
  el.classList.toggle('err', Boolean(erro));
};

let usuario = ler('sessao', null);
let animais = usuario ? ler('animais:' + usuario, []) : [];
let modo = 'entrar';

const salvarAnimais = () => salvar('animais:' + usuario, animais);

// ---------- Telas ----------
function mostrarTela() {
  const info = location.hash === '#informacoes';
  const dashboard = location.hash === '#dashboard';
  $('v-informacoes').classList.toggle('hide', !info);
  $('v-dashboard').classList.toggle('hide', !dashboard || !usuario);
  $('v-registro').classList.toggle('hide', info || dashboard || !usuario);
  $('v-auth').classList.toggle('hide', info || Boolean(usuario));
  $('n-registro').classList.toggle('on', !info && !dashboard);
  $('n-dashboard').classList.toggle('on', dashboard);
  $('n-informacoes').classList.toggle('on', info);
  $('userbox').classList.toggle('hide', !usuario);
  $('ola').textContent = 'Olá, ' + usuario;
}

function trocarModo(novoModo) {
  modo = novoModo;
  const criar = modo === 'criar';
  $('t-entrar').classList.toggle('on', !criar);
  $('t-criar').classList.toggle('on', criar);
  ['conf-box', 'forca', 'dica'].forEach((id) => $(id).classList.toggle('hide', !criar));
  $('auth-titulo').textContent = criar ? 'Crie sua conta' : 'Bem-vindo de volta';
  $('auth-sub').textContent = criar ? 'Leva menos de um minuto.' : 'Entre para acessar o seu rebanho.';
  $('auth-ok').textContent = criar ? 'Criar conta' : 'Entrar';
  $('auth-troca-txt').textContent = criar ? 'Já tem conta? ' : 'Ainda não tem conta? ';
  $('troca').textContent = criar ? 'Entrar' : 'Criar conta';
  aviso($('auth-msg'), '');
}

function forcaSenha() {
  const s = $('senha').value;
  const pontos = [
    s.length >= 6,
    s.length >= 10,
    /[a-z]/.test(s) && /[A-Z]/.test(s) && /\d/.test(s),
    s.length >= 8 && /[^A-Za-z0-9]/.test(s),
  ].filter(Boolean).length;
  $('forca-i').className = 'n' + pontos;
  $('forca-t').textContent = s
    ? 'Força da senha: ' + ['Muito curta', 'Fraca', 'Razoável', 'Boa', 'Forte'][pontos]
    : 'Use pelo menos 6 caracteres.';
}

// ---------- Login e cadastro ----------
function enviarAuth() {
  const nome = $('usuario').value.trim().toLowerCase();
  const senha = $('senha').value;
  const usuarios = ler('usuarios', []);
  const conta = usuarios.find((u) => u.nome === nome);
  let erro = '';

  if (modo === 'entrar') {
    if (!conta || conta.senha !== senha) erro = 'Usuário ou senha incorretos.';
  } else if (!/^[a-z][a-z0-9_]{2,19}$/.test(nome)) {
    erro = 'Usuário: 3 a 20 caracteres, começando com letra (letras, números e _).';
  } else if (senha.length < 6) {
    erro = 'A senha precisa ter pelo menos 6 caracteres.';
  } else if (senha !== $('senha2').value) {
    erro = 'As senhas não conferem.';
  } else if (conta) {
    erro = 'Esse usuário já existe.';
  }

  if (erro) return aviso($('auth-msg'), erro, true);
  if (modo === 'criar') salvar('usuarios', [...usuarios, { nome, senha }]);
  entrar(nome);
}

function entrar(nome) {
  usuario = nome;
  salvar('sessao', nome);
  animais = ler('animais:' + nome, []);
  ['usuario', 'senha', 'senha2'].forEach((id) => ($(id).value = ''));
  trocarModo('entrar');
  location.hash = '#registro';
  mostrarTela();
  listar();
}

// ---------- Animais ----------
function formatarNascimento(data) {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  const hoje = new Date();
  let meses = (hoje.getFullYear() - ano) * 12 + hoje.getMonth() + 1 - mes;
  if (hoje.getDate() < dia) meses--;
  meses = Math.max(meses, 0);
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  const idade = anos
    ? plural(anos, 'ano', 'anos') + (resto ? ' e ' + plural(resto, 'mês', 'meses') : '')
    : plural(meses, 'mês', 'meses');
  return `${dia}/${mes}/${ano} (${idade})`;
}

function criarLinha(animal) {
  const linha = document.createElement('tr');
  [animal.nome, animal.ident, animal.tipo, animal.sexo, formatarNascimento(animal.nasc)].forEach((texto) => {
    linha.insertCell().textContent = texto;
  });
  const botao = document.createElement('button');
  botao.className = 'ghost';
  botao.textContent = 'Remover';
  botao.dataset.id = animal.id;
  linha.insertCell().append(botao);
  return linha;
}

function listar() {
  const busca = $('busca').value.trim().toLowerCase();
  const tipo = $('filtro').value;
  const visiveis = animais.filter(
    (a) => (!tipo || a.tipo === tipo) && `${a.nome} ${a.ident}`.toLowerCase().includes(busca),
  );
  $('lista').replaceChildren(...visiveis.map(criarLinha));
  $('vazio').classList.toggle('hide', visiveis.length > 0);

  const total = animais.length;
  const caprinos = animais.filter((a) => a.tipo === 'Caprino').length;
  const machos = animais.filter((a) => a.sexo === 'Macho').length;
  const numeros = [['Total', total], ['Caprinos', caprinos], ['Ovinos', total - caprinos], ['Machos', machos], ['Fêmeas', total - machos]];
  $('stats').replaceChildren(
    ...numeros.map(([rotulo, valor]) => {
      const caixa = document.createElement('div');
      caixa.className = 'stat';
      caixa.innerHTML = `<b>${valor}</b>${rotulo}`;
      return caixa;
    }),
  );
}

function adicionarAnimal() {
  const animal = {
    id: Date.now(),
    nome: $('nome').value.trim(),
    ident: $('ident').value.trim(),
    tipo: $('tipo').value,
    sexo: $('sexo').value,
    nasc: $('nasc').value,
  };
  let erro = '';
  if (!animal.nome || !animal.ident) erro = 'Preencha o nome e o identificador.';
  else if (animal.nasc > new Date().toLocaleDateString('en-CA')) erro = 'A data de nascimento não pode ser no futuro.';
  else if (animais.some((a) => a.ident.toLowerCase() === animal.ident.toLowerCase())) erro = 'Já existe um animal com esse identificador.';

  if (erro) return aviso($('msg'), erro, true);
  animais.unshift(animal);
  salvarAnimais();
  listar();
  aviso($('msg'), `Animal “${animal.nome}” adicionado.`);
  ['nome', 'ident', 'nasc'].forEach((id) => ($(id).value = ''));
}

function removerAnimal(evento) {
  const botao = evento.target.closest('button[data-id]');
  if (!botao) return;
  if (botao.textContent === 'Remover') {
    botao.textContent = 'Confirmar?';
    return;
  }
  animais = animais.filter((a) => String(a.id) !== botao.dataset.id);
  salvarAnimais();
  listar();
}

// ---------- Eventos ----------
$('t-entrar').onclick = () => trocarModo('entrar');
$('t-criar').onclick = () => trocarModo('criar');
$('troca').onclick = () => trocarModo(modo === 'entrar' ? 'criar' : 'entrar');
$('senha').oninput = forcaSenha;
$('ver').onclick = () => {
  const mostrar = $('senha').type === 'password';
  $('senha').type = $('senha2').type = mostrar ? 'text' : 'password';
  $('ver').textContent = mostrar ? 'Ocultar' : 'Mostrar';
};
$('auth-ok').onclick = enviarAuth;
['usuario', 'senha', 'senha2'].forEach((id) => {
  $(id).onkeydown = (e) => {
    if (e.key === 'Enter') enviarAuth();
  };
});
$('sair').onclick = () => {
  localStorage.removeItem('sessao');
  usuario = null;
  animais = [];
  location.hash = '#registro';
  mostrarTela();
  listar();
};
$('add').onclick = adicionarAnimal;
$('lista').onclick = removerAnimal;
$('busca').oninput = $('filtro').onchange = listar;
window.onhashchange = mostrarTela;

mostrarTela();
listar();