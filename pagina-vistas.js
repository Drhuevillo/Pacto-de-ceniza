/* ===========================================================================
 * pagina-vistas.js · Alterna entre Creador y Juego (showGame / showCreator / showTitle) y
 * escucha los mensajes de los iframes: CUSTOM_CHARACTER_READY (creador → juego) y
 * PACTO_NEW (juego → creador).
 * =========================================================================== */

const cr = document.getElementById("creator"),
  gm = document.getElementById("game");
const skipOn = () => {
  try {
    localStorage.setItem("pacto_skip_title", "1");
  } catch (_) {}
};
function showGame() {
  cr.style.display = "none";
  gm.style.display = "block";
  document.body.classList.add("nohdr");
}
function showCreator() {
  gm.style.display = "none";
  cr.style.display = "block";
  document.body.classList.remove("nohdr");
  document.getElementById("back").style.display = "";
  document.getElementById("play").style.display = "";
}
function showTitle() {
  try {
    localStorage.removeItem("pacto_skip_title");
  } catch (_) {}
  gm.contentWindow.location.reload();
  showGame();
}
window.addEventListener("message", (e) => {
  if (e.source === cr.contentWindow && e.data && e.data.type === "CUSTOM_CHARACTER_READY") {
    try {
      localStorage.setItem("custom_tactical_character", JSON.stringify(e.data.character));
    } catch (_) {
      // v102: si no entra (memoria llena), se guarda sin las variantes de Petra ni los efectos
      try {
        const c = Object.assign({}, e.data.character, { pngPetras: null, pngFx: null });
        localStorage.setItem("custom_tactical_character", JSON.stringify(c));
      } catch (__) {}
    }
    skipOn();
    gm.contentWindow.location.reload();
    showGame();
  } else if (e.source === gm.contentWindow && e.data && e.data.type === "PACTO_NEW") {
    showCreator();
  }
});
document.getElementById("back").textContent = "← Inicio";
document.getElementById("back").onclick = showTitle;
document.getElementById("play").onclick = () => {
  if (localStorage.getItem("custom_tactical_character")) {
    skipOn();
    gm.contentWindow.location.reload();
    showGame();
  } else alert("Primero crea y confirma tu personaje.");
};
window.addEventListener("load", function () {
  if (window.__ldLoaded) window.__ldLoaded();
});
if (document.readyState === "complete" && window.__ldLoaded) window.__ldLoaded();
showGame();
