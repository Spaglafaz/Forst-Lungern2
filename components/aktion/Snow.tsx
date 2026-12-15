'use client';

import { useEffect, useRef } from 'react';
import { motionEnabled } from '../motion/gsap';

/* ---------- Flockenformen: einmal pro Seitenaufruf zufällig gezeichnet, dann nur noch kopiert ---------- */

type Kind = 'korn' | 'klumpen' | 'wild' | 'unscharf';
type Sprite = { cv: HTMLCanvasElement; kind: Kind };
const S = 128; // Grösse einer Vorlage in Pixeln
const OFF = 4000; // Trick für weiche Kanten: nur den Schatten zeichnen (funktioniert in allen Browsern)
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
let SPRITES: Sprite[] | null = null;

function canvas(draw: (g: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d')!;
  g.translate(S / 2, S / 2);
  draw(g);
  return cv;
}

/** Zeichnet `shape` nur als weichen Schein (Unschärfe `blur`) */
function soft(g: CanvasRenderingContext2D, color: string, blur: number, alpha: number, shape: () => void) {
  g.save();
  g.shadowColor = color;
  g.shadowBlur = blur;
  g.shadowOffsetX = OFF;
  g.globalAlpha = alpha;
  g.translate(-OFF, 0);
  shape();
  g.restore();
}

/** Unregelmässiger Klecks mit zackigem Rand */
function blob(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const n = Math.round(rnd(6, 10));
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(-0.25, 0.25);
    const q = r * rnd(0.5, 1.05);
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.fill();
}

/** Wilde Struktur: verästelte, zerzauste Eisnadeln ohne feste Form, wie ein echtes Flöckchen unter der Lupe */
function wild(g: CanvasRenderingContext2D, size: number) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const strand = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
    let px = x;
    let py = y;
    const steps = Math.round(rnd(2, 5));
    for (let i = 0; i < steps; i++) {
      a += rnd(-0.8, 0.8);
      const l = (len / steps) * rnd(0.6, 1.4);
      const nx = px + Math.cos(a) * l;
      const ny = py + Math.sin(a) * l;
      g.lineWidth = Math.max(0.8, w * (1 - i / (steps + 1)));
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(nx, ny);
      g.stroke();
      if (depth > 0 && Math.random() < 0.55) strand(nx, ny, a + rnd(0.6, 1.4) * (Math.random() < 0.5 ? -1 : 1), len * rnd(0.3, 0.6), w * 0.7, depth - 1);
      if (Math.random() < 0.25) blob(g, nx, ny, w * rnd(0.8, 1.8));
      px = nx;
      py = ny;
    }
  };
  // Kern: ein paar kleine, ungleiche Kleckse
  for (let i = 0; i < Math.round(rnd(1, 4)); i++) blob(g, rnd(-4, 4), rnd(-4, 4), rnd(2.5, 6));
  const arms = Math.round(rnd(3, 7));
  for (let i = 0; i < arms; i++) strand(0, 0, rnd(0, Math.PI * 2), size * rnd(0.45, 1), rnd(1.6, 3), 2);
}

/** Klumpen aus zusammengeklebten Kristallen – so sieht der meiste Schnee in Wirklichkeit aus */
function clump(g: CanvasRenderingContext2D, color: string, fuzzy: boolean) {
  const stretch = rnd(0.55, 1);
  const turn = rnd(0, Math.PI);
  const parts = Array.from({ length: Math.round(rnd(7, 15)) }, () => {
    const d = 20 * Math.sqrt(Math.random());
    const a = rnd(0, Math.PI * 2);
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d * stretch;
    return {
      x: x * Math.cos(turn) - y * Math.sin(turn),
      y: x * Math.sin(turn) + y * Math.cos(turn),
      r: rnd(3, 8),
      a: rnd(0.55, 1),
      spike: Math.random() < 0.6 ? { a: rnd(0, Math.PI * 2), l: rnd(6, 16) } : null,
    };
  });
  const shape = () => {
    const base = g.globalAlpha;
    for (const p of parts) {
      g.globalAlpha = base * p.a;
      blob(g, p.x, p.y, p.r);
      if (p.spike) {
        g.lineWidth = rnd(1.2, 2.2);
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x + Math.cos(p.spike.a) * (p.r + p.spike.l), p.y + Math.sin(p.spike.a) * (p.r + p.spike.l));
        g.stroke();
      }
    }
  };
  if (fuzzy) {
    soft(g, color, 14, 1, shape); // ganz nah vor der Kamera: unscharf
    soft(g, color, 6, 0.6, shape);
    return;
  }
  soft(g, color, 10, 0.45, shape); // leichter Schimmer
  soft(g, color, 2, 1, shape); // weiche Kanten
}

