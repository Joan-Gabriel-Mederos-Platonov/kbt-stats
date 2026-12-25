// Transiciones de campeones ligadas al scroll. Solo decoración: no leen datos ni cambian nada de la página.
// Cada escena es un hueco en el documento (el marcador) y una capa fija que se dibuja según lo que se ha bajado.
// El scroll es siempre el del navegador: la capa no captura clics ni rueda, y con «reducir movimiento» no existe.
import { useEffect, useRef, useState } from 'react';

const SPLASH = 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash';
const START = 0.8; // empieza cuando el final de lo anterior ya ha subido hasta el 80 % de la pantalla (los datos se han podido leer)
const END = 0.3; //   termina cuando el título siguiente llega al 30 %
const FAST = 7; //     px/ms: en saltos largos (menú, tecla Fin) la escena no se enseña

const clamp = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);
const seg = (p, a, b) => clamp((p - a) / (b - a));
const out = (t) => 1 - (1 - t) ** 3;
const io = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const set = (el, transform, opacity) => { if (!el) return; if (transform != null) el.style.transform = transform; if (opacity != null) el.style.opacity = opacity.toFixed(3); };

function useScrub(paint) {
  const mark = useRef(null), stage = useRef(null), fn = useRef(paint);
  const [near, setNear] = useState(false); // las ilustraciones solo se descargan al acercarse
  const [tall, setTall] = useState(0); // 0 apaisado, 1 vertical, 2 móvil
  fn.current = paint;
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return undefined;
    const m = mark.current, s = stage.current;
    let raf = 0, cur = null, last = 0, lastTop = null, close = false;
    const tick = (t) => {
      raf = 0;
      const vh = s.clientHeight || window.innerHeight;
      const r = m.getBoundingClientRect();
      const target = r.height ? clamp((START * vh - r.top) / (r.height + vh * (START - END))) : 0;
      const dt = last ? Math.min(64, Math.max(4, t - last)) : 16;
      const fast = lastTop != null && Math.abs(r.top - lastTop) / dt > FAST;
      cur = cur == null || fast ? target : cur + (target - cur) * (1 - Math.exp(-dt / 70)); // seguimiento suave
      if (Math.abs(target - cur) < 0.0008) cur = target;
      const show = cur > 0 && cur < 1 && !fast;
      s.style.visibility = show ? 'visible' : 'hidden';
      if (show) fn.current(cur, s);
      if (cur !== target || fast) { last = t; lastTop = r.top; raf = requestAnimationFrame(tick); } else { last = 0; lastTop = null; }
    };
    const ask = () => { if (!raf && close) raf = requestAnimationFrame(tick); };
    const size = () => { setTall(window.innerWidth >= window.innerHeight ? 0 : window.innerWidth < window.innerHeight * 0.6 ? 2 : 1); ask(); };
    const eye = new IntersectionObserver(([e]) => { close = e.isIntersecting; if (close) { setNear(true); ask(); } else { s.style.visibility = 'hidden'; cur = null; } }, { rootMargin: '150% 0px' });
    eye.observe(m);
    size();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', size);
    return () => { eye.disconnect(); window.removeEventListener('scroll', ask); window.removeEventListener('resize', size); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return { mark, stage, near, tall };
}

/* ---------- Tahm Kench: se come la sección ---------- */
// Borde real de su boca en la ilustración (1215 × 717): labio y dientes de arriba. Lo de encima es una pieza y lo de debajo, otra.
const LIP = '-400 268 440 276 560 284 600 297 618 311 628 320 642 323 652 331 656 343 661 339 672 347 686 376 691 362 700 364 706 374 716 366 730 370 738 391 748 378 766 384 772 413 784 390 795 391 801 401 806 393 814 409 824 395 846 400 855 426 868 404 880 402 884 420 898 402 946 401 955 414 964 401 990 399 1018 394 1035 398 1064 390 1120 372 1215 352 1800 330';
const LIP_BACK = LIP.split(' ').reduce((a, n, i, l) => (i % 2 ? a : [`${n} ${l[i + 1]}`, ...a]), []).join(' ');
const UPPER = `M-400-600H1800V330L${LIP_BACK}Z`;
const LOWER = `M${LIP.split(' ').map((n, i) => (i % 2 ? n - 2 : n)).join(' ')}V1500H-400Z`; // 2 px de solape para que no se note la junta
const DROPS = [[-44, -30, 13], [-36, 8, 8], [-27, -42, 10], [-16, 26, 15], [-6, -36, 7], [7, 34, 11], [15, -46, 9], [26, 14, 14], [35, -24, 8], [45, 20, 12]];

const Jaw = ({ id, d, tall, near, children }) => (
  <svg viewBox={tall ? '610 90 440 500' : '430 40 785 400'} preserveAspectRatio={tall ? 'xMidYMid meet' : 'xMaxYMid meet'} focusable="false">
    <defs>
      <clipPath id={id}><path d={d} /></clipPath>
      <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#081216" /><stop offset=".13" stopColor="#081216" stopOpacity="0" /><stop offset=".8" stopColor="#081216" stopOpacity="0" /><stop offset="1" stopColor="#081216" /></linearGradient>
    </defs>
    <g clipPath={`url(#${id})`}>
      <path d="M-400-600H1800V1500H-400Z" fill="#081216" />
      {near && <image href={`${SPLASH}/TahmKench_0.jpg`} width="1215" height="717" preserveAspectRatio="none" />}
      <path d="M-1-1H1216V718H-1Z" fill={`url(#${id}-f)`} />
      {children}
    </g>
  </svg>
);

export function Devour() {
  const el = useRef({});
  const keep = (k) => (n) => { el.current[k] = n; };
  const { mark, stage, near, tall } = useScrub((p, s) => {
    const e = el.current, up = tall ? 64 : 94, down = tall ? 62 : 48;
    let t, b;
    if (p < 0.28) { b = 1 - 0.6 * out(seg(p, 0, 0.26)); t = 1 - 0.46 * out(seg(p, 0.08, 0.27)); } // asoma desde abajo y abre la boca
    else if (p < 0.6) { const k = 1 - seg(p, 0.28, 0.36) ** 3; const chew = Math.abs(Math.sin(Math.PI * 2 * seg(p, 0.42, 0.58))) * 0.035; b = 0.4 * k + chew; t = 0.54 * k; } // muerde y mastica
    else { b = io(seg(p, 0.6, 0.86)); t = seg(p, 0.6, 1) ** 1.35; } // abre: la mandíbula cae antes y la cabeza se va con el título siguiente
    const q = seg(p, 0.35, 0.56), kick = q > 0 && q < 1 ? Math.sin(q * 22) * Math.exp(-q * 7) * 1.4 : 0;
    set(e.head, `translate3d(0,${kick.toFixed(2)}%,0) scale(${(1 + 0.06 * seg(p, 0.3, 0.62)).toFixed(4)})`);
    set(e.up, `translate3d(0,${(-t * up).toFixed(2)}%,0)`);
    set(e.down, `translate3d(0,${(b * down).toFixed(2)}%,0)`);
    const rim = clamp((t + b) * 9);
    set(e.r1, null, rim); set(e.r2, null, rim);
    set(e.gut, null, p < 0.5 ? 0.45 * seg(p, 0, 0.2) + 0.55 * seg(p, 0.29, 0.35) : 1 - seg(p, 0.6, 0.76));
    set(e.eyes, null, Math.min(seg(p, 0.2, 0.36), 1 - seg(p, 0.62, 0.8)) * (0.75 + 0.25 * Math.cos(p * 60)));
    const w = s.clientWidth / 100, d = out(seg(p, 0.345, 0.58));
    DROPS.forEach(([x, y], i) => set(e[`d${i}`], `translate3d(${(x * w * d).toFixed(1)}px,${(y * w * 0.62 * d + 26 * w * d * d * 0.5).toFixed(1)}px,0) scale(${(1.1 - d * 0.7).toFixed(3)})`, d > 0 ? 1 - d : 0));
  });
  return (
    <div className="scene sc-devour" ref={mark} aria-hidden="true">
      <div className="stage" ref={stage}>
        <i className="gut" ref={keep('gut')} />
        <div className="jaws" ref={keep('head')}>
          <div className="jaw" ref={keep('down')}><Jaw id="tk-b" d={LOWER} tall={tall} near={near}><path className="jaw-rim" ref={keep('r1')} d={`M${LIP}`} /></Jaw></div>
          <div className="jaw" ref={keep('up')}>
            <Jaw id="tk-t" d={UPPER} tall={tall} near={near}>
              <g ref={keep('eyes')} style={{ opacity: 0 }}><circle cx="664" cy="207" r="46" fill="url(#tk-eye)" /><circle cx="1006" cy="293" r="50" fill="url(#tk-eye)" /></g>
              <defs><radialGradient id="tk-eye"><stop offset="0" stopColor="#ffd36a" stopOpacity=".85" /><stop offset=".35" stopColor="#f0a020" stopOpacity=".32" /><stop offset="1" stopColor="#f0a020" stopOpacity="0" /></radialGradient></defs>
              <path className="jaw-rim" ref={keep('r2')} d={`M${LIP}`} />
            </Jaw>
          </div>
        </div>
        {DROPS.map(([, , r], i) => <b key={i} className="drop" ref={keep(`d${i}`)} style={{ width: r, height: r }} />)}
      </div>
    </div>
  );
}

/* ---------- Yone y Yasuo: un tajo parte la pantalla ---------- */
const LEAVES = [[8, 70, 1], [20, 30, 0], [31, 84, 1], [44, 18, 0], [57, 62, 1], [68, 34, 0], [80, 76, 1], [91, 22, 0]];

export function Slash() {
  const el = useRef({});
  const keep = (k) => (n) => { el.current[k] = n; };
  const { mark, stage, near, tall } = useScrub((p, s) => {
    const e = el.current, rise = tall ? 24 : 56; // desnivel del corte, en % del alto
    let x, yo, ya;
    if (p < 0.34) { const q = seg(p, 0.05, 0.34), k = q < 0.75 ? 1 - 0.8 * out(q / 0.75) : 0.2 * (1 - (q * 4 - 3) ** 2); x = 26 * k; yo = ya = 86 * k; } // cada hermano llega desde su esquina
    else { // tras el corte resbalan por el filo y luego se separan
      const g = seg(p, 0.34, 0.58) + 25 * io(seg(p, 0.59, 0.76));
      x = g; yo = 90 * seg(p, 0.68, 1) ** 1.3 - (g * rise) / 100; ya = 90 * io(seg(p, 0.66, 0.88)) - (g * rise) / 100;
    }
    set(e.yone, `translate3d(${(-x).toFixed(2)}vw,${(-yo).toFixed(2)}%,0)`);
    set(e.yasuo, `translate3d(${x.toFixed(2)}vw,${ya.toFixed(2)}%,0)`);
    const zoom = `scale(${(1.1 - 0.08 * seg(p, 0.1, 0.62)).toFixed(4)})`;
    set(e.a1, zoom); set(e.a2, zoom);
    set(e.dark, null, p < 0.5 ? 0.4 * seg(p, 0, 0.12) : 0.4 * (1 - seg(p, 0.6, 0.8)));
    const c1 = seg(p, 0, 0.1), c2 = seg(p, 0.53, 0.6), cut = p < 0.4 ? c1 : c2;
    if (e.cut) { e.cut.style.clipPath = `inset(0 ${((1 - cut) * 100).toFixed(1)}% 0 0)`; e.cut.style.opacity = (p < 0.4 ? 1 - seg(p, 0.12, 0.26) : c2 ? 1 - seg(p, 0.61, 0.72) : 0).toFixed(3); }
    set(e.spark, `scale(${(0.5 + seg(p, 0.33, 0.44) * 0.9).toFixed(3)})`, Math.min(seg(p, 0.32, 0.36), 1 - seg(p, 0.37, 0.5)) * 0.8);
    const w = s.clientWidth / 100, h = s.clientHeight / 100;
    LEAVES.forEach(([, , k], i) => { const d = (p - 0.35) * (90 + i * 14) * (k ? 1 : -1); set(e[`l${i}`], `translate3d(${(d * w).toFixed(1)}px,${(-d * h * rise * 0.01).toFixed(1)}px,0) rotate(${(d * 7 + i * 40).toFixed(0)}deg)`, Math.min(seg(p, 0.05, 0.16), 1 - seg(p, 0.72, 0.9))); });
  });
  const edge = tall ? [62, 38] : [78, 22];
  const Half = ({ name, box, fit, tint, line }) => (
    <>
      <div className="half-art" ref={keep(tint === 'red' ? 'a1' : 'a2')}>{near && <svg viewBox={box} preserveAspectRatio={fit} focusable="false"><image href={`${SPLASH}/${name}_0.jpg`} width="1215" height="717" preserveAspectRatio="none" /></svg>}</div>
      <svg className={`edge ${tint}`} viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false"><path d={line} /><path d={line} /></svg>
    </>
  );
  return (
    <div className="scene sc-slash" ref={mark} aria-hidden="true">
      <div className={`stage ${tall ? 'tall' : ''}`} ref={stage}>
        <i className="dark" ref={keep('dark')} />
        <div className="half h-yasuo" ref={keep('yasuo')}>{Half({ name: 'Yasuo', box: tall ? '648 -190 463 717' : '95 -25 1120 500', fit: 'xMaxYMid slice', tint: 'blue', line: tall ? 'M0 71.6L100 38' : 'M0 100.4L100 22' })}</div>
        <div className="half h-yone" ref={keep('yone')}>{Half({ name: 'Yone', box: tall ? `560 ${tall === 2 ? -86 : 0} 463 717` : '300 0 980 437', fit: 'xMinYMin slice', tint: 'red', line: tall ? 'M0 62L100 28.4' : 'M0 78L100 -.4' })}</div>
        <i className="spark" ref={keep('spark')} />
        {LEAVES.map(([x, y, k], i) => <b key={i} className={`leaf ${k ? 'k' : ''}`} ref={keep(`l${i}`)} style={{ left: `${x}%`, top: `${y}%` }} />)}
        <svg className="cut" ref={keep('cut')} viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">{[0, 1, 2].map((i) => <path key={i} d={`M-2 ${edge[0] + 1.1}L102 ${edge[1] - 1.1}`} />)}</svg>
      </div>
    </div>
  );
}
