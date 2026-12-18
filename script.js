// BERSERK — ambient effects

// ---------- ember particle canvas ----------
const canvas = document.getElementById('embers');
const ctx = canvas.getContext('2d');
let W, H, particles = [];

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

class Ember {
  constructor() { this.reset(true); }
  reset(init) {
    this.x = Math.random() * W;
    this.y = init ? Math.random() * H : H + 10;
    this.size = Math.random() * 2.4 + 0.6;
    this.speed = Math.random() * 0.7 + 0.25;
    this.drift = (Math.random() - 0.5) * 0.6;
    this.life = Math.random() * 220 + 80;
    this.maxLife = this.life;
    this.hue = Math.random() < 0.75 ? 8 : 28; // red / orange
  }
  update() {
    this.y -= this.speed;
    this.x += this.drift + Math.sin(this.y * 0.01) * 0.3;
    this.life--;
    if (this.life <= 0 || this.y < -10) this.reset(false);
  }
  draw() {
    const a = Math.min(1, this.life / this.maxLife) * 0.85;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${this.hue}, 95%, ${55 + Math.random() * 10}%, ${a})`;
    ctx.shadowColor = `hsla(${this.hue}, 95%, 55%, ${a})`;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

for (let i = 0; i < 90; i++) particles.push(new Ember());

function loop() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(loop);
}
loop();

// ---------- cursor glow ----------
const glow = document.getElementById('cursorGlow');
let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
(function moveGlow() {
  gx += (tx - gx) * 0.08;
  gy += (ty - gy) * 0.08;
  glow.style.left = gx + 'px';
  glow.style.top = gy + 'px';
  requestAnimationFrame(moveGlow);
})();

// ---------- scroll progress + nav ----------
const progress = document.getElementById('scrollProgress');
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  const pct = (scrollY / (document.body.scrollHeight - innerHeight)) * 100;
  progress.style.width = pct + '%';
  nav.classList.toggle('scrolled', scrollY > 40);
});

// ---------- scroll reveal ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- tilt cards ----------
document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-4px)`;
    if (card.classList.contains('feature-card')) {
      card.style.setProperty('--mx', ((px + 0.5) * 100) + '%');
      card.style.setProperty('--my', ((py + 0.5) * 100) + '%');
    }
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ---------- feature image sliders (rotate every 2s) ----------
document.querySelectorAll('.f-slider').forEach(box => {
  const imgs = box.dataset.images.split(' ').filter(Boolean);
  const img = box.querySelector('img');
  if (imgs.length < 2) return;
  imgs.forEach(src => { const pre = new Image(); pre.src = src; });
  let i = 0;
  setInterval(() => {
    i = (i + 1) % imgs.length;
    img.style.opacity = '0';
    setTimeout(() => {
      img.src = imgs[i];
      img.style.opacity = '1';
    }, 220);
  }, 2000);
});

// ---------- live stats ----------
const MIN_ECON = 200_000_000, MAX_ECON = 250_000_000;
let economy = 225_000_000;

const econEl = document.querySelector('[data-live="economy"]');

const fmt = n => n.toLocaleString('en-US');

function tickStats() {
  // economy jitter
  const change = Math.floor(Math.random() * 29501) + 500;
  const dir = Math.random() < 0.5 ? -1 : 1;
  economy += dir * change;
  if (economy < MIN_ECON) economy += change * 2;
  if (economy > MAX_ECON) economy -= change * 2;
  if (econEl) econEl.textContent = fmt(economy);
}
setInterval(tickStats, 3000);

// ---------- count-up on reveal ----------
const counters = document.querySelectorAll('.stat-num[data-target]');
const countIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = +el.dataset.target;
    const dur = 1600;
    const start = performance.now();
    const step = now => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.floor(target * eased)) + (el.dataset.live === 'users' ? '+' : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    countIO.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach(el => countIO.observe(el));
