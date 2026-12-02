/* ============================================
   Magpie Murders HTML Slides - Main JS
   ============================================ */

(function() {
  'use strict';

  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.nav-dot');
  const progressFill = document.getElementById('progressFill');
  const currentSlideEl = document.getElementById('currentSlide');
  const totalSlidesEl = document.getElementById('totalSlides');
  
  let currentIndex = 0;
  const totalSlides = slides.length;
  let isAnimating = false;
  let touchStartX = 0;
  let touchEndX = 0;

  // Initialize
  function init() {
    totalSlidesEl.textContent = String(totalSlides).padStart(2, '0');
    updateSlide(0);
    
    // Start screen button
    const startBtn = document.getElementById('startBtn');
    const startScreen = document.getElementById('startScreen');
    if (startBtn && startScreen) {
      startBtn.addEventListener('click', startPresentation);
      // Also allow pressing Enter or Space to start
      document.addEventListener('keydown', function startOnKey(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startPresentation();
          document.removeEventListener('keydown', startOnKey);
        }
      });
    }
    
    // Keyboard events
    document.addEventListener('keydown', handleKeydown);
    
    // Dot navigation
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => goToSlide(index));
    });
    
    // Touch events
    document.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    document.addEventListener('touchend', e => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });
    
    // Mouse wheel (with throttle)
    let wheelTimeout;
    document.addEventListener('wheel', e => {
      e.preventDefault();
      if (wheelTimeout) return;
      wheelTimeout = setTimeout(() => { wheelTimeout = null; }, 500);
      
      if (e.deltaY > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }, { passive: false });
  }

  function handleKeydown(e) {
    switch(e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case ' ':
      case 'PageDown':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        prevSlide();
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(totalSlides - 1);
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
      case 'Escape':
        if (document.fullscreenElement) {
          document.exitFullscreen();
        }
        break;
    }
  }

  function handleSwipe() {
    const diff = touchStartX - touchEndX;
    const threshold = 50;
    
    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  }

  function nextSlide() {
    if (currentIndex < totalSlides - 1) {
      goToSlide(currentIndex + 1);
    }
  }

  function prevSlide() {
    if (currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
  }

  function goToSlide(index) {
    if (isAnimating || index === currentIndex) return;
    if (index < 0 || index >= totalSlides) return;
    
    isAnimating = true;
    
    const oldSlide = slides[currentIndex];
    const newSlide = slides[index];
    const direction = index > currentIndex ? 'next' : 'prev';
    
    // Position new slide
    newSlide.classList.add(direction === 'next' ? 'next' : 'prev');
    newSlide.style.transform = direction === 'next' 
      ? 'translateX(100%)' 
      : 'translateX(-100%)';
    
    // Force reflow
    void newSlide.offsetWidth;
    
    // Animate out old slide
    oldSlide.classList.remove('active');
    oldSlide.style.transform = direction === 'next' 
      ? 'translateX(-30%)' 
      : 'translateX(30%)';
    oldSlide.style.opacity = '0';
    
    // Animate in new slide
    newSlide.classList.add('active');
    newSlide.style.transform = 'translateX(0)';
    newSlide.style.opacity = '1';
    
    // Update state
    currentIndex = index;
    updateDots();
    updateProgress();
    updateCounter();
    
    // Cleanup
    setTimeout(() => {
      oldSlide.classList.remove('prev', 'next');
      oldSlide.style.transform = '';
      oldSlide.style.opacity = '';
      newSlide.classList.remove('prev', 'next');
      newSlide.style.transform = '';
      newSlide.style.opacity = '';
      isAnimating = false;
    }, 800);
  }

  function updateSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    updateDots();
    updateProgress();
    updateCounter();
  }

  function updateDots() {
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function updateProgress() {
    const progress = ((currentIndex + 1) / totalSlides) * 100;
    progressFill.style.width = progress + '%';
  }

  function updateCounter() {
    currentSlideEl.textContent = String(currentIndex + 1).padStart(2, '0');
  }

  function startPresentation() {
    const startScreen = document.getElementById('startScreen');
    if (startScreen) {
      startScreen.classList.add('hidden');
    }
    // Add presentation mode class for clean UI
    document.body.classList.add('presentation-mode');
    // Try to enter fullscreen (best effort, user can also press F)
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.log('Auto fullscreen not available, press F to enter fullscreen');
      });
    }
    // Reset to first slide
    goToSlide(0);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.log('Fullscreen error:', err);
      });
    } else {
      document.exitFullscreen();
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Export for debugging
  window.presentation = {
    goToSlide,
    nextSlide,
    prevSlide,
    toggleFullscreen,
    get currentIndex() { return currentIndex; },
    get totalSlides() { return totalSlides; }
  };

})();
