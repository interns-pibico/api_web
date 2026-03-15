/**
 * PROJECTS.JS - pibiCo
 * Carousel navigation + Modal detail via API fetch
 */

'use strict';

// ===========================================
// Projects Carousel
// ===========================================

const ProjectsCarousel = {
    track: null,
    cards: [],
    arrowLeft: null,
    arrowRight: null,
    currentIndex: 0,

    init() {
        this.track = document.getElementById('proyectos-track');
        if (!this.track) return;

        this.cards = Array.from(this.track.querySelectorAll('.proyectos__card'));
        if (this.cards.length === 0) return;

        this.arrowLeft = document.querySelector('.proyectos__arrow--left');
        this.arrowRight = document.querySelector('.proyectos__arrow--right');

        this.arrowLeft?.addEventListener('click', () => this.slide(-1));
        this.arrowRight?.addEventListener('click', () => this.slide(1));

        window.addEventListener('resize', App.debounce(() => {
            this.currentIndex = Math.min(this.currentIndex, this.maxIndex());
            this.render();
        }, 250));

        this.render();
    },

    getVisibleCount() {
        const width = window.innerWidth;
        if (width <= 768) return 1;
        if (width <= 1024) return 2;
        return 3;
    },

    maxIndex() {
        return Math.max(0, this.cards.length - this.getVisibleCount());
    },

    slide(direction) {
        const newIndex = this.currentIndex + direction;
        if (newIndex < 0 || newIndex > this.maxIndex()) return;
        this.currentIndex = newIndex;
        this.render();
    },

    render() {
        if (!this.cards.length) return;

        // Calculate offset based on first card width + gap
        const card = this.cards[0];
        const style = getComputedStyle(this.track);
        const gap = parseFloat(style.gap) || 0;
        const offset = (card.offsetWidth + gap) * this.currentIndex;

        this.track.style.transform = `translateX(-${offset}px)`;

        // Update arrow states
        if (this.arrowLeft) {
            this.arrowLeft.disabled = this.currentIndex <= 0;
        }
        if (this.arrowRight) {
            this.arrowRight.disabled = this.currentIndex >= this.maxIndex();
        }
    }
};

// ===========================================
// Project Modal
// ===========================================

