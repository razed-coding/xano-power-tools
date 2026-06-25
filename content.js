/**
 * Xano Power Tools — content script entry point.
 * Loads core utilities and feature modules; fails gracefully per module.
 */

import * as stateApi from './core/state.js';
import * as utils from './core/utils.js';
import { DomObserver } from './core/observer.js';
import { initModules, destroyModules } from './core/registry.js';
import { injectStyles } from './core/injectStyles.js';
import branchGuard from './modules/branchGuard.js';

const LOG_LABEL = 'content';
const VERSION = '2.0.0';

/** @type {import('./core/types.js').FeatureModule[]} */
const MODULES = [
  branchGuard,
];

/**
 * @returns {import('./core/types.js').FeatureContext}
 */
function createContext() {
  return {
    createObserver: (cb, opts) => new DomObserver(cb, opts),
    utils,
    state: stateApi,
  };
}

function bootstrap() {
  if (!utils.isXanoDashboard()) {
    return;
  }

  if (stateApi.isInitialized()) {
    utils.log('warn', LOG_LABEL, 'Already initialized');
    return;
  }

  utils.log('log', LOG_LABEL, `Xano Power Tools v${VERSION} starting…`);

  const context = createContext();

  injectStyles();
  initModules(MODULES, context).then(() => {
    stateApi.markInitialized();
    utils.log('log', LOG_LABEL, MODULES.length ? 'All modules loaded' : 'Core ready (no modules registered)');
  });

  window.addEventListener('pagehide', () => {
    destroyModules(MODULES);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
