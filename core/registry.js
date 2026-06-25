/**
 * Module registry — loads and manages feature modules.
 */

import { log } from './utils.js';
import { setFeatureState } from './state.js';

/** @typedef {import('./types.js').FeatureModule} FeatureModule */
/** @typedef {import('./types.js').FeatureContext} FeatureContext */

const MODULE_LABEL = 'registry';

/**
 * @param {FeatureModule[]} modules
 * @param {FeatureContext} context
 */
export async function initModules(modules, context) {
  for (const mod of modules) {
    try {
      if (mod.enabled && !mod.enabled(context)) {
        log('info', MODULE_LABEL, `Skipped ${mod.id} (not enabled for this page)`);
        continue;
      }
      await mod.init(context);
      setFeatureState(mod.id, { active: true });
      log('log', MODULE_LABEL, `Initialized: ${mod.name}`);
    } catch (err) {
      setFeatureState(mod.id, { active: false, error: String(err) });
      log('error', MODULE_LABEL, `Failed to init ${mod.id}:`, err);
    }
  }
}

/**
 * @param {FeatureModule[]} modules
 */
export function destroyModules(modules) {
  for (const mod of modules) {
    try {
      if (typeof mod.destroy === 'function') {
        mod.destroy();
      }
      setFeatureState(mod.id, { active: false });
    } catch (err) {
      log('error', MODULE_LABEL, `Failed to destroy ${mod.id}:`, err);
    }
  }
}