const ProjectModal = {
    init() {
        // Click on cards
        document.querySelectorAll('.proyectos__card').forEach(card => {
            card.addEventListener('click', () => {
                const slug = card.dataset.slug;
                if (slug) this.open(slug);
            });
        });

        // Close on overlay click
        const overlay = document.querySelector('.proyecto-modal__overlay');
        overlay?.addEventListener('click', () => this.close());

        // Close on close button
        document.querySelectorAll('.proyecto-modal__close, .proyecto-modal__close-trigger').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.close();
            });
        });
    },

    async open(slug) {
        try {
            const response = await fetch(`/api/v1/projects/${slug}`);
            if (!response.ok) throw new Error('Project not found');
            const data = await response.json();
            this.populate(data);
            Modal.open('proyecto-modal');
        } catch (err) {
            console.error('Error loading project:', err);
        }
    },

    populate(data) {
        // === HEADER ===

        // Technology badges banner
        const techBadges = document.getElementById('proyecto-modal-tech-badges');
        if (techBadges) {
            techBadges.innerHTML = '';
            if (data.technologies && data.technologies.length > 0) {
                data.technologies.forEach(tech => {
                    const badge = document.createElement('span');
                    badge.className = 'proyecto-modal__tech-badge';
                    badge.textContent = tech;
                    techBadges.appendChild(badge);
                });
            }
        }

        // Title
        const title = document.getElementById('proyecto-modal-title');
        if (title) title.textContent = data.title || '';

        // Company + Location
        const location = document.getElementById('proyecto-modal-location');
        if (location) {
            const parts = [];
            if (data.client_name) parts.push(data.client_name);
            if (data.location) parts.push(data.location);
            location.textContent = parts.join(' · ');
            location.style.display = parts.length > 0 ? 'block' : 'none';
        }

        // Short description
        const shortDesc = document.getElementById('proyecto-modal-short-desc');
        if (shortDesc) {
            shortDesc.textContent = data.short_description || '';
            shortDesc.style.display = data.short_description ? 'block' : 'none';
        }

        // === CONTENT ===

        // Hero image
        const hero = document.getElementById('proyecto-modal-hero');
        const img = document.getElementById('proyecto-modal-img');
        if (hero && img) {
            if (data.image_url) {
                img.src = `/static${data.image_url}`;
                img.alt = data.title || '';
                hero.classList.remove('proyecto-modal__hero--hidden');
            } else {
                hero.classList.add('proyecto-modal__hero--hidden');
            }
        }

        // Info bar: Year | Location | Sector
        const year = data.start_date ? data.start_date.substring(0, 4) : null;

        this.setInfoItem('proyecto-modal-info-year', 'proyecto-modal-year', year);
        this.setInfoItem('proyecto-modal-info-location', 'proyecto-modal-info-loc', data.location);
        this.setInfoItem('proyecto-modal-info-sector', 'proyecto-modal-sector', data.sector);

        const infoBar = document.getElementById('proyecto-modal-info-bar');
        if (infoBar) {
            infoBar.style.display = (year || data.location || data.sector) ? 'flex' : 'none';
        }

        // Description
        const descSection = document.getElementById('proyecto-modal-desc-section');
        const desc = document.getElementById('proyecto-modal-description');
        if (desc && descSection) {
            desc.textContent = data.description || '';
            descSection.style.display = data.description ? 'block' : 'none';
        }

        // Requirements (bullet list)
        this.populateList('proyecto-modal-req-section', 'proyecto-modal-requirements', data.requirements);

        // Expected Results (bullet list)
        this.populateList('proyecto-modal-results-section', 'proyecto-modal-results', data.expected_results);

        // Technologies (tags)
        const techSection = document.getElementById('proyecto-modal-tech-section');
        const techContainer = document.getElementById('proyecto-modal-technologies');
        if (techContainer && techSection) {
            techContainer.innerHTML = '';
            if (data.technologies && data.technologies.length > 0) {
                data.technologies.forEach(tech => {
                    const tag = document.createElement('span');
                    tag.className = 'proyecto-modal__tag';
                    tag.textContent = tech;
                    techContainer.appendChild(tag);
                });
                techSection.style.display = 'block';
            } else {
                techSection.style.display = 'none';
            }
        }

        // Photo Gallery
        const gallerySection = document.getElementById('proyecto-modal-gallery-section');
        const gallery = document.getElementById('proyecto-modal-gallery');
        if (gallery && gallerySection) {
            gallery.innerHTML = '';
            if (data.photos && data.photos.length > 0) {
                data.photos.forEach(photoUrl => {
                    const img = document.createElement('img');
                    img.className = 'proyecto-modal__gallery-img';
                    img.src = `/static${photoUrl}`;
                    img.alt = data.title || '';
                    gallery.appendChild(img);
                });
                gallerySection.style.display = 'block';
            } else {
                gallerySection.style.display = 'none';
            }
        }
    },

    // Helper: set info bar item visibility
    setInfoItem(wrapperId, textId, value) {
        const wrapper = document.getElementById(wrapperId);
        const text = document.getElementById(textId);
        if (wrapper && text) {
            text.textContent = value || '';
            wrapper.style.display = value ? 'flex' : 'none';
        }
    },

    // Helper: populate a <ul> list from an array
    populateList(sectionId, listId, items) {
        const section = document.getElementById(sectionId);
        const list = document.getElementById(listId);
        if (list && section) {
            list.innerHTML = '';
            if (items && items.length > 0) {
                items.forEach(item => {
                    const li = document.createElement('li');
                    li.className = 'proyecto-modal__list-item';
                    li.textContent = item;
                    list.appendChild(li);
                });
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        }
    },

    close() {
        Modal.close('proyecto-modal');
    }
};

// ===========================================
// Initialization
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    ProjectsCarousel.init();
    ProjectModal.init();
});
