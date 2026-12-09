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

/* FIRST-TIME VISITOR FORM (sends details to the church email through Web3Forms) */
const visitorForm = document.getElementById('visitor-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('visitor-submit');
const membershipGroup = document.getElementById('membership-group');

function showStatus(type, message) {
  formStatus.className = 'form-status full ' + type;
  formStatus.textContent = message;
}

if (visitorForm) {
  visitorForm.addEventListener('submit', async event => {
    event.preventDefault();

    // Check the required fields
    let firstProblem = null;
    visitorForm.querySelectorAll('input[required]:not([type="radio"])').forEach(input => {
      const empty = !input.value.trim();
      input.setAttribute('aria-invalid', String(empty));
      if (empty && !firstProblem) firstProblem = input;
    });

    const membershipChosen = visitorForm.querySelector('input[name="membership"]:checked');
    membershipGroup.classList.toggle('invalid', !membershipChosen);
    if (!membershipChosen && !firstProblem) firstProblem = visitorForm.querySelector('input[name="membership"]');

    if (firstProblem) {
      showStatus('error', 'Please fill in your full name and phone number, and choose whether you would like to join the church.');
      firstProblem.focus();
      return;
    }

    const data = new FormData(visitorForm);
    const name = (data.get('name') || '').toString().trim();
    const membership = data.get('membership');

    // What the church receives in the email
    const payload = {
      access_key: data.get('access_key'),
      from_name: data.get('from_name'),
      botcheck: data.get('botcheck') ? true : '',
      subject: `New first-time visitor: ${name} (${membership})`,
      'Full name': name,
      'Phone number': data.get('phone'),
      'Email address': data.get('email') || 'Not provided',
      'Area of residence': data.get('area') || 'Not provided',
      'Date of visit': data.get('visitDate') || 'Not provided',
      'How they heard about us': data.get('source') || 'Not provided',
      'Wants to join the church': membership,
      'Prayer request': data.get('prayer') || 'None'
    };
    // Lets the church reply directly to the visitor from Gmail
    if (data.get('email')) payload.replyto = data.get('email');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    showStatus('pending', 'Sending your details…');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (result.success) {
        const firstName = name.split(' ')[0];
        const extra = membership.startsWith('Yes')
          ? ' Our membership team will reach out to you about joining the church.'
          : '';
        showStatus('success', `Thank you, ${firstName}! Your details have been sent to the church.${extra} God bless you.`);
        visitorForm.reset();
        membershipGroup.classList.remove('invalid');
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (error) {
      console.error(error);
      showStatus('error', 'Your details could not be sent. Check your internet connection and try again, or call the church on 0803 987 3793.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send visitor form';
    }
  });
}
