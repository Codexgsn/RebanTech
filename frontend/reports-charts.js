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

