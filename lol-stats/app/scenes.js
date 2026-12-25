// Transiciones de campeones ligadas al scroll. Solo decoración: no leen datos ni cambian nada de la página.
// Cada escena es un hueco en el documento (el marcador) y una capa fija que se dibuja según lo que se ha bajado.
// El scroll es siempre el del navegador: la capa no captura clics ni rueda.
// En modo tranquilo (o con «reducir movimiento») cada escena es una ilustración quieta dentro de la página: se dibuja una vez y no tapa nada.
// Las ilustraciones (public/escenas) salen de los splashes oficiales de Riot, separadas en fondo, personaje, brillos y primer plano.
import { useEffect, useRef, useState } from 'react';
import { useCalm } from './prefs';

const START = 0.8; // empieza cuando el final de lo anterior ya ha subido hasta el 80 % de la pantalla (los datos se han podido leer)
const END = 0.3; //   termina cuando el título siguiente llega al 30 %
const FAST = 7; //     px/ms: en saltos largos (menú, tecla Fin) la escena no se enseña
const REHEARSE = [0.34, 0.31, 0.1, 0.16, 0.5, 0.7, 0.78, 0.84]; // momentos que se ensayan antes de enseñar la escena, primero los más costosos
const DEG = 180 / Math.PI;

const clamp = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);
const seg = (p, a, b) => clamp((p - a) / (b - a));
const out = (t) => 1 - (1 - t) ** 3;
const io = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a, b, t) => a + (b - a) * t;
const f1 = (n) => n.toFixed(1), f3 = (n) => n.toFixed(3);
const set = (el, transform, opacity) => { if (!el) return; if (transform != null) el.style.transform = transform; if (opacity != null) el.style.opacity = f3(opacity); };
const box = (el, x, y, w, h) => { if (el) Object.assign(el.style, { left: `${f1(x)}px`, top: `${f1(y)}px`, width: `${f1(w)}px`, height: `${f1(h)}px` }); };

/* ---------- Ratón compartido: posición, velocidad y presencia (en táctil no hay y la mirada se mueve sola) ---------- */
const mouse = { x: 0, y: 0, vx: 0, vy: 0, on: 0, seen: false, t: 0 };
let watchers = 0;
const onMove = (e) => {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  const dt = Math.max(8, e.timeStamp - mouse.t);
  if (mouse.seen && dt < 120) { mouse.vx = mix(mouse.vx, (e.clientX - mouse.x) / dt, 0.5); mouse.vy = mix(mouse.vy, (e.clientY - mouse.y) / dt, 0.5); }
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = e.timeStamp; mouse.seen = true;
};
const onLeave = () => { mouse.seen = false; };
const watch = () => { if (!watchers++) { window.addEventListener('pointermove', onMove, { passive: true }); document.documentElement.addEventListener('pointerleave', onLeave); } };
const unwatch = () => { if (!--watchers) { window.removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('pointerleave', onLeave); } };

