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

// ---------- Telas ----------

function mostrarTela() {
  const info = location.hash === '#informacoes';
  const dashboard = location.hash === '#dashboard';
  const saude = location.hash === '#saude';
  const relatorios = location.hash === '#relatorios';

  const registro =
    !info && !dashboard && !saude && !relatorios;

  $('v-informacoes').classList.toggle('hide', !info);

  $('v-dashboard').classList.toggle(
    'hide', !dashboard || !usuario
  );

  $('v-saude').classList.toggle(
    'hide', !saude || !usuario
  );

  $('v-relatorios').classList.toggle(
    'hide', !relatorios || !usuario
  );

  $('v-registro').classList.toggle(
    'hide', !registro || !usuario
  );

  $('v-auth').classList.toggle(
    'hide', info || Boolean(usuario)
  );

  $('n-registro').classList.toggle('on', registro);
  $('n-dashboard').classList.toggle('on', dashboard);
  $('n-saude').classList.toggle('on', saude);
  $('n-relatorios').classList.toggle('on', relatorios);
  $('n-informacoes').classList.toggle('on', info);

  $('userbox').classList.toggle('hide', !usuario);

  $('ola').textContent = usuario
    ? 'Olá, ' + usuario
    : '';

  if (saude && usuario) {
    atualizarPainelSaude();
  }

  if (relatorios && usuario) {
    atualizarRelatorios();
  } else {
    destruirGraficos();
  }
}

// ---------- Autenticação ----------

function trocarModo(novoModo) {
  modo = novoModo;

  const criar = modo === 'criar';

  $('t-entrar').classList.toggle('on', !criar);
  $('t-criar').classList.toggle('on', criar);

  ['conf-box', 'forca', 'dica'].forEach((id) =>
    $(id).classList.toggle('hide', !criar)
  );

  $('auth-titulo').textContent = criar
    ? 'Crie sua conta'
    : 'Bem-vindo de volta';

  $('auth-sub').textContent = criar
    ? 'Leva menos de um minuto.'
    : 'Entre para acessar o seu rebanho.';

  $('auth-ok').textContent = criar
    ? 'Criar conta'
    : 'Entrar';

  $('auth-troca-txt').textContent = criar
    ? 'Já tem conta? '
    : 'Ainda não tem conta? ';

  $('troca').textContent = criar
    ? 'Entrar'
    : 'Criar conta';

  aviso($('auth-msg'), '');
}

function forcaSenha() {
  const s = $('senha').value;

  const pontos = [
    s.length >= 6,
    s.length >= 10,
    /[a-z]/.test(s) && /[A-Z]/.test(s) && /\d/.test(s),
    s.length >= 8 && /[^A-Za-z0-9]/.test(s)
  ].filter(Boolean).length;

  $('forca-i').className = 'n' + pontos;

  $('forca-t').textContent = s
    ? 'Força da senha: ' +
      ['Muito curta', 'Fraca', 'Razoável', 'Boa', 'Forte'][pontos]
    : 'Use pelo menos 6 caracteres.';
}

function enviarAuth() {
  const nome = valor('usuario').toLowerCase();
  const senha = $('senha').value;

  const usuarios = ler('usuarios', []);

  const conta = usuarios.find((u) => u.nome === nome);

  let erro = '';

  if (modo === 'entrar') {
    if (!conta || conta.senha !== senha) {
      erro = 'Usuário ou senha incorretos.';
    }
  } else if (!/^[a-z][a-z0-9_]{2,19}$/.test(nome)) {
    erro = 'Usuário: 3 a 20 caracteres, começando com letra.';
  } else if (senha.length < 6) {
    erro = 'A senha precisa ter pelo menos 6 caracteres.';
  } else if (senha !== $('senha2').value) {
    erro = 'As senhas não conferem.';
  } else if (conta) {
    erro = 'Esse usuário já existe.';
  }

  if (erro) {
    return aviso($('auth-msg'), erro, true);
  }

  if (modo === 'criar') {
    salvar('usuarios', [...usuarios, { nome, senha }]);
  }

  entrar(nome);
}

function entrar(nome) {
  usuario = nome;

  salvar('sessao', nome);

  animais = ler('animais:' + nome, []);
  vacinas = ler('vacinas:' + nome, []);
  doencas = ler('doencas:' + nome, []);
  medicamentos = ler('medicamentos:' + nome, []);
  consultas = ler('consultas:' + nome, []);

  limparCampos(['usuario', 'senha', 'senha2']);

  $('senha').type = 'password';
  $('senha2').type = 'password';
  $('ver').textContent = 'Mostrar';

  forcaSenha();
  trocarModo('entrar');

  location.hash = '#registro';

  mostrarTela();
  listar();
}

// ---------- Funções de idade ----------

function calcularIdadeMeses(data) {
  if (!data) return null;

  const nascimento = new Date(data + 'T00:00:00');

  if (Number.isNaN(nascimento.getTime())) {
    return null;
  }

  const hoje = new Date();

  let meses =
    (hoje.getFullYear() - nascimento.getFullYear()) * 12 +
    hoje.getMonth() - nascimento.getMonth();

  if (hoje.getDate() < nascimento.getDate()) {
    meses--;
  }

  return Math.max(meses, 0);
}

function formatarNascimento(data) {
  const meses = calcularIdadeMeses(data);

  if (meses === null) return '—';

  const anos = Math.floor(meses / 12);
  const resto = meses % 12;

  const idade = anos
    ? plural(anos, 'ano', 'anos') +
      (resto ? ' e ' + plural(resto, 'mês', 'meses') : '')
    : plural(meses, 'mês', 'meses');

  return `${formatarData(data)} (${idade})`;
}

// ---------- Funções auxiliares das tabelas ----------

function criarBotaoRemover(id) {
  const botao = document.createElement('button');

  botao.className = 'ghost';
  botao.textContent = 'Remover';
  botao.dataset.id = id;

  return botao;
}

function confirmarRemocao(evento) {
  const botao = evento.target.closest('button[data-id]');

  if (!botao) return null;

  if (botao.textContent === 'Remover') {
    botao.textContent = 'Confirmar?';
    return null;
  }

  return botao.dataset.id;
}

function criarCelulas(linha, valores) {
  valores.forEach((texto) => {
    linha.insertCell().textContent = texto ?? '—';
  });
}

function nomeAnimal(id) {
  const animal = animais.find(
    (a) => String(a.id) === String(id)
  );

  return animal ? animal.nome : 'Animal removido';
}

