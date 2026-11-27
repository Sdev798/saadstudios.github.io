/* Saad Studios website script */

/* ===== Edit these two values ===== */
const CONFIG = {
  email: 'saadstudios.corporation@gmail.com',
  fiverrUrl: 'https://www.fiverr.com', // paste your Fiverr gig link here
  // Free access key from https://web3forms.com (enter your email there, the key arrives by email).
  // Form messages are delivered to the email you used to create the key.
  web3formsKey: '61c9ad13-67a2-4dd1-a816-00102cca3bf7',
};

const FAQS = [
  ['Which file types do you work with?', 'Excel files (xlsx and xls) and CSV. If your data lives somewhere else, mention it in your email and I will tell you if I can help.'],
  ['How do I send my data?', 'Email me a sample of the file with a short description of the result you want, or order through my Fiverr gig and attach it there.'],
  ['Do I get the Python script too?', 'If you want it, yes. You get the clean file and the pandas script, so the same cleanup can run again on next month’s export.'],
  ['How much does it cost?', 'It depends on the size of the file and how messy it is. Send a sample and I will reply with a fixed price, or pick a package on Fiverr.'],
  ['Is my data kept private?', 'Your files are used only for your project and are not shared with anyone.'],
  ['Can you automate a report I build by hand?', 'Yes. Describe the steps you repeat each week and I will turn them into a script that produces the report for you.'],
  ['When can I use Saad Studios Workstation?', 'It is still in development. Join the waitlist and you will hear first when early access opens.'],
];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ----- Links from CONFIG ----- */
$$('[data-mail]').forEach((a) => { a.href = 'mailto:' + CONFIG.email; });
$$('[data-mail-text]').forEach((el) => { el.textContent = CONFIG.email; });
$$('[data-fiverr]').forEach((a) => { a.href = CONFIG.fiverrUrl; });
const year = $('#year');
if (year) year.textContent = new Date().getFullYear();

/* ----- Theme toggle ----- */
const root = document.documentElement;
const themeBtn = $('#themeBtn');
function currentTheme() { return root.classList.contains('t-light') ? 'light' : 'dark'; }
function syncThemeLabel() {
  themeBtn.setAttribute('aria-label', currentTheme() === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
}
themeBtn.addEventListener('click', () => {
  const next = currentTheme() === 'light' ? 'dark' : 'light';
  root.classList.remove('t-light', 't-dark');
  root.classList.add('t-' + next);
  try { localStorage.setItem('ss-theme', next); } catch (e) { /* storage blocked */ }
  syncThemeLabel();
});
syncThemeLabel();

/* ----- Mobile menu ----- */
const menuBtn = $('#menuBtn');
const menu = $('#mobileMenu');
function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.setAttribute('aria-hidden', String(!open));
}
menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
$$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* ----- FAQ accordion ----- */
const faqList = $('#faqList');
FAQS.forEach(([q, a], i) => {
  const item = document.createElement('div');
  item.className = 'card';
  item.setAttribute('data-reveal', '');
  item.style.padding = '0';
  item.style.overflow = 'hidden';
  item.style.transitionDelay = i * 50 + 'ms';

  const h = document.createElement('h3');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'faq-q';
  btn.id = 'faq-q-' + i;
  btn.setAttribute('aria-controls', 'faq-a-' + i);
  btn.setAttribute('aria-expanded', i === 0 ? 'true' : 'false');
  btn.textContent = q;
  btn.insertAdjacentHTML('beforeend', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--ac)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>');
  h.appendChild(btn);

  const p = document.createElement('p');
  p.className = 'body-3 faq-a pop';
  p.id = 'faq-a-' + i;
  p.setAttribute('role', 'region');
  p.setAttribute('aria-labelledby', btn.id);
  p.textContent = a;
  p.hidden = i !== 0;

  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    $$('.faq-q', faqList).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    $$('.faq-a', faqList).forEach((el) => { el.hidden = true; });
    if (!open) { btn.setAttribute('aria-expanded', 'true'); p.hidden = false; }
  });

  item.append(h, p);
  faqList.appendChild(item);
});

/* ----- Split tagline into words ----- */
$$('.split').forEach((line) => {
  const words = line.textContent.trim().split(/\s+/);
  line.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w';
    s.style.transitionDelay = Math.min(i * 45, 400) + 'ms';
    s.textContent = w + ' ';
    line.appendChild(s);
  });
});

/* ----- Scroll animations (IntersectionObserver, no scroll listeners) ----- */
if ('IntersectionObserver' in window && !reduceMotion) {
  document.body.classList.add('anim');

  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      reveal.unobserve(e.target);
      // After the entrance, drop the delay so hover effects respond right away.
      setTimeout(() => { e.target.style.transitionDelay = ''; e.target.removeAttribute('data-reveal'); }, 1400);
    });
  }, { threshold: 0.12 });
  $$('[data-reveal]').forEach((el) => reveal.observe(el));

  const words = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      words.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -40% 0px' });
  $$('.w').forEach((el) => words.observe(el));
}

