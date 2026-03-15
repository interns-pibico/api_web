/**
 * NAVIGATION.JS - pibiCo
 * Collapsible sidebar navigation with icons
 */

'use strict';

// ===========================================
// Sidebar Navigation (Collapsible)
// ===========================================

class SidebarNavigation {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.sidebarToggle = document.getElementById('sidebar-toggle');
        this.sidebarLinks = document.querySelectorAll('.sidebar__link');
        this.isExpanded = false;
        this.isManuallyExpanded = false;
        this.hoverTimeout = null;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.initActiveLink();
        // Sincronizar icono con estado inicial
        this.updateToggleIcon();
    }
    
    bindEvents() {
        // Toggle sidebar on button click
        if (this.sidebarToggle) {
            this.sidebarToggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                // Leer estado actual del DOM para evitar desincronización
                this.isExpanded = this.sidebar.classList.contains('expanded');
                this.toggleSidebar();
            });
        }

        // Close sidebar when clicking a nav link
        this.sidebarLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (this.isManuallyExpanded) {
                    this.collapseSidebar();
                    this.isManuallyExpanded = false;
                }
            });
        });
        
        // Close sidebar on ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isManuallyExpanded) {
                this.collapseSidebar();
                this.isManuallyExpanded = false;
            }
        });
        
        // Handle window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 768) {
                this.sidebar?.classList.remove('expanded');
                this.isExpanded = false;
                this.isManuallyExpanded = false;
                this.updateToggleIcon();
            }
        });
    }
    
    toggleSidebar() {
        if (this.isExpanded) {
            this.collapseSidebar();
            this.isManuallyExpanded = false;
        } else {
            this.expandSidebar();
            this.isManuallyExpanded = true;
        }
    }

    expandSidebar() {
        this.sidebar?.classList.add('expanded');
        this.isExpanded = true;
        this.updateToggleIcon();
    }

    collapseSidebar() {
        this.sidebar?.classList.remove('expanded');
        this.isExpanded = false;
        this.updateToggleIcon();
    }

    // Sincroniza el icono con el estado real del sidebar
    updateToggleIcon() {
        const toggleIcon = this.sidebarToggle?.querySelector('.sidebar__icon');
        if (!toggleIcon) return;

        const isExpanded = this.sidebar?.classList.contains('expanded');

        if (isExpanded) {
            // Expandido: mostrar X
            toggleIcon.classList.remove('fa-bars');
            toggleIcon.classList.add('fa-xmark');
        } else {
            // Colapsado: mostrar hamburguesa
            toggleIcon.classList.remove('fa-xmark');
            toggleIcon.classList.add('fa-bars');
        }
    }
    
    expandSidebarWithDelay() {
        if (this.hoverTimeout) {
            clearTimeout(this.hoverTimeout);
        }
        
        this.hoverTimeout = setTimeout(() => {
            this.expandSidebar();
        }, 150);
    }
    
    collapseSidebarWithDelay() {
        if (this.hoverTimeout) {
            clearTimeout(this.hoverTimeout);
        }
        
        this.hoverTimeout = setTimeout(() => {
            this.collapseSidebar();
        }, 150);
    }
    
    initActiveLink() {
        // Set initial active link based on hash or default to first link
        const hash = window.location.hash || '#inicio';
        this.sidebarLinks.forEach(link => {
            if (link.getAttribute('href') === hash) {
                link.classList.add('active-link');
            }
        });
    }
}

// ===========================================
// Language Selector
// ===========================================

class LanguageSelector {
    constructor() {
        this.languageBtn = document.getElementById('language-btn');
        this.languageDropdown = document.getElementById('language-dropdown');
        this.languageOptions = document.querySelectorAll('.sidebar__flag');
        this.languageContainer = null;
        this.sidebar = document.querySelector('.sidebar');

        this.init();
    }

    init() {
        // Find the container
        if (this.languageBtn) {
            this.languageContainer = this.languageBtn.closest('.sidebar__action-item');
        }

        this.bindEvents();
        this.setCurrentLanguage();
    }