function animalSelecionado(id) {
  return animais.find(
    (a) => String(a.id) === $(id).value
  );
}

function criarIndicadores(id, numeros) {
  $(id).replaceChildren(
    ...numeros.map(([rotulo, quantidade]) => {
      const caixa = document.createElement('div');
      const destaque = document.createElement('b');

      caixa.className = 'stat';

      destaque.textContent = quantidade;

      caixa.append(
        destaque,
        document.createTextNode(rotulo)
      );

      return caixa;
    })
  );
}

// ---------- Animais ----------

function criarLinha(animal) {
  const linha = document.createElement('tr');

  criarCelulas(linha, [
    animal.nome,
    animal.ident,
    animal.tipo,
    animal.sexo,
    formatarNascimento(animal.nasc)
  ]);

  linha.insertCell().append(
    criarBotaoRemover(animal.id)
  );

  return linha;
}

function listar() {
  const busca = valor('busca').toLowerCase();
  const tipo = $('filtro').value;

  const visiveis = animais.filter(
    (a) =>
      (!tipo || a.tipo === tipo) &&
      `${a.nome} ${a.ident}`.toLowerCase().includes(busca)
  );

  $('lista').replaceChildren(
    ...visiveis.map(criarLinha)
  );

  $('vazio').classList.toggle(
    'hide', visiveis.length > 0
  );

  criarIndicadores('stats', [
    ['Total', animais.length],

    ['Caprinos',
      animais.filter((a) => a.tipo === 'Caprino').length
    ],

    ['Ovinos',
      animais.filter((a) => a.tipo === 'Ovino').length
    ],

    ['Machos',
      animais.filter((a) => a.sexo === 'Macho').length
    ],

    ['Fêmeas',
      animais.filter((a) => a.sexo === 'Fêmea').length
    ]
  ]);
}

function adicionarAnimal() {
  if (!usuario) return;

  const animal = {
    id: Date.now(),
    nome: valor('nome'),
    ident: valor('ident'),
    tipo: valor('tipo'),
    sexo: valor('sexo'),
    nasc: valor('nasc')
  };

  let erro = '';

  if (!animal.nome || !animal.ident) {
    erro = 'Preencha o nome e o identificador.';
  } else if (dataFutura(animal.nasc)) {
    erro = 'A data de nascimento não pode estar no futuro.';
  } else if (
    animais.some(
      (a) => a.ident.toLowerCase() === animal.ident.toLowerCase()
    )
  ) {
    erro = 'Já existe um animal com esse identificador.';
  }

  if (erro) {
    return aviso($('msg'), erro, true);
  }

  animais.unshift(animal);

  salvarAnimais();
  listar();

  aviso($('msg'), `Animal "${animal.nome}" adicionado.`);

  limparCampos(['nome', 'ident', 'nasc']);
}

function removerAnimal(evento) {
  if (!usuario) return;

  const id = confirmarRemocao(evento);

  if (id === null) return;

  animais = animais.filter(
    (a) => String(a.id) !== id
  );

  salvarAnimais();
  listar();
}

// ---------- Controle dos painéis de saúde ----------

function mostrarPainelSaude(painel) {
  const paineis = [
    'painel-vacinas',
    'painel-doencas',
    'painel-medicamentos',
    'painel-consultas',
    'painel-historico'
  ];

  paineis.forEach((id) => {
    $(id).classList.toggle('hide', id !== painel);
  });
}

function atualizarSelectAnimais(id) {
  const select = $(id);

  const selecionado = select.value;

  select.replaceChildren(
    new Option('Selecione um animal', '')
  );

  animais.forEach((animal) => {
    select.add(
      new Option(
        `${animal.nome} - ${animal.ident}`,
        animal.id
      )
    );
  });

  if (animais.some((a) => String(a.id) === selecionado)) {
    select.value = selecionado;
  }
}

function atualizarPainelSaude() {
  if (!usuario) return;

  if (!$('painel-vacinas').classList.contains('hide')) {
    atualizarSelectAnimais('vac-animal');
    listarVacinas();
  }

  if (!$('painel-doencas').classList.contains('hide')) {
    atualizarSelectAnimais('doe-animal');
    listarDoencas();
  }

  if (!$('painel-medicamentos').classList.contains('hide')) {
    atualizarSelectAnimais('med-animal');
    listarMedicamentos();
  }

  if (!$('painel-consultas').classList.contains('hide')) {
    atualizarSelectAnimais('con-animal');
    listarConsultas();
  }

  if (!$('painel-historico').classList.contains('hide')) {
    atualizarSelectAnimais('hist-animal');
    listarHistorico();
  }
}

// ---------- Vacinas ----------

function abrirVacinas() {
  if (!usuario) return;

  mostrarPainelSaude('painel-vacinas');

  atualizarSelectAnimais('vac-animal');

  listarVacinas();
}

function adicionarVacina() {
  if (!usuario) return;

  const animal = animalSelecionado('vac-animal');

  const vacina = {
    id: Date.now(),
    animalId: animal?.id,
    nome: valor('vac-nome'),
    data: valor('vac-data'),
    dose: valor('vac-dose'),
    lote: valor('vac-lote'),
    proxima: valor('vac-proxima'),
    responsavel: valor('vac-responsavel'),
    observacoes: valor('vac-obs')
  };

  if (
    !animal ||
    !vacina.nome ||
    !vacina.data ||
    !vacina.dose ||
    !vacina.responsavel
  ) {
    return aviso(
      $('vac-msg'),
      'Preencha os campos obrigatórios.',
      true
    );
  }

  if (dataFutura(vacina.data)) {
    return aviso(
      $('vac-msg'),
      'A aplicação não pode estar no futuro.',
      true
    );
  }

  if (vacina.proxima && vacina.proxima < vacina.data) {
    return aviso(
      $('vac-msg'),
      'A próxima dose não pode ser anterior à aplicação.',
      true
    );
  }

  vacinas.unshift(vacina);

  salvarVacinas();
  listarVacinas();

  aviso($('vac-msg'), 'Vacinação registrada com sucesso.');

  limparCampos([
    'vac-nome',
    'vac-data',
    'vac-dose',
    'vac-lote',
    'vac-proxima',
    'vac-responsavel',
    'vac-obs'
  ]);
}

