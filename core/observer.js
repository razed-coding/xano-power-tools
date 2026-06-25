/**
 * MutationObserver wrapper with debouncing and safe teardown.
 */

import { debugLog } from './utils.js';

/**
 * @typedef {Object} DomObserverOptions
 * @property {number} [debounceMs=300]
 * @property {MutationObserverInit} [observerOptions]
 * @property {string} [label='observer']
 */

export class DomObserver {
  /**
   * @param {(mutations: MutationRecord[]) => void} callback
   * @param {DomObserverOptions} [options]
   */
  constructor(callback, options = {}) {
    this.callback = callback;
    this.debounceMs = options.debounceMs ?? 300;
    this.observerOptions = {
      childList: true,
      subtree: true,
      ...options.observerOptions,
    };
    this.label = options.label || 'observer';
    /** @type {MutationObserver | null} */
    this.observer = null;
    /** @type {ReturnType<typeof setTimeout> | null} */
    this._debounceTimer = null;
    this._started = false;
  }

  /**
   * @param {ParentNode} [root]
   */
  start(root = document.body) {
    if (this._started || !root) return;
    this._started = true;

    this.observer = new MutationObserver((mutations) => {
      if (this._debounceTimer) clearTimeout(this._debounceTimer);
      this._debounceTimer = setTimeout(() => {
        this._debounceTimer = null;
        try {
          this.callback(mutations);
        } catch (err) {
          debugLog(this.label, 'Observer callback error (non-fatal):', err);
        }
      }, this.debounceMs);
    });

    try {
      this.observer.observe(root, this.observerOptions);
      debugLog(this.label, 'Observer started');
    } catch (err) {
      debugLog(this.label, 'Failed to start observer:', err);
      this._started = false;
    }
  }

  stop() {
    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
    }
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this._started = false;
    debugLog(this.label, 'Observer stopped');
  }

  get started() {
    return this._started;
  }
}
