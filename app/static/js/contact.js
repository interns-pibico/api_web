/* ===========================================
   Contact Form Handler
   Uses global Modal & FormValidator from main.js
   =========================================== */

const ContactForm = {
    form: null,
    submitBtn: null,
    submitText: null,
    submitLoading: null,
    successEl: null,
    errorEl: null,
    errorTextEl: null,

    init() {
        this.form = document.getElementById('contact-form');
        if (!this.form) return;

        this.submitBtn = document.getElementById('contact-submit');
        this.submitText = this.form.querySelector('.contacto-modal__submit-text');
        this.submitLoading = this.form.querySelector('.contacto-modal__submit-loading');
        this.successEl = document.getElementById('contact-success');
        this.errorEl = document.getElementById('contact-error');
        this.errorTextEl = document.getElementById('contact-error-text');

        // Open modal from section button
        const openBtn = document.getElementById('contacto-open-btn');
        if (openBtn) {
            openBtn.addEventListener('click', () => Modal.open('contacto-modal'));
        }

        // Close modal: overlay click
        const overlay = document.querySelector('.contacto-modal__overlay');
        if (overlay) {
            overlay.addEventListener('click', () => Modal.close('contacto-modal'));
        }

        // Close modal: X button
        document.querySelectorAll('.contacto-modal__close, .contacto-modal__close-trigger').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                Modal.close('contacto-modal');
            });
        });

        // Submit handler
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Clear field errors on input
        this.form.querySelectorAll('.contacto-modal__input').forEach(input => {
            input.addEventListener('input', () => FormValidator.clearError(input));
        });
    },

    validate() {
        let valid = true;
        const name = this.form.querySelector('#contact-name');
        const email = this.form.querySelector('#contact-email');
        const message = this.form.querySelector('#contact-message');

        FormValidator.clearAllErrors(this.form);

        if (!FormValidator.validateRequired(name.value)) {
            FormValidator.showError(name, 'El nombre es obligatorio');
            valid = false;
        } else if (name.value.trim().length < 2) {
            FormValidator.showError(name, 'Mínimo 2 caracteres');
            valid = false;
        }

        if (!FormValidator.validateRequired(email.value)) {
            FormValidator.showError(email, 'El email es obligatorio');
            valid = false;
        } else if (!FormValidator.validateEmail(email.value)) {
            FormValidator.showError(email, 'Introduce un email válido');
            valid = false;
        }

        if (!FormValidator.validateRequired(message.value)) {
            FormValidator.showError(message, 'El mensaje es obligatorio');
            valid = false;
        } else if (message.value.trim().length < 10) {
            FormValidator.showError(message, 'Mínimo 10 caracteres');
            valid = false;
        }

        return valid;
    },

    setLoading(loading) {
        this.submitBtn.disabled = loading;
        this.submitText.style.display = loading ? 'none' : '';
        this.submitLoading.style.display = loading ? 'inline' : 'none';
    },

    showSuccess() {
        this.form.style.display = 'none';
        this.errorEl.style.display = 'none';
        this.successEl.style.display = 'block';
    },

    showError(msg) {
        this.errorTextEl.textContent = msg;
        this.errorEl.style.display = 'flex';
    },

    async handleSubmit(e) {
        e.preventDefault();
        this.errorEl.style.display = 'none';

        if (!this.validate()) return;

        this.setLoading(true);

        const lang = document.documentElement.lang || 'es';

        const payload = {
            name: this.form.querySelector('#contact-name').value.trim(),
            email: this.form.querySelector('#contact-email').value.trim(),
            phone: this.form.querySelector('#contact-phone').value.trim() || null,
            company: this.form.querySelector('#contact-company').value.trim() || null,
            message: this.form.querySelector('#contact-message').value.trim(),
            lang: lang
        };

        try {
            const res = await fetch('/api/v1/contact/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (res.ok && data.success) {
                this.showSuccess();
            } else {
                this.showError(data.message || 'Error al enviar el mensaje. Inténtelo de nuevo.');
            }
        } catch (err) {
            this.showError('Error de conexión. Comprueba tu conexión a internet e inténtelo de nuevo.');
        } finally {
            this.setLoading(false);
        }
    }
};

const MAP_SRC = 'https://www.openstreetmap.org/export/embed.html?bbox=-5.6725%2C43.5350%2C-5.6575%2C43.5440&layer=mapnik&marker=43.5395%2C-5.6650';

document.addEventListener('DOMContentLoaded', () => {
    ContactForm.init();

    // Map modal
    const locationBtn = document.getElementById('contacto-location-btn');
    const mapaModal = document.getElementById('mapa-modal');
    if (locationBtn && mapaModal) {
        const iframe = document.getElementById('mapa-modal-iframe');
        const overlay = mapaModal.querySelector('.mapa-modal__overlay');
        const closeBtn = mapaModal.querySelector('.mapa-modal__close');

        let mapLoaded = false;
        const openMap = () => {
            if (iframe && !mapLoaded) {
                iframe.src = MAP_SRC;
                mapLoaded = true;
            }
            Modal.open('mapa-modal');
        };

        const closeMap = () => Modal.close('mapa-modal');

        locationBtn.addEventListener('click', openMap);
        if (overlay) overlay.addEventListener('click', closeMap);
        if (closeBtn) closeBtn.addEventListener('click', closeMap);
    }
});
