/* Saad Studios website script */

/* Settings are read from the <meta> tags at the top of index.html,
   so you never need to edit this file. */
function setting(name, fallback) {
  const el = document.querySelector('meta[name="' + name + '"]');
  const v = el ? (el.getAttribute('content') || '').trim() : '';
  return v || fallback;
}
const CONFIG = {
  email: setting('site-email', 'YOUR_EMAIL@example.com'),
  fiverrUrl: setting('site-fiverr', 'https://www.fiverr.com'),
  web3formsKey: setting('web3forms-key', ''),
};
if (CONFIG.email.startsWith('YOUR_')) console.warn('[Saad Studios] Set your email in index.html: <meta name="site-email" content="...">');
if (!CONFIG.web3formsKey || CONFIG.web3formsKey.startsWith('YOUR_')) console.warn('[Saad Studios] Forms are not connected. Paste your Web3Forms access key in index.html: <meta name="web3forms-key" content="...">');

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

/* ----- Result popup ----- */
const dlg = $('#msgDialog');
let retryAction = null;
function showPopup({ ok, title, text, detail, retry }) {
  dlg.classList.toggle('bad', !ok);
  dlg.classList.remove('closing');
  $('#dlgTitle').textContent = title;
  $('#dlgText').textContent = text;
  const d = $('#dlgDetail');
  d.textContent = detail || '';
  d.hidden = !detail;
  retryAction = retry || null;
  $('#dlgRetry').hidden = !retry;
  // Restart the icon animations each time the popup opens.
  $$('.draw, .dlg-icon', dlg).forEach((el) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
  if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); }
  else { window.alert(title + '\n\n' + text); return; }
  $('#dlgClose').focus();
}
function closePopup() {
  if (!dlg.open) return;
  if (reduceMotion) { dlg.close(); return; }
  dlg.classList.add('closing');
  setTimeout(() => { dlg.classList.remove('closing'); dlg.close(); }, 280);
}
$('#dlgClose').addEventListener('click', closePopup);
$('#dlgRetry').addEventListener('click', () => { const r = retryAction; closePopup(); if (r) setTimeout(r, 300); });
dlg.addEventListener('click', (e) => { if (e.target === dlg) closePopup(); }); // click outside
dlg.addEventListener('cancel', (e) => { e.preventDefault(); closePopup(); });  // Escape key

/* ----- Forms: sent through Web3Forms, straight to your inbox ----- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KEY_READY = Boolean(CONFIG.web3formsKey) && !CONFIG.web3formsKey.startsWith('YOUR_');

async function sendForm(fields) {
  if (!KEY_READY) { const e = new Error('The Web3Forms access key is missing in index.html.'); e.code = 'not_configured'; throw e; }
  let res;
  try {
    res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: CONFIG.web3formsKey, from_name: 'Saad Studios website', ...fields }),
    });
  } catch (netErr) {
    const e = new Error('Could not reach the form service.'); e.code = 'network'; throw e;
  }
  let data = {};
  try { data = await res.json(); } catch (x) { /* reply was not JSON */ }
  if (!res.ok || !data.success) {
    const e = new Error((data.body && data.body.message) || data.message || ('Server replied with status ' + res.status));
    e.code = res.status === 429 ? 'rate' : 'server';
    throw e;
  }
  return data;
}

function failPopup(err, retry) {
  const direct = 'You can also email ' + CONFIG.email + ' directly.';
  const map = {
    not_configured: ['Form not connected yet', 'This form is not set up to send messages yet. ' + direct],
    network: ['Message not sent', (navigator.onLine ? 'The form service could not be reached. ' : 'You seem to be offline. ') + 'Check your connection and try again. ' + direct],
    rate: ['Too many messages', 'Please wait a minute, then try again. ' + direct],
    server: ['Message not sent', 'The form service refused the message. ' + direct],
  };
  const [title, text] = map[err.code] || map.server;
  showPopup({ ok: false, title, text, detail: err.message, retry: err.code === 'not_configured' ? null : retry });
}

function setBusy(button, busy, idleText) {
  button.disabled = busy;
  button.setAttribute('aria-busy', String(busy));
  button.textContent = busy ? 'Sending…' : idleText;
  button.style.opacity = busy ? '0.7' : '';
}

function showError(input, errEl, message) {
  input.classList.toggle('bad', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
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
async function submitWaitlist() {
  if (wlForm.elements.botcheck.checked) return;
  const v = wlInput.value.trim();
  if (!EMAIL_RE.test(v)) { showError(wlInput, wlErr, 'Enter a valid email, like you@company.com.'); wlInput.focus(); return; }
  setBusy(wlBtn, true, wlBtnText);
  try {
    await sendForm({ subject: 'New Workstation waitlist signup', email: v, message: v + ' joined the Saad Studios Workstation waitlist.' });
    wlForm.reset();
    showPopup({ ok: true, title: 'You’re on the waitlist', text: 'Thanks. I’ll email ' + v + ' as soon as early access to Saad Studios Workstation opens.' });
  } catch (err) {
    failPopup(err, submitWaitlist);
  } finally {
    setBusy(wlBtn, false, wlBtnText);
  }
}
wlForm.addEventListener('submit', (e) => { e.preventDefault(); submitWaitlist(); });

// Contact
const form = $('#contactForm');
const sendBtn = $('button[type="submit"]', form);
const sendBtnText = sendBtn.textContent;
const formErr = $('#formErr');
if (formErr) formErr.remove(); // errors now appear in the popup
const rules = {
  name: (v) => (v ? '' : 'Add your name so I know who to reply to.'),
  email: (v) => (EMAIL_RE.test(v) ? '' : 'Enter a valid email, like you@company.com.'),
  msg: (v) => (v.length >= 10 ? '' : 'Describe your data in a sentence or two.'),
};
Object.keys(rules).forEach((name) => {
  form.elements[name].addEventListener('input', () => showError(form.elements[name], $('[data-err="' + name + '"]'), ''));
});
async function submitContact() {
  if (form.elements.botcheck.checked) return;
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
    form.reset();
    showPopup({ ok: true, title: 'Message sent', text: 'Thanks, ' + name + '. I’ll reply to ' + email + ' soon with a plan and a price.' });
  } catch (err) {
    failPopup(err, submitContact); // the form keeps what they typed
  } finally {
    setBusy(sendBtn, false, sendBtnText);
  }
}
form.addEventListener('submit', (e) => { e.preventDefault(); submitContact(); });
