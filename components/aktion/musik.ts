'use client';

import { useSyncExternalStore } from 'react';
import { CHRISTBAUM } from '@/lib/data';
import { asset } from '@/lib/base';

/**
 * Eine gemeinsame Musik für das Grammophon am Christbaum-Schild und den Knopf unten links.
 * Läuft beim Seitenwechsel weiter, weil sie nicht an einer Seite hängt.
 */
let audio: HTMLAudioElement | null = null;
let playing = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function get() {
  if (!audio) {
    audio = new Audio(asset(CHRISTBAUM.musik.src));
    audio.preload = 'none';
    audio.volume = 0.7;
    audio.addEventListener('playing', () => ((playing = true), emit()));
    audio.addEventListener('pause', () => ((playing = false), emit()));
    audio.addEventListener('ended', () => ((playing = false), emit()));
  }
  return audio;
}

const KEY = 'xmas-musik';
/** Wurde die Musik in diesem Besuch schon gestartet? (dann nicht mehr von selbst) */
export const musikSeen = () => {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};
const remember = () => {
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {}
  emit();
};

/** Von vorne abspielen; liefert false, wenn der Browser es (noch) nicht erlaubt */
export function playMusik() {
  const a = get();
  a.currentTime = 0;
  return a.play().then(
    () => (remember(), true),
    () => false,
  );
}

export function toggleMusik() {
  remember();
  if (playing) {
    const a = get();
    a.pause();
    a.currentTime = 0;
  } else playMusik();
}

export function stopMusik() {
  audio?.pause();
}

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

/** [spielt gerade, schon einmal gestartet] */
export function useMusik() {
  const on = useSyncExternalStore(subscribe, () => playing, () => false);
  const seen = useSyncExternalStore(subscribe, musikSeen, () => true);
  return [on, seen] as const;
}
