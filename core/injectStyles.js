/**
 * Inlined at build time — see scripts/build.mjs (css loader: text).
 */
import xptCss from '../styles/xpt.css';

/**
 * Inject extension CSS only on confirmed Xano pages.
 */
export function injectStyles() {
  if (document.getElementById('xpt-styles')) return;

  const style = document.createElement('style');
  style.id = 'xpt-styles';
  style.textContent = xptCss;
  document.head.appendChild(style);
}