function listarVacinas() {
  const linhas = vacinas.map((vacina) => {
    const linha = document.createElement('tr');

    criarCelulas(linha, [
      nomeAnimal(vacina.animalId),
      vacina.nome,
      formatarData(vacina.data),
      vacina.dose,
      formatarData(vacina.proxima)
    ]);

    linha.insertCell().append(
      criarBotaoRemover(vacina.id)
    );

    return linha;
  });

  $('lista-vacinas').replaceChildren(...linhas);

  $('vac-vazio').classList.toggle(
    'hide', vacinas.length > 0
  );
}

function removerVacina(evento) {
  if (!usuario) return;

  const id = confirmarRemocao(evento);

  if (id === null) return;

  vacinas = vacinas.filter(
    (v) => String(v.id) !== id
  );

  salvarVacinas();
  listarVacinas();
}

// ---------- Doenças ----------

function abrirDoencas() {
  if (!usuario) return;

  mostrarPainelSaude('painel-doencas');

  atualizarSelectAnimais('doe-animal');

  listarDoencas();
}

function adicionarDoenca() {
  if (!usuario) return;

  const animal = animalSelecionado('doe-animal');

  const doenca = {
    id: Date.now(),
    animalId: animal?.id,
    nome: valor('doe-nome'),
    data: valor('doe-data'),
    gravidade: valor('doe-gravidade'),
    sintomas: valor('doe-sintomas'),
    diagnostico: valor('doe-diagnostico'),
    situacao: valor('doe-situacao'),
    recuperacao: valor('doe-recuperacao'),
    tratamento: valor('doe-tratamento'),
    responsavel: valor('doe-responsavel')
  };

  if (
    !animal ||
    !doenca.nome ||
    !doenca.data ||
    !doenca.sintomas ||
    !doenca.responsavel
  ) {
    return aviso(
      $('doe-msg'),
      'Preencha os campos obrigatórios.',
      true
    );
  }

  if (dataFutura(doenca.data)) {
    return aviso(
      $('doe-msg'),
      'A identificação não pode estar no futuro.',
      true
    );
  }

  if (
    doenca.recuperacao &&
    doenca.recuperacao < doenca.data
  ) {
    return aviso(
      $('doe-msg'),
      'A recuperação não pode ser anterior à identificação.',
      true
    );
  }

  if (dataFutura(doenca.recuperacao)) {
    return aviso(
      $('doe-msg'),
      'A recuperação não pode estar no futuro.',
      true
    );
  }

  if (
    doenca.situacao === 'Recuperado' &&
    !doenca.recuperacao
  ) {
    return aviso(
      $('doe-msg'),
      'Informe a data da recuperação.',
      true
    );
  }

  if (
    doenca.situacao !== 'Recuperado' &&
    doenca.recuperacao
  ) {
    return aviso(
      $('doe-msg'),
      'A data de recuperação exige a situação Recuperado.',
      true
    );
  }

  doencas.unshift(doenca);

  salvarDoencas();
  listarDoencas();

  aviso($('doe-msg'), 'Doença registrada com sucesso.');

  limparCampos([
    'doe-nome',
    'doe-data',
    'doe-sintomas',
    'doe-diagnostico',
    'doe-recuperacao',
    'doe-tratamento',
    'doe-responsavel'
  ]);

  $('doe-gravidade').value = 'Não avaliada';
  $('doe-situacao').value = 'Em observação';
}

function criarSituacao(texto) {
  const situacao = document.createElement('span');

  situacao.className = 'situacao';
  situacao.textContent = texto;

  if (
    texto === 'Recuperado' ||
    texto === 'Períodos encerrados'
  ) {
    situacao.classList.add('recuperado');
  } else if (texto === 'Em tratamento') {
    situacao.classList.add('tratamento');
  } else if (texto === 'Em carência') {
    situacao.classList.add('carencia');
  } else {
    situacao.classList.add('observacao');
  }

  return situacao;
}

function listarDoencas() {
  const linhas = doencas.map((doenca) => {
    const linha = document.createElement('tr');

    criarCelulas(linha, [
      nomeAnimal(doenca.animalId),
      doenca.nome,
      formatarData(doenca.data),
      doenca.gravidade
    ]);

    linha.insertCell().append(
      criarSituacao(doenca.situacao)
    );

    linha.insertCell().append(
      criarBotaoRemover(doenca.id)
    );

    return linha;
  });

  $('lista-doencas').replaceChildren(...linhas);

  $('doe-vazio').classList.toggle(
    'hide', doencas.length > 0
  );
}

function removerDoenca(evento) {
  if (!usuario) return;

  const id = confirmarRemocao(evento);

  if (id === null) return;

  doencas = doencas.filter(
    (d) => String(d.id) !== id
  );

  salvarDoencas();
  listarDoencas();
}

// ---------- Medicamentos ----------

function abrirMedicamentos() {
  if (!usuario) return;

  mostrarPainelSaude('painel-medicamentos');

  atualizarSelectAnimais('med-animal');

  listarMedicamentos();
}

function adicionarMedicamento() {
  if (!usuario) return;

  const animal = animalSelecionado('med-animal');

  const carne = valor('med-carne');
  const leite = valor('med-leite');

  const medicamento = {
    id: Date.now(),
    animalId: animal?.id,
    nome: valor('med-nome'),
    finalidade: valor('med-finalidade'),
    dose: valor('med-dose'),
    via: valor('med-via'),
    frequencia: valor('med-frequencia'),
    inicio: valor('med-inicio'),
    fim: valor('med-fim'),
    carenciaCarne: carne === '' ? null : Number(carne),
    carenciaLeite: leite === '' ? null : Number(leite),
    veterinario: valor('med-veterinario'),
    responsavel: valor('med-responsavel'),
    observacoes: valor('med-obs')
  };

  if (
    !animal ||
    !medicamento.nome ||
    !medicamento.finalidade ||
    !medicamento.dose ||
    !medicamento.via ||
    !medicamento.frequencia ||
    !medicamento.inicio ||
    !medicamento.responsavel
  ) {
    return aviso(
      $('med-msg'),
      'Preencha os campos obrigatórios.',
      true
    );
  }

  if (dataFutura(medicamento.inicio)) {
    return aviso(
      $('med-msg'),
      'O início do tratamento não pode estar no futuro.',
      true
    );
  }

  if (
    medicamento.fim &&
    medicamento.fim < medicamento.inicio
  ) {
    return aviso(
      $('med-msg'),
      'A última aplicação não pode ser anterior ao início.',
      true
    );
  }

  if (dataFutura(medicamento.fim)) {
    return aviso(
      $('med-msg'),
      'A última aplicação não pode estar no futuro.',
      true
    );
  }

  const carencias = [
    medicamento.carenciaCarne,
    medicamento.carenciaLeite
  ];

  if (
    !$('med-carne').validity.valid ||
    !$('med-leite').validity.valid ||
    carencias.some(
      (n) => n !== null && (!Number.isInteger(n) || n < 0)
    )
  ) {
    return aviso(
      $('med-msg'),
      'Informe períodos de carência válidos.',
      true
    );
  }

  medicamentos.unshift(medicamento);

  salvarMedicamentos();
  listarMedicamentos();

  aviso(
    $('med-msg'),
    'Medicamento registrado com sucesso.'
  );

  limparFormularioMedicamento();
}

