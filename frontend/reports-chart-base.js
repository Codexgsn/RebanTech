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