    bindEvents() {
        // Toggle language dropdown
        if (this.languageBtn) {
            this.languageBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleDropdown();
            });
        }

        // Close dropdown when sidebar is toggled (expand/collapse)
        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                if (this.isDropdownOpen()) {
                    this.closeDropdown();
                }
            });
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (this.languageDropdown && !this.languageDropdown.contains(e.target) &&
                this.languageBtn && !this.languageBtn.contains(e.target)) {
                this.closeDropdown();
            }
        });

        // Close dropdown on ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isDropdownOpen()) {
                this.closeDropdown();
            }
        });

        // Handle language selection
        this.languageOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const lang = option.getAttribute('data-lang');
                this.changeLanguage(lang);
            });
        });

        // Reposition on window resize
        window.addEventListener('resize', () => {
            if (this.isDropdownOpen()) {
                this.positionDropdown();
            }
        });
    }

    toggleDropdown() {
        this.languageContainer?.classList.toggle('active');
        if (this.isDropdownOpen()) {
            this.positionDropdown();
        }
    }

    openDropdown() {
        this.languageContainer?.classList.add('active');
        this.positionDropdown();
    }

    closeDropdown() {
        this.languageContainer?.classList.remove('active');
    }

    isDropdownOpen() {
        return this.languageContainer?.classList.contains('active');
    }

    isMobile() {
        return window.innerWidth <= 480;
    }

    isTablet() {
        return window.innerWidth > 480 && window.innerWidth <= 1024;
    }

    isDesktop() {
        return window.innerWidth > 1024;
    }

    isSidebarExpanded() {
        return this.sidebar?.classList.contains('expanded');
    }

    positionDropdown() {
        if (!this.languageBtn || !this.languageDropdown) return;

        const btnRect = this.languageBtn.getBoundingClientRect();
        const isMobile = this.isMobile();
        const isTablet = this.isTablet();
        const isExpanded = this.isSidebarExpanded();

        // Determinar orientación:
        // - Móvil: siempre vertical
        // - Tablet colapsado: vertical
        // - Tablet expandido: horizontal
        // - Desktop: siempre horizontal
        const useVertical = isMobile || (isTablet && !isExpanded);

        if (useVertical) {
            this.languageDropdown.classList.add('vertical');
            this.languageDropdown.classList.remove('horizontal');
        } else {
            this.languageDropdown.classList.add('horizontal');
            this.languageDropdown.classList.remove('vertical');
        }

        // Esperar un frame para que se apliquen los estilos de orientación
        requestAnimationFrame(() => {
            const dropdownWidth = this.languageDropdown.offsetWidth;

            if (useVertical) {
                // Vertical: dropdown arriba del botón, centrado
                this.languageDropdown.style.bottom = `${window.innerHeight - btnRect.top + 8}px`;
                this.languageDropdown.style.top = 'auto';
                this.languageDropdown.style.left = `${btnRect.left + btnRect.width / 2}px`;
                this.languageDropdown.style.transform = 'translateX(-50%)';
            } else {
                // Horizontal: a la izquierda del botón, centrado verticalmente
                this.languageDropdown.style.top = `${btnRect.top + btnRect.height / 2}px`;
                this.languageDropdown.style.bottom = 'auto';
                this.languageDropdown.style.left = `${btnRect.left - dropdownWidth - 8}px`;
                this.languageDropdown.style.transform = 'translateY(-50%)';
            }
        });
    }
    
    setCurrentLanguage() {
        // Get current language from URL or localStorage
        const urlParams = new URLSearchParams(window.location.search);
        let currentLang = urlParams.get('lang') || localStorage.getItem('preferredLanguage') || 'es';
        
        // Update active state in dropdown
        this.languageOptions.forEach(option => {
            const lang = option.getAttribute('data-lang');
            if (lang === currentLang) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
    }
    
    changeLanguage(lang) {
        // Store preference
        localStorage.setItem('preferredLanguage', lang);
        
        // Redirect to URL with language parameter
        const url = new URL(window.location);
        url.searchParams.set('lang', lang);
        window.location.href = url.toString();
    }
}

// ===========================================
// Active Navigation Link Highlighter
// ===========================================

class ActiveLinkHighlighter {
    constructor() {
        this.sections = document.querySelectorAll('section[id]');
        this.navLinks = document.querySelectorAll('.sidebar__link');
        
        this.init();
    }
    
    init() {
        // Initial check
        this.updateActiveLink();
        
        // Update on scroll with throttling
        let ticking = false;
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    this.updateActiveLink();
                    ticking = false;
                });
                ticking = true;
            }
        });
    }
    
    updateActiveLink() {
        const scrollPosition = window.pageYOffset;
        
        let currentSection = '';
        
        this.sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        // Update nav links
        this.navLinks.forEach(link => {
            link.classList.remove('active-link');
            
            const href = link.getAttribute('href');
            if (href === `#${currentSection}`) {
                link.classList.add('active-link');
            }
        });
    }
}

