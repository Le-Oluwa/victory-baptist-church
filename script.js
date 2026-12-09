
/* MOBILE NAVIGATION */

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');

    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute(
      'aria-label',
      open ? 'Close navigation' : 'Open navigation'
    );

    toggle.textContent = open ? '×' : '☰';
  });

  document.querySelectorAll('.nav a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');

      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      toggle.textContent = '☰';
    });
  });
}


/* ACTIVE NAVIGATION LINK */

const sections = [...document.querySelectorAll('main section[id]')];
const links = [...document.querySelectorAll('.nav a')];

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  }, {
    rootMargin: '-40% 0px -50% 0px'
  });

  sections.forEach(section => observer.observe(section));
}


/* FIRST-TIME VISITOR FORM */

const visitorForm = document.querySelector('#visitor-form');
const formStatus = document.querySelector('#form-status');

if (visitorForm) {
  visitorForm.addEventListener('submit', event => {
    event.preventDefault();

    if (!visitorForm.reportValidity()) {
      return;
    }

    const data = new FormData(visitorForm);

    const get = key => {
      return (data.get(key) || '').toString().trim();
    };

    const subject = encodeURIComponent(
      'First-Time Visitor Form - ' + get('name')
    );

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

    if (formStatus) {
      formStatus.textContent =
        'Your email app should open with the visitor details. Please review and press Send.';
    }

    window.location.href =
      `mailto:victorybcogbomoso@gmail.com?subject=${subject}&body=${body}`;
  });
}