function limparFormularioMedicamento() {
  limparCampos([
    'med-animal',
    'med-nome',
    'med-finalidade',
    'med-dose',
    'med-via',
    'med-frequencia',
    'med-inicio',
    'med-fim',
    'med-carne',
    'med-leite',
    'med-veterinario',
    'med-responsavel',
    'med-obs'
  ]);
}

// ---------- Cálculo de carência ----------

function calcularCarencia(dataFinal, dias) {
  if (!dataFinal || dias == null) return null;

  const data = new Date(dataFinal + 'T00:00:00');

  data.setDate(data.getDate() + dias);

  return Number.isNaN(data.getTime())
    ? null
    : data;
}

function formatarCarencia(data) {
  return data
    ? data.toLocaleDateString('pt-BR')
    : 'Não definida';
}

function situacaoMedicamento(medicamento) {
  if (!medicamento.fim) {
    return 'Em tratamento';
  }

  const carne = calcularCarencia(
    medicamento.fim,
    medicamento.carenciaCarne
  );

  const leite = calcularCarencia(
    medicamento.fim,
    medicamento.carenciaLeite
  );

  const hoje = hojeLocal();

  if (
    (carne && carne >= hoje) ||
    (leite && leite >= hoje)
  ) {
    return 'Em carência';
  }

  if (!carne || !leite) {
    return 'Carência não definida';
  }

  return 'Períodos encerrados';
}

function listarMedicamentos() {
  const linhas = medicamentos.map((medicamento) => {
    const linha = document.createElement('tr');

    const carne = calcularCarencia(
      medicamento.fim,
      medicamento.carenciaCarne
    );

    const leite = calcularCarencia(
      medicamento.fim,
      medicamento.carenciaLeite
    );

    criarCelulas(linha, [
      nomeAnimal(medicamento.animalId),
      medicamento.nome,
      medicamento.dose,
      formatarData(medicamento.inicio),
      formatarData(medicamento.fim),
      formatarCarencia(carne),
      formatarCarencia(leite)
    ]);

    linha.insertCell().append(
      criarSituacao(situacaoMedicamento(medicamento))
    );

    linha.insertCell().append(
      criarBotaoRemover(medicamento.id)
    );

    return linha;
  });

  $('lista-medicamentos').replaceChildren(...linhas);

  $('med-vazio').classList.toggle(
    'hide', medicamentos.length > 0
  );
}

function removerMedicamento(evento) {
  if (!usuario) return;

  const id = confirmarRemocao(evento);

  if (id === null) return;

  medicamentos = medicamentos.filter(
    (m) => String(m.id) !== id
  );

  salvarMedicamentos();
  listarMedicamentos();
}

// ---------- Consultas veterinárias ----------

function abrirConsultas() {
  if (!usuario) return;

  mostrarPainelSaude('painel-consultas');

  atualizarSelectAnimais('con-animal');

  listarConsultas();
}

function adicionarConsulta() {
  if (!usuario) return;

  const animal = animalSelecionado('con-animal');

  const peso = valor('con-peso');
  const temperatura = valor('con-temperatura');

  const consulta = {
    id: Date.now(),
    animalId: animal?.id,
    veterinario: valor('con-veterinario'),
    crmv: valor('con-crmv'),
    data: valor('con-data'),
    motivo: valor('con-motivo'),
    tipo: valor('con-tipo'),
    peso: peso === '' ? null : Number(peso),
    temperatura: temperatura === '' ? null : Number(temperatura),
    avaliacao: valor('con-avaliacao'),
    diagnostico: valor('con-diagnostico'),
    prescricao: valor('con-prescricao'),
    recomendacoes: valor('con-recomendacoes'),
    retorno: valor('con-retorno'),
    observacoes: valor('con-obs')
  };

  if (
    !animal ||
    !consulta.veterinario ||
    !consulta.data ||
    !consulta.motivo ||
    !consulta.tipo
  ) {
    return aviso(
      $('con-msg'),
      'Preencha os campos obrigatórios.',
      true
    );
  }

  if (dataFutura(consulta.data)) {
    return aviso(
      $('con-msg'),
      'A consulta não pode estar no futuro.',
      true
    );
  }

  if (
    consulta.retorno &&
    consulta.retorno < consulta.data
  ) {
    return aviso(
      $('con-msg'),
      'O retorno não pode ser anterior à consulta.',
      true
    );
  }

  if (
    !$('con-peso').validity.valid ||
    (
      consulta.peso !== null &&
      (!Number.isFinite(consulta.peso) || consulta.peso <= 0)
    )
  ) {
    return aviso(
      $('con-msg'),
      'Informe um peso válido.',
      true
    );
  }

  if (
    !$('con-temperatura').validity.valid ||
    (
      consulta.temperatura !== null &&
      (
        !Number.isFinite(consulta.temperatura) ||
        consulta.temperatura <= 0
      )
    )
  ) {
    return aviso(
      $('con-msg'),
      'Informe uma temperatura válida.',
      true
    );
  }

  consultas.unshift(consulta);

  salvarConsultas();
  listarConsultas();

  aviso(
    $('con-msg'),
    'Consulta veterinária registrada com sucesso.'
  );

  limparFormularioConsulta();
}

function limparFormularioConsulta() {
  limparCampos([
    'con-animal',
    'con-veterinario',
    'con-crmv',
    'con-data',
    'con-motivo',
    'con-tipo',
    'con-peso',
    'con-temperatura',
    'con-avaliacao',
    'con-diagnostico',
    'con-prescricao',
    'con-recomendacoes',
    'con-retorno',
    'con-obs'
  ]);
}

function listarConsultas() {
  const linhas = consultas.map((consulta) => {
    const linha = document.createElement('tr');

    criarCelulas(linha, [
      nomeAnimal(consulta.animalId),
      consulta.veterinario,
      formatarData(consulta.data),
      consulta.tipo,
      consulta.motivo,
      formatarData(consulta.retorno)
    ]);

    linha.insertCell().append(
      criarBotaoRemover(consulta.id)
    );

    return linha;
  });

  $('lista-consultas').replaceChildren(...linhas);

  $('con-vazio').classList.toggle(
    'hide', consultas.length > 0
  );
}

