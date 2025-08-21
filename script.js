document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.nav');
  const navCheckbox = document.querySelector('.nav__checkbox');
  const navLabel = document.querySelector('.nav__label');
  const navLinks = document.querySelectorAll('.nav__link[href^="#"]');
  const backToTopBtn = document.querySelector('.back-to-top');
  const sections = ['about', 'services', 'faq', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  // Accessibility: reflect checkbox state on label
  if (navLabel && navCheckbox) {
    const syncExpanded = () => navLabel.setAttribute('aria-expanded', String(navCheckbox.checked));
    navCheckbox.addEventListener('change', syncExpanded);
    syncExpanded();
  }

  // Close mobile menu when clicking a nav link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navCheckbox && navCheckbox.checked) {
        navCheckbox.checked = false;
        navLabel && navLabel.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Sticky nav visual state + back-to-top visibility
  const onScrollUI = () => {
    const scrolled = window.scrollY > 10;
    nav && nav.classList.toggle('nav--scrolled', scrolled);

    const showTop = window.scrollY > 500;
    if (backToTopBtn) {
      if (showTop) {
        backToTopBtn.classList.add('show');
        backToTopBtn.removeAttribute('hidden');
      } else {
        backToTopBtn.classList.remove('show');
        backToTopBtn.setAttribute('hidden', '');
      }
    }
  };
  onScrollUI();
  window.addEventListener('scroll', onScrollUI, { passive: true });

  // Back to top behavior
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Scroll spy: highlight active nav link
  const linkMap = new Map();
  navLinks.forEach(l => {
    const hash = l.getAttribute('href');
    if (hash && hash.startsWith('#')) {
      linkMap.set(hash.slice(1), l);
    }
  });

  if (sections.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const id = entry.target.getAttribute('id');
        const link = linkMap.get(id);
        if (link) {
          if (entry.isIntersecting) {
            // Clear other actives and set this one
            navLinks.forEach(n => n.classList.remove('is-active'));
            link.classList.add('is-active');
          }
        }
      });
    }, {
      root: null,
      threshold: 0.35,
      rootMargin: '-15% 0px -35% 0px'
    });
    sections.forEach(sec => spy.observe(sec));
  }

  // Reveal animations: mark elements and observe
  const revealTargets = [
    '.hero__title', '.hero__figure', '.hero__paragraph', '.hero__cta',
    '.services__article', '.cta__content', '.faq__item', '.contact__content',
  ];
  const elementsToReveal = document.querySelectorAll(revealTargets.join(','));
  elementsToReveal.forEach(el => el.classList.add('reveal'));

  const revealer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  elementsToReveal.forEach(el => revealer.observe(el));

  // FAQ: allow only one open at a time
  const faqs = document.querySelectorAll('.faq__item');
  faqs.forEach(faq => {
    faq.addEventListener('toggle', () => {
      if (faq.open) {
        faqs.forEach(other => { if (other !== faq) other.removeAttribute('open'); });
      }
    });
  });

  // Form validation
  const form = document.getElementById('contact-form');
  const status = document.querySelector('.form__status');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');

      // reset states
      [name, email, message].forEach(f => f && f.setAttribute('aria-invalid', 'false'));
      status && (status.textContent = '');
      status && status.classList.remove('is-error', 'is-success');

      let valid = true;
      if (!name || name.value.trim().length < 2) {
        valid = false;
        name && name.setAttribute('aria-invalid', 'true');
      }
      const emailVal = email && email.value.trim();
      const emailOk = emailVal && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      if (!emailOk) {
        valid = false;
        email && email.setAttribute('aria-invalid', 'true');
      }
      if (!message || message.value.trim().length < 10) {
        valid = false;
        message && message.setAttribute('aria-invalid', 'true');
      }

      if (!valid) {
        status && (status.textContent = 'Revisa los campos resaltados.');
        status && status.classList.add('is-error');
        return;
      }

      // Simulate successful submit
      status && (status.textContent = '¡Mensaje enviado correctamente!');
      status && status.classList.add('is-success');
      form.reset();
    });
  }
});
