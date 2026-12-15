'use client';

import { useRef } from 'react';
import { CHRISTBAUM, CONTACT } from '@/lib/data';
import { terminStatus, useChristbaum } from '@/lib/christbaum';
import { Button } from '../ds/Button';
import { Icon } from '../ds/Icon';
import { gsap, useGSAP, motionEnabled } from '../motion/gsap';
import { TLink } from '../motion/TLink';
import { SeilkranBaum } from './SeilkranBaum';
import { Grammophon } from './Grammophon';
import { Snow } from './Snow';

/** Im Hero der Startseite: Schneefall hinter der Schrift und der Baum am Seilkran. */
export function ChristbaumHero() {
  const { active } = useChristbaum();
  if (!active) return null;
  return (
    <div className="xmas xmas-hero">
      <Snow />
      <div className="xmas-hero__scene">
        <SeilkranBaum delay={1.1} link={{ href: '/#christbaum', label: CHRISTBAUM.titel + ' ' + CHRISTBAUM.kurz + ' – mehr erfahren' }}>
          <Grammophon />
        </SeilkranBaum>
      </div>
    </div>
  );
}

/** Balken zuoberst auf allen Seiten, mit Schneekante über der Navigation. */
export function ChristbaumBar({ status }: { status?: string }) {
  return (
    <TLink href="/#christbaum" className="xmas xmas-bar">
      <svg className="xmas-bar__tree" viewBox="0 0 20 24" aria-hidden>
        <path d="M10 1 L15 8 H12.5 L17 14 H14 L19 20 H11.2 V23.5 H8.8 V20 H1 L6 14 H3 L7.5 8 H5 Z" />
      </svg>
      <span className="xmas-bar__title">{CHRISTBAUM.titel}</span>
      <span className="xmas-bar__date">{CHRISTBAUM.kurz}</span>
      <span className="xmas-bar__status">{status ?? 'Forstwerkhof'}</span>
      <svg className="xmas-bar__drift" aria-hidden>
        <defs>
          <pattern id="xmas-drift" width="240" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 0 H240 V5 C228 4 222 9 208 9 C192 9 188 4 174 5 C160 6 156 13 138 13 C120 13 118 6 104 5 C90 4 86 10 70 10 C54 10 50 5 36 6 C22 7 14 6 0 5 Z" />
          </pattern>
        </defs>
        <rect width="100%" height="14" fill="url(#xmas-drift)" />
      </svg>
    </TLink>
  );
}

/** Infobereich auf der Startseite: Termine als Baum-Etiketten und Route. */
export function ChristbaumSection() {
  const { active, now } = useChristbaum();
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || !active || !motionEnabled()) return;
      const tags = root.querySelectorAll('.xmas-tag');
      const text = root.querySelectorAll('.xmas-info__text > *');
      gsap.set(text, { opacity: 0, y: 36 });
      gsap.set(tags, { opacity: 0, y: -50, rotation: (i) => (i ? -14 : 14), transformOrigin: '50% 0%' });
      const tl = gsap
        .timeline({ paused: true })
        .to(text, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1, clearProps: 'transform' })
        .to(tags, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.18 }, 0.2)
        .to(tags, { rotation: (i) => (i ? -1.8 : 2), duration: 2.4, ease: 'elastic.out(1, 0.28)', stagger: 0.18 }, 0.3);
      const io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          tl.play();
          io.disconnect();
        },
        { threshold: 0.2 },
      );
      io.observe(root.querySelector('.xmas-info__inner')!);
      return () => io.disconnect();
    },
    { scope: ref, dependencies: [active] },
  );

  if (!active) return null;
  return (
    <section className="xmas xmas-info" id="christbaum" ref={ref} aria-labelledby="christbaum-titel">
      <Snow />
      <div className="container xmas-info__inner">
        <div className="xmas-info__text">
          <h2 id="christbaum-titel">{CHRISTBAUM.titel}</h2>
          <p className="xmas-info__place">
            <Icon name="map-pin" size={20} />
            {CHRISTBAUM.ort}
          </p>
          <p className="xmas-info__copy">{CHRISTBAUM.text}</p>
          <div className="btn-row xmas-info__actions">
            <Button icon="map-pin" href={CONTACT.mapsGoogle}>
              Route zum Werkhof
            </Button>
            <Button variant="onDark" icon="phone" href={CONTACT.tel}>
              {CONTACT.telLabel}
            </Button>
          </div>
          <TLink href="/holzprodukte" className="xmas-info__holz">
            <Icon name="trees" size={26} />
            <span>
              {CHRISTBAUM.holz.text}
              <strong>{CHRISTBAUM.holz.link} →</strong>
            </span>
          </TLink>
        </div>
        <ul className="xmas-tags">
          {CHRISTBAUM.termine.map((t) => {
            const s = now === null ? null : terminStatus(t, now);
            return (
              <li key={t.start} className={'xmas-tag' + (s ? ' is-' + s.state : '')}>
                <span className="xmas-tag__status">{s ? s.label : 'Im Forstwerkhof'}</span>
                <span className="xmas-tag__weekday">{t.wochentag}</span>
                <span className="xmas-tag__day">{t.tag}</span>
                <span className="xmas-tag__month">{t.monat}</span>
                <span className="xmas-tag__time">
                  {t.von}–{t.bis} Uhr
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <svg className="xmas-info__drift" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden>
        <path className="xmas-info__drift-back" d="M0 48 C180 8 330 70 560 42 C800 12 930 62 1130 34 C1270 16 1370 30 1440 44 V91 H0 Z" />
        <path d="M0 70 C200 34 380 84 640 62 C880 42 1060 88 1240 62 C1330 50 1400 56 1440 66 V91 H0 Z" />
      </svg>
    </section>
  );
}
