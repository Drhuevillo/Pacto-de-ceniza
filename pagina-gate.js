/* ===========================================================================
 * pagina-gate.js · Age Gate (+18) y elección de modo SFW/NSFW. Guarda pacto_age y pacto_mode.
 * El botón ⚙ del juego pide reabrirlo con el mensaje PACTO_CONTENT.
 * =========================================================================== */

(function () {
  const mem = {};
  const gs = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {
      if (v === undefined) return mem[k];
      mem[k] = v;
    }
  };
  const G = document.getElementById("gate");
  const SH =
      '<svg width="38" height="42" viewBox="0 0 38 42" shape-rendering="crispEdges"><path d="M19 2L4 7v14c0 10 7 16 15 19 8-3 15-9 15-19V7z" fill="#3b73d6" stroke="#0b1230" stroke-width="3"/><path d="M19 6L8 10v11c0 7 5 12 11 15z" fill="#6fa0f5"/><rect x="17" y="11" width="5" height="13" fill="#fff"/><rect x="17" y="27" width="5" height="5" fill="#fff"/></svg>',
    WA =
      '<svg width="62" height="56" viewBox="0 0 62 56" shape-rendering="crispEdges"><path d="M31 3L2 53h58z" fill="#f2b445" stroke="#7a4a10" stroke-width="4" stroke-linejoin="round"/><rect x="28" y="20" width="6" height="18" fill="#2b1b08"/><rect x="28" y="42" width="6" height="6" fill="#2b1b08"/></svg>';
  function close() {
    G.style.display = "none";
    G.innerHTML = "";
  }
  function age() {
    G.innerHTML =
      '<div class="gw"><div class="gban">' +
      SH +
      '<span>Age Gate</span></div><div class="gpan"><div style="margin-top:8px">' +
      WA +
      '</div><h2>¿Eres mayor de 18 años?</h2><p>El Pacto de Ceniza es un juego para mayores de 18 años, también en su versión suave.</p><button class="gbtn ok" id="gYes" type="button">✔ Soy mayor de 18</button><button class="gbtn no" id="gNo" type="button">✚ Soy menor de 18</button><small>Al continuar confirmas que tienes 18 años o más.</small></div></div>';
    G.style.display = "flex";
    document.getElementById("gYes").onclick = () => {
      gs("pacto_age", "adult");
      mode(false);
    };
    document.getElementById("gNo").onclick = () => {
      // v106: todo el juego es +18; a los menores no se los deja entrar (no se guarda nada)
      G.innerHTML =
        '<div class="gw"><div class="gban">' +
        SH +
        '<span>Solo +18</span></div><div class="gpan"><div style="margin-top:8px">' +
        WA +
        '</div><h2>Este juego es para mayores de 18 años</h2><p>No puedes jugarlo. Gracias por tu honestidad.</p></div></div>';
      G.style.display = "flex";
    };
  }
  function mode(canClose) {
    const minor = gs("pacto_age") === "minor";
    G.innerHTML =
      '<div class="gw wide"><div class="gban">' +
      SH +
      '<span>Elige tu modo de juego</span></div><div class="gsub">Selecciona la experiencia que prefieres jugar</div><div class="gcards"><div class="gcard"><div class="grib">SFW - Versión suave</div><div class="gicons">🛡📷💬</div><ul><li>Diálogos suaves</li><li>Sprites censurados</li><li>Sin escenas íntimas</li><li>Para mostrar en directo</li></ul><button class="gbtn" id="gS" type="button">Seleccionar SFW</button></div><div class="gcard pk"><div class="grib">NSFW - Solo +18</div><div class="gicons">❤🔒</div><ul><li>Diálogos completos</li><li>Sprites completos</li><li>Escenas íntimas</li><li>Mecánicas desbloqueadas</li></ul><button class="gbtn pk" id="gN" type="button"' +
      (minor ? " disabled" : "") +
      ">" +
      (minor ? "Requiere +18" : "Seleccionar NSFW") +
      '</button></div></div><div class="gsub" style="font-size:13px">Puedes cambiar el modo en Ajustes &gt; Contenido (botón ⚙).</div>' +
      (canClose
        ? '<button class="gbtn no" id="gX" type="button" style="justify-self:center;width:auto;padding:8px 26px">Cerrar</button>'
        : "") +
      "</div>";
    G.style.display = "flex";
    document.getElementById("gS").onclick = () => {
      gs("pacto_mode", "sfw");
      close();
    };
    const n = document.getElementById("gN");
    if (!minor)
      n.onclick = () => {
        gs("pacto_mode", "nsfw");
        close();
      };
    const x = document.getElementById("gX");
    if (x) x.onclick = close;
  }
  window.pactoContent = () => mode(true);
  addEventListener("message", (e) => {
    if (e.data && e.data.type === "PACTO_CONTENT") mode(true);
  });
  if (!gs("pacto_age") || gs("pacto_age") === "minor" || !gs("pacto_mode")) age();
})();