function useScrub(paint, layout, still) {
  const mark = useRef(null), stage = useRef(null), fn = useRef(null), again = useRef(null);
  const [near, setNear] = useState(false); // las ilustraciones solo se descargan al acercarse
  const [lite, setLite] = useState(false); // variante ligera para pantallas pequeñas de poca densidad o equipos con poca memoria
  const calm = useCalm();
  fn.current = { paint, layout };
  useEffect(() => {
    const m = mark.current, s = stage.current;
    if (navigator.connection?.saveData) { m.style.display = 'none'; return undefined; } // ahorro de datos: ni ilustraciones ni hueco
    if (calm) {
      const g = { mx: 0, my: 0, t: 5200, dt: 16, fresh: true };
      const draw = () => {
        g.W = s.clientWidth; g.H = s.clientHeight; g.tall = g.W < g.H;
        if (!g.W || !g.H) return;
        mouse.on = 0; mouse.seen = false;
        fn.current.layout(g);
        setLite(g.k * (window.devicePixelRatio || 1) < 1.05 || navigator.deviceMemory < 4);
        fn.current.paint(still, g);
      };
      const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eye.disconnect(); setNear(true); } }, { rootMargin: '150% 0px' });
      eye.observe(m);
      const ro = new ResizeObserver(draw); ro.observe(s);
      again.current = draw;
      return () => { eye.disconnect(); ro.disconnect(); };
    }
    const g = { fresh: true, W: 0, H: 0, mx: 0, my: 0, t: 0, dt: 16 };
    let raf = 0, cur = null, last = 0, lastTop = null, close = false, on = false, ready = false, timer = 0, moved = 0;
    // Ensayo: la primera vez que se dibuja cada capa la tarjeta gráfica tiene que preparar sus efectos y se para un instante.
    // Se hace antes de llegar, casi transparente y solo con la página quieta; si vuelve a moverse, se deja para la siguiente pausa.
    const curtain = () => { clearTimeout(timer); timer = 0; if (!on) { s.style.visibility = 'hidden'; } s.style.opacity = ''; };
    const rehearse = (i = 0) => {
      clearTimeout(timer); timer = 0;
      if (ready || on || !close) return;
      const still = performance.now() - moved > 140 && !document.hidden;
      const art = [...s.querySelectorAll('img')];
      if (!still || !g.W || !art.length || !art.every((n) => n.complete)) { curtain(); timer = setTimeout(rehearse, 160, i); return; }
      if (i === REHEARSE.length) { ready = true; curtain(); return; }
      s.style.opacity = '.004'; s.style.visibility = 'visible';
      g.t = performance.now(); g.dt = 16;
      fn.current.paint(REHEARSE[i], g);
      timer = setTimeout(rehearse, 34, i + 1);
    };
    const tick = (t) => {
      raf = 0;
      const vh = g.H || window.innerHeight;
      const r = m.getBoundingClientRect();
      const target = r.height ? clamp((START * vh - r.top) / (r.height + vh * (START - END))) : 0;
      const dt = last ? Math.min(64, Math.max(4, t - last)) : 16;
      const fast = lastTop != null && Math.abs(r.top - lastTop) / dt > FAST;
      cur = cur == null || fast ? target : cur + (target - cur) * (1 - Math.exp(-dt / 70)); // seguimiento suave
      if (Math.abs(target - cur) < 0.0008) cur = target;
      const show = cur > 0 && cur < 1 && !fast;
      if (show !== on) { on = show; if (timer) { clearTimeout(timer); timer = 0; } s.style.opacity = ''; s.style.visibility = show ? 'visible' : 'hidden'; s.classList.toggle('on', show); }
      if (show) {
        // mirada: sigue al ratón con inercia; sin ratón, deriva despacio
        const k = 1 - Math.exp(-dt / 160), idle = !mouse.seen;
        g.mx += ((idle ? Math.sin(t / 2300) * 0.45 : (mouse.x / g.W) * 2 - 1) - g.mx) * k;
        g.my += ((idle ? Math.cos(t / 2900) * 0.35 : (mouse.y / vh) * 2 - 1) - g.my) * k;
        mouse.on += ((mouse.seen ? 1 : 0) - mouse.on) * k;
        const cool = Math.exp(-dt / 110); mouse.vx *= cool; mouse.vy *= cool;
        g.t = t; g.dt = dt;
        fn.current.paint(cur, g);
        g.fresh = false;
      }
      if (show || cur !== target || fast) { last = t; lastTop = r.top; raf = requestAnimationFrame(tick); } else { last = 0; lastTop = null; } // viva mientras se ve; parada en cuanto sale
    };
    const ask = () => { if (!raf && close) raf = requestAnimationFrame(tick); };
    const onScroll = () => { moved = performance.now(); ask(); if (!on && close && !ready && !timer) timer = setTimeout(rehearse, 160); };
    const size = () => {
      g.W = s.clientWidth || window.innerWidth; g.H = s.clientHeight || window.innerHeight; g.tall = g.W < g.H;
      fn.current.layout(g);
      setLite(g.k * (window.devicePixelRatio || 1) < 1.05 || navigator.deviceMemory < 4);
      ask();
    };
    const eye = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === close) return;
      close = e.isIntersecting;
      if (close) { watch(); setNear(true); ask(); timer = setTimeout(rehearse, 200); } else { unwatch(); on = false; curtain(); s.classList.remove('on'); cur = null; }
    }, { rootMargin: '220% 0px' });
    eye.observe(m);
    size();
    again.current = size;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', size);
    return () => { eye.disconnect(); if (close) unwatch(); clearTimeout(timer); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', size); if (raf) cancelAnimationFrame(raf); s.style.opacity = ''; s.style.visibility = ''; s.classList.remove('on'); };
  }, [calm, still]);
  useEffect(() => { again.current?.(); }, [near]); // las imágenes acaban de montarse: se colocan
  return { mark, stage, near, src: (n, both = true) => `/escenas/${n}${lite && both ? '-m' : ''}.webp` };
}

const useParts = () => { const el = useRef({}); return [el.current, (k) => (n) => { el.current[k] = n; }]; };

/* ---------- Partículas: flotan en tres profundidades y se apartan del ratón ---------- */
const rnd = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }; // reparto fijo: servidor y navegador pintan lo mismo
const swarm = (n, make) => Array.from({ length: n }, (_, i) => ({ u: rnd(i, 1), v: rnd(i, 2), z: rnd(i, 3), a: rnd(i, 4) * 360, s: rnd(i, 5), px: 0, py: 0, dx: 0, dy: 0, ...make(i) }));