function sprites(color: string): Sprite[] {
  const list: Sprite[] = [];
  const fill = (g: CanvasRenderingContext2D) => {
    g.fillStyle = color;
    g.strokeStyle = color;
  };
  for (let i = 0; i < 5; i++)
    list.push({
      kind: 'korn',
      cv: canvas((g) => {
        fill(g);
        soft(g, color, 6, 1, () => blob(g, 0, 0, rnd(18, 28)));
      }),
    });
  for (let i = 0; i < 10; i++)
    list.push({
      kind: 'klumpen',
      cv: canvas((g) => {
        fill(g);
        clump(g, color, false);
      }),
    });
  for (let i = 0; i < 4; i++)
    list.push({
      kind: 'unscharf',
      cv: canvas((g) => {
        fill(g);
        clump(g, color, true);
      }),
    });
  for (let i = 0; i < 12; i++)
    list.push({
      kind: 'wild',
      cv: canvas((g) => {
        fill(g);
        // Schimmer und Kontur brauchen dieselbe Zufallsform: Zufallszahlen beim ersten Zeichnen festhalten
        const seq: number[] = [];
        const orig = Math.random;
        let k = 0;
        Math.random = () => (k < seq.length ? seq[k++] : (seq[k++] = orig()));
        const shape = () => {
          k = 0;
          wild(g, rnd(34, 50));
        };
        try {
          soft(g, color, 7, 0.4, shape);
          soft(g, color, 1, 0.95, shape);
        } finally {
          Math.random = orig;
        }
      }),
    });
  return list;
}

/** Wählt eine Form nach Gewichtung, z. B. { korn: 5, klumpen: 4 } */
function pick(list: Sprite[], weights: Partial<Record<Kind, number>>) {
  const total = Object.values(weights).reduce((a, b) => a + (b ?? 0), 0);
  let x = Math.random() * total;
  let kind: Kind = 'klumpen';
  for (const [k, w] of Object.entries(weights) as [Kind, number][]) {
    if ((x -= w) <= 0) {
      kind = k;
      break;
    }
  }
  const of = list.filter((s) => s.kind === kind);
  return of[Math.floor(Math.random() * of.length)];
}

/* ---------- Schneefall ---------- */

type Flake = {
  x: number;
  y: number;
  r: number;
  v: number;
  a: number;
  s: Sprite;
  rot: number; // Drehung
  spin: number; // Drehgeschwindigkeit
  tumble: number; // Taumeln (Kippen um die eigene Achse)
  tumbleV: number;
  flat: number; // wie stark das Kippen sichtbar ist
  sway: number; // Ausschlag beim Pendeln
  swayF: number;
  p: number;
  vx: number; // zusätzliche Geschwindigkeit durch den Luftzug des Baums
  vy: number;
};

/**
 * Schneefall auf einem Canvas, aus bei «Bewegung reduzieren».
 * Jede Flocke hat eine eigene, zufällige, unregelmässige Form (Körnchen, zerzauste Eisnadeln, kleine Klumpen,
 * unscharfe Flocke ganz vorne),
 * dreht und taumelt, pendelt unterschiedlich und wird von leichten Windböen erfasst.
 * - Standard: dichter, feiner Schnee hinter dem Inhalt; pausiert ausserhalb des Bildschirms.
 * - `front`: wenige grosse Flocken über der ganzen Seite, auch vor Knöpfen und der Leiste unten.
 *   Läuft nur, solange Hero oder Infobereich zu sehen sind.
 */