function removerConsulta(evento) {
  if (!usuario) return;

  const id = confirmarRemocao(evento);

  if (id === null) return;

  consultas = consultas.filter(
    (c) => String(c.id) !== id
  );

  salvarConsultas();
  listarConsultas();
}

// ---------- Histórico individual de saúde ----------

function abrirHistorico() {
  if (!usuario) return;

  mostrarPainelSaude('painel-historico');

  atualizarSelectAnimais('hist-animal');

  $('hist-filtro').value = '';

  listarHistorico();
}

function listarHistorico() {
  if (!usuario) return;

  const animal = animalSelecionado('hist-animal');

  const filtro = $('hist-filtro').value;

  $('hist-lista').replaceChildren();

  if (!animal) {
    $('hist-dados').classList.add('hide');
    $('hist-vazio').classList.remove('hide');

    $('hist-vazio').textContent =
      'Selecione um animal para consultar seu histórico.';

    return;
  }

  $('hist-dados').classList.remove('hide');

  $('hist-nome').textContent = animal.nome;

  $('hist-ident').textContent =
    'Identificador: ' + animal.ident;

  $('hist-tipo').textContent =
    'Tipo: ' + animal.tipo;

  $('hist-sexo').textContent =
    'Sexo: ' + animal.sexo;

  $('hist-nasc').textContent =
    'Nascimento: ' + formatarNascimento(animal.nasc);

  const pertenceAoAnimal = (r) =>
    String(r.animalId) === String(animal.id);

  const vacinasAnimal = vacinas.filter(pertenceAoAnimal);

  const doencasAnimal = doencas.filter(pertenceAoAnimal);

  const medicamentosAnimal = medicamentos.filter(pertenceAoAnimal);

  const consultasAnimal = consultas.filter(pertenceAoAnimal);

  criarIndicadores('hist-stats', [
    ['Vacinas', vacinasAnimal.length],
    ['Doenças', doencasAnimal.length],
    ['Medicamentos', medicamentosAnimal.length],
    ['Consultas', consultasAnimal.length]
  ]);

  const registros = [

    ...vacinasAnimal.map((v) => ({
      tipo: 'vacina',
      categoria: 'Vacinação',
      titulo: v.nome,
      data: v.data,

      detalhes: [
        ['Dose', v.dose],
        ['Lote', v.lote],
        ['Próxima dose', formatarData(v.proxima)],
        ['Responsável', v.responsavel],
        ['Observações', v.observacoes]
      ]
    })),

    ...doencasAnimal.map((d) => ({
      tipo: 'doenca',
      categoria: 'Doença',
      titulo: d.nome,
      data: d.data,

      detalhes: [
        ['Gravidade', d.gravidade],
        ['Sintomas', d.sintomas],
        ['Diagnóstico', d.diagnostico],
        ['Situação', d.situacao],
        ['Recuperação', formatarData(d.recuperacao)],
        ['Tratamento', d.tratamento],
        ['Responsável', d.responsavel]
      ]
    })),

    ...medicamentosAnimal.map((m) => ({
      tipo: 'medicamento',
      categoria: 'Medicamento',
      titulo: m.nome,
      data: m.inicio,

      detalhes: [
        ['Finalidade', m.finalidade],
        ['Dose', m.dose],
        ['Via de administração', m.via],
        ['Frequência', m.frequencia],
        ['Última aplicação', formatarData(m.fim)],

        [
          'Carência para carne',
          formatarCarencia(
            calcularCarencia(m.fim, m.carenciaCarne)
          )
        ],

        [
          'Carência para leite',
          formatarCarencia(
            calcularCarencia(m.fim, m.carenciaLeite)
          )
        ],

        ['Situação', situacaoMedicamento(m)],
        ['Veterinário', m.veterinario],
        ['Responsável', m.responsavel],
        ['Observações', m.observacoes]
      ]
    })),

    ...consultasAnimal.map((c) => ({
      tipo: 'consulta',
      categoria: 'Consulta veterinária',
      titulo: c.motivo,
      data: c.data,

      detalhes: [
        ['Veterinário', c.veterinario],
        ['CRMV', c.crmv],
        ['Tipo de atendimento', c.tipo],
        ['Peso', c.peso == null ? '—' : `${c.peso} kg`],

        [
          'Temperatura',
          c.temperatura == null ? '—' : `${c.temperatura} °C`
        ],

        ['Avaliação clínica', c.avaliacao],
        ['Diagnóstico', c.diagnostico],
        ['Prescrição', c.prescricao],
        ['Recomendações', c.recomendacoes],
        ['Retorno', formatarData(c.retorno)],
        ['Observações', c.observacoes]
      ]
    }))

  ];

  const visiveis = registros
    .filter((r) => !filtro || r.tipo === filtro)
    .sort((a, b) =>
      (b.data || '').localeCompare(a.data || '')
    );

  $('hist-lista').replaceChildren(
    ...visiveis.map(criarRegistroHistorico)
  );

  $('hist-vazio').classList.toggle(
    'hide', visiveis.length > 0
  );

  $('hist-vazio').textContent =
    'Nenhum registro de saúde encontrado.';
}

function criarRegistroHistorico(registro) {
  const caixa = document.createElement('div');

  caixa.className =
    'hist-registro hist-' + registro.tipo;

  const cabecalho = document.createElement('div');
  cabecalho.className = 'hist-cabecalho';

  const categoria = document.createElement('span');
  categoria.className = 'hist-categoria';
  categoria.textContent = registro.categoria;

  const data = document.createElement('span');
  data.className = 'hist-data';
  data.textContent = formatarData(registro.data);

  cabecalho.append(categoria, data);

  const titulo = document.createElement('h3');
  titulo.textContent = registro.titulo;

  const detalhes = document.createElement('details');

  const resumo = document.createElement('summary');
  resumo.textContent = 'Ver detalhes';

  detalhes.append(resumo);

  registro.detalhes.forEach(([rotulo, valor]) => {
    const paragrafo = document.createElement('p');

    const destaque = document.createElement('strong');

    destaque.textContent = rotulo + ': ';

    paragrafo.append(
      destaque,
      document.createTextNode(
        valor == null || valor === '' ? '—' : String(valor)
      )
    );

    detalhes.append(paragrafo);
  });

  caixa.append(cabecalho, titulo, detalhes);

  return caixa;
}