function drift(list, el, key, g, p, flow) {
  const few = g.W < 860 ? 0.5 : 1, R = 190, dt = g.dt / 16.7;
  for (let i = 0; i < list.length; i++) {
    const q = list[i], n = el[key + i];
    if (!n) continue;
    if (i >= list.length * few) { if (!q.off) { q.off = true; n.style.opacity = 0; } continue; }
    if (q.off) { q.off = false; n.style.opacity = ''; }
    if (q.x == null || g.fresh) { q.x = q.u * g.W; q.y = q.v * g.H; }
    const w = flow(q, g), depth = 0.5 + q.z;
    // empuje del ratón: hacia fuera, arrastre de su velocidad y un poco de remolino
    if (mouse.on > 0.05) {
      const ex = q.x + q.px - mouse.x, ey = q.y + q.py - mouse.y, d = Math.hypot(ex, ey) || 1;
      if (d < R) { const k = (1 - d / R) ** 2 * mouse.on * depth * dt, sp = Math.min(3, Math.hypot(mouse.vx, mouse.vy)); q.dx += ((ex / d) * (0.55 + sp * 0.7) + mouse.vx * 0.9 - (ey / d) * sp * 0.5) * k; q.dy += ((ey / d) * (0.55 + sp * 0.7) + mouse.vy * 0.9 + (ex / d) * sp * 0.5) * k; }
    }
    const calm = Math.exp(-g.dt / 620); q.dx *= calm; q.dy *= calm;
    q.x += (w[0] * depth + q.dx * 2.2) * dt; q.y += (w[1] * depth + q.dy * 2.2) * dt;
    q.a += (q.spin * (1 + Math.hypot(q.dx, q.dy) * 2.6) + q.dx * 1.5) * dt;
    const pad = 70;
    if (q.x < -pad) q.x += g.W + 2 * pad; else if (q.x > g.W + pad) q.x -= g.W + 2 * pad;
    if (q.y < -pad) q.y += g.H + 2 * pad; else if (q.y > g.H + pad) q.y -= g.H + 2 * pad;
    q.px = -g.mx * 26 * q.z * q.z; q.py = -g.my * 18 * q.z * q.z - (p - 0.5) * g.H * 0.22 * q.z; // paralaje: lo cercano se mueve más
    n.style.transform = `translate3d(${f1(q.x + q.px)}px,${f1(q.y + q.py)}px,0) ${q.turn(q, g)}`;
  }
}
const Bits = ({ list, k, keep }) => list.map((q, i) => <b key={k + i} className={`bit ${q.c}`} ref={keep(k + i)} style={{ width: q.w, height: q.h, margin: `${-q.h / 2}px 0 0 ${-q.w / 2}px` }} />);

// cercanía del ratón a un punto: 0 lejos, 1 encima
const close = (x, y, r) => mouse.on * Math.exp(-((mouse.x - x) ** 2 + (mouse.y - y) ** 2) / (2 * r * r));

/* ---------- Tahm Kench: sale del río y se come la sección ---------- */
// Coordenadas de su ilustración: 1480 × 717
const TK = { w: 1480, h: 717, face: [838, 330], mouth: [806, 432], eye1: [664, 207], eye2: [1008, 291] };
const FLIES = swarm(26, (i) => { const big = i % 7 === 0, r = big ? 26 : 5 + rnd(i, 6) * 9; return { c: i % 3 ? (big ? 'fly far' : 'fly') : 'fly gold', w: r, h: r, spin: 0, turn: (q, g) => `scale(${f3(0.8 + 0.3 * Math.sin(g.t / 500 + q.s * 9))})` }; });
const BUBBLES = swarm(22, (i) => { const r = 7 + rnd(i, 7) ** 2 * 34; return { c: 'bub', w: r, h: r, spin: 0, turn: (q, g) => `scale(${f3(1 + 0.05 * Math.sin(g.t / 260 + q.s * 20))},${f3(1 - 0.05 * Math.sin(g.t / 260 + q.s * 20))})` }; });
const DROPS = Array.from({ length: 16 }, (_, i) => [(i / 15 - 0.5) * 1.9 + rnd(i, 8) * 0.12, 0.5 + rnd(i, 9) * 0.6, 4 + rnd(i, 10) ** 2 * 11]);

