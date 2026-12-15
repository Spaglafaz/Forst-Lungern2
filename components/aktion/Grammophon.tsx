'use client';

import { useEffect, useState } from 'react';
import { toggleMusik, useMusik } from './musik';

/** Achtelnote (für die Noten, die über der Platte aufsteigen) */
const NOTE = 'M0 0 v-13 q5 2 7 6 q-3-2-5-2 v10 a3.4 2.6 -20 1 1 -2-1 z';
/** Messing-Ecken des Koffers */
const CORNERS = [
  [26, 94],
  [68, 94],
  [26, 104],
  [68, 104],
];

/**
 * Altes Koffer-Grammophon, das auf dem Christbaum-Schild steht und mitfährt.
 * Auf Deckel und Koffer sammelt sich langsam Schnee; ein Klick spielt die Musik
 * (und schüttelt den Schnee ab, danach sammelt er sich von neuem).
 */
export function Grammophon() {
  const [playing, seen] = useMusik();
  const [round, setRound] = useState(0);

  // Beim Abspielen fällt der Schnee ab und beginnt wieder von vorne
  useEffect(() => {
    if (playing) setRound((r) => r + 1);
  }, [playing]);

  return (
    <button
      type="button"
      data-xmas-music
      className={'xmas-gram' + (playing ? ' is-playing' : '') + (seen ? '' : ' is-new')}
      onClick={toggleMusik}
      aria-pressed={playing}
      aria-label={playing ? 'Musik stoppen' : 'Grammophon: Musik zum Christbaumverkauf abspielen'}
      title={playing ? 'Musik stoppen' : 'Musik abspielen'}
    >
      <svg viewBox="22 62 58 47" aria-hidden>
        <defs>
          <radialGradient id="gram-schein">
            <stop offset="0" style={{ stopColor: 'var(--licht-300)', stopOpacity: 0.8 }} />
            <stop offset="1" style={{ stopColor: 'var(--licht-500)', stopOpacity: 0 }} />
          </radialGradient>
        </defs>
        <ellipse className="xmas-gram__glow" cx="50" cy="86" rx="34" ry="26" fill="url(#gram-schein)" />

        {/* offener Deckel, innen Samt */}
        <g className="xmas-gram__lid">
          <path className="xmas-gram__lid-out" d="M30 94 L35 73 L69 73 L66 94 Z" />
          <path className="xmas-gram__velvet" d="M33 93 L37.5 76 L66.5 76 L64 93 Z" />
          <path className="xmas-gram__brass-line" d="M47 73 Q51 68.5 55 73" />
        </g>

        {/* Koffer mit Messing-Ecken und Kurbel */}
        <rect className="xmas-gram__case" x="26" y="94" width="46" height="14" rx="2" />
        <path className="xmas-gram__seam" d="M29 101 H69" />
        {CORNERS.map(([x, y]) => (
          <rect key={x + '-' + y} className="xmas-gram__corner" x={x} y={y} width="4" height="4" rx="0.6" />
        ))}
        <path className="xmas-gram__brass-line" d="M72 100 h5 v-5" />
        <circle className="xmas-gram__knob" cx="77" cy="94.5" r="1.6" />

        {/* Platte (dreht sich beim Spielen) und Tonarm */}
        <g transform="translate(49 94) scale(1 0.19)">
          <g className="xmas-gram__disc">
            <circle r="15" className="xmas-gram__record" />
            <circle r="10.5" className="xmas-gram__groove" />
            <path d="M-13 -5 A14 14 0 0 1 -5 -13" className="xmas-gram__shine" />
            <circle r="3.6" className="xmas-gram__label" />
          </g>
        </g>
        <path className="xmas-gram__brass-line" d="M64.5 94.5 L61 90.5 L55 93.2" />
        <circle className="xmas-gram__knob" cx="64.5" cy="94.5" r="1.2" />

        {/* Schnee, der sich langsam ansammelt (key: nach dem Abschütteln neu) */}
        <g key={round} className={'xmas-gram__snow' + (round ? ' is-again' : '')}>
          <path d="M33 73.4 C37 68.6 43 70.8 49 69.4 C56 67.6 64 69.8 71 73.4 Z" />
          <path d="M24.8 94.4 C26 91.6 30 91.2 32.6 92.2 L32.6 94.4 Z" />
          <path d="M66 94.4 C67.4 92 71 91.8 73 94.4 Z" />
        </g>

        {/* Noten, die beim Spielen über der Platte aufsteigen */}
        <g className="xmas-gram__notes">
          <g className="xmas-gram__note">
            <path d={NOTE} transform="translate(44 88) scale(0.42)" />
          </g>
          <g className="xmas-gram__note">
            <path d={NOTE} transform="translate(52 86) scale(0.34)" />
          </g>
          <g className="xmas-gram__note">
            <path d={NOTE} transform="translate(38 90) scale(0.38)" />
          </g>
        </g>
      </svg>
    </button>
  );
}
