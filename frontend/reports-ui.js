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

