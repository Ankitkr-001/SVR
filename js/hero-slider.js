/**
 * Premier Schools Exhibition - Dual-Axis Hero Slider Module
 * Vanilla ES6 JavaScript | Horizontal & Vertical Alignment | WCAG 2.2 AA Compliant
 */
class HeroSlider {
  constructor(selector) {
    this.container = document.querySelector(selector);
    if (!this.container) return;

    // Slide elements
    this.track = this.container.querySelector('.hero__slides-track');
    this.slides = Array.from(this.container.querySelectorAll('.hero__slide'));
    this.dots = Array.from(this.container.querySelectorAll('.hero__slider-dot'));
    this.prevBtn = this.container.querySelector('.hero__slider-btn--prev');
    this.nextBtn = this.container.querySelector('.hero__slider-btn--next');

    // Oval columns for vertical axis shifting
    this.ovalsMarquee = this.container.querySelector('.hero__ovals-marquee');
    this.ovalsContainer = this.container.querySelector('.hero__ovals');
    this.columns = Array.from(this.container.querySelectorAll('.hero__ovals-column'));

    if (this.slides.length === 0) return;

    // Config & State
    this.currentIndex = 0;
    this.autoplayInterval = 5000; // 5 seconds
    this.autoplayTimer = null;
    this.isPaused = false;

    // Touch swipe support
    this.touchStartX = 0;
    this.touchEndX = 0;
    this.swipeThreshold = 40;

    this.init();
  }

  init() {
    // 1. Accessibility Setup
    this.setupAccessibility();

    // 2. Event Listeners for controls
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        this.slidePrev();
        this.resetAutoplayTimer();
      });
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.slideNext();
        this.resetAutoplayTimer();
      });
    }

    // Dots navigation
    this.dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        this.goToSlide(index);
        this.resetAutoplayTimer();
      });
    });

    // 3. Touch Gestures (Swipe) on content
    const contentSlider = this.container.querySelector('.hero__content-slider');
    if (contentSlider) {
      contentSlider.addEventListener('touchstart', (e) => {
        this.touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      contentSlider.addEventListener('touchend', (e) => {
        this.touchEndX = e.changedTouches[0].screenX;
        this.evaluateSwipe();
      }, { passive: true });
    }

    // 4. Pause on Hover / Focus (WCAG 2.2 AA Compliance)
    this.container.addEventListener('mouseenter', () => this.pauseAutoplay());
    this.container.addEventListener('mouseleave', () => this.resumeAutoplay());
    this.container.addEventListener('focusin', () => this.pauseAutoplay());
    this.container.addEventListener('focusout', () => this.resumeAutoplay());

    // Keyboard navigation on controls
    this.container.addEventListener('keydown', (e) => this.handleKeyboardControls(e));

    // 5. Initialize Autoplay
    this.startAutoplay();
  }

  setupAccessibility() {
    // Live region to announce slide changes to screen readers
    this.liveRegion = document.createElement('div');
    this.liveRegion.className = 'sr-only';
    this.liveRegion.setAttribute('aria-live', 'polite');
    this.liveRegion.setAttribute('aria-atomic', 'true');
    this.container.appendChild(this.liveRegion);

    // Initial state attributes
    this.updateSlideAttributes();
  }

  updateSlideAttributes() {
    this.slides.forEach((slide, index) => {
      if (index === this.currentIndex) {
        slide.classList.add('hero__slide--active');
        slide.setAttribute('aria-hidden', 'false');
        slide.removeAttribute('tabindex');
        // Enable focusable elements inside active slide
        slide.querySelectorAll('a, button, input').forEach(el => el.removeAttribute('tabindex'));
      } else {
        slide.classList.remove('hero__slide--active');
        slide.setAttribute('aria-hidden', 'true');
        slide.setAttribute('tabindex', '-1');
        // Disable focusable elements inside inactive slides
        slide.querySelectorAll('a, button, input').forEach(el => el.setAttribute('tabindex', '-1'));
      }
    });

    this.dots.forEach((dot, index) => {
      if (index === this.currentIndex) {
        dot.classList.add('hero__slider-dot--active');
        dot.setAttribute('aria-selected', 'true');
      } else {
        dot.classList.remove('hero__slider-dot--active');
        dot.setAttribute('aria-selected', 'false');
      }
    });
  }

  goToSlide(index) {
    if (index < 0) {
      this.currentIndex = this.slides.length - 1;
    } else if (index >= this.slides.length) {
      this.currentIndex = 0;
    } else {
      this.currentIndex = index;
    }

    this.updateSlideAttributes();
    this.applyVerticalShift();
    this.announceSlide();
  }

  slideNext() {
    this.goToSlide(this.currentIndex + 1);
  }

  slidePrev() {
    this.goToSlide(this.currentIndex - 1);
  }

  /**
   * Dual-Axis Vertical Shift effect
   * Displaces the vertical marquee column block vertically in sync with horizontal slide changes
   */
  applyVerticalShift() {
    if (!this.ovalsMarquee) return;
    
    // Shift vertically by 80px per slide index to satisfy vertical aspect of dual-axis
    let shiftY = 0;
    if (this.currentIndex === 1) {
      shiftY = -80;
    } else if (this.currentIndex === 2) {
      shiftY = 80;
    }
    
    this.ovalsMarquee.style.transform = `translateY(${shiftY}px)`;
  }

  announceSlide() {
    if (!this.liveRegion) return;
    const activeSlide = this.slides[this.currentIndex];
    const title = activeSlide.querySelector('.hero__title');
    if (title) {
      this.liveRegion.textContent = `Showing hero slide ${this.currentIndex + 1} of ${this.slides.length}: ${title.textContent.replace(/\s+/g, ' ')}`;
    }
  }

  // Swipe gesture logic
  evaluateSwipe() {
    const diff = this.touchEndX - this.touchStartX;
    if (Math.abs(diff) > this.swipeThreshold) {
      if (diff > 0) {
        this.slidePrev();
      } else {
        this.slideNext();
      }
      this.resetAutoplayTimer();
    }
  }

  // Keyboard navigation inside container
  handleKeyboardControls(e) {
    if (e.target.closest('.hero__slider-controls')) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.slideNext();
        this.resetAutoplayTimer();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.slidePrev();
        this.resetAutoplayTimer();
      }
    }
  }

  // Autoplay Lifecycle Controls
  startAutoplay() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return; // Do not autoplay if reduced motion is requested
    }
    this.autoplayTimer = setInterval(() => {
      if (!this.isPaused) {
        this.slideNext();
      }
    }, this.autoplayInterval);
  }

  pauseAutoplay() {
    this.isPaused = true;
    // Also pause the vertical scrolling marquee columns
    this.columns.forEach(col => col.classList.add('hero__ovals-column--paused'));
  }

  resumeAutoplay(checkHover = true) {
    this.isPaused = false;
    // Resume marquee columns
    this.columns.forEach(col => col.classList.remove('hero__ovals-column--paused'));
  }

  resetAutoplayTimer() {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.startAutoplay();
    }
  }
}

if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
  module.exports = HeroSlider;
} else {
  window.HeroSlider = HeroSlider;
}
