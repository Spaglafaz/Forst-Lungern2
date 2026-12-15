'use client';

import { useEffect, useRef, useState } from 'react';
import { CHRISTBAUM } from '@/lib/data';
import { asset } from '@/lib/base';
import { Icon } from '../ds/Icon';

const KEY = 'xmas-musik';
const seen = () => {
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
};

/**
 * Musik zum Christbaumverkauf. Browser spielen Ton erst nach einer Berührung oder einem Klick ab:
 * Der erste Klick irgendwo auf der Seite startet die Musik einmal pro Besuch. Mit dem Knopf unten
 * lässt sie sich jederzeit stoppen und wieder abspielen. Läuft beim Seitenwechsel weiter (sitzt in der Navigation).
 */
export function ChristbaumMusik() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(true);

  useEffect(() => {
    const a = new Audio(asset(CHRISTBAUM.musik.src));
    a.preload = 'none';
    a.volume = 0.7;
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    a.addEventListener('playing', on);
    a.addEventListener('pause', off);
    a.addEventListener('ended', off);
    audio.current = a;

    let done = seen();
    setPlayed(done);
    const start = (e: Event) => {
      if (done || (e.target instanceof Element && e.target.closest('.xmas-music'))) return;
      done = true;
      a.play().then(
        () => {
          remember();
          setPlayed(true);
          stop();
        },
        () => (done = false), // nicht erlaubt (z. B. nur gescrollt): beim nächsten Klick nochmals
      );
    };
    const stop = () => window.removeEventListener('pointerup', start, true);
    if (!done) window.addEventListener('pointerup', start, true);
    return () => {
      stop();
      a.pause();
      a.removeEventListener('playing', on);
      a.removeEventListener('pause', off);
      a.removeEventListener('ended', off);
    };
  }, []);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    remember();
    setPlayed(true);
    if (playing) {
      a.pause();
      a.currentTime = 0;
    } else {
      a.currentTime = 0;
      a.play().catch(() => {});
    }
  };

  return (
    <button
      type="button"
      className={'xmas xmas-music' + (playing ? ' is-playing' : '') + (played ? '' : ' is-new')}
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? 'Musik stoppen' : 'Musik zum Christbaumverkauf abspielen'}
    >
      {playing ? (
        <span className="xmas-music__bars" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Icon name="music" size={20} />
      )}
      <span className="xmas-music__label">{playing ? 'Musik stoppen' : CHRISTBAUM.musik.label}</span>
    </button>
  );
}
