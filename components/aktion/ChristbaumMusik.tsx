'use client';

import { useEffect } from 'react';
import { CHRISTBAUM } from '@/lib/data';
import { Icon } from '../ds/Icon';
import { musikSeen, playMusik, stopMusik, toggleMusik, useMusik } from './musik';

function Bars() {
  return (
    <span className="xmas-music__bars" aria-hidden>
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

/**
 * Musik zum Christbaumverkauf. Browser spielen Ton erst nach einer Berührung oder einem Klick ab:
 * Der erste Klick irgendwo auf der Seite startet die Musik einmal pro Besuch. Mit dem Knopf unten
 * links (auf allen Seiten) oder dem Grammophon am Christbaum-Schild lässt sie sich stoppen und wieder abspielen.
 */
export function ChristbaumMusik() {
  const [playing, seen] = useMusik();

  useEffect(() => {
    if (musikSeen()) return;
    let busy = false;
    const start = (e: Event) => {
      if (busy || musikSeen() || (e.target instanceof Element && e.target.closest('[data-xmas-music]'))) return;
      busy = true;
      // nicht erlaubt (z. B. nur gescrollt): beim nächsten Klick nochmals
      playMusik().then((ok) => {
        busy = false;
        if (ok) window.removeEventListener('pointerup', start, true);
      });
    };
    window.addEventListener('pointerup', start, true);
    return () => {
      window.removeEventListener('pointerup', start, true);
      stopMusik();
    };
  }, []);

  return (
    <button
      type="button"
      data-xmas-music
      className={'xmas xmas-music' + (playing ? ' is-playing' : '') + (seen ? '' : ' is-new')}
      onClick={toggleMusik}
      aria-pressed={playing}
      aria-label={playing ? 'Musik stoppen' : 'Musik zum Christbaumverkauf abspielen'}
    >
      {playing ? <Bars /> : <Icon name="music" size={20} />}
      <span className="xmas-music__label">{playing ? 'Musik stoppen' : CHRISTBAUM.musik.label}</span>
    </button>
  );
}
