'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
import { CHRISTBAUM } from './data';

type Termin = (typeof CHRISTBAUM.termine)[number];
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** Kalendertag in Schweizer Zeit als Zahl (für «noch x Tage») */
const day = (ms: number) => Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(ms)) / 86400000;

export type TerminStatus = { state: 'kommend' | 'offen' | 'vorbei'; label: string };

export function terminStatus(t: Termin, now: number): TerminStatus {
  if (now >= Date.parse(t.ende)) return { state: 'vorbei', label: 'Vorbei' };
  const start = Date.parse(t.start);
  if (now >= start) return { state: 'offen', label: 'Jetzt offen' };
  const d = day(start) - day(now);
  return { state: 'kommend', label: d === 0 ? 'Heute ab ' + t.von : d === 1 ? 'Morgen ab ' + t.von : 'Noch ' + d + ' Tage' };
}

/**
 * Läuft die Aktion noch? Rechnet im Browser (statischer Export), deshalb ist `now` zuerst null.
 * Nach dem letzten Termin blendet sich alles von selbst aus, ohne neue Veröffentlichung.
 */
export function useChristbaum() {
  const [now, setNow] = useState<number | null>(null);
  useIsoLayoutEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, []);

  const last = CHRISTBAUM.termine[CHRISTBAUM.termine.length - 1];
  const active = now === null || now < Date.parse(last.ende);
  const next = now === null ? undefined : CHRISTBAUM.termine.find((t) => now < Date.parse(t.ende));
  return { active, now, next: next && now !== null ? terminStatus(next, now) : undefined };
}
