'use client';

import { useSyncExternalStore } from 'react';
import { CHRISTBAUM } from '@/lib/data';
import { asset } from '@/lib/base';

/**
 * Eine gemeinsame Musik für das Grammophon am Christbaum-Schild und den Knopf unten links.
 * Läuft beim Seitenwechsel weiter, weil sie nicht an einer Seite hängt.
 *
 * Das Stück (13 s aus dem Social-Media-Video) hört mitten in der Musik auf. Damit die Wiederholung
 * nicht springt, läuft es über Web Audio: jede Runde startet kurz vor dem Ende der vorherigen,
 * und beide werden über FADE Sekunden ineinander geblendet.
 */
const FADE = 0.35;
const VOLUME = 0.7;

let ctx: AudioContext | null = null;
let buffer: AudioBuffer | null = null;
let loading: Promise<AudioBuffer> | null = null;
let master: GainNode | null = null;
let sources: AudioBufferSourceNode[] = [];
let timer = 0;
let nextStart = 0;
let playing = false;
let starting = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** Gleichmässige Überblendung (gleiche Lautstärke in der Mitte) */
const curve = (up: boolean) =>
  Float32Array.from({ length: 32 }, (_, i) => {
    const x = (i / 31) * (Math.PI / 2);
    return up ? Math.sin(x) : Math.cos(x);
  });

function load(c: AudioContext) {
  loading ??= fetch(asset(CHRISTBAUM.musik.src))
    .then((r) => r.arrayBuffer())
    .then((b) => c.decodeAudioData(b));
  loading.catch(() => (loading = null));
  return loading;
}

/** Eine Runde einplanen, die über FADE in die nächste übergeht */
function scheduleRound(first: boolean) {
  if (!ctx || !buffer || !master) return;
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  src.buffer = buffer;
  src.connect(g).connect(master);
  const t = nextStart;
  const end = t + buffer.duration;
  if (first) g.gain.setValueAtTime(1, t);
  else g.gain.setValueCurveAtTime(curve(true), t, FADE);
  g.gain.setValueCurveAtTime(curve(false), end - FADE, FADE);
  src.start(t);
  src.stop(end);
  src.onended = () => {
    sources = sources.filter((s) => s !== src);
    g.disconnect();
  };
  sources.push(src);
  nextStart = end - FADE;
}

function tick() {
  if (!ctx) return;
  while (nextStart - ctx.currentTime < 1.5) scheduleRound(false);
}

function stop() {
  window.clearInterval(timer);
  if (ctx && master) {
    const g = master;
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    const old = sources;
    window.setTimeout(() => {
      old.forEach((s) => {
        try {
          s.stop();
        } catch {}
      });
      g.disconnect();
    }, 450);
  }
  sources = [];
  master = null;
  if (playing) {
    playing = false;
    emit();
  }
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

/** Von vorne abspielen (in Endlosschleife); liefert false, wenn der Browser es (noch) nicht erlaubt */
export async function playMusik() {
  if (starting) return false;
  starting = true;
  try {
    // muss direkt im Klick passieren, darum vor dem ersten await
    ctx ??= new AudioContext();
    const resumed = ctx.resume();
    const c = ctx;
    const b = load(c);
    await Promise.race([resumed, new Promise((r) => setTimeout(r, 1500))]);
    if (c.state !== 'running') return false;
    buffer = await b;
    if (playing) return true;
    stop();
    master = c.createGain();
    master.gain.value = VOLUME;
    master.connect(c.destination);
    nextStart = c.currentTime + 0.05;
    scheduleRound(true);
    timer = window.setInterval(tick, 300);
    playing = true;
    remember();
    return true;
  } catch {
    return false;
  } finally {
    starting = false;
  }
}

export function toggleMusik() {
  remember();
  if (playing) stop();
  else playMusik();
}

export function stopMusik() {
  stop();
}

// Im Hintergrund (anderer Tab, Handy gesperrt) nicht weiterspielen
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) stop();
  });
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
