/* Saad Studios website script */

/* ===== Edit these two values ===== */
const CONFIG = {
  email: 'saadstudios.corporation@gmail.com',
  fiverrUrl: 'https://www.fiverr.com', // paste your Fiverr gig link here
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

/* ----- Forms ----- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function openMail(subject, body) {
  window.location.href = 'mailto:' + CONFIG.email +
    '?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(body);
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
wlInput.addEventListener('input', () => showError(wlInput, wlErr, ''));
wlForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = wlInput.value.trim();
  if (!EMAIL_RE.test(v)) { showError(wlInput, wlErr, 'Enter a valid email, like you@company.com.'); wlInput.focus(); return; }
  openMail('Saad Studios Workstation waitlist', 'Please add ' + v + ' to the Workstation waitlist.');
  wlForm.hidden = true;
  $('#wlDone').hidden = false;
});

// Contact
const form = $('#contactForm');
const sentBox = $('#sentBox');
const rules = {
  name: (v) => (v ? '' : 'Add your name so I know who to reply to.'),
  email: (v) => (EMAIL_RE.test(v) ? '' : 'Enter a valid email, like you@company.com.'),
  msg: (v) => (v.length >= 10 ? '' : 'Describe your data in a sentence or two.'),
};
Object.keys(rules).forEach((name) => {
  form.elements[name].addEventListener('input', () => showError(form.elements[name], $('[data-err="' + name + '"]'), ''));
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  let firstBad = null;
  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    const msg = rules[name](input.value.trim());
    showError(input, $('[data-err="' + name + '"]'), msg);
    if (msg && !firstBad) firstBad = input;
  });
  if (firstBad) { firstBad.focus(); return; }
  const name = form.elements.name.value.trim();
  openMail('Data project from ' + name, form.elements.msg.value.trim() + '\n\nReply to: ' + form.elements.email.value.trim());
  form.hidden = true;
  sentBox.hidden = false;
});
$('#resetBtn').addEventListener('click', () => {
  form.reset();
  sentBox.hidden = true;
  form.hidden = false;
  form.elements.name.focus();
});
