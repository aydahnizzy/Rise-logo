import './style.css';
import { mountHolographicLogo } from './holographic';
import { mountParticleLogo } from './particles';
import { mountGradientToggle } from './toggle';

const logo = document.getElementById('logo');
const canvas = document.getElementById('logo-canvas');
const toggle = document.getElementById('gradient-toggle');
if (!(logo instanceof HTMLElement)) {
  throw new Error('#logo element not found');
}
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('#logo-canvas element not found');
}
if (!(toggle instanceof HTMLButtonElement)) {
  throw new Error('#gradient-toggle element not found');
}
mountHolographicLogo(logo);
mountParticleLogo(logo, canvas);
mountGradientToggle(toggle, logo);
