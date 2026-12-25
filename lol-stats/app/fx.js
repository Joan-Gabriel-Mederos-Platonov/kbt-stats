// Detalles que responden al ratón. Solo decoración: escribe variables CSS y mueve chispas; no lee ni cambia datos.
import { useEffect, useRef } from 'react';
import { useCalm } from './prefs';

// Solo piezas grandes o destacadas. Las filas y las tarjetas con listas de datos no se inclinan; en ellas solo se mueve la ilustración de la cabecera
const TILT = [['.pod', 6], ['.mtile', 9], ['.duo-top', 1.6], ['.banner', 0], ['.aw', 3], ['.founder', 2.5]];
const TRAIL = '.podium,main#top>.top,.duo-top,.story';
const SPARKS = 14;

export function Fx() {
  const pool = useRef(null);
  const calm = useCalm();

  // Indicador del menú: se desliza hasta la sección activa
  useEffect(() => {
    const box = document.querySelector('.nav .links');
    if (!box) return undefined;
    const place = () => {
      const a = box.querySelector('a.cur');
      if (a?.offsetWidth) { box.style.setProperty('--ix', `${a.offsetLeft}px`); box.style.setProperty('--iw', String(a.offsetWidth / 100)); }
      box.style.setProperty('--ink', a?.offsetWidth ? '1' : '0');
    };
    place();
    const mo = new MutationObserver(place);
    mo.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    const ro = new ResizeObserver(place);
    ro.observe(box);
    return () => { mo.disconnect(); ro.disconnect(); };
  }, []);

  // El polvo y la niebla llegan justo hasta el final del podio, y se paran cuando ya no se ven
  useEffect(() => {
    const hero = document.querySelector('.aurora.hero'), main = document.getElementById('top');
    if (!hero || !main) return undefined;
    const fit = () => {
      const end = main.querySelector('.podium') || main.querySelector('.podium-cap');
      if (end) hero.style.setProperty('--hero-h', `${Math.round(end.getBoundingClientRect().bottom + window.scrollY + 60)}px`);
    };
    const ro = new ResizeObserver(fit); ro.observe(main);
    const io = new IntersectionObserver(([e]) => hero.classList.toggle('off', !e.isIntersecting)); io.observe(hero);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  // Inclinación 3D, luz que sigue al puntero y estela de chispas
  useEffect(() => {
    if (calm || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const sparks = [...pool.current.children];
    let raf = 0, ev = null, el = null, box = null, max = 0, n = 0, sx = 0, sy = 0;
    const drop = () => { if (el) ['--rx', '--ry', '--gx', '--gy', '--px', '--py'].forEach((k) => el.style.removeProperty(k)); el = null; };
    const spark = (x, y) => {
      const s = sparks[n++ % SPARKS], a = n * 2.4, r = 16 + (n % 4) * 7;
      s.animate([
        { transform: `translate3d(${x}px,${y}px,0) rotate(0) scale(1)`, opacity: 0.85 },
        { transform: `translate3d(${x + Math.cos(a) * r}px,${y + Math.sin(a) * r - 16}px,0) rotate(120deg) scale(.2)`, opacity: 0 },
      ], { duration: 620 + (n % 3) * 130, easing: 'cubic-bezier(.23,1,.32,1)' });
    };
    const frame = () => {
      raf = 0;
      const { target, clientX: x, clientY: y } = ev;
      if (!target.closest) return;
      let hit = null;
      for (const [q, m] of TILT) { const f = target.closest(q); if (f) { hit = f; max = m; break; } }
      if (hit !== el) { drop(); el = hit; if (el) box = el.getBoundingClientRect(); }
      if (el) {
        const u = Math.min(1, Math.max(0, (x - box.left) / box.width)), v = Math.min(1, Math.max(0, (y - box.top) / box.height));
        el.style.setProperty('--rx', `${((0.5 - v) * max).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${((u - 0.5) * max).toFixed(2)}deg`);
        el.style.setProperty('--px', `${((0.5 - u) * 14).toFixed(1)}px`);
        el.style.setProperty('--py', `${((0.5 - v) * 10).toFixed(1)}px`);
        el.style.setProperty('--gx', `${(u * box.width).toFixed(0)}px`);
        el.style.setProperty('--gy', `${(v * box.height).toFixed(0)}px`);
      }
      if (Math.hypot(x - sx, y - sy) > 26 && target.closest(TRAIL)) { sx = x; sy = y; spark(x, y); }
    };
    const move = (e) => { ev = e; if (!raf) raf = requestAnimationFrame(frame); };
    const reset = () => drop(); // al hacer scroll cambia la posición: se vuelve a medir en el siguiente movimiento
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('scroll', reset, { passive: true });
    return () => { document.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', reset); window.removeEventListener('scroll', reset); if (raf) cancelAnimationFrame(raf); drop(); };
  }, [calm]);

  return <div className="trail" ref={pool} aria-hidden="true">{Array.from({ length: SPARKS }, (_, i) => <i key={i} />)}</div>;
}
