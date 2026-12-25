'use client';
import { useEffect, useState } from 'react';

// Fondo muy difuminado con el splash de un campeón del grupo. Solo decoración.
// La imagen aparece cuando ya ha cargado y se funde con la anterior; si falta o falla, se queda el fondo de siempre.
export function Backdrop({ champ, className = '' }) {
  const [srcs, setSrcs] = useState([]);
  useEffect(() => {
    if (!champ || navigator.connection?.saveData) { setSrcs([]); return undefined; }
    let live = true;
    const src = `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champ}_0.jpg`; // la misma de «Campeones más usados»
    const im = new Image();
    im.onload = () => { if (live) setSrcs((s) => [...s.filter((x) => x !== src).slice(-1), src]); };
    im.onerror = () => { if (live) setSrcs([]); };
    im.fetchPriority = 'low';
    im.src = src;
    return () => { live = false; };
  }, [champ]);
  return <div className={`bdrop ${className}`} aria-hidden="true">{srcs.map((s, i) => <img key={s} src={s} alt="" draggable="false" className={i === srcs.length - 1 ? 'on' : ''} />)}</div>;
}

// MVP de una partida: el mejor KDA entre los que ganaron (o entre todos si nadie ganó)
export function mvpOf(game) {
  const pl = game?.pl || [], won = pl.filter((p) => p.w);
  const score = (p) => (p.k + p.a) / Math.max(p.d, 1) + p.k / 1000;
  return [...(won.length ? won : pl)].sort((a, b) => score(b) - score(a))[0] || null;
}
