/* ============================================================================
 * juego-27-sonido.js · v107 · Música y efectos generados con código (Web Audio)
 * No usa archivos: todo se sintetiza en el navegador, así que no pesa ni trae
 * problemas de derechos. Estilo: fantasía oscura épica (tambores, cuerdas, coro).
 *
 * Pistas por zona: menu, mina, combate, jefe, pueblo, escena.
 * Efectos: golpe, magia, paso, curar, clic.
 * Volúmenes en OPC.musica / OPC.efectos / OPC.mudo (menú Aa y botón 🔇).
 * ============================================================================ */
const SND = { ctx: null, master: null, mus: null, sfx: null, pista: null, capas: {}, paso: 0, t: 0, timer: null };

function sonidoIniciar() {
  if (SND.ctx) {
    if (SND.ctx.state === "suspended") SND.ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const c = (SND.ctx = new AC());
  SND.master = c.createGain();
  // compresor suave para que los tambores no saturen
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  SND.master.connect(comp).connect(c.destination);
  SND.mus = c.createGain();
  SND.sfx = c.createGain();
  SND.mus.connect(SND.master);
  SND.sfx.connect(SND.master);
  // reverb sintética (sala de piedra)
  SND.rev = c.createConvolver();
  SND.rev.buffer = impulso(c, 2.6, 2.2);
  SND.revG = c.createGain();
  SND.revG.gain.value = 0.32;
  SND.rev.connect(SND.revG).connect(SND.mus);
  sonidoAplicar();
  SND.t = c.currentTime + 0.1;
  SND.timer = setInterval(programar, 90);
  setInterval(zonaActual, 800);
  zonaActual();
}
function impulso(c, seg, caida) {
  const n = Math.floor(c.sampleRate * seg),
    b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, caida);
  }
  return b;
}
function sonidoAplicar() {
  if (!SND.ctx) return;
  const t = SND.ctx.currentTime,
    m = OPC.mudo ? 0 : 1;
  SND.mus.gain.setTargetAtTime(1.7 * (OPC.musica ?? 0.6) * m, t, 0.1);
  SND.sfx.gain.setTargetAtTime(0.9 * (OPC.efectos ?? 0.8) * m, t, 0.05);
  const b = document.getElementById("muteBtn");
  if (b) b.textContent = OPC.mudo ? "🔇" : "🔊";
}
// el navegador no deja sonar nada hasta el primer toque
["pointerdown", "keydown", "touchstart"].forEach((ev) => addEventListener(ev, sonidoIniciar, { once: false, passive: true }));

