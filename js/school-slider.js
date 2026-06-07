/**
 * Premier Schools Exhibition - Choose School Slider Module
 * Vanilla ES6 JavaScript | Mobile Scroll-Snap Helper | WCAG 2.2 AA Compliant
 */
class SchoolSlider {
  constructor(selector) {
    this.container = document.querySelector(selector);
    if (!this.container) return;

    this.slider = this.container.querySelector('.choose-school__slider');
    this.grid = this.container.querySelector('.choose-school__grid');
    this.cards = Array.from(this.container.querySelectorAll('.choose-school__card'));
    
    // Config
    this.breakpointMobile = 480;
    this.active = false;
    this.dots = [];
    this.currentIndex = 0;

    this.init();
  }

  init() {
    if (this.cards.length === 0) return;

    // Run height normalization across cards for all viewports
    this.normalizeCardHeights();
    window.addEventListener('resize', this.debounce(() => {
      this.normalizeCardHeights();
      this.checkViewport();
    }, 150));

    // Initial check to activate mobile specific slider controllers
    this.checkViewport();
  }

  checkViewport() {
    const isMobile = window.innerWidth <= this.breakpointMobile;

    if (isMobile && !this.active) {
      this.activateSlider();
    } else if (!isMobile && this.active) {
      this.deactivateSlider();
    }
  }

  activateSlider() {
    this.active = true;
    this.setupAccessibility();
    this.setupPagination();

    // Bind scroll events to update dot indicators in real-time
    this.onSliderScroll = this.debounce(() => this.updateActiveDotOnScroll(), 50);
    this.slider.addEventListener('scroll', this.onSliderScroll, { passive: true });

    // Keyboard navigation on cards
    this.cards.forEach((card, index) => {
      card.addEventListener('keydown', (e) => this.handleCardKeyDown(e, index));
    });
  }

  deactivateSlider() {
    this.active = false;
    this.removePagination();

    if (this.onSliderScroll) {
      this.slider.removeEventListener('scroll', this.onSliderScroll);
    }

    // Reset accessibility attributes
    this.slider.removeAttribute('role');
    this.slider.removeAttribute('aria-roledescription');
    this.slider.removeAttribute('aria-label');

    this.cards.forEach(card => {
      card.removeAttribute('role');
      card.removeAttribute('aria-roledescription');
      card.removeAttribute('aria-label');
      card.removeAttribute('tabindex');
    });
  }

  setupAccessibility() {
    this.slider.setAttribute('role', 'region');
    this.slider.setAttribute('aria-roledescription', 'carousel');
    this.slider.setAttribute('aria-label', 'School Category Options');

    this.cards.forEach((card, index) => {
      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', 'slide');
      card.setAttribute('aria-label', `Category ${index + 1} of ${this.cards.length}`);
      card.setAttribute('tabindex', '0');
    });
  }

  setupPagination() {
    // Create dots navigation container
    this.dotsContainer = document.createElement('div');
    this.dotsContainer.className = 'choose-school__dots';
    this.dotsContainer.setAttribute('role', 'tablist');
    this.dotsContainer.setAttribute('aria-label', 'School slide selector');

    this.cards.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.className = 'choose-school__dot';
      if (index === 0) dot.classList.add('choose-school__dot--active');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      dot.setAttribute('aria-label', `Select category ${index + 1}`);
      
      dot.addEventListener('click', () => this.scrollToCard(index));
      this.dotsContainer.appendChild(dot);
      this.dots.push(dot);
    });

    this.container.appendChild(this.dotsContainer);
  }

  removePagination() {
    if (this.dotsContainer && this.dotsContainer.parentNode) {
      this.dotsContainer.parentNode.removeChild(this.dotsContainer);
    }
    this.dots = [];
  }

  scrollToCard(index) {
    if (!this.slider || !this.cards[index]) return;

    const cardOffset = this.cards[index].offsetLeft;
    const containerPadding = parseFloat(window.getComputedStyle(this.slider).paddingLeft) || 0;

    this.slider.scrollTo({
      left: cardOffset - containerPadding,
      behavior: 'smooth'
    });
    this.currentIndex = index;
    this.updateDots(index);
  }

  updateActiveDotOnScroll() {
    if (!this.slider || this.cards.length === 0) return;

    const scrollLeft = this.slider.scrollLeft;
    const sliderWidth = this.slider.clientWidth;
    const padding = parseFloat(window.getComputedStyle(this.slider).paddingLeft) || 0;
    
    let activeIndex = 0;
    let minDiff = Infinity;

    this.cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.clientWidth / 2 - padding;
      const sliderCenter = scrollLeft + sliderWidth / 2;
      const diff = Math.abs(cardCenter - sliderCenter);

      if (diff < minDiff) {
        minDiff = diff;
        activeIndex = index;
      }
    });

    if (activeIndex !== this.currentIndex) {
      this.currentIndex = activeIndex;
      this.updateDots(activeIndex);
    }
  }

  updateDots(activeIndex) {
    this.dots.forEach((dot, index) => {
      if (index === activeIndex) {
        dot.classList.add('choose-school__dot--active');
        dot.setAttribute('aria-selected', 'true');
      } else {
        dot.classList.remove('choose-school__dot--active');
        dot.setAttribute('aria-selected', 'false');
      }
    });
  }

  // Keyboard navigation on snap cards
  handleCardKeyDown(e, index) {
    if (!this.active) return;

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

  // Utility Debounce to optimize resize and scroll event performance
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
  module.exports = SchoolSlider;
} else {
  window.SchoolSlider = SchoolSlider;
}
