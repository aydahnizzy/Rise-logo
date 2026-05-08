import { LOGO_SVG } from './logo';

interface PointerState {
  x: number;
  y: number;
  hover: number;
  tx: number;
  ty: number;
}

const POSITION_EASE = 0.18;
const STATE_EASE = 0.12;

export function mountHolographicLogo(el: HTMLElement): void {
  const mask = `url("data:image/svg+xml;utf8,${encodeURIComponent(LOGO_SVG)}")`;
  el.style.setProperty('--logo-mask', mask);

  const target: PointerState  = { x: 50, y: 50, hover: 0, tx: 0, ty: 0 };
  const current: PointerState = { x: 50, y: 50, hover: 0, tx: 0, ty: 0 };

  const tick = (): void => {
    current.x     += (target.x     - current.x)     * POSITION_EASE;
    current.y     += (target.y     - current.y)     * POSITION_EASE;
    current.hover += (target.hover - current.hover) * STATE_EASE;
    current.tx    += (target.tx    - current.tx)    * STATE_EASE;
    current.ty    += (target.ty    - current.ty)    * STATE_EASE;

    const angle  = (current.x - 50) * 6 + (current.y - 50) * 3;
    const stripe = 55 + (current.x - 50) * 0.6 - (current.y - 50) * 0.9;
    const shine  = current.x;

    const s = el.style;
    s.setProperty('--mx', current.x.toFixed(2) + '%');
    s.setProperty('--my', current.y.toFixed(2) + '%');
    s.setProperty('--hover', current.hover.toFixed(3));
    s.setProperty('--tx', current.tx.toFixed(3));
    s.setProperty('--ty', current.ty.toFixed(3));
    s.setProperty('--angle', angle.toFixed(2) + 'deg');
    s.setProperty('--stripe', stripe.toFixed(2) + 'deg');
    s.setProperty('--shine', shine.toFixed(2) + '%');

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  el.addEventListener('pointerenter', () => {
    target.hover = 1;
  });

  el.addEventListener('pointerleave', () => {
    target.hover = 0;
    target.x = 50;
    target.y = 50;
    target.tx = 0;
    target.ty = 0;
  });

  el.addEventListener('pointermove', (e: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width)  * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;
    target.x  = clamp(x, 0, 100);
    target.y  = clamp(y, 0, 100);
    target.tx = (target.x - 50) / 50;
    target.ty = (target.y - 50) / 50;
  });
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
