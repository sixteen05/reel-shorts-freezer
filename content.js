/**
 * YouTube Shorts Blocker - Content Script
 * Blocks navigation (keyboard, scroll, buttons) on YouTube Shorts pages
 */

// Track current state
let isOnShortsPage = false;
let observer = null;

/**
 * Check if the current page is a YouTube Shorts page
 */
function isShortsPage() {
  return window.location.pathname.includes('/shorts/');
}

/**
 * Block keyboard arrow keys (ArrowUp, ArrowDown)
 */
function blockKeyboardNavigation(event) {
  if (!isOnShortsPage) return;

  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    console.log('[Shorts Blocker] Blocked arrow key:', event.key);
  }
}

/**
 * Block mouse/trackpad scrolling
 */
function blockScrolling(event) {
  if (!isOnShortsPage) return;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  console.log('[Shorts Blocker] Blocked scroll event');
}

/**
 * Hide navigation buttons on Shorts pages
 */
function hideNavigationButtons() {
  if (!isOnShortsPage) return;

  // Common selectors for Shorts navigation buttons
  const buttonSelectors = [
    '#navigation-button-down',
    '#navigation-button-up',
    'ytd-reel-video-renderer[is-active] #navigation-button-down',
    'ytd-reel-video-renderer[is-active] #navigation-button-up',
    'button[aria-label*="Next"]',
    'button[aria-label*="Previous"]',
    '.navigation-button'
  ];

  buttonSelectors.forEach(selector => {
    const buttons = document.querySelectorAll(selector);
    buttons.forEach(button => {
      if (button && button.style.display !== 'none') {
        button.style.display = 'none';
        console.log('[Shorts Blocker] Hidden navigation button:', selector);
      }
    });
  });
}

/**
 * Inject CSS to hide navigation buttons
 */
function injectBlockingStyles() {
  const styleId = 'shorts-blocker-styles';

  // Remove existing style if present
  const existingStyle = document.getElementById(styleId);
  if (existingStyle) {
    existingStyle.remove();
  }

  if (!isOnShortsPage) return;

  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    /* Hide Shorts navigation buttons */
    #shorts-container #navigation-button-down,
    #shorts-container #navigation-button-up,
    ytd-reel-video-renderer #navigation-button-down,
    ytd-reel-video-renderer #navigation-button-up,
    ytd-shorts #navigation-button-down,
    ytd-shorts #navigation-button-up {
      display: none !important;
      pointer-events: none !important;
    }
  `;

  document.head.appendChild(style);
  console.log('[Shorts Blocker] Injected blocking styles');
}

/**
 * Set up or tear down blocking based on page type
 */
function updateBlockingState() {
  const newState = isShortsPage();

  if (newState === isOnShortsPage) return; // No change

  isOnShortsPage = newState;

  if (isOnShortsPage) {
    console.log('[Shorts Blocker] Activated on Shorts page');
    injectBlockingStyles();
    hideNavigationButtons();
  } else {
    console.log('[Shorts Blocker] Deactivated (not on Shorts page)');
    // Remove injected styles
    const style = document.getElementById('shorts-blocker-styles');
    if (style) style.remove();
  }
}

/**
 * Set up MutationObserver to handle dynamic content
 */
function setupMutationObserver() {
  // Disconnect existing observer if present
  if (observer) {
    observer.disconnect();
  }

  observer = new MutationObserver((mutations) => {
    if (isOnShortsPage) {
      // Re-hide buttons that may have been dynamically added
      hideNavigationButtons();
    }
  });

  // Observe the entire body for changes
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

/**
 * Initialize blocking on page load
 */
function init() {
  console.log('[Shorts Blocker] Initializing...');

  // Set initial state
  updateBlockingState();

  // Add event listeners (always active, but only block on Shorts pages)
  // Use capture phase to intercept before YouTube's handlers
  document.addEventListener('keydown', blockKeyboardNavigation, { capture: true });
  document.addEventListener('wheel', blockScrolling, { passive: false, capture: true });
  document.addEventListener('touchmove', blockScrolling, { passive: false, capture: true });

  // Set up MutationObserver for dynamic content
  if (document.body) {
    setupMutationObserver();
  } else {
    // Wait for body to be available
    const bodyObserver = new MutationObserver(() => {
      if (document.body) {
        setupMutationObserver();
        bodyObserver.disconnect();
      }
    });
    bodyObserver.observe(document.documentElement, { childList: true });
  }

  // Monitor URL changes (YouTube is a SPA)
  let lastUrl = location.href;

  // Method 1: Navigation API (modern)
  if ('navigation' in window) {
    window.navigation.addEventListener('navigate', () => {
      setTimeout(updateBlockingState, 100);
    });
  }

  // Method 2: Watch for history changes
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;

  history.pushState = function(...args) {
    originalPushState.apply(this, args);
    setTimeout(updateBlockingState, 100);
  };

  history.replaceState = function(...args) {
    originalReplaceState.apply(this, args);
    setTimeout(updateBlockingState, 100);
  };

  window.addEventListener('popstate', () => {
    setTimeout(updateBlockingState, 100);
  });

  // Method 3: Polling fallback (for robustness)
  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      updateBlockingState();
    }
  }, 500);

  // Re-check state periodically to handle edge cases
  setInterval(() => {
    if (isOnShortsPage) {
      hideNavigationButtons();
    }
  }, 1000);

  console.log('[Shorts Blocker] Initialized successfully');
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
