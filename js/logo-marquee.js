/**
 * Premier Schools Exhibition - Logo Marquee Module
 * Vanilla ES6 JavaScript | Infinite Seamless Scrolling | WCAG 2.2 AA Compliant
 */
class LogoMarquee {
  constructor(selector) {
    this.container = document.querySelector(selector);
    if (!this.container) return;

    this.tracks = Array.from(this.container.querySelectorAll('.schools__marquee-track'));
    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    this.init();
  }

  init() {
    if (this.tracks.length === 0) return;

    // Clone items inside marquee lists to ensure seamless looping transition
    this.setupSeamlessCloning();

    // Check prefers-reduced-motion setting at load
    this.handleReducedMotionChange(this.reducedMotionQuery);
    
    // Bind listeners for real-time accessibility OS setting changes
    this.reducedMotionQuery.addEventListener('change', (e) => this.handleReducedMotionChange(e));

    // Bind event listeners for hover and keyboard focus pausing
    this.setupInteractionListeners();
  }

  setupSeamlessCloning() {
    this.tracks.forEach(track => {
      const list = track.querySelector('.schools__marquee-list');
      if (!list) return;

      const items = Array.from(list.children);
      if (items.length === 0) return;

      // Clone list items to ensure infinite seamless scrolling
      items.forEach(item => {
        const clone = item.cloneNode(true);
        // Set aria-hidden to prevent screen readers from reading duplicated logos
        clone.setAttribute('aria-hidden', 'true');
        // Disable focus on links inside cloned elements (if any links are present)
        const focusableElements = clone.querySelectorAll('a, button');
        focusableElements.forEach(el => el.setAttribute('tabindex', '-1'));
        
        list.appendChild(clone);
      });
    });
  }

  setupInteractionListeners() {
    this.tracks.forEach(track => {
      const list = track.querySelector('.schools__marquee-list');
      if (!list) return;

      // Pause on hover
      track.addEventListener('mouseenter', () => this.pauseTrack(list));
      track.addEventListener('mouseleave', () => this.resumeTrack(list));

      // Pause on keyboard focus (WCAG Accessibility compliance)
      track.addEventListener('focusin', () => this.pauseTrack(list));
      track.addEventListener('focusout', () => this.resumeTrack(list));
    });
  }

  pauseTrack(list) {
    // Only pause if reduced motion isn't already stopping the animation
    if (!this.reducedMotionQuery.matches) {
      list.style.animationPlayState = 'paused';
    }
  }

  resumeTrack(list) {
    if (!this.reducedMotionQuery.matches) {
      list.style.animationPlayState = 'running';
    }
  }

  handleReducedMotionChange(mediaQuery) {
    this.tracks.forEach(track => {
      const list = track.querySelector('.schools__marquee-list');
      if (!list) return;

      if (mediaQuery.matches) {
        // Stop animation if OS reduced motion is active
        list.style.animation = 'none';
        list.style.transform = 'none';
        list.style.flexWrap = 'wrap';
        list.style.justifyContent = 'center';
      } else {
        // Restore standard animation styles
        list.style.animation = '';
        list.style.transform = '';
        list.style.flexWrap = '';
        list.style.justifyContent = '';
        list.style.animationPlayState = 'running';
      }
    });
  }
}

// Export module or attach globally
if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
  module.exports = LogoMarquee;
} else {
  window.LogoMarquee = LogoMarquee;
}
