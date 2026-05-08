import { LOGO_SVG } from './logo';

interface Particle {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const SPRING = 0.075;
const DAMP = 0.78;
const PUSH = 7;
const DRAG = 1.0;
const RADIUS_CSS = 60;
const HOVER_EASE = 0.12;

export function mountParticleLogo(host: HTMLElement, canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas 2d context unavailable');

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles: Particle[] = [];
  let svgImg: HTMLImageElement | null = null;

  const ptr = { x: 0, y: 0, px: 0, py: 0, hasPos: false, active: false };
  let hoverTarget = 0;
  let hover = 0;

  const blob = new Blob([LOGO_SVG], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    svgImg = img;
    URL.revokeObjectURL(url);
    sample();
  };
  img.src = url;

  const resize = (): void => {
    const rect = host.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    sample();
  };

  const sample = (): void => {
    if (!svgImg) return;
    const w = canvas.width;
    const h = canvas.height;
    if (w === 0 || h === 0) return;

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (!octx) return;
    octx.drawImage(svgImg, 0, 0, w, h);
    const data = octx.getImageData(0, 0, w, h).data;

    const step = Math.max(2, Math.round(3 * dpr));
    const next: Particle[] = [];
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        if (data[(y * w + x) * 4 + 3] > 100) {
          const jx = (Math.random() - 0.5) * step * 0.4;
          const jy = (Math.random() - 0.5) * step * 0.4;
          next.push({
            hx: x + jx,
            hy: y + jy,
            x: x + jx,
            y: y + jy,
            vx: 0,
            vy: 0,
          });
        }
      }
    }
    particles = next;
  };

  new ResizeObserver(resize).observe(host);
  resize();

  host.addEventListener('pointerenter', () => {
    ptr.active = true;
    hoverTarget = 1;
  });
  host.addEventListener('pointerleave', () => {
    ptr.active = false;
    ptr.hasPos = false;
    hoverTarget = 0;
  });
  host.addEventListener('pointermove', (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * dpr;
    const cy = (e.clientY - rect.top) * dpr;
    if (!ptr.hasPos) {
      ptr.px = cx;
      ptr.py = cy;
      ptr.hasPos = true;
    }
    ptr.x = cx;
    ptr.y = cy;
  });

  const RADIUS = RADIUS_CSS * dpr;
  const RADIUS2 = RADIUS * RADIUS;
  const dotR = Math.max(1, 1.7 * dpr);

  const tick = (): void => {
    hover += (hoverTarget - hover) * HOVER_EASE;

    const cvx = ptr.hasPos ? ptr.x - ptr.px : 0;
    const cvy = ptr.hasPos ? ptr.y - ptr.py : 0;
    ptr.px = ptr.x;
    ptr.py = ptr.y;

    const cursorActive = ptr.active && ptr.hasPos && hover > 0.05;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.vx += (p.hx - p.x) * SPRING;
      p.vy += (p.hy - p.y) * SPRING;

      if (cursorActive) {
        const dx = p.x - ptr.x;
        const dy = p.y - ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < RADIUS2 && d2 > 0.01) {
          const dist = Math.sqrt(d2);
          const f = 1 - dist / RADIUS;
          const ff = f * f;
          p.vx += (dx / dist) * ff * PUSH;
          p.vy += (dy / dist) * ff * PUSH;
          p.vx += cvx * ff * DRAG;
          p.vy += cvy * ff * DRAG;
        }
      }

      p.vx *= DAMP;
      p.vy *= DAMP;
      p.x += p.vx;
      p.y += p.vy;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0898A0';
    ctx.beginPath();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.moveTo(p.x + dotR, p.y);
      ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
    }
    ctx.fill();

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
