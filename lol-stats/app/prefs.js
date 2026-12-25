'use client';
import { useSyncExternalStore } from 'react';

// Preferencias visuales de cada visitante (se recuerdan en su navegador): «Modo tranquilo» y sonidos de la interfaz.
// El modo tranquilo es la misma lógica que «reducir movimiento» del sistema: está activo si lo pide uno de los dos.
const CALM = 'kbt-calm', SOUND = 'kbt-ui-sound'; // el de la ruleta es otro (kbt-sound)
const mem = {}; // copia en memoria: funciona aunque el navegador no deje guardar
const subs = new Set();
let media = null;

const read = (k) => {
  if (!(k in mem)) { try { mem[k] = localStorage.getItem(k) === '1'; } catch { mem[k] = false; } }
  return mem[k];
};
const os = () => (media ||= window.matchMedia('(prefers-reduced-motion: reduce)'));

export const isCalm = () => typeof window !== 'undefined' && (os().matches || read(CALM));
export const isSoundOn = () => typeof window !== 'undefined' && read(SOUND);

// La clase se pone antes de avisar a los componentes: así miden la página con los estilos ya cambiados
export const applyCalm = () => document.documentElement.classList.toggle('calm', isCalm());
const emit = () => { applyCalm(); subs.forEach((f) => f()); };
const onStorage = (e) => { if (e.key === CALM || e.key === SOUND || e.key === null) { delete mem[CALM]; delete mem[SOUND]; emit(); } }; // otra pestaña
const subscribe = (f) => {
  if (!subs.size) { os().addEventListener('change', emit); window.addEventListener('storage', onStorage); }
  subs.add(f);
  return () => { subs.delete(f); if (!subs.size) { os().removeEventListener('change', emit); window.removeEventListener('storage', onStorage); } };
};
const write = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* sin almacenamiento */ } emit(); };
export const setCalm = (v) => write(CALM, v);
export const setSound = (v) => write(SOUND, v);

// En el servidor y en el primer pintado valen «no»: el HTML coincide y no hay avisos de hidratación
const no = () => false;
export const useCalm = () => useSyncExternalStore(subscribe, isCalm, no);
export const useSoundOn = () => useSyncExternalStore(subscribe, isSoundOn, no);
export const useOsCalm = () => useSyncExternalStore(subscribe, () => os().matches, no);
