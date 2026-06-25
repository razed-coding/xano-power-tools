/**
 * Shared utilities for Xano Power Tools.
 */

import { isDebug } from './state.js';

const PREFIX = '[XPT]';

/**
 * @param {'log' | 'warn' | 'error' | 'info'} level
 * @param {string} module
 * @param {...unknown} args
 */
export function log(level, module, ...args) {
  const fn = console[level] || console.log;
  fn(`${PREFIX} [${module}]`, ...args);
}

/**
 * @param {string} module
 * @param {...unknown} args
 */
export function debugLog(module, ...args) {
  if (isDebug()) {
    log('log', module, ...args);
  }
}

/**
 * @param {number} ms
 * @param {(...args: unknown[]) => void} fn
 * @returns {(...args: unknown[]) => void}
 */
export function debounce(ms, fn) {
  let timer = null;
  return (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * @param {number} ms
 * @param {(...args: unknown[]) => void} fn
 * @returns {(...args: unknown[]) => void}
 */
export function throttle(ms, fn) {
  let last = 0;
  let pending = null;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      fn(...args);
    } else if (!pending) {
      pending = setTimeout(() => {
        pending = null;
        last = Date.now();
        fn(...args);
      }, ms - (now - last));
    }
  };
}

/**
 * @param {string} tag
 * @param {string} [className]
 * @param {Record<string, string>} [attrs]
 * @param {(string | Node)[]} [children]
 * @returns {HTMLElement}
 */
export function el(tag, className = '', attrs = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'dataset') {
      for (const [dk, dv] of Object.entries(value)) {
        node.dataset[dk] = dv;
      }
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, value);
    }
  }
  for (const child of children) {
    if (child == null) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

/**
 * Safely query — returns null on failure instead of throwing.
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {Element | null}
 */
export function safeQuery(selector, root = document) {
  try {
    return root.querySelector(selector);
  } catch {
    return null;
  }
}

/**
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {Element[]}
 */
export function safeQueryAll(selector, root = document) {
  try {
    return Array.from(root.querySelectorAll(selector));
  } catch {
    return [];
  }
}

/**
 * @param {Element} node
 * @param {string} key
 * @returns {boolean}
 */
export function hasClassPrefix(node, key) {
  return node.classList?.contains(key) || node.hasAttribute?.(`data-xpt-${key}`);
}

/**
 * @param {Element} node
 */
export function markProcessed(node, featureId) {
  node.setAttribute('data-xpt-processed', featureId);
}

/**
 * @param {Element} node
 * @param {string} featureId
 * @returns {boolean}
 */
export function isProcessed(node, featureId) {
  return node.getAttribute('data-xpt-processed') === featureId;
}

/**
 * Detect whether the current page looks like a Xano dashboard view.
 * Supports hosted (*.xano.com) and custom-domain instances (/workspace/... paths).
 * @returns {boolean}
 */
export function isXanoDashboard() {
  const { hostname, pathname } = window.location;
  if (hostname.endsWith('xano.com')) return true;
  return /\/workspace(?:\/|$)/.test(pathname);
}

/**
 * Parse trigger naming convention: [GROUP] Name
 * @param {string} name
 * @returns {{ group: string, label: string } | null}
 */
export function parseGroupName(name) {
  const trimmed = (name || '').trim();
  const match = trimmed.match(/^\[([^\]]+)\]\s*(.+)$/);
  if (!match) return null;
  return { group: match[1].trim(), label: match[2].trim() };
}

/**
 * @param {string} text
 * @returns {string}
 */
export function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * @param {string} str
 * @returns {string}
 */
export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
