/**
 * Global extension state — single source of truth for feature flags and shared data.
 */

const state = {
  initialized: false,
  debug: false,
  features: {},
  /** @type {Map<string, unknown>} */
  cache: new Map(),
};

/**
 * @param {string} featureId
 * @param {Record<string, unknown>} data
 */
export function setFeatureState(featureId, data) {
  state.features[featureId] = { ...state.features[featureId], ...data };
}

/**
 * @param {string} featureId
 * @returns {Record<string, unknown>}
 */
export function getFeatureState(featureId) {
  return state.features[featureId] || {};
}

/**
 * @param {boolean} enabled
 */
export function setDebug(enabled) {
  state.debug = Boolean(enabled);
}

export function isDebug() {
  return state.debug;
}

export function getState() {
  return state;
}

export function markInitialized() {
  state.initialized = true;
}

export function isInitialized() {
  return state.initialized;
}
