/* creador-zoom.js · v107
 * Zoom solo sobre el personaje del creador (no sobre toda la pantalla):
 * botones + / − / ⟲, pellizco con dos dedos, rueda del mouse y arrastre para moverlo.
 */
(() => {
  const cv = document.getElementById("preview"),
    view = document.querySelector(".view");
  if (!cv || !view) return;
  let z = 1,
    x = 0,
    y = 0;
  cv.style.touchAction = "none";
  cv.style.transformOrigin = "50% 50%";
  cv.style.transition = "transform .08s linear";
  const aplicar = () => {
    z = Math.max(1, Math.min(4, z));
    if (z === 1) {
      x = 0;
      y = 0;
    }
    const R = cv.getBoundingClientRect(),
      w = R.width / z,
      h = R.height / z,
      mx = (w * (z - 1)) / 2,
      my = (h * (z - 1)) / 2;
    x = Math.max(-mx, Math.min(mx, x));
    y = Math.max(-my, Math.min(my, y));
    cv.style.transform = "translate(" + x + "px," + y + "px) scale(" + z + ")";
  };
  // botones
  const css = document.createElement("style");
  css.textContent =
    ".view{position:relative}.czoom{position:absolute;right:8px;bottom:8px;z-index:3;display:flex;flex-direction:column;gap:6px}" +
    ".czoom button{width:38px;height:38px;border-radius:50%;border:2px solid #c9a24b;background:rgba(20,15,22,.85);color:#ffe9b0;font:700 20px sans-serif;padding:0;cursor:pointer}";
  document.head.append(css);
  const box = document.createElement("div");
  box.className = "czoom";
  const btn = (t, tit, fn) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t;
    b.title = tit;
    b.setAttribute("aria-label", tit);
    b.onclick = fn;
    box.append(b);
  };
  btn("+", "Acercar", () => {
    z *= 1.35;
    aplicar();
  });
  btn("−", "Alejar", () => {
    z /= 1.35;
    aplicar();
  });
  btn("⟲", "Ver entero", () => {
    z = 1;
    aplicar();
  });
  view.append(box);
  // rueda
  cv.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      z *= e.deltaY < 0 ? 1.12 : 1 / 1.12;
      aplicar();
    },
    { passive: false },
  );
  // dedos: uno arrastra, dos pellizcan
  const P = new Map();
  let pin = null,
    last = null;
  cv.addEventListener("pointerdown", (e) => {
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (P.size === 2) {
      const [a, b] = [...P.values()];
      pin = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z };
    } else last = { x: e.clientX, y: e.clientY };
  });
  cv.addEventListener("pointermove", (e) => {
    if (!P.has(e.pointerId)) return;
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size >= 2 && pin) {
      const [a, b] = [...P.values()];
      z = (pin.z * Math.hypot(a.x - b.x, a.y - b.y)) / pin.d;
      aplicar();
      return;
    }
    if (last && z > 1) {
      x += e.clientX - last.x;
      y += e.clientY - last.y;
      aplicar();
    }
    last = { x: e.clientX, y: e.clientY };
  });
  const fin = (e) => {
    P.delete(e.pointerId);
    if (P.size < 2) pin = null;
    if (!P.size) last = null;
  };
  cv.addEventListener("pointerup", fin);
  cv.addEventListener("pointercancel", fin);
  cv.addEventListener("dblclick", () => {
    z = z > 1 ? 1 : 2;
    aplicar();
  });
  addEventListener("resize", aplicar);
})();
