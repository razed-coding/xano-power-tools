/**
 * Shared type definitions (JSDoc only — no runtime).
 */

/**
 * @typedef {Object} FeatureContext
 * @property {import('./observer.js').DomObserver} createObserver
 * @property {typeof import('./utils.js')} utils
 * @property {typeof import('./state.js')} state
 */

/**
 * @typedef {Object} FeatureModule
 * @property {string} id
 * @property {string} name
 * @property {(ctx: FeatureContext) => void | Promise<void>} init
 * @property {() => void} [destroy]
 * @property {(ctx: FeatureContext) => boolean} [enabled]
 */

export {};
