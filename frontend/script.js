(function () {
  var KEY = "rebanho_v1",
    animais = [];
  function load() {
    try {
      var r = localStorage.getItem(KEY);
      if (r) {
        var a = JSON.parse(r);
        if (Array.isArray(a)) animais = a;
      }
    } catch (e) {}
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(animais));
    } catch (e) {}
  }
  function $(id) {
    return document.getElementById(id);
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function say(t, err) {
    var m = $("msg");
    m.textContent = t;
    m.className = "msg" + (err ? " err" : "");
  }

  function fmtNasc(n) {
    if (!n) return "—";
    var p = String(n).split("-");
    if (p.length !== 3) return "—";
    var d = new Date(+p[0], +p[1] - 1, +p[2]),
      h = new Date();
    var m =
      (h.getFullYear() - d.getFullYear()) * 12 + h.getMonth() - d.getMonth();
    if (h.getDate() < d.getDate()) m--;
    if (m < 0) m = 0;
    var a = Math.floor(m / 12),
      r = m % 12;
    var idade =
      m < 12
        ? m + (m === 1 ? " mês" : " meses")
        : a +
          (a === 1 ? " ano" : " anos") +
          (r ? " e " + r + (r === 1 ? " mês" : " meses") : "");
    return p[2] + "/" + p[1] + "/" + p[0] + " (" + idade + ")";
  }
  function render() {
    var q = $("busca").value.trim().toLowerCase(),
      f = $("filtro").value;
    var vis = animais.filter(function (a) {
      return (
        (!f || a.tipo === f) &&
        (!q ||
          a.nome.toLowerCase().indexOf(q) > -1 ||
          a.ident.toLowerCase().indexOf(q) > -1)
      );
    });
    $("lista").innerHTML = vis
      .map(function (a) {
        return (
          "<tr><td>" +
          esc(a.nome) +
          "</td><td>" +
          esc(a.ident) +
          "</td><td>" +
          a.tipo +
          "</td><td>" +
          a.sexo +
          "</td><td>" +
          esc(fmtNasc(a.nasc)) +
          '</td><td><button class="ghost" data-id="' +
          a.id +
          '">Remover</button></td></tr>'
        );
      })
      .join("");
    $("vazio").className = "empty" + (vis.length ? " hide" : "");
    var c = animais.filter(function (a) {
        return a.tipo === "Caprino";
      }).length,
      o = animais.length - c;
    var m = animais.filter(function (a) {
      return a.sexo === "Macho";
    }).length;
    $("stats").innerHTML =
      '<div class="stat"><b>' +
      animais.length +
      '</b>Total</div><div class="stat"><b>' +
      c +
      '</b>Caprinos</div><div class="stat"><b>' +
      o +
      '</b>Ovinos</div><div class="stat"><b>' +
      m +
      '</b>Machos</div><div class="stat"><b>' +
      (animais.length - m) +
      "</b>Fêmeas</div>";
  }

  $("add").onclick = function () {
    var nome = $("nome").value.trim(),
      ident = $("ident").value.trim();
    if (!nome || !ident) {
      say("Preencha o nome e o identificador.", true);
      return;
    }
    var nasc = $("nasc").value;
    var hj = new Date(),
      hs =
        hj.getFullYear() +
        "-" +
        ("0" + (hj.getMonth() + 1)).slice(-2) +
        "-" +
        ("0" + hj.getDate()).slice(-2);
    if (nasc && nasc > hs) {
      say("A data de nascimento não pode ser no futuro.", true);
      return;
    }
    var dup = animais.some(function (a) {
      return a.ident.toLowerCase() === ident.toLowerCase();
    });
    if (dup) {
      say("Já existe um animal com esse identificador.", true);
      return;
    }
    animais.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      nome: nome,
      ident: ident,
      tipo: $("tipo").value,
      sexo: $("sexo").value,
      nasc: nasc,
    });
    save();
    render();
    say("Animal “" + nome + "” adicionado.");
    $("nome").value = "";
    $("ident").value = "";
    $("nasc").value = "";
    $("nome").focus();
  };
  $("lista").onclick = function (e) {
    var id = e.target.getAttribute && e.target.getAttribute("data-id");
    if (!id) return;
    if (e.target.getAttribute("data-c") !== "1") {
      e.target.setAttribute("data-c", "1");
      e.target.textContent = "Confirmar?";
      return;
    }
    animais = animais.filter(function (a) {
      return a.id !== id;
    });
    save();
    render();
    say("Animal removido.");
  };
  $("busca").oninput = render;
  $("filtro").onchange = render;

  function route() {
    var h = (location.hash || "#registro").slice(1);
    if (h !== "informacoes") h = "registro";
    $("v-registro").className = h === "registro" ? "" : "hide";
    $("v-informacoes").className = h === "informacoes" ? "" : "hide";
    $("n-registro").className = h === "registro" ? "on" : "";
    $("n-informacoes").className = h === "informacoes" ? "on" : "";
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  load();
  render();
  route();
})();
