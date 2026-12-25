'use client';
import { useEffect } from 'react';
import { isSoundOn, setCalm, setSound, useCalm, useOsCalm, useSoundOn } from './prefs';

/* Sonidos cortos de la interfaz, generados con Web Audio (sin archivos). Apagados por defecto.
   Escuchan la página desde fuera: no tocan los botones ni su lógica. */
let ctx = null, out = null, touched = false;
const awake = () => navigator.userActivation?.hasBeenActive ?? touched; // el navegador no deja sonar nada antes del primer clic o tecla

function play(make) {
  if (!isSoundOn() || !awake()) return;
  try {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ctx = new C();
      out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    make(ctx.currentTime + 0.004);
  } catch { /* sin audio: la web sigue igual */ }
}
function note(t, freq, dur, vol, { type = 'sine', attack = 0.002, to } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out);
  o.start(t); o.stop(t + dur + 0.02);
}
function tick(t, dur, vol, freq) {
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.9; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(out); s.start(t);
}
// Cerrojo Hextech: golpe corto y tres parciales metálicos que no son armónicos entre sí. Cada modo tiene su tono
const latch = (k) => play((t) => {
  tick(t, 0.022, 0.3, 3600 * k);
  note(t, 210 * k, 0.07, 0.16, { type: 'triangle', to: 95 * k });
  [[1870, 0.13, 0.05], [2950, 0.09, 0.032], [4430, 0.06, 0.018]].forEach(([f, d, v]) => note(t + 0.012, f * k, d, v));
});
// Campanilla: quinta y octava con entrada suave
const chime = (soft) => play((t) => {
  const v = soft ? 0.045 : 0.07;
  [[784, 0], [1175, 0.055], [1568, 0.11]].slice(0, soft ? 2 : 3).forEach(([f, at]) => { note(t + at, f, soft ? 0.32 : 0.75, v, { attack: 0.012 }); note(t + at, f * 2.01, 0.24, v * 0.22, { attack: 0.008 }); });
});

const PITCH = [1, 1.13, 0.84]; // Solo/Dúo, Flex y Ranked 5s
const FILTERS = '.altsw button,.lp-ctl button,.ix-chips button,.legend button,.tabs button,#duos + .row button,.thsort,.lg-more';

export function UiSound() {
  const on = useSoundOn();
  useEffect(() => {
    const touch = () => { touched = true; };
    window.addEventListener('pointerdown', touch, { passive: true }); window.addEventListener('keydown', touch);
    return () => { window.removeEventListener('pointerdown', touch); window.removeEventListener('keydown', touch); };
  }, []);
  useEffect(() => {
    if (!on) return undefined;
    let last = 0;
    // En la fase de captura: el botón aún no ha cambiado, así que se sabe si de verdad cambia algo
    const click = (e) => {
      const b = e.target.closest?.('button');
      if (!b || b.disabled) return;
      const seg = b.closest('.nav .seg');
      if (seg) { if (b.getAttribute('aria-pressed') !== 'true') latch(PITCH[[...seg.children].indexOf(b)] || 1); return; }
      if (b.matches(FILTERS) && (b.closest('.legend') || !b.classList.contains('on'))) chime(true);
    };
    const change = (e) => { if (e.target.matches?.('main select')) chime(true); };
    const over = (e) => {
      if (e.pointerType !== 'mouse') return;
      const pod = e.target.closest?.('.pod.first');
      if (!pod || pod.contains(e.relatedTarget) || e.timeStamp - last < 1200) return;
      last = e.timeStamp; chime(false);
    };
    document.addEventListener('click', click, true); document.addEventListener('change', change, true); document.addEventListener('pointerover', over, { passive: true });
    return () => { document.removeEventListener('click', click, true); document.removeEventListener('change', change, true); document.removeEventListener('pointerover', over); };
  }, [on]);
  return null;
}

// Interruptor de «Modo tranquilo» y altavoz: van en la cabecera y en el pie, y comparten estado
export function Prefs() {
  const calm = useCalm(), forced = useOsCalm(), sound = useSoundOn();
  return (
    <div className="prefs" role="group" aria-label="Preferencias de la web">
      <button type="button" role="switch" className="pf pf-calm" aria-checked={calm} aria-disabled={forced || undefined} onClick={() => { if (!forced) setCalm(!calm); }}
        title={forced ? 'Tu sistema ya pide reducir el movimiento' : calm ? 'Volver a activar animaciones y efectos' : 'Quita animaciones y efectos: más ligero y sin movimiento'}>
        <i aria-hidden="true" />Modo tranquilo
      </button>
      <button type="button" className="pf pf-snd" aria-pressed={sound} aria-label="Sonidos de la interfaz" title={sound ? 'Silenciar los sonidos' : 'Activar los sonidos'} onClick={() => { setSound(!sound); chime(false); }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5Z" fill="currentColor" fillOpacity=".22" />
          {sound ? <path d="M16 9.2a4 4 0 0 1 0 5.6M18.7 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="m16.5 9.5 5 5m0-5-5 5" />}
        </svg>
      </button>
    </div>
  );
}