function limparHistorico() {
  $('hist-animal').replaceChildren(
    new Option('Selecione um animal', '')
  );

  $('hist-filtro').value = '';

  $('hist-dados').classList.add('hide');

  [
    'hist-nome',
    'hist-ident',
    'hist-tipo',
    'hist-sexo',
    'hist-nasc'
  ].forEach((id) => ($(id).textContent = ''));

  $('hist-stats').replaceChildren();
  $('hist-lista').replaceChildren();

  $('hist-vazio').classList.remove('hide');

  $('hist-vazio').textContent =
    'Selecione um animal para consultar seu histórico.';
}



// Gráficos e Relatórios

function destruirGraficos() {
  Object.keys(graficos).forEach((id) => {
    graficos[id].destroy();

    delete graficos[id];
  });
}

// ---------- Filtrar registros por período ----------

function dentroDoPeriodo(data, dias) {
  if (!data) return false;

  const registro = new Date(data + 'T00:00:00');

  if (Number.isNaN(registro.getTime())) {
    return false;
  }

  const hoje = hojeLocal();

  if (registro > hoje) return false;

  if (!dias) return true;

  const inicio = new Date(hoje);

  inicio.setDate(inicio.getDate() - dias + 1);

  return registro >= inicio;
}

// ---------- Obter dados dos relatórios ----------

function obterDadosRelatorios() {
  const especie = $('rel-especie').value;

  const dias = Number($('rel-periodo').value);

  const animaisFiltrados = animais.filter(
    (a) => !especie || a.tipo === especie
  );

  const ids = new Set(
    animaisFiltrados.map((a) => String(a.id))
  );

  const filtrar = (registros, campoData) =>
    registros.filter(
      (r) =>
        ids.has(String(r.animalId)) &&
        dentroDoPeriodo(r[campoData], dias)
    );

  return {
    animais: animaisFiltrados,
    vacinas: filtrar(vacinas, 'data'),
    doencas: filtrar(doencas, 'data'),
    medicamentos: filtrar(medicamentos, 'inicio'),
    consultas: filtrar(consultas, 'data')
  };
}

// ---------- Atualizar indicadores numéricos ----------

function atualizarIndicadoresRelatorios(dados) {
  $('rel-total').textContent = dados.animais.length;

  $('rel-vacinas').textContent = dados.vacinas.length;

  $('rel-doencas').textContent = dados.doencas.length;

  $('rel-medicamentos').textContent =
    dados.medicamentos.length;

  $('rel-consultas').textContent =
    dados.consultas.length;
}

// ---------- Configuração geral dos gráficos ----------

function criarGrafico(id, tipo, rotulos, valores, cores, extras = {}) {

  if (graficos[id]) {
    graficos[id].destroy();
  }

  const canvas = $(id);

  const estilo = getComputedStyle(document.documentElement);

  const corTexto = estilo.getPropertyValue('--text').trim();
  const corLinha = estilo.getPropertyValue('--line').trim();
  const corCard = estilo.getPropertyValue('--card').trim();

  const circular = tipo === 'doughnut' || tipo === 'pie';

  const horizontal = extras.indexAxis === 'y';

  const semDados = !valores.some((n) => n > 0);

  // Calcular o total dos valores do gráfico.

  const total = valores.reduce((soma, valor) => soma + valor, 0);

  // Calcular a porcentagem de cada valor.

  function calcularPorcentagem(valor) {
    if (total === 0) return '0%';

    return (valor / total).toLocaleString('pt-BR', {
      style: 'percent',
      maximumFractionDigits: 1
    });
  }

  // Mensagem para gráficos sem registros.

  const mensagemVazia = {
    id: 'mensagemVazia',

    afterDraw(chart) {
      if (!semDados) return;

      const area = chart.chartArea;

      if (!area) return;

      const ctx = chart.ctx;

      ctx.save();

      ctx.fillStyle = corTexto;
      ctx.font = '14px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillText(
        'Sem registros',
        (area.left + area.right) / 2,
        (area.top + area.bottom) / 2
      );

      ctx.restore();
    }
  };

  // Total exibido no centro dos gráficos de rosca.

  const totalCentral = {
    id: 'totalCentral',

    afterDraw(chart) {
      if (!circular || semDados) return;

      const area = chart.chartArea;

      if (!area) return;

      const ctx = chart.ctx;

      const x = (area.left + area.right) / 2;
      const y = (area.top + area.bottom) / 2;

      ctx.save();

      ctx.fillStyle = corTexto;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = 'bold 28px system-ui';

      ctx.fillText(total, x, y - 8);

      ctx.font = '12px system-ui';

      ctx.fillText('Total', x, y + 15);

      ctx.restore();
    }
  };

  // Configurações gerais.

  const opcoes = {
    responsive: true,
    maintainAspectRatio: false,

    layout: {
      padding: 20
    },

    animation: {
      duration: 350
    },

    plugins: {

      legend: {
        display: circular && !semDados,
        position: 'bottom',

        labels: {
          color: corTexto,
          padding: 16,
          usePointStyle: true
        }
      },

      // Informações exibidas ao passar o mouse.

      tooltip: {
        enabled: !semDados,

        callbacks: {
          label(contexto) {

            const quantidade = contexto.raw;

            if (tipo === 'line' || id === 'grafico-ranking') {
              return `Quantidade: ${quantidade}`;
            }

            const porcentagem = calcularPorcentagem(quantidade);

            return `Quantidade: ${quantidade} (${porcentagem})`;
          }
        }
      },

      // Valores e porcentagens nos gráficos.

      datalabels: {

        display(contexto) {
          return !semDados &&
            contexto.dataset.data[contexto.dataIndex] > 0;
        },

        color: circular ? '#ffffff' : corTexto,

        backgroundColor: circular
          ? 'rgba(0, 0, 0, 0.45)'
          : 'transparent',

        borderRadius: 4,

        padding: 4,

        font: {
          weight: 'bold',
          size: 12
        },

        anchor: circular ? 'center' : 'end',

        align: circular
          ? 'center'
          : horizontal
            ? 'right'
            : 'top',

        offset: 4,

        formatter(valor) {

          if (valor === 0) return '';

          if (tipo === 'line' || id === 'grafico-ranking') {
            return valor;
          }

          const porcentagem = calcularPorcentagem(valor);

          if (circular) {
            return porcentagem;
          }

          return `${valor} (${porcentagem})`;
        }
      }
    }
  };

  // Configuração dos gráficos circulares.

  if (circular) {

    opcoes.cutout = '65%';

  } else {

    // Configuração dos eixos dos gráficos.

    opcoes.scales = {

      x: {
        display: !semDados,
        beginAtZero: horizontal,

        ...(horizontal ? { grace: '25%' } : {}),

        ticks: {
          color: corTexto,

          ...(horizontal ? { precision: 0 } : {})
        },

        grid: {
          color: corLinha,
          display: horizontal
        }
      },

      y: {
        display: !semDados,
        beginAtZero: !horizontal,

        ...(!horizontal ? { grace: '25%' } : {}),

        ticks: {
          color: corTexto,

          ...(!horizontal ? { precision: 0 } : {})
        },

        grid: {
          color: corLinha,
          display: !horizontal
        }
      }
    };
  }

  // Plugins utilizados pelo gráfico.

  const plugins = [
    mensagemVazia,
    totalCentral
  ];

  if (typeof ChartDataLabels !== 'undefined') {
    plugins.push(ChartDataLabels);
  }

  // Criar o gráfico.

  graficos[id] = new Chart(canvas, {

    type: tipo,

    data: {

      labels: rotulos,

      datasets: [{

        label: 'Quantidade',

        data: valores,

        backgroundColor: cores,

        borderColor: tipo === 'line'
          ? coresGraficos.verde
          : corCard,

        borderWidth: tipo === 'line' ? 3 : 2,

        borderRadius: tipo === 'bar' ? 6 : 0,

        tension: tipo === 'line' ? 0.3 : 0,

        fill: tipo === 'line',

        pointRadius: tipo === 'line' ? 4 : 0,

        pointHoverRadius: tipo === 'line' ? 6 : 0

      }]
    },

    options: {
      ...opcoes,
      ...extras
    },

    plugins: plugins

  });
}

