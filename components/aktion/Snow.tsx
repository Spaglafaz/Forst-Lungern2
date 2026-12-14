'use client';

import { useEffect, useRef } from 'react';
import { motionEnabled } from '../motion/gsap';

type Flake = { x: number; y: number; r: number; v: number; p: number; a: number };

/**
 * Schneefall auf einem Canvas, aus bei «Bewegung reduzieren».
 * - Standard: dichter, feiner Schnee hinter dem Inhalt; pausiert ausserhalb des Bildschirms.
 * - `front`: wenige grosse, weiche Flocken über der ganzen Seite, auch vor Knöpfen und der
 *   Leiste unten. Läuft nur, solange Hero oder Infobereich zu sehen sind.
 */
export function Snow({ front = false }: { front?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext('2d');
    if (!cv || !g || !motionEnabled()) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    const flakes: Flake[] = [];
    const css = getComputedStyle(document.documentElement).getPropertyValue('--schnee').trim() || 'white';

    // Weiche Flocke einmal vorzeichnen und dann nur noch kopieren (schneller als Verläufe pro Bild)
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const sg = sprite.getContext('2d')!;
    sg.filter = front ? 'blur(5px)' : 'blur(2px)';
    sg.fillStyle = css;
    sg.arc(32, 32, front ? 20 : 26, 0, 6.283);
    sg.fill();

    const make = (): Flake => {
      const z = Math.random() ** 2; // wenige nahe, viele ferne Flocken
      const base = { x: Math.random() * w, y: Math.random() * h, p: Math.random() * 6.28 };
      return front ? { ...base, r: 4 + z * 8, v: 75 + z * 85, a: 0.9 - z * 0.25 } : { ...base, r: 1.2 + z * 3.2, v: 26 + z * 52, a: 0.5 + z * 0.45 };
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Anzahl anpassen statt neu streuen (Adressleiste auf dem Handy ändert die Höhe ständig)
      const count = front ? Math.round(Math.min(85, Math.max(34, (w * h) / 11000))) : Math.round(Math.min(380, (w * h) / 2600));
      while (flakes.length < count) flakes.push(make());
      flakes.length = count;
    };
    const draw = (t: number) => {
      const dt = Math.max(0, Math.min((t - last) / 1000, 0.05));
      last = t;
      g.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt;
        f.x += (Math.sin(t / 1400 + f.p) * (front ? 22 : f.r * 5) - f.v * 0.12) * dt;
        if (f.y > h + 14) {
          f.y = -14;
          f.x = Math.random() * w * 1.1;
        }
        if (f.x < -14) f.x = w + 14;
        g.globalAlpha = f.a;
        g.drawImage(sprite, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      raf = requestAnimationFrame(draw);
    };

    const seen = new Set<Element>();
    let running = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      const on = seen.size > 0;
      if (front) cv.style.opacity = on ? '1' : '0';
      if (on === running) return;
      running = on;
      cancelAnimationFrame(raf);
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    const ro = new ResizeObserver(resize);
    resize();
    (front ? document.querySelectorAll('.hero, #christbaum') : [cv]).forEach((el) => io.observe(el));
    ro.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [front]);

  return <canvas ref={ref} className={'xmas xmas-snow' + (front ? ' xmas-snow--front' : '')} aria-hidden />;
}
