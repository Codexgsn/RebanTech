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