/* ----- Current section in the navigation ----- */
if ('IntersectionObserver' in window) {
  const navLinks = $$('.nav-a');
  const menuLinks = $$('a', menu);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      navLinks.forEach((a) => {
        const on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      menuLinks.forEach((a) => a.classList.toggle('on', a.dataset.section === id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-nav]').forEach((el) => spy.observe(el));
}

/* ----- Forms: sent through Web3Forms, straight to your inbox ----- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KEY_READY = CONFIG.web3formsKey && !CONFIG.web3formsKey.startsWith('YOUR_');

async function sendForm(fields) {
  if (!KEY_READY) throw new Error('not_configured');
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: CONFIG.web3formsKey, from_name: 'Saad Studios website', ...fields }),
  });
  let data = {};
  try { data = await res.json(); } catch (e) { /* non JSON reply */ }
  if (!res.ok || !data.success) throw new Error((data.body && data.body.message) || data.message || 'send_failed');
  return data;
}

function setBusy(button, busy, idleText) {
  button.disabled = busy;
  button.setAttribute('aria-busy', String(busy));
  button.firstChild.textContent = busy ? 'Sending…' : idleText;
  button.style.opacity = busy ? '0.7' : '';
}

function failMessage(err) {
  const direct = 'email me directly at ' + CONFIG.email + '.';
  if (err && err.message === 'not_configured') return 'This form is not connected yet. Please ' + direct;
  if (!navigator.onLine) return 'You seem to be offline. Check your connection and try again, or ' + direct;
  return 'Sending failed. Try again in a moment, or ' + direct;
}

function showError(input, errEl, message) {
  if (input) {
    input.classList.toggle('bad', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }
  errEl.textContent = message || '';
  errEl.hidden = !message;
}

// Waitlist
const wlForm = $('#wlForm');
const wlInput = $('#wl');
const wlErr = $('#wlErr');
const wlBtn = $('button[type="submit"]', wlForm);
const wlBtnText = wlBtn.textContent;
wlInput.addEventListener('input', () => showError(wlInput, wlErr, ''));
wlForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (wlForm.elements.botcheck.checked) return;
  const v = wlInput.value.trim();
  if (!EMAIL_RE.test(v)) { showError(wlInput, wlErr, 'Enter a valid email, like you@company.com.'); wlInput.focus(); return; }
  setBusy(wlBtn, true, wlBtnText);
  try {
    await sendForm({ subject: 'New Workstation waitlist signup', email: v, message: v + ' joined the Saad Studios Workstation waitlist.' });
    wlForm.hidden = true;
    $('#wlDone').hidden = false;
  } catch (err) {
    showError(null, wlErr, failMessage(err));
  } finally {
    setBusy(wlBtn, false, wlBtnText);
  }
});

// Contact
const form = $('#contactForm');
const sentBox = $('#sentBox');
const formErr = $('#formErr');
const sendBtn = $('button[type="submit"]', form);
const sendBtnText = sendBtn.textContent;
const rules = {
  name: (v) => (v ? '' : 'Add your name so I know who to reply to.'),
  email: (v) => (EMAIL_RE.test(v) ? '' : 'Enter a valid email, like you@company.com.'),
  msg: (v) => (v.length >= 10 ? '' : 'Describe your data in a sentence or two.'),
};
Object.keys(rules).forEach((name) => {
  form.elements[name].addEventListener('input', () => showError(form.elements[name], $('[data-err="' + name + '"]'), ''));
});
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (form.elements.botcheck.checked) return;
  showError(null, formErr, '');
  let firstBad = null;
  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    const msg = rules[name](input.value.trim());
    showError(input, $('[data-err="' + name + '"]'), msg);
    if (msg && !firstBad) firstBad = input;
  });
  if (firstBad) { firstBad.focus(); return; }

  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  setBusy(sendBtn, true, sendBtnText);
  try {
    await sendForm({ subject: 'New data project from ' + name, name, email, message: form.elements.msg.value.trim() });
    $('#sentText').textContent = 'Thanks, ' + name + '. I’ll reply to ' + email + ' soon with a plan and a price.';
    form.hidden = true;
    sentBox.hidden = false;
    sentBox.focus && sentBox.setAttribute('tabindex', '-1');
    sentBox.focus();
  } catch (err) {
    showError(null, formErr, failMessage(err));
  } finally {
    setBusy(sendBtn, false, sendBtnText);
  }
});
$('#resetBtn').addEventListener('click', () => {
  form.reset();
  sentBox.hidden = true;
  form.hidden = false;
  form.elements.name.focus();
});