/* ---------- notas y timbres ---------- */
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// cuerdas: dos sierras desafinadas por un pasabajos, ataque lento
function cuerda(dest, t, midi, dur, vol, brillo) {
  const c = SND.ctx,
    g = c.createGain(),
    f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = brillo || 900;
  f.Q.value = 0.7;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(0.5, dur * 0.35));
  g.gain.setValueAtTime(vol, t + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
  for (const d of [-7, 6]) {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = hz(midi);
    o.detune.value = d;
    o.connect(f);
    o.start(t);
    o.stop(t + dur + 0.7);
  }
  f.connect(g);
  g.connect(dest);
  g.connect(SND.rev);
}
// coro: senos con vibrato por un filtro de formante "a"
function coro(dest, t, midi, dur, vol) {
  const c = SND.ctx,
    g = c.createGain(),
    f1 = c.createBiquadFilter(),
    f2 = c.createBiquadFilter();
  f1.type = "bandpass";
  f1.frequency.value = 750;
  f1.Q.value = 3;
  f2.type = "bandpass";
  f2.frequency.value = 1150;
  f2.Q.value = 4;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.9);
  g.gain.setValueAtTime(vol, t + dur * 0.75);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.2);
  const lfo = c.createOscillator(),
    lg = c.createGain();
  lfo.frequency.value = 5;
  lg.gain.value = 6;
  lfo.connect(lg);
  for (const d of [-9, 0, 8]) {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = hz(midi);
    o.detune.value = d;
    lg.connect(o.detune);
    o.connect(f1);
    o.connect(f2);
    o.start(t);
    o.stop(t + dur + 1.3);
  }
  lfo.start(t);
  lfo.stop(t + dur + 1.3);
  f1.connect(g);
  f2.connect(g);
  g.connect(dest);
  g.connect(SND.rev);
}
// tambor grave (taiko): seno que cae + golpe de ruido
function tambor(dest, t, vol, grave) {
  const c = SND.ctx,
    o = c.createOscillator(),
    g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(grave ? 90 : 140, t);
  o.frequency.exponentialRampToValueAtTime(grave ? 38 : 60, t + 0.35);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  o.connect(g);
  g.connect(dest);
  g.connect(SND.rev);
  o.start(t);
  o.stop(t + 0.6);
  ruido(dest, t, 0.06, vol * 0.35, 1400, "lowpass");
}
function ruido(dest, t, dur, vol, fq, tipo) {
  const c = SND.ctx,
    n = Math.floor(c.sampleRate * dur),
    b = c.createBuffer(1, n, c.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(),
    f = c.createBiquadFilter(),
    g = c.createGain();
  s.buffer = b;
  f.type = tipo || "lowpass";
  f.frequency.value = fq || 2000;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(dest);
  s.start(t);
}
// laúd: triángulo con caída rápida (para el pueblo)
function laud(dest, t, midi, vol) {
  const c = SND.ctx,
    o = c.createOscillator(),
    o2 = c.createOscillator(),
    g = c.createGain(),
    f = c.createBiquadFilter();
  o.type = "triangle";
  o2.type = "sawtooth";
  o.frequency.value = o2.frequency.value = hz(midi);
  f.type = "lowpass";
  f.frequency.setValueAtTime(2400, t);
  f.frequency.exponentialRampToValueAtTime(500, t + 0.5);
  const g2 = c.createGain();
  g2.gain.value = 0.25;
  o2.connect(g2).connect(f);
  o.connect(f);
  f.connect(g);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
  g.connect(dest);
  g.connect(SND.rev);
  o.start(t);
  o2.start(t);
  o.stop(t + 1.2);
  o2.stop(t + 1.2);
}

/* ---------- pistas ----------
 * Cada pista: tempo, compases de 16 pasos, acordes (nota base MIDI por compás)
 * y una función que, para cada paso, decide qué tocar. */
const ESC_MENOR = [0, 2, 3, 5, 7, 8, 10];
const PISTAS = {
  menu: {
    bpm: 62,
    acordes: [50, 46, 48, 45], // Re menor, Si♭, Do, La
    paso(dest, t, i, raiz, dur16) {
      if (i === 0) {
        cuerda(dest, t, raiz - 12, dur16 * 16, 0.06, 600);
        cuerda(dest, t, raiz + 3, dur16 * 16, 0.035, 900);
        cuerda(dest, t, raiz + 7, dur16 * 16, 0.035, 900);
        coro(dest, t, raiz + 12, dur16 * 16, 0.02);
      }
      if (i === 0 || i === 10) tambor(dest, t, 0.22, true);
    },
  },
  escena: {
    bpm: 56,
    acordes: [50, 53, 46, 48],
    paso(dest, t, i, raiz, dur16) {
      if (i === 0) {
        cuerda(dest, t, raiz - 12, dur16 * 16, 0.07, 500);
        cuerda(dest, t, raiz + 3, dur16 * 16, 0.045, 800);
        coro(dest, t, raiz + 7, dur16 * 16, 0.022);
      }
    },
  },
  mina: {
    bpm: 84,
    acordes: [45, 45, 41, 43], // La menor, Fa, Sol
    paso(dest, t, i, raiz, dur16) {
      if (i === 0) {
        cuerda(dest, t, raiz - 12, dur16 * 16, 0.05, 500);
        coro(dest, t, raiz + 12, dur16 * 16, 0.012);
      }
      // ostinato de cuerdas graves en corcheas
      if (i % 2 === 0) cuerda(dest, t, raiz + (i % 8 === 6 ? 3 : 0), dur16 * 1.6, 0.03, 1300);
      if (i === 0 || i === 8) tambor(dest, t, 0.32, true);
      if (i === 12 || i === 14) tambor(dest, t, 0.16, false);
    },
  },
  combate: {
    bpm: 100,
    acordes: [50, 46, 48, 45],
    paso(dest, t, i, raiz, dur16) {
      if (i === 0) {
        cuerda(dest, t, raiz - 12, dur16 * 16, 0.05, 700);
        cuerda(dest, t, raiz + 7, dur16 * 16, 0.025, 1100);
        coro(dest, t, raiz + 15, dur16 * 16, 0.013);
      }
      if (i % 2 === 0) cuerda(dest, t, raiz + [0, 0, 3, 0, 7, 0, 3, 5][i / 2], dur16 * 1.5, 0.028, 1600);
      if ([0, 6, 8, 11].includes(i)) tambor(dest, t, 0.34, true);
      if ([4, 12, 14].includes(i)) tambor(dest, t, 0.17, false);
    },
  },
  jefe: {
    bpm: 108,
    acordes: [40, 41, 40, 38], // Mi frigio: Mi, Fa, Mi, Re
    paso(dest, t, i, raiz, dur16) {
      if (i === 0) {
        cuerda(dest, t, raiz - 12, dur16 * 16, 0.06, 600);
        cuerda(dest, t, raiz, dur16 * 16, 0.04, 900);
        coro(dest, t, raiz + 12, dur16 * 16, 0.02);
        coro(dest, t, raiz + 15, dur16 * 16, 0.016);
      }
      // golpes de metal (acordes cortos y brillantes)
      if (i === 0 || i === 3 || i === 6) cuerda(dest, t, raiz + 12, dur16 * 1.2, 0.045, 2600);
      if (i % 2 === 0) tambor(dest, t, i % 4 === 0 ? 0.4 : 0.22, i % 4 === 0);
      if (i === 14 || i === 15) tambor(dest, t, 0.2, false);
    },
  },
  pueblo: {
    bpm: 76,
    acordes: [50, 53, 48, 45], // Re dórico, cálido pero gris
    paso(dest, t, i, raiz, dur16) {
      if (i === 0) {
        cuerda(dest, t, raiz - 12, dur16 * 16, 0.035, 500);
        cuerda(dest, t, raiz + 4 - (raiz === 50 || raiz === 45 ? 1 : 0), dur16 * 16, 0.02, 800);
      }
      const arp = [0, 7, 12, 7, 3, 7, 12, 15];
      if (i % 2 === 0) laud(dest, t, raiz + arp[i / 2] - (arp[i / 2] === 3 && (raiz === 53 || raiz === 48) ? -1 : 0), 0.085);
      if (i === 0) tambor(dest, t, 0.1, true);
    },
  },
};

function cambiarPista(nombre) {
  if (!SND.ctx || SND.pista === nombre) return;
  const c = SND.ctx,
    t = c.currentTime;
  // apaga la capa anterior de a poco
  if (SND.pista && SND.capas[SND.pista]) {
    const g = SND.capas[SND.pista];
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(0, t, 0.6);
    const viejo = SND.pista;
    setTimeout(() => {
      if (SND.capas[viejo] && SND.pista !== viejo) {
        SND.capas[viejo].disconnect();
        delete SND.capas[viejo];
      }
    }, 4000);
  }
  const g = c.createGain();
  g.gain.value = 0;
  g.gain.setTargetAtTime(1, t, 0.8);
  g.connect(SND.mus);
  SND.capas[nombre] = g;
  SND.pista = nombre;
  SND.paso = 0;
  SND.compas = 0;
  SND.t = Math.max(SND.t, t + 0.05);
}
function programar() {
  const c = SND.ctx;
  if (!c || !SND.pista) return;
  const P = PISTAS[SND.pista],
    dest = SND.capas[SND.pista];
  if (!P || !dest) return;
  const d16 = 60 / P.bpm / 4;
  while (SND.t < c.currentTime + 0.35) {
    const raiz = P.acordes[SND.compas % P.acordes.length];
    try {
      P.paso(dest, SND.t, SND.paso, raiz, d16);
    } catch (e) {}
    SND.t += d16;
    SND.paso++;
    if (SND.paso >= 16) {
      SND.paso = 0;
      SND.compas++;
    }
  }
}
function zonaActual() {
  let z;
  if (document.getElementById("vn")) z = "escena";
  else if (typeof SAFE !== "undefined" && SAFE) z = "pueblo";
  else if (document.getElementById("title") || document.getElementById("gate")) z = "menu";
  else if (typeof jefeVivo === "function" && jefeVivo()) z = "jefe";
  else if (typeof HIST !== "undefined" && (HIST.fase === "mina" || HIST.fase === "nuevo")) z = "mina";
  else z = "combate";
  cambiarPista(z);
}

/* ---------- efectos ---------- */
function sfx(tipo, retraso) {
  if (!SND.ctx || OPC.mudo) return;
  const c = SND.ctx,
    t = c.currentTime + (retraso || 0),
    d = SND.sfx;
  if (tipo === "golpe") {
    ruido(d, t, 0.12, 0.5, 900, "lowpass");
    const o = c.createOscillator(),
      g = c.createGain();
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.15);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g).connect(d);
    o.start(t);
    o.stop(t + 0.22);
    ruido(d, t + 0.01, 0.05, 0.25, 3500, "highpass"); // filo metálico
  } else if (tipo === "magia") {
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(300, t);
    o.frequency.exponentialRampToValueAtTime(1400, t + 0.35);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g).connect(d);
    o.start(t);
    o.stop(t + 0.65);
    for (let k = 0; k < 4; k++) {
      const s = c.createOscillator(),
        sg = c.createGain();
      s.frequency.value = 1800 + k * 470;
      sg.gain.setValueAtTime(0.06, t + 0.1 + k * 0.06);
      sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.4 + k * 0.06);
      s.connect(sg).connect(d);
      s.start(t + 0.1 + k * 0.06);
      s.stop(t + 0.45 + k * 0.06);
    }
    ruido(d, t + 0.3, 0.3, 0.18, 1200, "bandpass");
  } else if (tipo === "curar") {
    for (const [k, m] of [[0, 72], [0.08, 76], [0.16, 79], [0.24, 84]]) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = "sine";
      o.frequency.value = hz(m);
      g.gain.setValueAtTime(0.0001, t + k);
      g.gain.linearRampToValueAtTime(0.12, t + k + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + k + 0.7);
      o.connect(g).connect(d);
      o.start(t + k);
      o.stop(t + k + 0.75);
    }
  } else if (tipo === "paso") {
    ruido(d, t, 0.05, 0.12, 600 + Math.random() * 300, "lowpass");
  } else if (tipo === "clic") {
    ruido(d, t, 0.025, 0.08, 2500, "bandpass");
  }
}
// golpes y magia al atacar
{
  const _st = window.strike;
  window.strike = function (a, b) {
    try {
      const mag = a && (a.kind === "magia" || a.healer || (a.elems && a.elems.length) || a.img === "h7");
      if (a && b && a.team === b.team && a.healer) sfx("curar", 0.2);
      else sfx(mag ? "magia" : "golpe", mag ? 0.15 : 0.32);
    } catch (e) {}
    return _st.apply(this, arguments);
  };
}
{
  const _ha = window.healAnim;
  if (typeof _ha === "function")
    window.healAnim = function () {
      sfx("curar", 0.15);
      return _ha.apply(this, arguments);
    };
}
// pasos al moverse
{
  const _mv = window.moveU;
  window.moveU = function (u, path) {
    try {
      const n = Math.min(8, (path && path.length) || 0);
      for (let i = 0; i < n; i++) sfx("paso", i * 0.17);
    } catch (e) {}
    return _mv.apply(this, arguments);
  };
}
// clic suave en los botones
addEventListener(
  "click",
  (e) => {
    if (e.target && e.target.closest && e.target.closest("button")) sfx("clic");
  },
  true,
);

/* ---------- botón de silencio en la barra de arriba ---------- */
function botonMudo() {
  const xb = document.getElementById("hudxb");
  if (!xb || document.getElementById("muteBtn")) return;
  const b = document.createElement("button");
  b.id = "muteBtn";
  b.title = "Silenciar / activar sonido";
  b.setAttribute("aria-label", "Silenciar o activar el sonido");
  b.textContent = OPC.mudo ? "🔇" : "🔊";
  b.style.cssText = "padding:2px 7px;font-size:15px";
  b.onclick = () => {
    sonidoIniciar();
    OPC.mudo = !OPC.mudo;
    if (typeof opcGuardar === "function") opcGuardar();
    sonidoAplicar();
  };
  xb.prepend(b);
}
setInterval(botonMudo, 1000);
