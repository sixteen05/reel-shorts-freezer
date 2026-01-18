/**
 * Shorts & Reels Blocker - Content Script
 * Blocks navigation (keyboard, scroll, buttons, swipe) on YouTube Shorts and Instagram Reels
 */

// Track current state
let isOnShortsPage = false;
let observer = null;
let currentPlatform = null; // 'youtube' or 'instagram'

/**
 * Detect current platform
 */
function detectPlatform() {
  const hostname = window.location.hostname;
  if (hostname.includes('youtube.com')) return 'youtube';
  if (hostname.includes('instagram.com')) return 'instagram';
  return null;
}

/**
 * Check if the current page is a YouTube Shorts page
 */
function isYouTubeShortsPage() {
  return window.location.pathname.includes('/shorts/');
}

/**
 * Check if the current page is an Instagram Reels page
 * Reels can be accessed via:
 * 1. Direct URL: /reels/REEL_ID
 * 2. Modal/overlay when clicking from feed
 */
function isInstagramReelsPage() {
  // Check URL path
  if (window.location.pathname.includes('/reels/')) {
    return true;
  }

  // Check for Reels modal/overlay (when opened from feed)
  // Instagram uses various selectors, check for common ones
  const reelsIndicators = [
    'div[role="dialog"]', // Modal dialog
    'section[role="dialog"]',
  ];

  for (const selector of reelsIndicators) {
    const element = document.querySelector(selector);
    if (element) {
      // Check if the dialog contains video elements (indicating Reels viewer)
      const hasVideo = element.querySelector('video');
      if (hasVideo) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Check if currently on a Shorts/Reels page
 */
function isShortsPage() {
  currentPlatform = detectPlatform();

  if (currentPlatform === 'youtube') {
    return isYouTubeShortsPage();
  } else if (currentPlatform === 'instagram') {
    return isInstagramReelsPage();
  }

  return false;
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
    const platformName = currentPlatform === 'youtube' ? 'Shorts' : 'Reels';
    console.log(`[${platformName} Blocker] Blocked arrow key:`, event.key);
  }
}

/**
 * Block mouse/trackpad scrolling and swipe gestures
 */
function blockScrolling(event) {
  if (!isOnShortsPage) return;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  const platformName = currentPlatform === 'youtube' ? 'Shorts' : 'Reels';
  console.log(`[${platformName} Blocker] Blocked scroll/swipe event`);
}

/**
 * Hide navigation buttons on Shorts/Reels pages
 */
function hideNavigationButtons() {
  if (!isOnShortsPage) return;

  let buttonSelectors = [];

  // Platform-specific selectors
  if (currentPlatform === 'youtube') {
    // YouTube Shorts navigation buttons
    buttonSelectors = [
      '#navigation-button-down',
      '#navigation-button-up',
      'ytd-reel-video-renderer[is-active] #navigation-button-down',
      'ytd-reel-video-renderer[is-active] #navigation-button-up',
      'button[aria-label*="Next"]',
      'button[aria-label*="Previous"]',
      '.navigation-button'
    ];
  } else if (currentPlatform === 'instagram') {
    // Instagram Reels navigation buttons
    buttonSelectors = [
      'button[aria-label*="Next"]',
      'button[aria-label*="Previous"]',
      'button[aria-label*="next"]',
      'button[aria-label*="previous"]',
      'svg[aria-label*="Next"]',
      'svg[aria-label*="Previous"]',
      // Instagram often uses SVG icons in buttons
      'button svg[height="24"]', // Common Instagram icon size
    ];
  }

  const platformName = currentPlatform === 'youtube' ? 'Shorts' : 'Reels';

  buttonSelectors.forEach(selector => {
    const buttons = document.querySelectorAll(selector);
    buttons.forEach(button => {
      if (button && button.style.display !== 'none') {
        button.style.display = 'none';
        console.log(`[${platformName} Blocker] Hidden navigation button:`, selector);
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

  let cssContent = '';

  if (currentPlatform === 'youtube') {
    cssContent = `
      /* Hide YouTube Shorts navigation buttons */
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
  } else if (currentPlatform === 'instagram') {
    cssContent = `
      /* Hide Instagram Reels navigation buttons */
      div[role="dialog"] button[aria-label*="Next"],
      div[role="dialog"] button[aria-label*="Previous"],
      section[role="dialog"] button[aria-label*="Next"],
      section[role="dialog"] button[aria-label*="Previous"] {
        display: none !important;
        pointer-events: none !important;
        visibility: hidden !important;
      }
    `;
  }

  style.textContent = cssContent;
  document.head.appendChild(style);

  const platformName = currentPlatform === 'youtube' ? 'Shorts' : 'Reels';
  console.log(`[${platformName} Blocker] Injected blocking styles`);
}

/**
 * Set up or tear down blocking based on page type
 */
function updateBlockingState() {
  const newState = isShortsPage();

  if (newState === isOnShortsPage) return; // No change

  isOnShortsPage = newState;

  if (isOnShortsPage) {
    const platformName = currentPlatform === 'youtube' ? 'Shorts' : 'Reels';
    console.log(`[${platformName} Blocker] Activated on ${platformName} page`);
    injectBlockingStyles();
    hideNavigationButtons();
  } else {
    console.log('[Blocker] Deactivated (not on Shorts/Reels page)');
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
  console.log('[Shorts & Reels Blocker] Initializing...');

  // Set initial state
  updateBlockingState();

  // Add event listeners (always active, but only block on Shorts/Reels pages)
  // Use capture phase to intercept before platform handlers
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

  // Monitor URL changes (both YouTube and Instagram are SPAs)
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
  // This is especially important for Instagram Reels modals
  setInterval(() => {
    if (isOnShortsPage) {
      hideNavigationButtons();
    }
  }, 1000);

  console.log('[Shorts & Reels Blocker] Initialized successfully');
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
