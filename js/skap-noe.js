(() => {
  'use strict';
  const gallery = document.querySelector('.idea-gallery');
  const slides = [...gallery.querySelectorAll('.idea-slide')];
  let current = 0;
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    gallery.querySelector('[data-counter]').textContent = `Bilde ${current + 1} av ${slides.length}`;
  }
  gallery.querySelector('[data-previous]').addEventListener('click', () => show(current - 1));
  gallery.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  document.querySelector('a[href="#ideen-din"]').addEventListener('click', () => {
    document.querySelector('#kontakt-tittel').focus({ preventScroll: true });
  });
  const form = document.querySelector('#idea-form');
  const fields = [...form.querySelectorAll('[required]')];
  const summary = form.querySelector('.idea-errors');
  const status = form.querySelector('[data-status]');
  const button = form.querySelector('button[type="submit"]');
  function validate(field) {
    const invalid = !field.value.trim() || !field.validity.valid ||
      (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
    const message = !invalid ? '' : field.id === 'epost' ? 'Skriv inn en gyldig e-postadresse.' : field.id === 'navn' ? 'Skriv inn navnet ditt.' : 'Skriv noen ord om ideen din.';
    field.setAttribute('aria-invalid', String(invalid));
    document.getElementById(`${field.id}-error`).textContent = message;
    return message;
  }
  fields.forEach(field => field.addEventListener('input', () => {
    if (field.hasAttribute('aria-invalid')) validate(field);
    status.textContent = '';
    summary.hidden = true;
  }));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || form.elements._honey.value) return;
    status.textContent = '';
    const errors = fields.map(validate).filter(Boolean);
    summary.hidden = errors.length === 0;
    if (errors.length) {
      summary.textContent = errors.join(' ');
      summary.focus();
      return;
    }
    // Activate only after this form is registered and verified in the existing service.
    if (form.dataset.ready !== 'true') {
      status.textContent = 'Dette er en forhåndsvisning. Ingenting er sendt. Skjemaet må aktiveres før det kan ta imot henvendelser.';
      return;
    }
    button.disabled = true;
    button.textContent = 'Sender …';
    status.textContent = 'Sender …';
    try {
      await window.Skjema.submit('skap-noe', window.Skjema.serialize(form), { website: form.elements._honey.value });
      form.reset();
      status.textContent = 'Takk! Ideen din er mottatt. Vi tar kontakt med deg.';
    } catch {
      status.textContent = 'Vi fikk ikke bekreftet innsendingen. Opplysningene dine er beholdt. Prøv igjen, eller ring oss på 23 22 05 80.';
    } finally {
      button.disabled = false;
      button.textContent = 'Send ideen din';
    }
  });
})();
