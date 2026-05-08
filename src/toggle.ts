const STORAGE_KEY = 'rise:gradient';

export function mountGradientToggle(button: HTMLButtonElement, logo: HTMLElement): void {
  const stored = localStorage.getItem(STORAGE_KEY);
  const initial = stored === null ? true : stored === 'on';
  apply(initial);

  button.addEventListener('click', () => {
    const next = button.getAttribute('aria-pressed') !== 'true';
    apply(next);
    localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
  });

  function apply(on: boolean): void {
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
    logo.classList.toggle('no-gradient', !on);
  }
}