// ---------- Gráfico de espécies ----------

function graficoEspecies(dados) {
  const caprinos = dados.animais.filter(
    (a) => a.tipo === 'Caprino'
  ).length;

  const ovinos = dados.animais.filter(
    (a) => a.tipo === 'Ovino'
  ).length;

  criarGrafico(
    'grafico-especies',
    'doughnut',
    ['Caprinos', 'Ovinos'],
    [caprinos, ovinos],
    [
      coresGraficos.verde,
      coresGraficos.verdeClaro
    ]
  );
}

// ---------- Gráfico de sexo ----------

function graficoSexo(dados) {
  const machos = dados.animais.filter(
    (a) => a.sexo === 'Macho'
  ).length;

  const femeas = dados.animais.filter(
    (a) => a.sexo === 'Fêmea'
  ).length;

  criarGrafico(
    'grafico-sexo',
    'bar',
    ['Machos', 'Fêmeas'],
    [machos, femeas],
    [
      coresGraficos.azul,
      coresGraficos.verde
    ]
  );
}

// ---------- Gráfico de faixa etária ----------

function graficoIdade(dados) {
  const faixas = [0, 0, 0, 0, 0];

  dados.animais.forEach((animal) => {
    const meses = calcularIdadeMeses(animal.nasc);

    if (meses === null) {
      faixas[4]++;
    } else if (meses < 12) {
      faixas[0]++;
    } else if (meses < 36) {
      faixas[1]++;
    } else if (meses < 72) {
      faixas[2]++;
    } else {
      faixas[3]++;
    }
  });

  criarGrafico(
    'grafico-idade',
    'bar',

    [
      'Menos de 1 ano',
      '1 a 2 anos',
      '3 a 5 anos',
      '6 anos ou mais',
      'Não informada'
    ],

    faixas,

    [
      coresGraficos.verdeClaro,
      coresGraficos.verde,
      coresGraficos.azul,
      coresGraficos.roxo,
      coresGraficos.cinza
    ]
  );
}

// ---------- Gráfico geral de saúde ----------

function graficoSaude(dados) {
  criarGrafico(
    'grafico-saude',
    'bar',

    [
      'Vacinas',
      'Doenças',
      'Medicamentos',
      'Consultas'
    ],

    [
      dados.vacinas.length,
      dados.doencas.length,
      dados.medicamentos.length,
      dados.consultas.length
    ],

    [
      coresGraficos.verde,
      coresGraficos.vermelho,
      coresGraficos.azul,
      coresGraficos.roxo
    ]
  );
}

// ---------- Gráfico da situação das doenças ----------

function graficoDoencas(dados) {
  const situacoes = [
    'Em observação',
    'Em tratamento',
    'Recuperado'
  ];

  const quantidades = situacoes.map(
    (situacao) =>
      dados.doencas.filter(
        (d) => d.situacao === situacao
      ).length
  );

  criarGrafico(
    'grafico-doencas',
    'doughnut',
    situacoes,
    quantidades,

    [
      coresGraficos.amarelo,
      coresGraficos.azul,
      coresGraficos.verde
    ]
  );
}

// ---------- Gráfico da situação dos tratamentos ----------

function graficoTratamentos(dados) {
  const situacoes = [
    'Em tratamento',
    'Em carência',
    'Períodos encerrados',
    'Carência não definida'
  ];

  const quantidades = situacoes.map(
    (situacao) =>
      dados.medicamentos.filter(
        (m) => situacaoMedicamento(m) === situacao
      ).length
  );

  criarGrafico(
    'grafico-tratamentos',
    'doughnut',
    situacoes,
    quantidades,

    [
      coresGraficos.azul,
      coresGraficos.laranja,
      coresGraficos.verde,
      coresGraficos.cinza
    ]
  );
}

// ---------- Doenças mais registradas ----------

