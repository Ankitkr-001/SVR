/**
 * Premier Schools Exhibition - Exhibition Slider (Benefits Carousel) Module
 * Vanilla ES6 JavaScript | Horizontal Track Translation | WCAG 2.2 AA Compliant
 */
class ExhibitionSlider {
  constructor(selector) {
    this.container = document.querySelector(selector);
    if (!this.container) return;

    this.trackWrapper = this.container.querySelector('.benefits__track-wrapper');
    this.track = this.container.querySelector('.benefits__track');
    this.cards = Array.from(this.container.querySelectorAll('.benefits__card'));
    
    // Controls
    this.prevBtn = this.container.querySelector('.benefits__nav-btn--prev');
    this.nextBtn = this.container.querySelector('.benefits__nav-btn--next');

    // State
    this.currentIndex = 0;
    this.cardWidth = 0;
    this.gapWidth = 24; // standard CSS gap value
    
    // Touch swipe variables
    this.touchStartX = 0;
    this.touchEndX = 0;
    this.swipeThreshold = 40;

    this.init();
  }

  init() {
    if (this.cards.length === 0) return;

    // Set height normalization to equalize benefit card heights
    this.normalizeCardHeights();
    this.calculateDimensions();

    // Re-calculate heights and scroll positions on resize
    window.addEventListener('resize', this.debounce(() => {
      this.normalizeCardHeights();
      this.calculateDimensions();
      this.scrollToCard(this.currentIndex, false);
    }, 150));

    // Bind navigation buttons
    if (this.prevBtn && this.nextBtn) {
      this.prevBtn.addEventListener('click', () => this.slidePrev());
      this.nextBtn.addEventListener('click', () => this.slideNext());
    }

    // Touch events for drag/swipe support
    this.trackWrapper.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: true });
    this.trackWrapper.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: true });

    // Keyboard navigation
    this.cards.forEach((card, index) => {
      card.setAttribute('tabindex', '0');
      card.addEventListener('keydown', (e) => this.handleCardKeyDown(e, index));
    });

    // Initial setup
    this.setupAccessibility();
    this.updateControls();
  }

  calculateDimensions() {
    if (this.cards.length > 0) {
      this.cardWidth = this.cards[0].clientWidth;
      const computedStyle = window.getComputedStyle(this.track);
      this.gapWidth = parseFloat(computedStyle.gap) || 24;
    }
  }

  setupAccessibility() {
    // Container roles are initialized in HTML


    this.cards.forEach((card, index) => {
      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', 'slide');
      card.setAttribute('aria-label', `${index + 1} of ${this.cards.length}`);
    });

    // Create polite announcement container
    this.liveRegion = document.createElement('div');
    this.liveRegion.className = 'sr-only';
    this.liveRegion.setAttribute('aria-live', 'polite');
    this.liveRegion.setAttribute('aria-atomic', 'true');
    this.container.appendChild(this.liveRegion);
  }

  scrollToCard(index, smooth = true) {
    if (!this.trackWrapper || !this.cards[index]) return;

    const scrollOffset = this.cards[index].offsetLeft;
    const containerPadding = parseFloat(window.getComputedStyle(this.trackWrapper).paddingLeft) || 0;

    this.trackWrapper.scrollTo({
      left: scrollOffset - containerPadding,
      behavior: smooth ? 'smooth' : 'auto'
    });

    this.currentIndex = index;
    this.updateControls();
    this.announceSlide(index);
  }

  slideNext() {
    if (this.currentIndex < this.cards.length - 1) {
      this.scrollToCard(this.currentIndex + 1);
    }
  }

  slidePrev() {
    if (this.currentIndex > 0) {
      this.scrollToCard(this.currentIndex - 1);
    }
  }

  updateControls() {
    if (!this.prevBtn || !this.nextBtn) return;

    // Update disabled state for limits
    if (this.currentIndex === 0) {
      this.prevBtn.setAttribute('disabled', 'true');
    } else {
      this.prevBtn.removeAttribute('disabled');
    }

    if (this.currentIndex >= this.cards.length - 1) {
      this.nextBtn.setAttribute('disabled', 'true');
    } else {
      this.nextBtn.removeAttribute('disabled');
    }
  }

  announceSlide(index) {
    if (!this.liveRegion) return;
    const cardTitle = this.cards[index].querySelector('.benefits__card-title');
    if (cardTitle) {
      this.liveRegion.textContent = `Showing highlight ${index + 1} of ${this.cards.length}: ${cardTitle.textContent}`;
    }
  }

  // Touch event tracking
  handleTouchStart(e) {
    this.touchStartX = e.changedTouches[0].screenX;
  }

  handleTouchEnd(e) {
    this.touchEndX = e.changedTouches[0].screenX;
    this.evaluateSwipe();
  }

  evaluateSwipe() {
    const diff = this.touchEndX - this.touchStartX;
    if (Math.abs(diff) > this.swipeThreshold) {
      if (diff > 0) {
        this.slidePrev(); // swipe right -> prev
      } else {
        this.slideNext(); // swipe left -> next
      }
    }
  }

  // Keyboard navigation on cards
  handleCardKeyDown(e, index) {
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        if (index < this.cards.length - 1) {
          this.scrollToCard(index + 1);
          this.cards[index + 1].focus();
        }
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (index > 0) {
          this.scrollToCard(index - 1);
          this.cards[index - 1].focus();
        }
        break;
      default:
        break;
    }
  }

  // Equalize card height layout dynamically
  normalizeCardHeights() {
    // Reset heights
    this.cards.forEach(card => {
      card.style.height = '';
    });

    // Determine the tallest card height
    let maxHeight = 0;
    this.cards.forEach(card => {
      const height = card.offsetHeight;
      if (height > maxHeight) {
        maxHeight = height;
      }
    });

    // Apply height standard
    if (maxHeight > 0) {
      this.cards.forEach(card => {
        card.style.height = `${maxHeight}px`;
      });
    }
  }

  // Utility Debounce
  debounce(fn, delay) {
    let timer = null;
    return (...args) => {
       if (timer) clearTimeout(timer);
       timer = setTimeout(() => {
         fn.apply(this, args);
       }, delay);
    };
  }
}

// Export module or attach globally
if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
  module.exports = ExhibitionSlider;
} else {
  window.ExhibitionSlider = ExhibitionSlider;
}