// ===========================================
// Smooth Scroll
// ===========================================

class SmoothScroll {
    constructor() {
        this.init();
    }
    
    init() {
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
                    
                    // Calculate position
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - 80;
                    
                    // Smooth scroll to target
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// ===========================================
// Navigation Accessibility
// ===========================================

class NavigationAccessibility {
    constructor() {
        this.init();
    }
    
    init() {
        this.addKeyboardNavigation();
        this.addAriaLabels();
    }
    
    addKeyboardNavigation() {
        // Allow keyboard navigation in dropdown
        const languageOptions = document.querySelectorAll('.sidebar__dropdown-item');
        
        languageOptions.forEach((option, index) => {
            option.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const next = languageOptions[index + 1];
                    next?.focus();
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    const prev = languageOptions[index - 1];
                    prev?.focus();
                }
            });
        });
        
        // Tab through sidebar links
        const sidebarLinks = document.querySelectorAll('.sidebar__link');
        sidebarLinks.forEach(link => {
            link.setAttribute('tabindex', '0');
        });
    }
    
    addAriaLabels() {
        // Ensure all interactive elements have proper aria labels
        const sidebarToggle = document.getElementById('sidebar-toggle');
        const languageBtn = document.getElementById('language-btn');
        const themeToggle = document.getElementById('theme-toggle');
        
        if (sidebarToggle && !sidebarToggle.getAttribute('aria-label')) {
            sidebarToggle.setAttribute('aria-label', 'Expandir/contraer menú de navegación');
        }
        
        if (languageBtn && !languageBtn.getAttribute('aria-label')) {
            languageBtn.setAttribute('aria-label', 'Selector de idioma');
        }
        
        if (themeToggle && !themeToggle.getAttribute('aria-label')) {
            themeToggle.setAttribute('aria-label', 'Cambiar tema claro/oscuro');
        }
    }
}

// ===========================================
// Logo Color Changer (Scroll-based)
// ===========================================

class LogoColorChanger {
    constructor() {
        this.header = document.getElementById('header');
        this.init();
    }

    init() {
        if (!this.header) {
            console.log('Header not found');
            return;
        }

        // Verificar en scroll
        window.addEventListener('scroll', () => this.checkLogoColor(), { passive: true });

        // Verificación inicial
        this.checkLogoColor();

        console.log('LogoColorChanger initialized');
    }

    checkLogoColor() {
        // Buscar secciones con fondo claro
        const serviciosSection = document.querySelector('.servicios');

        if (!serviciosSection) return;

        const rect = serviciosSection.getBoundingClientRect();

        // Si la sección servicios está en la parte superior de la pantalla
        if (rect.top <= 100 && rect.bottom > 100) {
            this.header.classList.add('header--dark-logo');
        } else {
            this.header.classList.remove('header--dark-logo');
        }
    }
}

// ===========================================
// Initialize Navigation
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize sidebar navigation
    const sidebarNav = new SidebarNavigation();

    // Initialize language selector
    const languageSelector = new LanguageSelector();

    // Initialize active link highlighter
    const activeLinkHighlighter = new ActiveLinkHighlighter();

    // Initialize smooth scroll
    const smoothScroll = new SmoothScroll();

    // Initialize navigation accessibility
    const navAccessibility = new NavigationAccessibility();

    // Initialize logo color changer
    const logoColorChanger = new LogoColorChanger();

    console.log('Sidebar navigation initialized successfully');
});