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

/* ==========================================================
   FIRST-TIMER FORM
   1. Checks the form
   2. Turns the details into a "first-timer card" image (html2canvas)
   3. Sends details + image to Google Apps Script, which saves them
      in Google Sheets and emails the card to the church
   ========================================================== */

// Paste your Apps Script web app URL between the quotes (it ends in /exec)
const FIRST_TIMER_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwfBRcWKtJFRYrhSP3REpeVOltNpqDu_9J8LGW-wiUYMJqrvyv3nMpMPxDRagOCkfOP/exec';

const visitorForm = document.getElementById('visitor-form');

if (visitorForm) {
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('visitor-submit');
  const submitLabel = submitBtn.querySelector('.submit-label');
  const membershipGroup = document.getElementById('membership-group');
  const doneBox = document.getElementById('visit-done');
  const doneTitle = document.getElementById('done-title');
  const doneText = document.getElementById('done-text');
  const doneCard = document.getElementById('done-card');
  const card = document.getElementById('ft-card');
  const dateInput = document.getElementById('visitor-date');

  // Fill today's date automatically
  const todayISO = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  dateInput.value = todayISO();

  const prettyDate = iso => {
    const [y, m, d] = (iso || todayISO()).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  const showStatus = (type, message) => {
    formStatus.className = 'form-status full ' + type;
    formStatus.textContent = message;
  };

  // Clear the red outline as soon as someone fixes a field
  visitorForm.addEventListener('input', e => {
    if (e.target.matches('[aria-invalid="true"]')) e.target.setAttribute('aria-invalid', 'false');
    if (e.target.name === 'membership') membershipGroup.classList.remove('invalid');
  });
  visitorForm.addEventListener('change', e => {
    if (e.target.matches('select[aria-invalid="true"]')) e.target.setAttribute('aria-invalid', 'false');
  });

  function validate() {
    let firstProblem = null;
    visitorForm.querySelectorAll('input[required]:not([type="radio"]), select[required]').forEach(el => {
      const bad = !el.value.trim();
      el.setAttribute('aria-invalid', String(bad));
      if (bad && !firstProblem) firstProblem = el;
    });

    const phone = visitorForm.elements.phone;
    if (phone.value.trim() && phone.value.replace(/\D/g, '').length < 10) {
      phone.setAttribute('aria-invalid', 'true');
      if (!firstProblem) firstProblem = phone;
    }

    const email = visitorForm.elements.email;
    if (email.value.trim() && !email.checkValidity()) {
      email.setAttribute('aria-invalid', 'true');
      if (!firstProblem) firstProblem = email;
    }

    const chosen = visitorForm.querySelector('input[name="membership"]:checked');
    membershipGroup.classList.toggle('invalid', !chosen);
    if (!chosen && !firstProblem) firstProblem = visitorForm.querySelector('input[name="membership"]');

    return firstProblem;
  }

  function fillCard(d) {
    const set = (key, value) => {
      const el = card.querySelector(`[data-card="${key}"]`);
      if (el) el.textContent = value || '—';
    };
    set('date', prettyDate(d.visitDate));
    set('name', d.name);
    set('phone', d.phone);
    set('email', d.email);
    set('occupation', d.occupation);
    set('area', d.area);
    set('source', d.source);
    set('membership', d.membership);
    set('prayer', d.prayer || 'None');
    card.querySelector('.ft-member').classList.toggle('is-yes', d.membership.startsWith('Yes'));
  }

  async function makeCardImage() {
    if (typeof html2canvas !== 'function') return '';
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const canvas = await html2canvas(card, { scale: 1.5, backgroundColor: '#ffffff', useCORS: true, logging: false });
      return canvas.toDataURL('image/jpeg', 0.9);
    } catch (err) {
      console.warn('Could not create the card image', err);
      return '';
    }
  }

  visitorForm.addEventListener('submit', async event => {
    event.preventDefault();

    const problem = validate();
    if (problem) {
      showStatus('error', 'Please fill in the fields marked * and check your phone number.');
      problem.focus();
      return;
    }

    // Spam trap
    if (visitorForm.elements.botcheck.checked) return;

    if (!FIRST_TIMER_SCRIPT_URL.startsWith('https://script.google.com/')) {
      showStatus('error', 'This form is not connected yet. Please hand your details to an usher.');
      return;
    }

    const f = visitorForm.elements;
    const details = {
      name: f.name.value.trim(),
      phone: f.phone.value.trim(),
      email: f.email.value.trim(),
      occupation: f.occupation.value.trim(),
      area: f.area.value.trim(),
      source: f.source.value,
      visitDate: f.visitDate.value || todayISO(),
      membership: visitorForm.querySelector('input[name="membership"]:checked').value,
      prayer: f.prayer.value.trim()
    };

    submitBtn.disabled = true;
    submitLabel.textContent = 'Sending…';
    showStatus('pending', 'Preparing your first-timer card…');

    fillCard(details);
    const image = await makeCardImage();

    try {
      showStatus('pending', 'Sending your details to the church…');
      // Sent as plain text so the browser does not block the request
      const response = await fetch(FIRST_TIMER_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ ...details, visitDatePretty: prettyDate(details.visitDate), image })
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.message || 'Submission failed');

      // Success
      const firstName = details.name.split(/\s+/)[0];
      doneTitle.textContent = `Welcome to the family, ${firstName}!`;
      doneText.textContent = details.membership.startsWith('Yes')
        ? 'Your details have reached the church, and our membership team will contact you about joining. God bless you.'
        : 'Your details have reached the church, and someone from our follow-up team will be in touch. God bless you.';
      if (image) { doneCard.src = image; doneCard.hidden = false; } else { doneCard.hidden = true; }

      visitorForm.hidden = true;
      doneBox.hidden = false;
      doneBox.focus();
      doneBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (error) {
      console.error(error);
      showStatus('error', 'Your details could not be sent. Check your internet connection and try again, or call the church on 0803 987 3793.');
    } finally {
      submitBtn.disabled = false;
      submitLabel.textContent = 'Submit my details';
    }
  });

  // "Fill another card" (useful for ushers with a phone or tablet at the door)
  document.getElementById('visit-again').addEventListener('click', () => {
    visitorForm.reset();
    dateInput.value = todayISO();
    formStatus.textContent = '';
    formStatus.className = 'form-status full';
    membershipGroup.classList.remove('invalid');
    doneBox.hidden = true;
    doneCard.hidden = true;
    visitorForm.hidden = false;
    visitorForm.elements.name.focus();
  });
}