export function Snow({ front = false }: { front?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext('2d');
    if (!cv || !g || !motionEnabled()) return;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    const flakes: Flake[] = [];
    const css = getComputedStyle(document.documentElement).getPropertyValue('--schnee').trim() || 'white';
    const list = (SPRITES ??= sprites(css));

    const make = (): Flake => {
      const z = Math.random() ** 2; // wenige nahe, viele ferne Flocken
      const s = front
        ? pick(list, { unscharf: 1.5, klumpen: 3, wild: 5 })
        : z < 0.35
          ? pick(list, { korn: 6, wild: 3, klumpen: 1.5 })
          : pick(list, { korn: 1.5, wild: 5, klumpen: 3 });
      const light = s.kind === 'wild' ? 0.8 : s.kind === 'korn' ? 1.15 : 1; // feine, lockere Flocken segeln langsamer
      const r = front ? (s.kind === 'unscharf' ? 6 : 4.5) + z * (s.kind === 'unscharf' ? 8 : 7) : (s.kind === 'korn' ? 0.9 : 1.4) + z * (s.kind === 'korn' ? 1.8 : 3.2);
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r,
        v: (front ? 70 + z * 80 : 24 + z * 50) * light * rnd(0.8, 1.2),
        a: front ? (s.kind === 'unscharf' ? rnd(0.55, 0.8) : rnd(0.75, 0.95)) : rnd(0.45, 0.65) + z * 0.35,
        s,
        rot: rnd(0, Math.PI * 2),
        spin: rnd(-1.4, 1.4) * (s.kind === 'wild' ? 1 : 0.6),
        tumble: rnd(0, Math.PI * 2),
        tumbleV: rnd(0.6, 2.2) * (Math.random() < 0.5 ? -1 : 1),
        flat: s.kind === 'wild' ? rnd(0.3, 0.65) : rnd(0.1, 0.3),
        sway: (front ? rnd(14, 40) : r * rnd(2.5, 7)) * (s.kind === 'wild' ? 1.4 : 1),
        swayF: rnd(0.35, 1.1),
        p: rnd(0, 6.28),
        vx: 0,
        vy: 0,
      };
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      // Anzahl anpassen statt neu streuen (Adressleiste auf dem Handy ändert die Höhe ständig)
      const count = front ? Math.round(Math.min(260, Math.max(100, (w * h) / 3750))) : Math.round(Math.min(1240, (w * h) / 800));
      while (flakes.length < count) flakes.push(make());
      flakes.length = count;
    };
    // Position und Tempo des fahrenden Christbaums (nur im Hero der Startseite)
    let treeX: number | null = null;
    let treeV = 0;
    const airflow = (dt: number) => {
      const tree = document.querySelector('.xmas-hero .xmas-crane__tree');
      if (!tree || dt <= 0) return null;
      const r = tree.getBoundingClientRect();
      const c = cv.getBoundingClientRect();
      const x = r.left + r.width / 2 - c.left;
      // nur waagrechtes Tempo: Scrollen verschiebt den Baum senkrecht und soll keinen Wind machen
      if (treeX !== null) treeV = treeV * 0.75 + ((x - treeX) / dt) * 0.25;
      treeX = x;
      if (Math.abs(treeV) < 100 || Math.abs(treeV) > 4000) return null; // Auspendeln am Ziel zählt nicht
      return { x, y: r.top + r.height * 0.42 - c.top, hw: r.width / 2, hh: r.height / 2, v: treeV, dir: Math.sign(treeV) };
    };
    const draw = (t: number) => {
      const dt = Math.max(0, Math.min((t - last) / 1000, 0.05));
      last = t;
      const sec = t / 1000;
      // Wind: ruhige Drift mit gelegentlichen Böen
      const gust = Math.max(0, Math.sin(sec / 4.3) * Math.sin(sec / 1.7 + 1)) ** 2;
      const wind = -8 + 10 * Math.sin(sec / 6.1) + 55 * gust;
      const wake = airflow(dt);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      for (const f of flakes) {
        const depth = f.v / 60;
        if (wake) {
          // Luftzug: hinter dem Baum wird der Schnee mitgerissen und verwirbelt (zwei gegenläufige Wirbel oben und unten)
          const dx = f.x - wake.x;
          const dy = f.y - wake.y;
          const u = dx / wake.hw;
          const behind = u * wake.dir < 0;
          const k = Math.exp(-((behind ? u / 2.6 : u / 0.8) ** 2) - (dy / wake.hh) ** 2 / 1.3);
          if (k > 0.01) {
            const d = Math.hypot(dx, dy) + 20;
            const turn = wake.dir * (dy > 0 ? 1 : -1) * (behind ? 1 : 0.3);
            const pull = wake.v * (behind ? 2.2 : 1.2) * k;
            const swirl = Math.abs(wake.v) * 2.6 * k * turn;
            f.vx += (pull - (dy / d) * swirl) * dt;
            f.vy += ((dx / d) * swirl - Math.abs(wake.v) * 0.25 * k * (dy < 0 ? 1 : -1)) * dt;
          }
        }
        if (f.vx || f.vy) {
          const damp = Math.exp(-1.3 * dt); // Wirbel legt sich wieder
          f.vx *= damp;
          f.vy *= damp;
          if (Math.abs(f.vx) + Math.abs(f.vy) < 0.5) f.vx = f.vy = 0;
        }
        f.y += (f.v + f.vy) * dt;
        f.x += (Math.sin(sec * f.swayF * 2 + f.p) * f.sway + Math.sin(sec * f.swayF * 5.3 + f.p * 2) * f.sway * 0.25 + wind * depth + f.vx) * dt;
        f.rot += (f.spin + gust * f.spin * 2 + (f.vx + f.vy) * 0.02) * dt;
        f.tumble += f.tumbleV * dt;
        const m = f.r * 2.2; // Rand, damit grosse Flocken nicht abrupt verschwinden
        if (f.y > h + m) {
          f.y = -m;
          f.x = rnd(-0.1, 1.1) * w;
        }
        if (f.x < -m) f.x = w + m;
        if (f.x > w + m) f.x = -m;
        // Drehen und Kippen (eine Achse wird schmaler, wie bei einer Münze, die sich dreht)
        const sx = 1 - f.flat + f.flat * Math.abs(Math.cos(f.tumble));
        const c = Math.cos(f.rot) * dpr;
        const s = Math.sin(f.rot) * dpr;
        g.setTransform(c * sx, s * sx, -s, c, f.x * dpr, f.y * dpr);
        g.globalAlpha = f.a;
        g.drawImage(f.s.cv, -f.r * 1.6, -f.r * 1.6, f.r * 3.2, f.r * 3.2);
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
