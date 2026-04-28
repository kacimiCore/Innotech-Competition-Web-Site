// ============================================================
//  LOADER — Robot following a line
// ============================================================
(function () {
  const loader = document.getElementById('loader');
  const progress = document.getElementById('loader-progress');
  const percent = document.getElementById('loader-percent');
  const robotGroup = document.getElementById('robot-group');

  document.body.classList.add('loading');

  // Animate robot along the SVG path
  const path = document.getElementById('track-path');
  const totalLen = path.getTotalLength();
  let pct = 0;
  let animFrame;

  function animateRobot() {
    pct += 0.4;
    if (pct > 100) pct = 100;

    // Progress bar
    progress.style.width = pct + '%';
    percent.textContent = Math.floor(pct) + '%';

    // Robot position along path
    const pt = path.getPointAtLength((pct / 100) * totalLen);
    const ptAhead = path.getPointAtLength(Math.min((pct / 100) * totalLen + 5, totalLen));
    const angle = Math.atan2(ptAhead.y - pt.y, ptAhead.x - pt.x) * (180 / Math.PI);
    robotGroup.setAttribute('transform', `translate(${pt.x},${pt.y}) rotate(${angle})`);

    if (pct < 100) {
      animFrame = requestAnimationFrame(animateRobot);
    } else {
      // Done — hide loader
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.classList.remove('loading');
      }, 400);
    }
  }
  animFrame = requestAnimationFrame(animateRobot);
})();

// ============================================================
//  NAVBAR SCROLL
// ============================================================
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ============================================================
//  BURGER MENU
// ============================================================
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobile-menu');
burger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
mobileMenu.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => mobileMenu.classList.remove('open'))
);

// ============================================================
//  PARTICLE CANVAS — bigger neurons
// ============================================================
(function () {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let W, H, pts = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Bigger particles: radius 2–5, more opaque
  for (let i = 0; i < 70; i++) {
    pts.push({
      x: Math.random() * 1920,
      y: Math.random() * 1080,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 3 + 2,        // was 0.5–2.5, now 2–5
      o: Math.random() * 0.5 + 0.25    // slightly more opaque
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw connections first
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 160) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(0,255,136,${0.15 * (1 - d / 160)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // Draw particles with glow
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      // Outer glow
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
      grad.addColorStop(0, `rgba(0,255,136,${p.o})`);
      grad.addColorStop(1, 'rgba(0,255,136,0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Core dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,255,136,${p.o + 0.2})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
})();

// ============================================================
//  TRACK CANVAS
// ============================================================
(function () {
  const c = document.getElementById('trackCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  function drawTrack() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a1828';
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(0,255,136,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Track outline
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(60, H - 60);
    ctx.lineTo(60, 120);
    ctx.bezierCurveTo(60, 60, 120, 40, 180, 40);
    ctx.lineTo(W - 100, 40);
    ctx.bezierCurveTo(W - 40, 40, W - 40, 100, W - 40, 140);
    ctx.lineTo(W - 40, H / 2);
    ctx.bezierCurveTo(W - 40, H / 2 + 60, W - 100, H / 2 + 80, W - 160, H / 2 + 60);
    ctx.lineTo(200, H / 2 + 30);
    ctx.bezierCurveTo(140, H / 2 + 20, 120, H / 2 + 60, 140, H / 2 + 100);
    ctx.lineTo(140, H - 60);
    ctx.bezierCurveTo(140, H - 20, 200, H - 20, 240, H - 60);
    ctx.lineTo(W - 80, H - 60);
    ctx.shadowBlur = 0;
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 12px Orbitron, monospace';
    ctx.fillText('START', 55, H - 30);
    ctx.fillStyle = '#fff';
    ctx.fillText('FINISH', W - 100, H - 30);

    // Checkpoints
    const cps = [
      { x: 180, y: 40, color: '#111', stroke: '#aaa', pts: '+20' },
      { x: W - 40, y: H / 2, color: '#22c55e', stroke: '#22c55e', pts: '+20' },
      { x: W - 160, y: H / 2 + 60, color: '#ef4444', stroke: '#ef4444', pts: '+15' },
      { x: 140, y: H - 60, color: '#3b82f6', stroke: '#3b82f6', pts: '+30' },
      { x: W - 80, y: H - 60, color: '#f97316', stroke: '#f97316', pts: '+15' },
    ];
    cps.forEach(cp => {
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = cp.color;
      ctx.strokeStyle = cp.stroke;
      ctx.lineWidth = 2;
      ctx.shadowColor = cp.stroke;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cp.pts, cp.x, cp.y + 3);
    });
    ctx.textAlign = 'left';
  }
  drawTrack();
})();

// ============================================================
//  COUNTER ANIMATION
// ============================================================
function animateCounter(el, target) {
  let start = 0;
  const duration = 1500;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    el.textContent = Math.floor(progress * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

// ============================================================
//  SCROLL REVEAL
// ============================================================
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      const num = e.target.querySelector('.stat-num');
      if (num && !num.dataset.animated) {
        num.dataset.animated = '1';
        animateCounter(num, +num.dataset.target);
      }
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(
  'section, .info-card, .stat-card, .rule-block, .tip, .cp, .pt-row, .victory-case, .club-value, .about-photo-wrap, .club-photo-wrap'
).forEach(el => {
  el.classList.add('reveal');
  observer.observe(el);
});

// ============================================================
//  ACTIVE NAV HIGHLIGHT
// ============================================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 200) current = s.id; });
  navLinks.forEach(a => {
    a.style.color = a.getAttribute('href') === `#${current}` ? 'var(--green)' : '';
  });
});
