/**
 * Hub skill network: the nodes drift a few pixels, the field links brighten
 * as a pulse crosses them, small dots flow from each skill into its field,
 * and each field gives off a slow ring on its own beat. Everything repeats
 * every PERIOD, so it never jumps.
 *
 * Progressive enhancement: SkillNetwork.astro renders the resting state, and
 * this only moves it. Nothing moves under prefers-reduced-motion, while the
 * figure is off screen, or while the tab is hidden. It loops, so it has a
 * pause button (WCAG 2.2.2). Only SVG attributes change (no style
 * attributes, so the CSP stays strict).
 *
 * Markup contract (SkillNetwork.astro):
 *   [data-skill-network]
 *     g[data-node="<domain>"]  g[data-skill="<i>"]
 *     line[data-link="<a>:<b>"]  line[data-spoke="<i>:<domain>"]
 *     circle[data-pulse="<i>"]  circle[data-flow="<i>:<domain>"]  circle.skill-net-ring
 *     button[data-skill-network-pause] (hidden)
 */
import { fields, quiet, skills } from '@/content/skill-network';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const PERIOD = 6000;
const TAU = Math.PI * 2;
const PAUSE_LABELS = {
  running: 'Pause the network animation',
  paused: 'Play the network animation',
} as const;

interface Point {
  x: number;
  y: number;
}

const wave = (t: number, cycles: number, phase: number) => Math.sin(TAU * cycles * t + phase);
const set = (el: Element, attrs: Record<string, number | string>) => {
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, typeof value === 'number' ? value.toFixed(2) : value);
};

export function mountSkillNetwork(): void {
  const root = document.querySelector<HTMLElement>('[data-skill-network]');
  if (root === null || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
  const pause = root.querySelector<HTMLButtonElement>('[data-skill-network-pause]');

  const nodeEls = new Map([...root.querySelectorAll<SVGGElement>('[data-node]')].map((el) => [el.dataset['node'] ?? '', el]));
  const ringEls = new Map([...nodeEls].map(([key, el]) => [key, el.querySelector('.skill-net-ring')]));
  const skillEls = [...root.querySelectorAll<SVGGElement>('[data-skill]')];
  const linkEls = [...root.querySelectorAll<SVGLineElement>('[data-link]')];
  const spokeEls = [...root.querySelectorAll<SVGLineElement>('[data-spoke]')];
  const pulseEls = [...root.querySelectorAll<SVGCircleElement>('[data-pulse]')];
  const flowEls = [...root.querySelectorAll<SVGCircleElement>('[data-flow]')];

  const base = new Map<string, Point>([...fields, quiet].map((node) => [node.domain, { x: node.x, y: node.y }]));

  /** One frame at t in [0, 1) of the period. */
  const draw = (t: number) => {
    const at = new Map<string, Point>();
    fields.forEach((field, i) => {
      at.set(field.domain, {
        x: field.x + 5 * wave(t, 1, i * 1.7),
        y: field.y + 4 * wave(t, 2, i * 2.3),
      });
    });
    at.set(quiet.domain, {
      x: quiet.x + 2 * wave(t, 1, 4),
      y: quiet.y + 2 * wave(t, 2, 1),
    });
    const skillAt = skills.map((skill, i) => ({
      x: skill.x + 2 * wave(t, 1, i),
      y: skill.y + 2 * wave(t, 1, i + 2),
    }));
    const pos = (key: string) => at.get(key) ?? base.get(key) ?? { x: 0, y: 0 };

    for (const [key, el] of nodeEls) {
      const from = base.get(key);
      const to = at.get(key);
      if (from && to)
        set(el, {
          transform: `translate(${(to.x - from.x).toFixed(2)} ${(to.y - from.y).toFixed(2)})`,
        });
    }
    skillEls.forEach((el, i) => {
      const skill = skills[i];
      const to = skillAt[i];
      if (skill && to)
        set(el, {
          transform: `translate(${(to.x - skill.x).toFixed(2)} ${(to.y - skill.y).toFixed(2)})`,
        });
    });

    linkEls.forEach((el, i) => {
      const [a = '', b = ''] = (el.dataset['link'] ?? '').split(':');
      const A = pos(a);
      const B = pos(b);
      set(el, { x1: A.x, y1: A.y, x2: B.x, y2: B.y });
      const pulse = pulseEls[i];
      if (pulse === undefined) return;
      const u = (t + i / pulseEls.length) % 1;
      const [from, to] = i % 2 ? [B, A] : [A, B];
      set(pulse, {
        cx: from.x + (to.x - from.x) * u,
        cy: from.y + (to.y - from.y) * u,
        opacity: 0.9 * Math.sin(Math.PI * u),
      });
    });

    spokeEls.forEach((el) => {
      const [index = '', domain = ''] = (el.dataset['spoke'] ?? '').split(':');
      const S = skillAt[Number(index)];
      const F = pos(domain);
      if (S) set(el, { x1: S.x, y1: S.y, x2: F.x, y2: F.y });
    });
    flowEls.forEach((el) => {
      const [index = '', domain = ''] = (el.dataset['flow'] ?? '').split(':');
      const i = Number(index);
      const S = skillAt[i];
      const F = pos(domain);
      if (S === undefined) return;
      const u = (t * 2 + i * 0.37) % 1;
      const a = Math.min(u / 0.6, 1);
      set(el, {
        cx: S.x + (F.x - S.x) * a,
        cy: S.y + (F.y - S.y) * a,
        opacity: u < 0.6 ? 0.8 * Math.sin(Math.PI * a) : 0,
      });
    });

    fields.forEach((field, i) => {
      const ring = ringEls.get(field.domain);
      if (!ring) return;
      const beat = (t + i * 0.25) % 1;
      set(ring, { r: 13 + beat * 16, opacity: 0.5 * (1 - beat) });
    });
  };

  let elapsed = 0;
  let last: number | undefined;
  let frame = 0;
  let paused = false;
  let visible = true;

  const tick = (now: number) => {
    if (last !== undefined) elapsed = (elapsed + now - last) % PERIOD;
    last = now;
    draw(elapsed / PERIOD);
    frame = requestAnimationFrame(tick);
  };
  const update = () => {
    const run = !paused && visible && document.visibilityState === 'visible';
    if (run && frame === 0) frame = requestAnimationFrame(tick);
    if (!run && frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = undefined;
    }
  };

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    update();
  }).observe(root);
  document.addEventListener('visibilitychange', update);

  if (pause) {
    pause.hidden = false;
    pause.addEventListener('click', () => {
      paused = !paused;
      pause.setAttribute('aria-pressed', String(paused));
      pause.setAttribute('aria-label', paused ? PAUSE_LABELS.paused : PAUSE_LABELS.running);
      update();
    });
  }
  update();
}
