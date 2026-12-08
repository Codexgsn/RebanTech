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

  const pesosAnimal = pesos.filter(pertenceAoAnimal);

  const variacoesPeso = calcularVariacoesPeso();

  criarIndicadores('hist-stats', [
    ['Vacinas', vacinasAnimal.length],
    ['Doenças', doencasAnimal.length],
    ['Medicamentos', medicamentosAnimal.length],
    ['Consultas', consultasAnimal.length],
    ['Pesagens', pesosAnimal.length]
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
    })),

    ...pesosAnimal.map((p) => ({
      tipo: 'peso',
      categoria: 'Pesagem',
      titulo: formatarPeso(p.peso) + ' kg',
      data: p.data,

      detalhes: [
        [
          'Variação desde a pesagem anterior',
          formatarVariacaoPeso(variacoesPeso.get(p.id))
        ],

        [
          'Ganho médio diário',
          formatarGmd(variacoesPeso.get(p.id))
        ],

        ['Observações', p.observacoes]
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



