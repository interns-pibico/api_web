/**
 * THEME.JS - pibiCo
 * Theme switcher (Light/Dark mode) with persistence
 */

'use strict';

// ===========================================
// Theme Manager
// ===========================================

class ThemeManager {
    constructor() {
        this.themeToggle = document.getElementById('theme-toggle');
        this.html = document.documentElement;
        this.currentTheme = this.getThemePreference();
        
        this.init();
    }
    
    init() {
        // Set initial theme
        this.setTheme(this.currentTheme, false);
        
        // Bind events
        this.bindEvents();
        
        // Listen for system theme changes
        this.watchSystemTheme();
    }
    
    bindEvents() {
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
        
        // Keyboard shortcut: Ctrl/Cmd + Shift + L
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'L') {
                e.preventDefault();
                this.toggleTheme();
            }
        });
    }
    
    /**
     * Get theme preference from localStorage or system
     * @returns {string} 'light' or 'dark'
     */
    getThemePreference() {
        // Check localStorage first
        const storedTheme = localStorage.getItem('theme');
        if (storedTheme) {
            return storedTheme;
        }
        
        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        
        // Default to light
        return 'light';
    }
    
    /**
     * Set theme
     * @param {string} theme - 'light' or 'dark'
     * @param {boolean} animate - Whether to animate the transition
     */
    setTheme(theme, animate = true) {
        // Prevent transition on theme change if animate is false
        if (!animate) {
            this.html.classList.add('no-transitions');
        }
        
        // Update data-theme attribute
        this.html.setAttribute('data-theme', theme);
        
        // Update current theme
        this.currentTheme = theme;
        
        // Store preference
        localStorage.setItem('theme', theme);
        
        // Update toggle button aria-label
        this.updateToggleButton(theme);
        
        // Remove no-transitions class after a small delay
        if (!animate) {
            setTimeout(() => {
                this.html.classList.remove('no-transitions');
            }, 50);
        }
        
        // Dispatch custom event
        this.dispatchThemeChange(theme);
    }
    
    /**
     * Toggle between light and dark theme
     */
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme, true);
        
        // Add animation class to toggle button
        this.animateToggleButton();
    }
    
    /**
     * Update toggle button state
     * @param {string} theme - Current theme
     */
    updateToggleButton(theme) {
        if (!this.themeToggle) return;
        
        const label = theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro';
        this.themeToggle.setAttribute('aria-label', label);
    }
    
    /**
     * Animate toggle button
     */
    animateToggleButton() {
        if (!this.themeToggle) return;
        
        this.themeToggle.style.transform = 'rotate(360deg)';
        
        setTimeout(() => {
            this.themeToggle.style.transform = '';
        }, 300);
    }
    
    /**
     * Watch for system theme changes
     */
    watchSystemTheme() {
        if (!window.matchMedia) return;
        
        const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        // Listen for changes in system theme
        darkModeQuery.addEventListener('change', (e) => {
            // Only auto-switch if user hasn't manually set a preference
            if (!localStorage.getItem('theme')) {
                const newTheme = e.matches ? 'dark' : 'light';
                this.setTheme(newTheme, true);
            }
        });
    }
    
    /**
     * Dispatch theme change event
     * @param {string} theme - New theme
     */
    dispatchThemeChange(theme) {
        const event = new CustomEvent('themechange', {
            detail: { theme }
        });
        document.dispatchEvent(event);
    }
    
    /**
     * Get current theme
     * @returns {string} Current theme
     */
    getCurrentTheme() {
        return this.currentTheme;
    }
    
    /**
     * Reset theme to system preference
     */
    resetToSystemTheme() {
        localStorage.removeItem('theme');
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        this.setTheme(systemTheme, true);
    }
}

// ===========================================
// Theme Utilities
// ===========================================

const ThemeUtils = {
    /**
     * Get CSS variable value
     * @param {string} variable - CSS variable name (e.g., '--color-primary')
     * @returns {string} Variable value
     */
    getCSSVariable(variable) {
        return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
    },
    
    /**
     * Set CSS variable value
     * @param {string} variable - CSS variable name
     * @param {string} value - New value
     */
    setCSSVariable(variable, value) {
        document.documentElement.style.setProperty(variable, value);
    },
    
    /**
     * Check if dark mode is active
     * @returns {boolean} True if dark mode is active
     */
    isDarkMode() {
        return document.documentElement.getAttribute('data-theme') === 'dark';
    },
    
    /**
     * Check if system prefers dark mode
     * @returns {boolean} True if system prefers dark mode
     */
    systemPrefersDark() {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    },
    
    /**
     * Apply theme to specific element
     * @param {HTMLElement} element - Target element
     * @param {string} theme - Theme to apply
     */
    applyThemeToElement(element, theme) {
        element.setAttribute('data-theme', theme);
    }
};

// ===========================================
// Theme Transition Effects
// ===========================================

class ThemeTransition {
    /**
     * Smooth transition between themes using FLIP technique
     * @param {Function} callback - Function to execute during transition
     */
    static smoothTransition(callback) {
        // Get current state (First)
        const first = document.body.getBoundingClientRect();
        
        // Execute callback (changes DOM)
        callback();
        
        // Get new state (Last)
        const last = document.body.getBoundingClientRect();
        
        // Calculate difference (Invert)
        const deltaY = first.top - last.top;
        
        // Apply transform (Play)
        if (deltaY !== 0) {
            document.body.style.transform = `translateY(${deltaY}px)`;
            document.body.style.transition = 'none';
            
            requestAnimationFrame(() => {
                document.body.style.transform = '';
                document.body.style.transition = 'transform 300ms ease-out';
            });
        }
    }
    
    /**
     * Fade transition
     * @param {Function} callback - Function to execute during transition
     */
    static fadeTransition(callback) {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 150ms ease-out';
        
        setTimeout(() => {
            callback();
            document.body.style.opacity = '1';
        }, 150);
    }
}

// ===========================================
// Initialize Theme System
// ===========================================

let themeManager;

document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme manager
    themeManager = new ThemeManager();
    
    // Listen for theme changes
    document.addEventListener('themechange', (e) => {
        console.log(`Theme changed to: ${e.detail.theme}`);
        
        // You can add additional logic here when theme changes
        // For example, update chart colors, reload certain components, etc.
    });
    
    console.log('Theme system initialized successfully');
});

// ===========================================
// Export for use in other modules
// ===========================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ThemeManager, ThemeUtils, ThemeTransition };
}

// Make theme manager available globally
window.ThemeManager = ThemeManager;
window.ThemeUtils = ThemeUtils;