export function Devour() {
  const [e, keep] = useParts();
  const layout = (g) => {
    const { W, H, tall } = g, k = g.k = tall ? Math.min(W / 560, H / 1050) : 0.58 * (W / 1440) + 0.56 * (H / 900);
    g.ax = W * (tall ? 0.5 : 0.53); g.ay = H * (tall ? 0.47 : 0.5); g.sea = H * (tall ? 0.74 : 0.8); g.wa = W <= 860 ? 760 : 1200; g.wc = W <= 860 ? 1100 : 1700;
    const at = (n, x, y, w, h) => box(e[n], x * k, y * k, w * k, h * k);
    box(e.who, g.ax - TK.face[0] * k, g.ay - TK.face[1] * k, TK.w * k, TK.h * k);
    if (e.who) e.who.style.transformOrigin = `${f1(TK.mouth[0] * k)}px ${f1(TK.mouth[1] * k)}px`;
    at('halo', -200, -200, 1880, 1117); at('body', 0, 0, TK.w, TK.h); at('head', 0, 0, TK.w, TK.h); at('jaw', 590, 280, 470, 310); at('arm', 740, 440, 520, 277);
    at('throat', 640, 330, 380, 210); at('eye1', 610, 120, 110, 170); at('eye2', 940, 220, 140, 140); at('lum1', 514, 57, 300, 300); at('lum2', 838, 121, 340, 340); at('shade', 380, 60, 960, 700);
    const bw = Math.max(W * 1.16, H * 1.16 * (TK.w / TK.h)); box(e.bg, tall ? -bw * 0.12 : (W - bw) * 0.3, H * -0.07, bw, bw * (TK.h / TK.w));
    if (e.sea) e.sea.style.top = `${f1(g.sea)}px`;
    if (e.glass) { box(e.glass, g.ax - TK.face[0] * k, 0, TK.w * k, TK.h * k * 0.62); }
  };
  const { mark, stage, near, src } = useScrub((p, g) => {
    const { W, H, t, mx, my, k } = g;
    const flood = out(seg(p, 0, 0.17)), rise = out(seg(p, 0.09, 0.42)), bite = seg(p, 0.55, 0.755), open = 1 - (1 - seg(p, 0.765, 1)) ** 1.7;
    const lunge = bite ** 2.4, jaw = io(seg(p, 0.47, 0.7)), gone = seg(p, 0.7, 0.755);
    const breath = Math.sin(t / 900), sway = Math.sin(t / 1700);
    const live = p < 0.765 ? 1 : 0;
    set(e.world, null, live);
    if (live) {
      set(e.back, `translate3d(${f1(-mx * 10)}px,${f1((0.5 - p) * H * 0.07 - my * 7)}px,0) scale(${f3(1 + lunge * 0.35)})`, seg(p, 0.03, 0.2));
      set(e.fog1, `translate3d(${f1(-mx * 18)}px,${f1((0.4 - p) * H * 0.12)}px,0)`, seg(p, 0.05, 0.22));
      // Emerge: sube, crece y se endereza hacia la cámara; después se abalanza con la boca por delante
      const s = mix(0.76, 1, rise) * (1 + 0.05 * seg(p, 0.42, 0.56)) * (1 + 3.1 * lunge);
      const mxs = (TK.mouth[0] - TK.face[0]) * k + g.ax, mys = (TK.mouth[1] - TK.face[1]) * k + g.ay;
      const x = -mx * 16 * (1 - lunge) + (W / 2 - mxs) * lunge, y = (1 - rise) * H * 0.74 + (breath * 3.5 - my * 9) * (1 - lunge) + (H * 0.5 - mys) * lunge;
      set(e.who, `translate3d(${f1(x)}px,${f1(y)}px,0) rotateX(${f1((1 - rise) * -24 + my * -2.2 * (1 - lunge))}deg) rotateY(${f1(mx * 4.5 * (1 - lunge))}deg) rotate(${f1(sway * 0.5 * (1 - lunge))}deg) scale(${f3(s)})`);
      set(e.halo, `translate3d(${f1(mx * 14)}px,${f1(my * 9)}px,0) scale(${f3(1.02 + 0.015 * breath)})`, 0.5 + 0.1 * breath);
      set(e.shade, `translate3d(${f1(mx * 22)}px,${f1(26 + my * 10)}px,0)`);
      set(e.jaw, `scale(${f3(1 + 0.03 * jaw)},${f3(1 + 0.012 * breath + 0.62 * jaw)})`);
      set(e.throat, `scale(${f3(1 + 0.2 * jaw)},${f3(0.7 + 0.9 * jaw)})`, jaw * 0.96);
      set(e.arm, `translate3d(${f1(-mx * 7 * k)}px,${f1((-my * 4 + breath * 2.2) * k + jaw * 26 * k)}px,0) scale(${f3(1 + 0.035 * rise + 0.05 * jaw)})`);
      // Ojos: buscan al ratón y se encienden cuando se acerca
      if (g.fresh) e.q1 = e.q2 = 0;
      const look = seg(p, 0.24, 0.4) * (1 - seg(p, 0.7, 0.76));
      [['1', TK.eye1], ['2', TK.eye2]].forEach(([n, c], i) => {
        const ex = g.ax + x + (c[0] - TK.face[0]) * k, ey = g.ay + y + (c[1] - TK.face[1]) * k, q = close(ex, ey, 170 * Math.max(0.7, k)), pulse = 0.5 + 0.5 * Math.sin(t / 620 + i * 0.5);
        const tx = mouse.seen ? clamp(((mouse.x - ex) / W) * 1.6 + 0.5) * 2 - 1 : mx, ty = mouse.seen ? clamp(((mouse.y - ey) / H) * 1.6 + 0.5) * 2 - 1 : my;
        e[`q${n}`] = mix(e[`q${n}`] || 0, q, 0.12); const h = e[`q${n}`];
        set(e[`eye${n}`], `translate3d(${f1(tx * (i ? 4.2 : 2) * k)}px,${f1(ty * 3 * k)}px,0) scale(${f3(1 + 0.05 * h)})`, look * (0.62 + 0.2 * pulse + 0.3 * h));
        set(e[`lum${n}`], `translate3d(${f1(tx * 9 * k)}px,${f1(ty * 7 * k)}px,0) scale(${f3(0.7 + 0.1 * pulse + 0.35 * h)})`, look * (0.24 + 0.14 * pulse + 0.3 * h));
      });
      // Agua: sube primero, se abomba cuando sale y salpica
      const swell = Math.sin(Math.PI * seg(p, 0.1, 0.44));
      set(e.sea, `translate3d(0,${f1((1 - flood) * (H - g.sea + 90) + lunge * H * 0.4)}px,0)`);
      set(e.w1, `translate3d(${f1(-((t / 48) % g.wa) - mx * 8)}px,${f1(Math.sin(t / 1100) * 4 - swell * 8)}px,0)`);
      set(e.w2, `translate3d(${f1(((t / 30) % 900) - 900 - mx * 18)}px,${f1(Math.sin(t / 900 + 1) * 5 - swell * 5)}px,0)`, 0.8 + 0.2 * breath);
      set(e.w3, `translate3d(${f1(-((t / 19) % g.wc) - mx * 40)}px,${f1(Math.sin(t / 760 + 2) * 7 + p * 14)}px,0)`);
      set(e.glass, `translate3d(${f1(x * 0.6)}px,${f1((1 - rise) * H * 0.3)}px,0) scaleY(${f3(-1 - 0.04 * breath)})`, 0.5 * rise);
      set(e.foam, `translate3d(${f1(x)}px,0,0) scale(${f3(0.55 + 0.6 * rise)},${f3(0.6 + 0.9 * swell)})`, 0.3 * rise + 0.7 * swell);
      const sp = seg(p, 0.13, 0.36);
      DROPS.forEach(([a, v, r], i) => { const q = clamp((sp - (i % 4) * 0.05) / 0.82), up = 4 * q * (1 - q) * v; set(e[`d${i}`], `translate3d(${f1(g.ax + a * W * (g.tall ? 0.42 : 0.3) * (0.55 + 0.6 * q))}px,${f1(g.sea - up * H * 0.46 + 12)}px,0) scale(${f3(1.1 - 0.5 * q)},${f3(1.1 + (0.5 - q) * 0.7)})`, q > 0 && q < 1 ? Math.min(1, q * 9, (1 - q) * 5) : 0); });
      set(e.fog2, `translate3d(${f1(-mx * 46)}px,${f1((0.45 - p) * H * 0.22)}px,0) scale(${f3(1 + lunge)})`, seg(p, 0.02, 0.18) * (1 - seg(p, 0.5, 0.62)));
      set(e.flies, null, seg(p, 0.12, 0.3) * (1 - gone));
      drift(FLIES, e, 'f', g, p, (q) => [Math.sin(t / 1400 + q.s * 12) * 0.5, -0.22 + Math.cos(t / 1700 + q.s * 9) * 0.3]);
      drift(BUBBLES, e, 'b', g, p, (q) => [Math.sin(t / 420 + q.s * 30) * 0.45, -0.75 - q.s * 0.9]);
    }
    set(e.vig, `scale(${f3(1.5 - 0.42 * seg(p, 0.1, 0.5) - 0.3 * bite ** 2)})`, live * seg(p, 0.02, 0.24));
    // Traga la pantalla: negro completo y, desde dentro, abre la boca
    set(e.gut, null, p < 0.765 ? gone : 1 - seg(p, 0.77, 0.81));
    const shut = p >= 0.765;
    set(e.top, `translate3d(${f1(-mx * 12)}px,${mix(17, -112, open).toFixed(2)}%,0) scale(${f3(1.04 + 0.22 * open)})`, shut ? 1 : 0);
    set(e.low, `translate3d(${f1(mx * 12)}px,${mix(-17, 112, open).toFixed(2)}%,0) scale(${f3(-1.04 - 0.22 * open)})`, shut ? 1 : 0);
  }, layout, 0.5);
  const img = (k, n, both) => near && <img ref={keep(k)} src={src(n, both)} alt="" decoding="async" draggable="false" />;
  return (
    <div className="scene sc-devour" ref={mark} aria-hidden="true">
      <div className="stage" ref={stage} data-near={near || undefined}>
        <div className="full" ref={keep('world')}>
          <div className="full tk-back" ref={keep('back')}>{img('bg', 'tahm-fondo', false)}</div>
          <i className="fog slow tk-f1" ref={keep('fog1')}><u /></i>
          <div className="full tk-3d">
            <div className="who" ref={keep('who')}>
              {img('halo', 'tahm-halo', false)}
              <i className="tk-shade" ref={keep('shade')} />
              {img('body', 'tahm')}
              {img('jaw', 'tahm-boca')}
              <i className="throat" ref={keep('throat')} />
              {img('head', 'tahm-cabeza')}
              <i className="lum tk" ref={keep('lum1')} /><i className="lum tk" ref={keep('lum2')} />
              {img('eye1', 'tahm-ojo1', false)}{img('eye2', 'tahm-ojo2', false)}
              {img('arm', 'tahm-mano')}
            </div>
          </div>
          <div className="sea" ref={keep('sea')}>
            <i className="wave a" ref={keep('w1')} />
            <div className="deep">{img('glass', 'tahm-reflejo', false)}</div>
            <i className="foam" ref={keep('foam')} />
            <i className="ring r1" /><i className="ring r2" /><i className="ring r3" />
            <i className="wave b" ref={keep('w2')} />
            <i className="wave c" ref={keep('w3')} />
          </div>
          {DROPS.map(([, , r], i) => <b key={i} className="drop" ref={keep(`d${i}`)} style={{ width: r, height: r * 1.7 }} />)}
          <i className="fog tk-f2" ref={keep('fog2')}><u /></i>
          <div className="full" ref={keep('flies')}><Bits list={BUBBLES} k="b" keep={keep} /><Bits list={FLIES} k="f" keep={keep} /></div>
        </div>
        <i className="vig" ref={keep('vig')} />
        <i className="gut" ref={keep('gut')} />
        {/* encías y dientes vistos desde dentro: lo último antes de que abra la boca y aparezca la sección siguiente */}
        <div className="maw" ref={keep('top')} />
        <div className="maw low" ref={keep('low')} />
      </div>
    </div>
  );
}

