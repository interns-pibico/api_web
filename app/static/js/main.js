/**
 * MAIN.JS - pibiCo
 * Core JavaScript functionality
 */

'use strict';

// ===========================================
// Global State Management
// ===========================================

const App = {
    state: {
        isMenuOpen: false,
        isLanguageDropdownOpen: false,
        currentTheme: 'light',
        currentLanguage: 'es',
        scrollPosition: 0
    },
    
    // Initialize app
    init() {
        this.setupEventListeners();
        this.initScrollEffects();
        this.initSmoothScroll();
        this.checkActiveSection();
    },
    
    // Setup global event listeners
    setupEventListeners() {
        // Scroll events
        window.addEventListener('scroll', () => {
            this.state.scrollPosition = window.pageYOffset;
            this.handleScroll();
        });
        
        // Resize events
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
        
        // Load events
        window.addEventListener('load', () => {
            this.handleLoad();
        });
    },
    
    // Handle scroll events
    handleScroll() {
        // Header scroll effect
        const header = document.getElementById('header');
        if (this.state.scrollPosition > 50) {
            header?.classList.add('scrolled');
        } else {
            header?.classList.remove('scrolled');
        }
        
        // Show/hide scroll-to-top button
        const scrollTopBtn = document.getElementById('scroll-top');
        if (this.state.scrollPosition > 300) {
            scrollTopBtn?.classList.add('show');
        } else {
            scrollTopBtn?.classList.remove('show');
        }
        
        // Update active navigation link
        this.updateActiveNavLink();
    },
    
    // Handle resize events
    handleResize() {
        // Close mobile menu on desktop
        if (window.innerWidth > 768 && this.state.isMenuOpen) {
            this.closeMenu();
        }
    },
    
    // Handle load events
    handleLoad() {
        // Remove no-transitions class to enable smooth transitions
        document.documentElement.classList.remove('no-transitions');
        
        // Animate elements on load
        this.animateOnLoad();
    },
    
    // Close mobile menu
    closeMenu() {
        const navMenu = document.getElementById('nav-menu');
        const overlay = document.querySelector('.menu-overlay');
        
        navMenu?.classList.remove('show-menu');
        overlay?.classList.remove('show');
        this.state.isMenuOpen = false;
        
        // Re-enable scroll
        document.body.style.overflow = '';
    },
    
    // Initialize smooth scroll
    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                
                // Skip if href is just "#"
                if (href === '#') {
                    e.preventDefault();
                    return;
                }
                
                const target = document.querySelector(href);
                
                if (target) {
                    e.preventDefault();
                    
                    // Close mobile menu if open
                    if (this.state.isMenuOpen) {
                        this.closeMenu();
                    }
                    
                    // Smooth scroll to target
                    const headerHeight = document.getElementById('header')?.offsetHeight || 0;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    },
    
    // Update active navigation link based on scroll position
    updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav__link');
        
        let currentSection = '';
        const headerHeight = document.getElementById('header')?.offsetHeight || 0;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - headerHeight - 100;
            const sectionHeight = section.offsetHeight;
            
            if (this.state.scrollPosition >= sectionTop && 
                this.state.scrollPosition < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active-link');
            const href = link.getAttribute('href');
            
            if (href === `#${currentSection}`) {
                link.classList.add('active-link');
            }
        });
    },
    
    // Check which section is currently active
    checkActiveSection() {
        this.updateActiveNavLink();
    },
    
    // Initialize scroll effects
    initScrollEffects() {
        // Observe elements for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe elements with data-animate attribute
        document.querySelectorAll('[data-animate]').forEach(el => {
            observer.observe(el);
        });
    },
    
    // Animate elements on load
    animateOnLoad() {
        const animatedElements = document.querySelectorAll('[data-animate-on-load]');
        
        animatedElements.forEach((el, index) => {
            setTimeout(() => {
                el.classList.add('animate-in');
            }, index * 100);
        });
    },
    
    // Utility: Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Utility: Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};

// ===========================================
// Scroll to Top Button
// ===========================================

function initScrollToTop() {
    const scrollTopBtn = document.getElementById('scroll-top');
    
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// ===========================================
// Modal Management
// ===========================================

const Modal = {
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    },

    close(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    },

    closeAll() {
        // Cerrar modales genéricos y de producto
        const modals = document.querySelectorAll('.modal.active, .producto-modal.active, .proyecto-modal.active, .contacto-modal.active, .mapa-modal.active');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    },

    init() {
        // Close modal on overlay click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal') ||
                e.target.classList.contains('producto-modal__overlay')) {
                this.closeAll();
            }
        });

        // Close modal on close button click (genéricos y de producto)
        document.querySelectorAll('.modal__close, .producto-modal__close, .producto-modal__close-trigger').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeAll();
            });
        });

        // Close modal on ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAll();
            }
        });

        // Open modal from links with data-modal
        document.querySelectorAll('[data-modal]').forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const modalId = trigger.getAttribute('data-modal') + '-modal';
                this.open(modalId);
            });
        });

        // Open producto modal from buttons with data-producto
        document.querySelectorAll('[data-producto]').forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const productoId = trigger.getAttribute('data-producto');
                const modalId = productoId + '-modal';
                this.open(modalId);
            });
        });
    }
};

// ===========================================
// Form Validation
// ===========================================

const FormValidator = {
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },
    
    validateRequired(value) {
        return value.trim() !== '';
    },
    
    showError(input, message) {
        const formGroup = input.closest('.form-group');
        if (formGroup) {
            formGroup.classList.add('error');
            
            let errorElement = formGroup.querySelector('.form-error');
            if (!errorElement) {
                errorElement = document.createElement('span');
                errorElement.className = 'form-error';
                formGroup.appendChild(errorElement);
            }
            errorElement.textContent = message;
        }
    },
    
    clearError(input) {
        const formGroup = input.closest('.form-group');
        if (formGroup) {
            formGroup.classList.remove('error');
            const errorElement = formGroup.querySelector('.form-error');
            if (errorElement) {
                errorElement.remove();
            }
        }
    },
    
    clearAllErrors(form) {
        form.querySelectorAll('.form-group.error').forEach(group => {
            group.classList.remove('error');
        });
        form.querySelectorAll('.form-error').forEach(error => {
            error.remove();
        });
    }
};

// ===========================================
// Initialization
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    // Add no-transitions class initially to prevent transition on load
    document.documentElement.classList.add('no-transitions');
    
    // Initialize app
    App.init();
    
    // Initialize scroll to top
    initScrollToTop();
    
    // Initialize modals
    Modal.init();
    
    // Log initialization
    console.log('pibiCo Web Application initialized successfully');
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { App, Modal, FormValidator };
}