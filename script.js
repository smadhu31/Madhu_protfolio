const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// Theme, remembered between visits
const setTheme = t => { root.dataset.theme = t; $('#theme').textContent = t === 'dark' ? '🌙' : '☀️'; };
try { setTheme(localStorage.getItem('theme') || 'dark'); } catch { setTheme('dark'); }
$('#theme').onclick = () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};

// Mobile menu
const nav = $('#nav'), menu = $('#menu');
const toggleMenu = open => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.textContent = open ? '✕' : '☰';
};
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.matches('a')) toggleMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

// Scroll progress and active link
const onScroll = () => {
  const max = root.scrollHeight - innerHeight;
  $('#progress').style.width = (max ? scrollY / max * 100 : 0) + '%';
  let current = 'home';
  $$('section').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) current = s.id; });
  if (max - scrollY < 5) current = 'contact';
  $$('nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + current));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal on scroll and count up
if (!calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.classList.add('show');
    io.unobserve(target);
    target.querySelectorAll('[data-count]').forEach(el => {
      let n = 0;
      const timer = setInterval(() => {
        el.textContent = ++n;
        if (n >= el.dataset.count) clearInterval(timer);
      }, 100);
    });
  }), { threshold: .1 });
  $$('h2, .split, .skills, .grid, .timeline').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

// Typing effect
if (!calm) {
  const words = ['Aspiring AI Engineer', 'Deep Learning Practitioner', 'Frontend Developer'];
  let w = 0, c = words[0].length, step = -1;
  (function type() {
    c += step;
    $('#typed').textContent = words[w].slice(0, c);
    let delay = step > 0 ? 90 : 45;
    if (c === words[w].length) { step = -1; delay = 1800; }
    if (c === 0) { step = 1; w = (w + 1) % words.length; }
    setTimeout(type, delay);
  })();
}

// Project filters
$$('.filters button').forEach(btn => btn.onclick = () => {
  $$('.filters button').forEach(b => {
    b.classList.toggle('on', b === btn);
    b.setAttribute('aria-pressed', b === btn);
  });
  $$('.card').forEach(card => card.hidden = btn.dataset.f !== 'all' && !card.dataset.c.split(' ').includes(btn.dataset.f));
});

// Spotlight and tilt on project cards
$$('.card').forEach(card => {
  card.onpointermove = e => {
    if (e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty('--x', x + 'px');
    card.style.setProperty('--y', y + 'px');
    if (!calm) card.style.transform = `perspective(900px) rotateX(${(.5 - y / r.height) * 4}deg) rotateY(${(x / r.width - .5) * 4}deg)`;
  };
  card.onpointerleave = () => card.style.transform = '';
});

// Gmail button: put your address between the quotes
const EMAIL = 'smadhu3103@gmail.com';
$('#email').onclick = () => {
  if (EMAIL) window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(EMAIL), '_blank', 'noopener');
  else $('#note').textContent = 'Email address coming soon. Please reach me on LinkedIn for now.';
};
$('#year').textContent = new Date().getFullYear();

// Neural network background
const canvas = $('#net'), ctx = canvas.getContext('2d');
let dots = [], visible = true;
const mouse = { x: -999, y: -999 };
function size() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  dots = Array.from({ length: Math.min(80, canvas.width / 14) }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5
  }));
  if (calm) draw();
}
function line(a, b, reach) {
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  if (d > reach) return;
  ctx.strokeStyle = `rgba(167,139,250,${(1 - d / reach) * .5})`;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#a855f7';
  dots.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
    dots.slice(i + 1).forEach(q => line(p, q, 120));
    line(p, mouse, 180);
  });
}
$('#home').onpointermove = e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
};
$('#home').onpointerleave = () => mouse.x = mouse.y = -999;
let lastWidth = innerWidth;
addEventListener('resize', () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; size(); } });
new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);
size();
if (!calm) (function loop() { if (visible) draw(); requestAnimationFrame(loop); })();

// Purple glow that follows the mouse
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') $('#glow').style.translate = `${e.clientX}px ${e.clientY}px`;
});

// Keep the whole name on one line at any screen width
const title = $('h1');
function fitName() {
  title.style.fontSize = '';
  while (title.scrollWidth > title.clientWidth && parseFloat(getComputedStyle(title).fontSize) > 18)
    title.style.fontSize = parseFloat(getComputedStyle(title).fontSize) - 1 + 'px';
}
document.fonts.ready.then(fitName);
addEventListener('resize', fitName);
