(() => {
  'use strict';
  const body = document.body;
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const backToTop = document.querySelector('.back-to-top');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navAnchors = [...document.querySelectorAll('.nav-link')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const toast = document.querySelector('.toast');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let toastTimer;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3800);
  };
  const updateScrollState = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
    header.classList.toggle('scrolled', window.scrollY > 24);
    backToTop.classList.toggle('visible', window.scrollY > 560);
  };
  let scrollQueued = false;
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    window.requestAnimationFrame(() => { updateScrollState(); scrollQueued = false; });
    scrollQueued = true;
  }, { passive: true });
  updateScrollState();

  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    menuToggle.setAttribute('aria-label', expanded ? 'Open navigation menu' : 'Close navigation menu');
    navLinks.classList.toggle('open', !expanded);
  });
  navLinks.addEventListener('click', (event) => {
    if (!event.target.closest('a')) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    navLinks.classList.remove('open');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !navLinks.classList.contains('open')) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    navLinks.classList.remove('open');
    menuToggle.focus();
  });

  const activeSectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach((link) => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
  sections.forEach((section) => activeSectionObserver.observe(section));

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const roleElement = document.querySelector('.typed-role');
  const roles = ['Aspiring Full Stack Developer', 'Creative Problem Solver', 'Frontend Developer'];
  let roleIndex = 0;
  let characterIndex = roles[0].length;
  let deleting = true;
  const typeRole = () => {
    const role = roles[roleIndex];
    characterIndex += deleting ? -1 : 1;
    roleElement.textContent = role.slice(0, characterIndex);
    let delay = deleting ? 45 : 78;
    if (!deleting && characterIndex === role.length) { deleting = true; delay = 1500; }
    else if (deleting && characterIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
    window.setTimeout(typeRole, delay);
  };
  if (!reducedMotion) window.setTimeout(typeRole, 1800);

  document.querySelectorAll('[data-skill-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.skillFilter;
      document.querySelectorAll('[data-skill-filter]').forEach((item) => {
        const selected = item === button;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      document.querySelectorAll('.skill-card').forEach((card) => card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.skill !== filter));
    });
  });
  document.querySelectorAll('[data-project-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.projectFilter;
      document.querySelectorAll('[data-project-filter]').forEach((item) => {
        const selected = item === button;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      document.querySelectorAll('.project-card').forEach((card) => {
        card.classList.toggle('is-hidden', filter !== 'all' && !card.dataset.project.split(' ').includes(filter));
      });
    });
  });

  document.querySelectorAll('[data-placeholder]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.dataset.placeholder;
      showToast(item === 'resume'
        ? 'Add your real resume PDF at assets/resume.pdf, then update this button to link to it.'
        : `Add the real ${item} in index.html to activate this link.`);
    });
  });

  const themeToggle = document.querySelector('.theme-toggle');
  themeToggle.addEventListener('click', () => {
    const dark = body.dataset.theme !== 'dark';
    body.dataset.theme = dark ? 'dark' : 'light';
    themeToggle.innerHTML = dark ? '<i class="fa-regular fa-sun"></i>' : '<i class="fa-regular fa-moon"></i>';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#201b1e' : '#fff8f1');
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  document.querySelector('#current-year').textContent = String(new Date().getFullYear());

  const cursorGlow = document.querySelector('.cursor-glow');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
    window.addEventListener('pointermove', (event) => {
      cursorGlow.style.opacity = '1';
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    }, { passive: true });
    document.querySelectorAll('.magnetic').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = `translate(${x * 0.08}px,${y * 0.12}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }

  const form = document.querySelector('#contact-form');
  const formStatus = document.querySelector('#form-status');
  const initialFormStatus = 'This form opens your email app after validation; it does not send anything by itself.';
  const formFields = [
    { name: 'name', validate: (value) => value.trim().length >= 2, message: 'Please enter your name (at least 2 characters).' },
    { name: 'email', validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()), message: 'Please enter a valid email address.' },
    { name: 'subject', validate: (value) => value.trim().length > 0, message: 'Please add a subject.' },
    { name: 'message', validate: (value) => value.trim().length >= 10, message: 'Please write a message of at least 10 characters.' }
  ];
  formFields.forEach(({ name }) => {
    const field = form.elements.namedItem(name);
    field.addEventListener('input', () => {
      field.removeAttribute('aria-invalid');
      document.querySelector(`#${name}-error`).textContent = '';
      formStatus.textContent = initialFormStatus;
      formStatus.className = 'form-status';
    });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalidField;
    formFields.forEach(({ name, validate, message }) => {
      const field = form.elements.namedItem(name);
      const valid = validate(field.value);
      field.toggleAttribute('aria-invalid', !valid);
      document.querySelector(`#${name}-error`).textContent = valid ? '' : message;
      if (!valid && !firstInvalidField) firstInvalidField = field;
    });
    if (firstInvalidField) {
      formStatus.textContent = 'Please fix the highlighted fields before continuing.';
      formStatus.className = 'form-status error';
      firstInvalidField.focus();
      return;
    }
    const recipient = 'ADD_YOUR_EMAIL_ADDRESS';
    if (recipient === 'ADD_YOUR_EMAIL_ADDRESS') {
      formStatus.textContent = 'Validation passed. Add your email address in js/script.js to enable the email handoff; nothing has been sent.';
      formStatus.className = 'form-status success';
      return;
    }
    const subject = encodeURIComponent(form.elements.namedItem('subject').value.trim());
    const message = [`From: ${form.elements.namedItem('name').value.trim()}`, `Reply to: ${form.elements.namedItem('email').value.trim()}`, '', form.elements.namedItem('message').value.trim()].join('\n');
    formStatus.textContent = 'Your email app should open with this message ready. Review and send it there.';
    formStatus.className = 'form-status success';
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${encodeURIComponent(message)}`;
  });
})();