/* ---------- Yone y Yasuo: un tajo parte la pantalla ---------- */
// Coordenadas de sus ilustraciones: Yone 1700 × 1130, Yasuo 1586 × 1180
const YO = { w: 1700, h: 1130, face: [880, 270], eye: [902, 234] };
const YA = { w: 1586, h: 1180, face: [1070, 480], eye: [1076, 484] };
const flip = (q, g) => `rotate(${f1(q.a)}deg) rotateX(${f1(q.a * 1.7 + 40 * Math.sin(g.t / 700 + q.s * 9))}deg)`;
const PETALS = swarm(34, (i) => { const z = i % 8 === 0 ? 1 : rnd(i, 3) * 0.75, r = z === 1 ? 58 : 13 + z * 25; return { z, c: z === 1 ? 'petal near' : i % 3 ? 'petal' : 'petal b', w: r, h: r * 0.72, spin: 0.5 + rnd(i, 6) * 1.1, turn: flip }; });
const SPARKS = swarm(26, (i) => { const r = 9 + rnd(i, 7) * 22; return { c: i % 3 ? 'ember' : 'ember c', w: r, h: 2.5 + rnd(i, 8) * 2, spin: 0, turn: (q, g) => `rotate(${f1(-g.a - q.dx * 14 + Math.sin(g.t / 500 + q.s * 9) * 14)}deg) scaleX(${f3(0.7 + 0.4 * Math.sin(g.t / 170 + q.s * 30) + Math.min(1.6, Math.hypot(q.dx, q.dy)))})` }; });

