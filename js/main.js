/**
 * Premier Schools Exhibition - Main Entrypoint & Orchestration
 * Vanilla ES6 JavaScript | WCAG 2.2 AA Compliant
 */
document.addEventListener('DOMContentLoaded', () => {
  // Initialize component controllers
  const heroSlider = new HeroSlider('.hero');
  const logoMarquee = new LogoMarquee('.schools__marquee');
  const schoolSlider = new SchoolSlider('.choose-school');
  const exhibitionSlider = new ExhibitionSlider('.benefits__carousel');

  // Handle Header Scroll Class Transitions
  const header = document.querySelector('.header');
  if (header) {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
  }

  // Handle flow/animation restart sequence trigger
  const restartBtn = document.getElementById('flow-restart-btn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      // 1. Reset Hero Slider to first slide and resume autoplay
      if (heroSlider) {
        heroSlider.goToSlide(0);
        heroSlider.resumeAutoplay(false);
      }

      // 2. Reset Choose School category snap slider position
      if (schoolSlider) {
        schoolSlider.scrollToCard(0);
      }

      // 3. Reset Exhibition highlights carousel scroll track position
      if (exhibitionSlider) {
        exhibitionSlider.scrollToCard(0);
      }

      // 4. Temporarily restart marquee keyframes
      if (logoMarquee) {
        logoMarquee.tracks.forEach(track => {
          const list = track.querySelector('.schools__marquee-list');
          if (list) {
            // Force reflow to restart css animation track
            list.style.animation = 'none';
            void list.offsetHeight; // trigger reflow
            list.style.animation = '';
            list.style.animationPlayState = 'running';
          }
        });
      }

      // 5. Scroll page smoothly to main container top
      const mainContent = document.getElementById('main-content');
      if (mainContent) {
        mainContent.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
});
