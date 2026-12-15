'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP, motionEnabled } from '../motion/gsap';
import { asset } from '@/lib/base';
import { CHRISTBAUM } from '@/lib/data';
import { TLink } from '../motion/TLink';

const CABLE_DEG = 4; // Neigung des Tragseils, gleich wie in .xmas-crane__cable
const n = (v: number) => Math.round(v * 10) / 10;

/** Lichterketten: sechs leicht durchhängende Reihen, nach unten breiter */
const LIGHTS = [0, 1, 2, 3, 4, 5].flatMap((r) => {
  const y = 148 + r * 45;
  const half = 12 + r * 17;
  const count = 2 + r;
  return Array.from({ length: count + 1 }, (_, k) => {
    const u = (k / count) * 2 - 1;
    return { x: n(160 + u * half), y: n(y + (1 - u * u) * 9 + u * (r % 2 ? 8 : -8)) };
  });
});

/**
 * Der Christbaum schwebt am Seilkran ein, pendelt aus, dann gehen die Lichter an.
 * Kommt immer von links quer durchs Bild, vor der Überschrift und hinter den Knöpfen durch.
 * Startet erst, wenn die Szene sichtbar ist.
 */
export function SeilkranBaum({
  delay = 0,
  link,
  children,
}: {
  delay?: number;
  /** Klick auf den Baum führt hierhin */
  link?: { href: string; label: string };
  /** Hängt am Schild und schwingt mit (z. B. der Musik-Knopf) */
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || !motionEnabled()) return;
      const $ = (s: string) => root.querySelectorAll(s);
      const load = root.querySelector<HTMLElement>('.xmas-crane__load')!;
      const swing = $('.xmas-swing');
      const nudge = $('.xmas-nudge');
      const wide = window.matchMedia('(min-width: 1000px)').matches;
      // Startpunkt knapp ausserhalb des Bildes links
      const dist = -(load.offsetLeft + load.offsetWidth + 60);
      const travel = wide ? 3.6 : 3.2;
      const k = wide ? -1 : -0.8; // Pendelrichtung und -stärke
      const pivot = { transformOrigin: '50% 0%' };

      gsap.set(load, { x: dist, y: -dist * Math.tan((CABLE_DEG * Math.PI) / 180) });
      gsap.set(swing, { rotation: -9 * k, ...pivot });
      gsap.set(nudge, { rotation: 0, ...pivot });
      gsap.set($('.xmas-light, .xmas-glow'), { opacity: 0 });
      gsap.set($('.xmas-star'), { scale: 0, rotation: -120, transformOrigin: '50% 50%' });

      const tl = gsap
        .timeline({ paused: true, delay })
        .to(load, { x: 0, y: 0, duration: travel, ease: 'power1.out' }, 0)
        .to(swing, { rotation: 8 * k, duration: 1.3, ease: 'sine.inOut' }, travel - 1.3)
        .to(swing, { rotation: -5 * k, duration: 1.1, ease: 'sine.inOut' })
        .to(swing, { rotation: 2.8 * k, duration: 1.05, ease: 'sine.inOut' })
        .to(swing, { rotation: -1.2 * k, duration: 1.2, ease: 'sine.inOut' })
        .to(swing, { rotation: 1.2 * k, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 })
        .to($('.xmas-light'), { opacity: 1, duration: 0.25, stagger: { each: 0.045, from: 'end' } }, travel + 0.1)
        .to($('.xmas-glow'), { opacity: 1, duration: 1.4, ease: 'power1.out' }, travel + 0.5)
        .to($('.xmas-star'), { scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(2.2)' }, travel + 1.5)
        .call(() => root.classList.add('is-lit'), [], travel + 2.4);

      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? tl.play() : tl.pause()), { threshold: 0.15 });
      io.observe(root);

      // Mit der Maus anstupsen
      const push = contextSafe(() => {
        gsap.killTweensOf(nudge);
        gsap
          .timeline({ defaults: { ease: 'sine.inOut' } })
          .to(nudge, { rotation: 4, duration: 0.5 })
          .to(nudge, { rotation: -3, duration: 0.8 })
          .to(nudge, { rotation: 1.5, duration: 0.8 })
          .to(nudge, { rotation: 0, duration: 0.8 });
      });
      load.addEventListener('pointerenter', push);
      return () => {
        io.disconnect();
        load.removeEventListener('pointerenter', push);
        root.classList.remove('is-lit');
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="xmas-crane">
      <span className="xmas-crane__cable" aria-hidden />
      <div className="xmas-crane__load">
        <div className="xmas-swing">
          <div className="xmas-nudge">
            <span className="xmas-crane__rope" aria-hidden />
            <Tree link={link}>
              <svg className="xmas-crane__tree" viewBox="0 66 320 540" aria-hidden>
                <defs>
                  <radialGradient id="xmas-bulb">
                    <stop offset="0" style={{ stopColor: 'var(--licht-100)' }} />
                    <stop offset="0.28" style={{ stopColor: 'var(--licht-300)' }} />
                    <stop offset="0.4" style={{ stopColor: 'var(--licht-500)', stopOpacity: 0.45 }} />
                    <stop offset="1" style={{ stopColor: 'var(--licht-500)', stopOpacity: 0 }} />
                  </radialGradient>
                  <radialGradient id="xmas-halo">
                    <stop offset="0" style={{ stopColor: 'var(--licht-500)', stopOpacity: 0.42 }} />
                    <stop offset="1" style={{ stopColor: 'var(--licht-500)', stopOpacity: 0 }} />
                  </radialGradient>
                </defs>
                <ellipse className="xmas-glow" cx="160" cy="290" rx="215" ry="250" fill="url(#xmas-halo)" />
                <path className="xmas-rope" d="M160 450 L62 518 M160 450 L258 518" />
                <image href={asset('/assets/aktion/christbaum.webp')} x="0" y="66" width="320" height="400" />
                {LIGHTS.map((l, i) => (
                  <circle key={i} className="xmas-light" cx={l.x} cy={l.y} r="11" fill="url(#xmas-bulb)" style={{ animationDelay: n(((i * 7) % 11) * 0.37) + 's' }} />
                ))}
                <path
                  className="xmas-star"
                  d="M160 70 L165.6 86.3 L182.8 86.6 L169.1 97 L174.1 113.4 L160 103.6 L145.9 113.4 L150.9 97 L137.2 86.6 L154.4 86.3 Z"
                />
                <rect className="xmas-board" x="16" y="516" width="288" height="82" rx="3" />
                <path className="xmas-grain" d="M18 532 C90 527 180 538 302 530 M18 560 C110 566 210 554 302 562 M18 590 C80 585 200 595 302 588" />
                <path
                  className="xmas-cap"
                  d="M14 520 C18 510 34 513 46 511 C64 506 82 513 100 510 C128 506 150 513 176 510 C204 506 226 513 250 510 C272 507 300 508 306 520 C300 525 290 519 280 522 C262 526 250 519 232 522 C206 526 190 519 168 522 C140 526 126 519 104 522 C80 526 66 519 46 523 C34 525 22 525 14 520 Z"
                />
                <text className="xmas-board__title" x="160" y="557" textAnchor="middle">
                  {CHRISTBAUM.titel}
                </text>
                <text className="xmas-board__date" x="160" y="584" textAnchor="middle">
                  {CHRISTBAUM.kurz}
                </text>
              </svg>
            </Tree>
            {children && <div className="xmas-crane__extra">{children}</div>}
          </div>
        </div>
        {/* Laufwagen auf dem Tragseil */}
        <svg className="xmas-trolley" viewBox="0 0 320 40" aria-hidden>
          <g transform={`rotate(-${CABLE_DEG} 160 18)`}>
            <path d="M132 16 H188 L178 34 H142 Z" />
            <circle cx="142" cy="9" r="8" />
            <circle cx="178" cy="9" r="8" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function Tree({ link, children }: { link?: { href: string; label: string }; children: ReactNode }) {
  if (!link) return children;
  return (
    <TLink href={link.href} className="xmas-crane__link" aria-label={link.label}>
      {children}
    </TLink>
  );
}