export function Slash() {
  const [e, keep] = useParts();
  const layout = (g) => {
    const { W, H, tall } = g;
    const slope = tall ? (H * 0.34) / W : (H * 0.56) / W; // desnivel del corte
    g.a = Math.atan(slope) * DEG; g.rep = W <= 860 ? 717 : 1152; g.cx = W / 2; g.cy = H * (tall ? 0.485 : 0.5); g.L = Math.hypot(W, H) * 0.62;
    const k = g.k = tall ? Math.min(W / 610, H / 1180) : 0.55 * (W / 1440) + 0.55 * (H / 900);
    g.yo = [W * (tall ? 0.44 : 0.31) - g.cx, H * (tall ? 0.29 : 0.345) - g.cy]; g.ya = [W * (tall ? 0.56 : 0.715) - g.cx, H * (tall ? 0.68 : 0.635) - g.cy];
    if (e.frame) { e.frame.style.transform = `translate3d(${f1(g.cx)}px,${f1(g.cy)}px,0) rotate(${(-g.a).toFixed(3)}deg)`; e.frame.style.setProperty('--l', `${f1(g.L)}px`); e.frame.style.setProperty('--a', `${g.a.toFixed(3)}deg`); }
    const at = (n, o, f, x, y, w, h) => box(e[n], o[0] + (x - f[0]) * k, o[1] + (y - f[1]) * k, w * k, h * k);
    at('yoHalo', g.yo, YO.face, -200, -200, 2100, 1530); at('yone', g.yo, YO.face, 0, 0, YO.w, YO.h); at('yoGlow', g.yo, YO.face, 780, 0, 480, 680); at('yoEye', g.yo, YO.face, 840, 130, 140, 150); at('yoLum', g.yo, YO.face, 712, 44, 380, 380);
    at('yaHalo', g.ya, YA.face, -200, -200, 1986, 1580); at('yasuo', g.ya, YA.face, 0, 0, YA.w, YA.h); at('yaEdge', g.ya, YA.face, 0, 0, YA.w, YA.h); at('yaLum', g.ya, YA.face, 956, 364, 240, 240);
    const b1 = Math.max(W * 1.2, H * 0.98 * 1.504), b2 = Math.max(W * 1.54, H * (tall ? 1.05 : 1.45) * 1.652);
    box(e.yoBg, tall ? -b1 * 0.44 : -W * 0.62, tall ? -H * 0.55 : -H * 0.6, b1, b1 / 1.504); box(e.yaBg, tall ? -b2 * 0.27 : -W * 0.53, tall ? -H * 0.42 : -H * 0.52, b2, b2 / 1.652);
  };
  const { mark, stage, near, src } = useScrub((p, g) => {
    const { W, H, L, t, mx, my, k } = g;
    const draw = out(seg(p, 0, 0.075)), op = io(seg(p, 0.06, 0.3)), slip = seg(p, 0.3, 0.6), away = io(seg(p, 0.6, 1));
    const enter = 1 - out(seg(p, 0.07, 0.36)), breath = Math.sin(t / 1000), flick = Math.sin(t / 61) * Math.sin(t / 97);
    // Las dos mitades nacen del tajo y luego resbalan por él hasta separarse
    const yx = -slip * W * 0.012 - away * L * 0.34, yy = -away * L * 1.06, sx = -yx, sy = -yy;
    set(e.yo, `translate3d(${f1(yx)}px,${f1(yy)}px,0)`);
    set(e.ya, `translate3d(${f1(sx)}px,${f1(sy)}px,0)`); set(e.yaFront, `translate3d(${f1(sx)}px,${f1(sy)}px,0)`);
    const shut = ((1 - op) * 100).toFixed(2);
    // Abierto del todo no hay nada que recortar: sin clip-path se ahorra una capa intermedia por mitad
    if (e.yo) { const cut = (v) => (op < 1 ? v : 'none'); e.yo.style.clipPath = cut(`inset(${shut}% 0 0 0)`); e.ya.style.clipPath = cut(`inset(0 0 ${shut}% 0)`); e.yaFront.style.clipPath = cut(`inset(${((1 - op) * 38).toFixed(2)}% 0 ${((1 - op) * 62).toFixed(2)}% 0)`); }
    set(e.veil, null, 0.55 * seg(p, 0, 0.1) * (1 - seg(p, 0.58, 0.72)));
    // Fondos lejanos, niebla y personajes: cada plano con su velocidad
    const deep = p - 0.45;
    set(e.yoBg, `translate3d(${f1(-mx * 9 + deep * W * 0.05)}px,${f1(-my * 6 - deep * H * 0.05)}px,0) scale(${f3(1.04 + 0.05 * enter)})`);
    set(e.yaBg, `translate3d(${f1(-mx * 9 - deep * W * 0.05)}px,${f1(-my * 6 + deep * H * 0.05)}px,0) scale(${f3(1.04 + 0.05 * enter)})`);
    set(e.yoFog, `translate3d(${f1(-mx * 20 - deep * W * 0.12)}px,${f1(-my * 10)}px,0)`); set(e.yaWind, `translate3d(${f1(-((t / 9) % (L * 0.9)))}px,${f1(-my * 10)}px,0)`);
    const pose = (sg) => `translate3d(${f1(-mx * 20 + sg * (enter * W * 0.2 - deep * W * 0.035))}px,${f1(-my * 12 + sg * enter * H * 0.16 + breath * 3)}px,0) rotateY(${f1(mx * 5)}deg) rotateX(${f1(-my * 3)}deg) scale(${f3(1 + 0.26 * enter + 0.05 * slip)})`;
    set(e.yoWho, pose(-1)); set(e.yaWho, pose(1));
    set(e.yoHalo, `translate3d(${f1(mx * 16)}px,${f1(my * 10 + 6)}px,0)`, 0.62 + 0.14 * breath); set(e.yaHalo, `translate3d(${f1(mx * 16)}px,${f1(my * 10)}px,0)`, 0.42 + 0.1 * breath);
    // Ojos, máscara y espada de Yone; destello en los ojos y el metal de Yasuo
    const near1 = close(g.cx + g.yo[0] + (YO.eye[0] - YO.face[0]) * k, g.cy + g.yo[1] + (YO.eye[1] - YO.face[1]) * k, 180 * Math.max(0.7, k)), near2 = close(g.cx + g.ya[0], g.cy + g.ya[1], 190 * Math.max(0.7, k));
    if (g.fresh) e.n1 = e.n2 = 0;
    e.n1 = mix(e.n1 || 0, near1, 0.12); e.n2 = mix(e.n2 || 0, near2, 0.12);
    const pulse = 0.5 + 0.5 * Math.sin(t / 540), hit = Math.max(0, 1 - Math.abs(p - 0.31) * 16);
    set(e.yoGlow, `translate3d(${f1(mx * 2.5 * k)}px,${f1(my * 2 * k)}px,0)`, Math.min(1, 0.26 + 0.26 * pulse + 0.4 * e.n1 + hit * 0.4));
    set(e.yoEye, `translate3d(${f1(mx * 4 * k)}px,${f1(my * 3 * k)}px,0) scale(${f3(1 + 0.03 * flick + 0.06 * e.n1)},${f3(1.01 + 0.05 * flick + 0.1 * e.n1)})`, Math.min(1, 0.66 + 0.2 * pulse + 0.4 * e.n1));
    set(e.yoLum, `translate3d(${f1(mx * 9 * k)}px,${f1(my * 7 * k)}px,0) scale(${f3(0.56 + 0.1 * pulse + 0.3 * e.n1)})`, 0.24 + 0.16 * pulse + 0.28 * e.n1);
    set(e.yaLum, `translate3d(${f1(mx * 6 * k)}px,${f1(my * 5 * k)}px,0) scale(${f3(0.45 + 0.08 * pulse + 0.55 * e.n2)}) rotate(${f1(t / 60)}deg)`, Math.min(1, 0.16 * pulse + 0.75 * e.n2 + hit * 0.6));
    const sweep = mouse.seen ? mx * 0.5 + 0.5 : (t / 3600) % 1.6;
    set(e.shine, `translate3d(${(mix(-60, 160, sweep)).toFixed(1)}%,0,0) skewX(-24deg)`, 0.5 + 0.5 * e.n2);
    // El tajo: núcleo blanco, filamentos de plasma y halo; se ensancha con el scroll y se parte en dos
    const wide = 1 + 0.5 * hit + 0.45 * slip + 1.5 * away, fade = 1 - seg(p, 0.78, 0.95);
    set(e.red, `translate3d(${f1(yx)}px,${f1(yy)}px,0) scaleX(${f3(draw)})`, fade); set(e.cyan, `translate3d(${f1(sx)}px,${f1(sy)}px,0) scaleX(${f3(draw)})`, fade);
    set(e.p1, `translate3d(${f1(-((t / 2.6) % g.rep))}px,0,0) scaleY(${f3(wide * (1 + 0.1 * flick))})`); set(e.p2, `translate3d(${f1(((t / 3.1) % g.rep) - g.rep)}px,0,0) scaleY(${f3(wide * (1 - 0.1 * flick))})`);
    set(e.h1, `scaleY(${f3(wide * (0.92 + 0.08 * breath))})`, 0.75 + 0.25 * pulse); set(e.h2, `scaleY(${f3(wide * (0.92 - 0.08 * breath))})`, 0.75 + 0.25 * (1 - pulse));
    set(e.core, `scale(${f3(draw)},${f3((0.85 + 0.2 * flick + hit * 1.3) * (1 - away))})`, 1 - seg(p, 0.6, 0.7));
    set(e.trail, `translate3d(${f1(-((t / 1.9) % 1152))}px,0,0) scaleY(${f3(0.5 + op * 0.8 + away)})`, Math.min(op, 1 - seg(p, 0.66, 0.9)) * 0.9);
    set(e.flash, `scale(${f3(0.7 + 0.7 * seg(p, 0.27, 0.42))})`, hit * 0.85);
    // Pétalos y chispas
    set(e.bits, null, Math.min(seg(p, 0.08, 0.22), 1 - seg(p, 0.86, 0.99)));
    const c = Math.cos(g.a / DEG), n = Math.sin(g.a / DEG), gust = 1 + 0.5 * Math.sin(t / 1300) + hit * 5 + away * 2.4;
    drift(PETALS, e, 'p', g, p, (q) => [(0.75 + q.s * 0.8) * gust * c, (-(0.5 + q.s * 0.5) * n + 0.34 + 0.4 * Math.sin(t / 600 + q.s * 14)) * gust * 0.8]);
    drift(SPARKS, e, 's', g, p, (q) => [-(1.1 + q.s * 1.7) * gust * c, (0.55 * n - 0.5 - q.s * 0.7) * gust]);
  }, layout, 0.4);
  const img = (k, n, both) => near && <img ref={keep(k)} src={src(n, both)} alt="" decoding="async" draggable="false" />;
  return (
    <div className="scene sc-slash" ref={mark} aria-hidden="true">
      <div className="stage" ref={stage} data-near={near || undefined}>
        <i className="veil" ref={keep('veil')} />
        <div className="frame" ref={keep('frame')}>
          <div className="band yo" ref={keep('yo')}><div className="un">
            {img('yoBg', 'yone-fondo', false)}
            <i className="fog red slow" ref={keep('yoFog')}><u /></i>
            <div className="who3" ref={keep('yoWho')}>{img('yoHalo', 'yone-halo', false)}{img('yone', 'yone')}{img('yoGlow', 'yone-brillo')}<i className="lum yo" ref={keep('yoLum')} />{img('yoEye', 'yone-ojo')}</div>
          </div><i className="burn r" /></div>
          <div className="band ya" ref={keep('ya')}><div className="un">{img('yaBg', 'yasuo-fondo', false)}</div><i className="wind" ref={keep('yaWind')} /><i className="burn c" /></div>
          <div className="side red" ref={keep('red')}><i className="glow r" ref={keep('h1')} /><i className="plasma r" ref={keep('p1')} /></div>
          <div className="side cyan" ref={keep('cyan')}><i className="glow c" ref={keep('h2')} /><i className="plasma c" ref={keep('p2')} /></div>
          <i className="trail" ref={keep('trail')} />
          <svg className="core" ref={keep('core')} viewBox="0 0 1000 20" preserveAspectRatio="none" focusable="false"><path d="M0 10Q240 6.4 520 4.6 760 6 1000 10 740 13 480 15.2 230 13 0 10Z" fill="#9ff6ff" opacity=".5" /><path d="M60 10Q300 8.2 520 7.2 760 8.4 960 10 740 11.6 500 12.6 260 11.6 60 10Z" fill="#fff" /></svg>
          <div className="band front" ref={keep('yaFront')}><div className="un"><div className="who3" ref={keep('yaWho')}>
            {img('yaHalo', 'yasuo-halo', false)}{img('yasuo', 'yasuo')}
            <div className="metal" ref={keep('yaEdge')}><i ref={keep('shine')} /></div>
            <i className="lum ya" ref={keep('yaLum')} />
          </div></div></div>
          <i className="flash" ref={keep('flash')} />
        </div>
        <div className="full" ref={keep('bits')}><Bits list={SPARKS} k="s" keep={keep} /><Bits list={PETALS} k="p" keep={keep} /></div>
      </div>
    </div>
  );
}
