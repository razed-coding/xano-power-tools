/**
 * Live Branch Warning — modal alert when editing the LIVE (production) branch.
 * Uses Xano's status-footer data-pw selectors (branch toggle only, not data source).
 */

const LOG_LABEL = 'branchGuard';
const DISMISS_KEY = 'xpt-branch-guard-dismissed';
const MODAL_ID = 'xpt-branch-guard-modal';

const SEL_BRANCH_BTN = '[data-pw="status-footer-btn-branch"]';
const SEL_LIVE_INDICATOR = '[data-pw="status-footer-live-indicator"]';

/** @type {import('../core/observer.js').DomObserver | null} */
let observer = null;
/** @type {ReturnType<typeof setInterval> | null} */
let pollTimer = null;
/** @type {HTMLElement | null} */
let modalRoot = null;
/** @type {boolean | null} */
let lastIsLive = null;
/** @type {ReturnType<typeof import('../core/utils.js')> | null} */
let utilsRef = null;

/**
 * @returns {string}
 */
function todayString() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * @returns {boolean}
 */
function isDismissedToday() {
  try {
    const raw = sessionStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const { date } = JSON.parse(raw);
    return date === todayString();
  } catch {
    return false;
  }
}

function setDismissedToday() {
  try {
    sessionStorage.setItem(DISMISS_KEY, JSON.stringify({ date: todayString() }));
  } catch {
    // sessionStorage may be unavailable
  }
}

/**
 * @param {HTMLElement} branchBtn
 * @returns {string}
 */
function extractBranchName(branchBtn) {
  for (const span of branchBtn.querySelectorAll(':scope > span')) {
    if (span.matches(SEL_LIVE_INDICATOR) || span.classList.contains('live-indicator')) {
      continue;
    }
    const text = span.textContent?.trim();
    if (text) return text;
  }

  return branchBtn.textContent?.replace(/\s+/g, ' ').trim() || 'Unknown';
}

/**
 * Live = live-indicator span inside the branch toggle button (not the dropdown menu).
 * @returns {{ name: string, isLive: boolean, branchControl: HTMLElement | null }}
 */
function scanBranchState() {
  const branchBtn = document.querySelector(SEL_BRANCH_BTN);

  if (!(branchBtn instanceof HTMLElement)) {
    return { name: 'Unknown', isLive: false, branchControl: null };
  }

  const isLive = branchBtn.querySelector(SEL_LIVE_INDICATOR) !== null;
  const name = extractBranchName(branchBtn);

  return {
    name,
    isLive,
    branchControl: branchBtn,
  };
}

function closeModal() {
  if (modalRoot) {
    modalRoot.remove();
    modalRoot = null;
    utilsRef?.debugLog(LOG_LABEL, 'Modal closed');
  }
}

/**
 * @param {{ name: string, branchControl: HTMLElement | null }} state
 */
function showModal(state) {
  if (!utilsRef || modalRoot || isDismissedToday()) return;

  const backdrop = utilsRef.el('div', 'xpt-modal-backdrop', { id: MODAL_ID });
  const dialog = utilsRef.el('div', 'xpt-modal xpt-floating-panel');

  const title = utilsRef.el('h2', 'xpt-modal-title', {}, [
    '⚠ You are editing the LIVE branch',
  ]);

  const branchLine = utilsRef.el('p', 'xpt-modal-branch', {}, [
    `Branch: "${state.name}" (live / production)`,
  ]);

  const body = utilsRef.el('p', 'xpt-modal-body', {}, [
    'Changes here affect production. Best practice is to work on a dev branch and merge when ready.',
  ]);

  const checkboxId = 'xpt-branch-guard-dismiss-checkbox';
  const dismissCheckbox = utilsRef.el('input', '', {
    type: 'checkbox',
    id: checkboxId,
  });
  const dismissLabel = utilsRef.el('label', 'xpt-modal-dismiss-label', { for: checkboxId }, [
    dismissCheckbox,
    " Don't show again today",
  ]);

  const actions = utilsRef.el('div', 'xpt-modal-actions');

  const switchBtn = utilsRef.el('button', 'xpt-btn xpt-btn-secondary', {
    type: 'button',
    onclick: () => {
      state.branchControl?.click();
      closeModal();
    },
  }, ['Switch branch']);

  const gotItBtn = utilsRef.el('button', 'xpt-btn xpt-btn-primary', {
    type: 'button',
    onclick: () => {
      if (dismissCheckbox.checked) {
        setDismissedToday();
      }
      closeModal();
    },
  }, ['Got it']);

  actions.appendChild(switchBtn);
  actions.appendChild(gotItBtn);

  dialog.appendChild(title);
  dialog.appendChild(branchLine);
  dialog.appendChild(body);
  dialog.appendChild(dismissLabel);
  dialog.appendChild(actions);

  backdrop.appendChild(dialog);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.body.appendChild(backdrop);
  modalRoot = backdrop;
  utilsRef.log('log', LOG_LABEL, 'Modal shown for live branch:', state.name);
}

/**
 * @param {import('../core/types.js').FeatureContext} context
 */
function handleBranchChange(context) {
  const { utils } = context;
  const state = scanBranchState();

  utils.debugLog(LOG_LABEL, 'Branch state:', state);

  if (!state.isLive) {
    lastIsLive = false;
    closeModal();
    return;
  }

  const enteredLive = lastIsLive === false || lastIsLive === null;
  lastIsLive = true;

  if (enteredLive && !isDismissedToday()) {
    showModal(state);
  }
}

/** @type {import('../core/types.js').FeatureModule} */
const branchGuard = {
  id: 'branchGuard',
  name: 'Live Branch Warning',

  init(context) {
    const { createObserver, utils } = context;
    utilsRef = utils;

    handleBranchChange(context);

    observer = createObserver(() => handleBranchChange(context), {
      debounceMs: 300,
      label: LOG_LABEL,
      observerOptions: {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'data-pw'],
      },
    });
    observer.start(document.body);

    let polls = 0;
    pollTimer = setInterval(() => {
      handleBranchChange(context);
      polls += 1;
      if (document.querySelector(SEL_BRANCH_BTN) || polls >= 30) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }, 500);

    utils.log('log', LOG_LABEL, 'Watching for LIVE branch via status-footer selectors');
  },

  destroy() {
    if (observer) {
      observer.stop();
      observer = null;
    }
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    closeModal();
    lastIsLive = null;
    utilsRef = null;
  },
};

export default branchGuard;
