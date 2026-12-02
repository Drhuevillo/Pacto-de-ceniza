/* ===========================================================================
 * pagina-carga.js · Pantalla de carga: precarga las imágenes de lista-assets.js, muestra
 * el progreso y avisa si falta algún archivo de la carpeta assets.
 * =========================================================================== */

(function () {
  var ASSETS = window.__ASSETS || []; // lista generada en lista-assets.js
  var tips = [
    "Las imágenes se guardan en tu navegador: la próxima vez carga más rápido.",
    "Espera a que llegue al 100 % antes de tocar nada.",
    "Tus partidas se guardan en este dispositivo.",
    "Hay que cuidar a las bestias de la Domadora.",
  ];
  var FAIL = [];
  var bar,
    txt,
    go,
    done = 0,
    total = ASSETS.length,
    loaded = false,
    fin = false,
    t0 = Date.now();
  function el(i) {
    return document.getElementById(i);
  }
  function pct() {
    var a = total ? done / total : 1;
    return Math.min(100, Math.round(a * 90 + (loaded ? 10 : 0)));
  }
  function upd() {
    bar = bar || el("ldBar");
    txt = txt || el("ldTxt");
    if (!bar) return;
    var p = pct();
    bar.style.width = p + "%";
    txt.textContent =
      "Cargando… " + p + "%  ·  " + tips[Math.floor((Date.now() - t0) / 5000) % tips.length];
    if (!fin && p >= 100) {
      if (FAIL.length) {
        txt.textContent =
          "Faltan " +
          FAIL.length +
          " archivos en la carpeta assets: " +
          FAIL.slice(0, 6)
            .map(function (x) {
              return x.replace("assets/", "");
            })
            .join(", ");
        go = go || el("ldGo");
        if (go) {
          go.style.display = "inline-block";
          go.onclick = finish;
        }
      } else finish();
    }
  }
  function finish() {
    fin = true;
    var l = el("loading");
    if (!l) return;
    l.classList.add("out");
    setTimeout(function () {
      l.style.display = "none";
    }, 600);
  }
  window.__ldLoaded = function () {
    loaded = true;
    upd();
  };
  var i = 0,
    act = 0;
  function next() {
    while (act < 6 && i < ASSETS.length) {
      (function (u) {
        act++;
        var im = new Image();
        var f = function () {
          act--;
          done++;
          upd();
          next();
        };
        im.onload = f;
        im.onerror = function () {
          var r = new Image();
          r.onload = f;
          r.onerror = function () {
            FAIL.push(u);
            f();
          };
          r.src = u + "?r=" + Date.now();
        };
        im.src = u;
      })(ASSETS[i++]);
    }
  }
  next();
  setInterval(upd, 500);
  setTimeout(function () {
    go = el("ldGo");
    if (go && !fin) {
      go.style.display = "inline-block";
      go.onclick = finish;
    }
  }, 30000);
})();
