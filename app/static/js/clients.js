/**
 * CLIENTES.JS - pibiCo
 * Infinite scroll carousel for client names
 * Stock ticker style animation with tooltip
 */

'use strict';

// ===========================================
// Infinite Carousel Manager
// ===========================================

class InfiniteCarousel {
    constructor(trackElement) {
        this.track = trackElement;
        this.isPaused = false;
        this.speed = 1;

        if (this.track) {
            this.init();
        }
    }

    init() {
        this.setupEventListeners();
        this.adjustSpeed();
    }

    setupEventListeners() {
        // Pause on hover
        this.track.addEventListener('mouseenter', () => {
            this.pause();
        });

        this.track.addEventListener('mouseleave', () => {
            this.resume();
        });

        // Adjust speed on window resize
        window.addEventListener('resize', () => {
            this.adjustSpeed();
        });

        // Pause when tab is not visible (performance)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            } else {
                this.resume();
            }
        });
    }

    pause() {
        this.isPaused = true;
        this.track.style.animationPlayState = 'paused';
    }

    resume() {
        if (!this.isPaused) return;
        this.isPaused = false;
        this.track.style.animationPlayState = 'running';
    }

    adjustSpeed() {
        const width = window.innerWidth;
        let duration;

        if (width > 1024) {
            duration = 80;
        } else if (width > 768) {
            duration = 65;
        } else if (width > 480) {
            duration = 50;
        } else {
            duration = 40;
        }

        this.track.style.animationDuration = `${duration}s`;
    }

    setSpeed(multiplier) {
        this.speed = multiplier;
        const currentDuration = parseFloat(
            window.getComputedStyle(this.track).animationDuration
        );
        this.track.style.animationDuration = `${currentDuration / multiplier}s`;
    }
}

// ===========================================
// Tooltip Manager (for mobile/tablet support)
// ===========================================

class TooltipManager {
    constructor() {
        this.items = document.querySelectorAll('.clientes__item');
        this.overlay = document.getElementById('clientes-mobile-overlay');
        this.mobileLogo = this.overlay?.querySelector('.clientes__mobile-logo');
        this.mobileLink = this.overlay?.querySelector('.clientes__mobile-link');
        this.activeItem = null;

        if (this.items.length) {
            this.init();
        }
    }

    init() {
        // Add click/touch support
        this.items.forEach(item => {
            item.addEventListener('click', (e) => {
                this.handleClick(e, item);
            });
        });

        // Close overlay when clicking outside tooltip
        this.overlay?.addEventListener('click', (e) => {
            if (e.target === this.overlay) {
                this.closeOverlay();
            }
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeOverlay();
            }
        });
    }

    handleClick(e, item) {
        // On mobile/tablet, use overlay
        if (this.isMobileOrTablet()) {
            e.preventDefault();
            e.stopPropagation();
            this.openOverlay(item);
        }
        // On desktop, hover handles it
    }

    openOverlay(item) {
        if (!this.overlay) return;

        const tooltip = item.querySelector('.clientes__tooltip');
        const logo = tooltip?.querySelector('.clientes__tooltip-logo');
        const link = tooltip?.querySelector('.clientes__tooltip-link');

        if (logo && this.mobileLogo) {
            this.mobileLogo.src = logo.src;
            this.mobileLogo.alt = logo.alt;
        }

        if (link && this.mobileLink) {
            this.mobileLink.href = link.href;
            this.mobileLink.style.display = (link.href && link.href !== '#') ? '' : 'none';
        } else if (this.mobileLink) {
            this.mobileLink.style.display = 'none';
        }

        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        window.clientesCarousel?.pause();
    }

    closeOverlay() {
        if (!this.overlay) return;

        this.overlay.classList.remove('active');
        document.body.style.overflow = '';
        window.clientesCarousel?.resume();
    }

    isMobileOrTablet() {
        return window.innerWidth <= 1024;
    }
}

// ===========================================
// Smooth Animation Enhancement
// ===========================================

class SmoothScrollEnhancement {
    constructor(carousel) {
        this.carousel = carousel;
        this.track = carousel.querySelector('.clientes__track');

        if (this.track) {
            this.init();
        }
    }

    init() {
        this.track.style.willChange = 'transform';

        requestAnimationFrame(() => {
            this.track.classList.add('animating');
        });
    }
}

// ===========================================
// Accessibility Enhancements
// ===========================================

class CarouselAccessibility {
    constructor() {
        this.items = document.querySelectorAll('.clientes__item');
        this.init();
    }

    init() {
        this.items.forEach(item => {
            const name = item.querySelector('.clientes__name')?.textContent;

            if (name) {
                item.setAttribute('aria-label', `Cliente: ${name}`);
                item.setAttribute('role', 'button');
                item.setAttribute('tabindex', '0');
            }
        });

        this.addKeyboardNavigation();
    }

    addKeyboardNavigation() {
        this.items.forEach(item => {
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    item.classList.toggle('active');
                }
            });
        });
    }
}

// ===========================================
// Initialize All Components
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize infinite carousel
    const track = document.getElementById('clientes-track');
    if (track) {
        const infiniteCarousel = new InfiniteCarousel(track);
        window.clientesCarousel = infiniteCarousel;
        console.log('Infinite carousel initialized');
    }

    // Initialize smooth scroll enhancement
    const carousel = document.querySelector('.clientes__carousel');
    if (carousel) {
        new SmoothScrollEnhancement(carousel);
    }

    // Initialize tooltip manager (mobile support)
    new TooltipManager();

    // Initialize accessibility
    new CarouselAccessibility();

    console.log('Clientes module initialized');
});

// ===========================================
// Utility Functions
// ===========================================

function setCarouselSpeed(speed) {
    if (window.clientesCarousel) {
        window.clientesCarousel.setSpeed(speed);
    }
}

window.setCarouselSpeed = setCarouselSpeed;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        InfiniteCarousel,
        TooltipManager,
        SmoothScrollEnhancement,
        CarouselAccessibility
    };
}