function graficoRanking(dados) {
  const contagem = new Map();

  dados.doencas.forEach((doenca) => {
    const nome = doenca.nome.trim().toLocaleLowerCase('pt-BR');

    if (!nome) return;

    contagem.set(
      nome,
      (contagem.get(nome) || 0) + 1
    );
  });

  const ranking = [...contagem.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const nomes = ranking.map(([nome]) =>
    nome.charAt(0).toUpperCase() + nome.slice(1)
  );

  const quantidades = ranking.map(
    ([nome, quantidade]) => quantidade
  );

  criarGrafico(
    'grafico-ranking',
    'bar',
    nomes,
    quantidades,
    coresGraficos.vermelho,

    {
      indexAxis: 'y'
    }
  );
}

// ---------- Evolução mensal dos registros ----------

function graficoEvolucao(dados) {
  const meses = [];

  const hoje = new Date();

  // Gerar os últimos seis meses, incluindo o atual.

  for (let i = 5; i >= 0; i--) {
    const data = new Date(
      hoje.getFullYear(),
      hoje.getMonth() - i,
      1
    );

    const chave =
      data.getFullYear() +
      '-' +
      String(data.getMonth() + 1).padStart(2, '0');

    const rotulo = data.toLocaleDateString(
      'pt-BR',
      {
        month: 'short',
        year: '2-digit'
      }
    );

    meses.push({
      chave,
      rotulo,
      total: 0
    });
  }

  const registros = [
    ...dados.vacinas.map((v) => v.data),

    ...dados.doencas.map((d) => d.data),

    ...dados.medicamentos.map((m) => m.inicio),

    ...dados.consultas.map((c) => c.data)
  ];

  registros.forEach((data) => {
    if (!data) return;

    const mes = meses.find(
      (m) => m.chave === data.slice(0, 7)
    );

    if (mes) {
      mes.total++;
    }
  });

  criarGrafico(
    'grafico-evolucao',
    'line',

    meses.map((m) => m.rotulo),

    meses.map((m) => m.total),

    'rgba(63, 107, 58, 0.18)'
  );
}

// ---------- Atualizar todos os relatórios ----------

function atualizarRelatorios() {
  if (!usuario) return;

  const dados = obterDadosRelatorios();

  atualizarIndicadoresRelatorios(dados);

  destruirGraficos();

  if (typeof Chart === 'undefined') {
    return aviso(
      $('rel-msg'),
      'Não foi possível carregar os gráficos. Verifique sua conexão com a internet.',
      true
    );
  }

  graficoEspecies(dados);

  graficoSexo(dados);

  graficoIdade(dados);

  graficoSaude(dados);

  graficoDoencas(dados);

  graficoTratamentos(dados);

  graficoRanking(dados);

  graficoEvolucao(dados);

  aviso(
    $('rel-msg'),
    'Relatórios atualizados.'
  );
}

// ---------- Limpar relatórios ----------

function limparRelatorios() {
  destruirGraficos();

  $('rel-especie').value = '';
  $('rel-periodo').value = '0';

  [
    'rel-total',
    'rel-vacinas',
    'rel-doencas',
    'rel-medicamentos',
    'rel-consultas'
  ].forEach((id) => {
    $(id).textContent = '0';
  });

  aviso($('rel-msg'), '');
}

// ---------- Eventos de autenticação ----------

$('t-entrar').onclick = () => trocarModo('entrar');

$('t-criar').onclick = () => trocarModo('criar');

$('troca').onclick = () =>
  trocarModo(modo === 'entrar' ? 'criar' : 'entrar');

$('senha').oninput = forcaSenha;

$('ver').onclick = () => {
  const mostrar = $('senha').type === 'password';

  $('senha').type = $('senha2').type =
    mostrar ? 'text' : 'password';

  $('ver').textContent =
    mostrar ? 'Ocultar' : 'Mostrar';
};

$('auth-ok').onclick = enviarAuth;

['usuario', 'senha', 'senha2'].forEach((id) => {
  $(id).onkeydown = (evento) => {
    if (evento.key === 'Enter') {
      enviarAuth();
    }
  };
});

// ---------- Saída da conta ----------

$('sair').onclick = () => {
  localStorage.removeItem('sessao');

  usuario = null;

  animais = [];
  vacinas = [];
  doencas = [];
  medicamentos = [];
  consultas = [];

  mostrarPainelSaude(null);

  limparCampos(['nome', 'ident', 'nasc']);

  $('tipo').selectedIndex = 0;
  $('sexo').selectedIndex = 0;

  $('busca').value = '';
  $('filtro').value = '';

  aviso($('msg'), '');

  // Limpar formulários de saúde.

  [
    'painel-vacinas',
    'painel-doencas',
    'painel-medicamentos',
    'painel-consultas'
  ].forEach((id) => {
    $(id)
      .querySelectorAll('input, select, textarea')
      .forEach((campo) => {
        campo.value = '';
      });
  });

  [
    'vac-animal',
    'doe-animal',
    'med-animal',
    'con-animal'
  ].forEach((id) => {
    $(id).replaceChildren(
      new Option('Selecione um animal', '')
    );
  });

  $('doe-gravidade').value = 'Não avaliada';
  $('doe-situacao').value = 'Em observação';

  [
    'vac-msg',
    'doe-msg',
    'med-msg',
    'con-msg'
  ].forEach((id) => aviso($(id), ''));

  listarVacinas();
  listarDoencas();
  listarMedicamentos();
  listarConsultas();

  limparHistorico();
  limparRelatorios();

  location.hash = '#registro';

  mostrarTela();
  listar();
};

// ---------- Eventos dos animais ----------

$('add').onclick = adicionarAnimal;

$('lista').onclick = removerAnimal;

$('busca').oninput = listar;

$('filtro').onchange = listar;

// ---------- Eventos de vacinas ----------

$('btn-vacinas').onclick = abrirVacinas;

$('add-vacina').onclick = adicionarVacina;

$('lista-vacinas').onclick = removerVacina;

// ---------- Eventos de doenças ----------

$('btn-doencas').onclick = abrirDoencas;

$('add-doenca').onclick = adicionarDoenca;

$('lista-doencas').onclick = removerDoenca;

// ---------- Eventos de medicamentos ----------

$('btn-medicamentos').onclick = abrirMedicamentos;

$('add-medicamento').onclick = adicionarMedicamento;

$('lista-medicamentos').onclick = removerMedicamento;

// ---------- Eventos de consultas ----------

$('btn-consultas').onclick = abrirConsultas;

$('add-consulta').onclick = adicionarConsulta;

$('lista-consultas').onclick = removerConsulta;

// ---------- Eventos do histórico ----------

$('btn-historico').onclick = abrirHistorico;

$('hist-animal').onchange = listarHistorico;

$('hist-filtro').onchange = listarHistorico;

// ---------- Eventos dos relatórios ----------

$('rel-atualizar').onclick = atualizarRelatorios;

$('rel-especie').onchange = atualizarRelatorios;

$('rel-periodo').onchange = atualizarRelatorios;

// Atualizar as cores caso o tema do sistema seja alterado.

window.matchMedia('(prefers-color-scheme: dark)')
  .addEventListener('change', () => {
    if (usuario && location.hash === '#relatorios') {
      atualizarRelatorios();
    }
  });

// ---------- Inicialização ----------

window.onhashchange = mostrarTela;

mostrarTela();

listar();