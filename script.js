/* MOBILE MENU */
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (toggle && nav) {
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
}

/* HIGHLIGHT THE CURRENT SECTION IN THE MENU */
const sections = [...document.querySelectorAll('main section[id]')];
const links = [...document.querySelectorAll('.nav a:not(.nav-cta)')];

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(section => observer.observe(section));
}

/* FOOTER YEAR */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* FIRST-TIME VISITOR FORM (opens the visitor's email app) */
const visitorForm = document.getElementById('visitor-form');
const formStatus = document.getElementById('form-status');

if (visitorForm) {
  visitorForm.addEventListener('submit', event => {
    event.preventDefault();

    const required = [...visitorForm.querySelectorAll('[required]')];
    let firstEmpty = null;
    required.forEach(input => {
      const empty = !input.value.trim();
      input.setAttribute('aria-invalid', String(empty));
      if (empty && !firstEmpty) firstEmpty = input;
    });

    if (firstEmpty) {
      formStatus.textContent = 'Please fill in your full name and phone number.';
      firstEmpty.focus();
      return;
    }

    const data = new FormData(visitorForm);
    const get = key => (data.get(key) || '').toString().trim();

    const subject = encodeURIComponent('First-Time Visitor Form - ' + get('name'));
    const body = encodeURIComponent(
`FIRST-TIME VISITOR FORM

Full name: ${get('name')}
Phone number: ${get('phone')}
Email address: ${get('email') || 'Not provided'}
Area of residence: ${get('area') || 'Not provided'}
Date of visit: ${get('visitDate') || 'Not provided'}
How they heard about us: ${get('source') || 'Not provided'}

Prayer request:
${get('prayer') || 'None provided'}`
    );

    formStatus.textContent = 'Your email app should now open with your details. Check the message, then press Send.';
    window.location.href = `mailto:victorybcogbomoso@gmail.com?subject=${subject}&body=${body}`;
  });
}
