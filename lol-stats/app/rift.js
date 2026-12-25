// Silueta decorativa de la Grieta del Invocador (montañas, jungla, torres y nexo) para la cabecera.
// Dibujo propio en SVG: no descarga nada y no lleva datos. Los estilos y el movimiento están en hextech-css.js.

// Pinos de la jungla: siempre los mismos (sin azar), para que el dibujo no cambie entre visitas
function pines(from, to, base, min, max, seed) {
  let s = seed, d = '';
  const next = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let x = from; x < to; x += 13 + next() * 17) {
    const h = min + next() * (max - min), w = h * 0.2;
    d += `M${x.toFixed(1)} ${(base - h).toFixed(1)}`;
    const side = (k) => [0.3, 0.56, 0.8].map((t) => `L${(x + k * w * t).toFixed(1)} ${(base - h * (1 - t)).toFixed(1)}L${(x + k * w * t * 0.55).toFixed(1)} ${(base - h * (1 - t) - h * 0.02).toFixed(1)}`);
    d += side(1).join('') + `L${(x + w).toFixed(1)} ${base}L${(x - w).toFixed(1)} ${base}`;
    d += [0.8, 0.56, 0.3].map((t) => `L${(x - w * t * 0.55).toFixed(1)} ${(base - h * (1 - t) - h * 0.02).toFixed(1)}L${(x - w * t).toFixed(1)} ${(base - h * (1 - t)).toFixed(1)}`).join('') + 'Z';
  }
  return d;
}
const BACK = pines(-10, 520, 372, 60, 130, 11) + pines(1010, 1620, 372, 60, 135, 5);
const FRONT = pines(-20, 300, 420, 70, 165, 23) + pines(1390, 1640, 420, 70, 170, 41);

const Turret = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path className="rf-stone" d="M-46 0L-42-20-31-29-25-112-37-128-35-148-23-156-31-198-14-172-7-190H7L14-172 31-198 23-156 35-148 37-128 25-112 31-29 42-20 46 0Z" />
    <path className="rf-edge" d="M-31-29H31M-25-112H25M-35-148-37-128-25-112M35-148 37-128 25-112" />
    <path className="rf-core" d="M0-222 9-204 0-184-9-204Z" />
  </g>
);

export function Rift() {
  return (
    <div className="rift" aria-hidden="true">
      <svg viewBox="0 0 1600 440" preserveAspectRatio="xMidYMax slice" focusable="false">
        <g className="rf-far">
          <path d="M0 330 90 262 150 292 246 196 318 262 402 222 498 300 612 254 700 312 806 268 902 318 1010 236 1092 288 1180 206 1284 282 1372 226 1470 296 1600 236V440H0Z" />
        </g>
        <g className="rf-mid">
          <path d={BACK} />
          <Turret x={606} y={376} k={0.58} />
          <Turret x={1392} y={374} k={0.62} />
          <path d="M0 366C240 356 420 374 640 374S1100 366 1600 362V440H0Z" />
        </g>
        <g className="rf-nexus" transform="translate(1130 384)">
          <path className="rf-stone" d="M-118 0-100-20-66-26-54-44H54L66-26 100-20 118 0Z" />
          <path className="rf-stone" d="M-84-22C-116-76-98-138-54-166-74-122-70-82-42-44ZM84-22C116-76 98-138 54-166 74-122 70-82 42-44Z" />
          <path className="rf-core" d="M0-196 27-132 0-54-27-132Z" />
          <path className="rf-shade" d="M0-196 27-132 0-54 0-112Z" />
          <path className="rf-facet" d="M0-112V-54M-27-132 0-112 27-132M0-196V-112" />
        </g>
        <g className="rf-near">
          <path d={FRONT} />
          <path d="M0 402C200 388 380 414 620 412S1240 414 1600 396V440H0Z" />
        </g>
      </svg>
      <i className="rf-glow" />
    </div>
  );
}
