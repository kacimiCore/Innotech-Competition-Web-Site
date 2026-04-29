// ============================================================
//  INTRO SPLASH — Séquence d'animation d'entrée
// ============================================================
window.addEventListener('DOMContentLoaded', () => {

  const splash   = document.getElementById('intro-splash');
  const iLogos   = document.querySelector('.intro-logos');
  const ilLeft   = document.getElementById('il-left');
  const ilCenter = document.getElementById('il-center');
  const ilRight  = document.getElementById('il-right');
  const iLine    = document.getElementById('intro-line');
  const iTitleW  = document.getElementById('intro-title-wrap');
  const iw1      = document.getElementById('iw1');
  const iw2      = document.getElementById('iw2');
  const iEnter   = document.getElementById('intro-enter');
  const iCanvas  = document.getElementById('intro-particles');

  // ── Particules dans le splash ──────────────────────────────
  const ictx = iCanvas.getContext('2d');
  let IW, IH;
  const ipts = [];
  function iResize() {
    IW = iCanvas.width  = window.innerWidth;
    IH = iCanvas.height = window.innerHeight;
  }
  iResize();
  window.addEventListener('resize', iResize);
  for (let i = 0; i < 55; i++) {
    ipts.push({
      x: Math.random() * IW, y: Math.random() * IH,
      vx:(Math.random()-.5)*.4, vy:(Math.random()-.5)*.4,
      r: Math.random()*2.5+1, o:Math.random()*.4+.15
    });
  }
  let iRaf;
  function iDraw() {
    ictx.clearRect(0,0,IW,IH);
    for (let i=0;i<ipts.length;i++) for (let j=i+1;j<ipts.length;j++) {
      const dx=ipts[i].x-ipts[j].x, dy=ipts[i].y-ipts[j].y;
      const d=Math.sqrt(dx*dx+dy*dy);
      if(d<140){ictx.beginPath();ictx.moveTo(ipts[i].x,ipts[i].y);ictx.lineTo(ipts[j].x,ipts[j].y);ictx.strokeStyle=`rgba(0,255,136,${.12*(1-d/140)})`;ictx.lineWidth=1;ictx.stroke();}
    }
    ipts.forEach(p=>{
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0)p.x=IW;if(p.x>IW)p.x=0;if(p.y<0)p.y=IH;if(p.y>IH)p.y=0;
      const g=ictx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3);
      g.addColorStop(0,`rgba(0,255,136,${p.o})`);g.addColorStop(1,'rgba(0,255,136,0)');
      ictx.beginPath();ictx.arc(p.x,p.y,p.r*3,0,Math.PI*2);ictx.fillStyle=g;ictx.fill();
      ictx.beginPath();ictx.arc(p.x,p.y,p.r,0,Math.PI*2);ictx.fillStyle=`rgba(0,255,136,${p.o+.2})`;ictx.fill();
    });
    iRaf = requestAnimationFrame(iDraw);
  }
  iDraw();

  // ── Lock scroll iOS Safari (position:fixed trick) ──────────
  let scrollY = window.scrollY || 0;
  document.body.style.position = 'fixed';
  document.body.style.top      = -scrollY + 'px';
  document.body.style.left     = '0';
  document.body.style.right    = '0';
  document.body.style.overflow = 'hidden';

  function exitSplash() {
    cancelAnimationFrame(iRaf);
    splash.classList.add('exit');
    setTimeout(() => {
      splash.classList.add('gone');

      // 1. Restaurer body AVANT scroll (iOS Safari)
      document.body.style.position = '';
      document.body.style.top      = '';
      document.body.style.left     = '';
      document.body.style.right    = '';
      document.body.style.overflow = '';

      // 2. Forcer haut de page — double rAF pour laisser le browser paint
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        requestAnimationFrame(() => {
          window.scrollTo(0, 0);
          initScrollRobot();
        });
      });
    }, 720);
  }

  // ── Séquence temporelle ────────────────────────────────────
  // t=300ms  : logos apparaissent (staggered)
  setTimeout(() => { iLogos.classList.add('show'); }, 300);
  setTimeout(() => { ilLeft.classList.add('show');   }, 400);
  setTimeout(() => { ilCenter.classList.add('show'); }, 600);
  setTimeout(() => { ilRight.classList.add('show');  }, 800);

  // t=1100ms : ligne divider se déploie
  setTimeout(() => { iLine.classList.add('show'); }, 1100);

  // t=1500ms : titre apparaît
  setTimeout(() => { iTitleW.classList.add('show'); }, 1500);
  setTimeout(() => { iw1.classList.add('show'); }, 1650);
  setTimeout(() => { iw2.classList.add('show'); }, 1900);

  // t=2400ms : bouton ENTRER apparaît
  setTimeout(() => { iEnter.classList.add('show'); }, 2400);

  // Auto-dismiss après 5.5s
  let autoTimer = setTimeout(exitSplash, 5500);

  // Clic sur ENTRER ou n'importe où sur le splash
  iEnter.addEventListener('click', () => { clearTimeout(autoTimer); exitSplash(); });
  splash.addEventListener('click', () => { clearTimeout(autoTimer); exitSplash(); });
});


// ============================================================
//  SCROLL ROBOT — Robot qui suit la page le long d'une piste
// ============================================================
function initScrollRobot() {

  /* ── Créer le conteneur fixe ── */
  const wrap = document.createElement('div');
  wrap.id = 'scroll-robot-wrap';
  document.body.appendChild(wrap);

  /* ── SVG principal : la piste + le robot ── */
  const TRACK_W = 54;    // largeur du panneau latéral
  const TRACK_H = window.innerHeight;

  wrap.innerHTML = `
    <svg id="scroll-robot-svg"
         viewBox="0 0 ${TRACK_W} ${TRACK_H}"
         xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="none"
         style="width:${TRACK_W}px;height:${TRACK_H}px">

      <!-- Piste sinueuse (defs pour la route) -->
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="robotGlow">
          <feGaussianBlur stdDeviation="2.5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <!-- Gradient pour la trace -->
        <linearGradient id="trailGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#00ff88" stop-opacity="0"/>
          <stop offset="100%" stop-color="#00ff88" stop-opacity="0.6"/>
        </linearGradient>
      </defs>

      <!-- Fond piste très subtil -->
      <rect width="${TRACK_W}" height="${TRACK_H}" fill="rgba(0,255,136,0.02)" rx="0"/>

      <!-- Ligne centrale de la piste -->
      <path id="sr-track-path"
            fill="none"
            stroke="rgba(0,255,136,0.18)"
            stroke-width="2"
            stroke-dasharray="6 5"/>

      <!-- Trace derrière le robot (trail) -->
      <path id="sr-trail"
            fill="none"
            stroke="url(#trailGrad)"
            stroke-width="3"
            stroke-linecap="round"
            filter="url(#glow)"
            opacity="0.8"/>

      <!-- Halo de position -->
      <circle id="sr-halo" cx="${TRACK_W/2}" cy="0" r="18"
              fill="rgba(0,255,136,0.06)" filter="url(#glow)"/>

      <!-- LE ROBOT SVG -->
      <g id="sr-robot" filter="url(#robotGlow)">
        <!-- Corps -->
        <rect x="-11" y="-8" width="22" height="16" rx="3"
              fill="#0d1f35" stroke="#00ff88" stroke-width="1.2"/>
        <!-- Circuit board intérieur -->
        <rect x="-8" y="-5.5" width="16" height="8" rx="2"
              fill="#00280e" stroke="rgba(0,255,136,0.3)" stroke-width=".8"/>
        <!-- Puce centrale -->
        <rect x="-3" y="-2.5" width="6" height="5" rx="1" fill="#00ff88" opacity=".25"/>
        <!-- Capteurs avant -->
        <rect x="10" y="-3" width="3" height="6" rx="1.5" fill="#00ff88"/>
        <circle cx="11.5" cy="-2" r="1.2" fill="#fff" opacity=".9"/>
        <circle cx="11.5" cy="2" r="1.2" fill="#fff" opacity=".9"/>
        <!-- LED status -->
        <circle cx="-7" cy="0" r="1.5" fill="#00ff88" id="sr-led"/>
        <!-- Roues (4) -->
        <ellipse cx="-7"  cy="-8"  rx="3" ry="2" fill="#111" stroke="#00ff8855" stroke-width=".8"/>
        <ellipse cx="7"   cy="-8"  rx="3" ry="2" fill="#111" stroke="#00ff8855" stroke-width=".8"/>
        <ellipse cx="-7"  cy="8"   rx="3" ry="2" fill="#111" stroke="#00ff8855" stroke-width=".8"/>
        <ellipse cx="7"   cy="8"   rx="3" ry="2" fill="#111" stroke="#00ff8855" stroke-width=".8"/>
        <!-- Antenne -->
        <line x1="0" y1="-8" x2="0" y2="-14" stroke="#00ff88" stroke-width="1" opacity=".6"/>
        <circle cx="0" cy="-14" r="1.5" fill="#00ff88" opacity=".8"/>
      </g>
    </svg>

    <!-- Indicateur de section -->
    <div id="sr-section-tag"></div>
    <!-- Pourcentage scroll -->
    <div id="sr-pct-badge"></div>
  `;

  const svg       = document.getElementById('scroll-robot-svg');
  const trackPath = document.getElementById('sr-track-path');
  const trail     = document.getElementById('sr-trail');
  const robot     = document.getElementById('sr-robot');
  const halo      = document.getElementById('sr-halo');
  const sectionTag= document.getElementById('sr-section-tag');
  const pctBadge  = document.getElementById('sr-pct-badge');
  const led       = document.getElementById('sr-led');

  /* ── Construire la courbe sinueuse de la piste ── */
  function buildTrackData(h) {
    // Amplitude sinusoïdale — le robot zigzague
    const cx   = TRACK_W / 2;
    const amp  = 14;          // amplitude gauche-droite
    const freq = 5;           // nombre de vagues sur toute la hauteur
    const pts  = [];
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const t  = i / steps;
      const y  = t * h;
      const x  = cx + amp * Math.sin(t * Math.PI * 2 * freq);
      pts.push([x, y]);
    }
    return pts;
  }

  let trackPts = [];

  function rebuildTrack() {
    const h  = window.innerHeight;
    trackPts = buildTrackData(h);

    // Mettre à jour la viewBox et la taille SVG
    svg.setAttribute('viewBox', `0 0 ${TRACK_W} ${h}`);
    svg.style.height = h + 'px';

    // Chemin SVG de la piste
    const d = trackPts.map((p, i) => (i === 0 ? `M${p[0].toFixed(1)},${p[1].toFixed(1)}`
                                                : `L${p[0].toFixed(1)},${p[1].toFixed(1)}`)).join(' ');
    trackPath.setAttribute('d', d);
  }
  rebuildTrack();
  window.addEventListener('resize', rebuildTrack);

  /* ── Interpoler la position sur la piste selon t (0→1) ── */
  function getPosOnTrack(t) {
    if (!trackPts.length) return { x: TRACK_W / 2, y: 0, angle: 90 };
    const idx    = Math.min(Math.floor(t * (trackPts.length - 1)), trackPts.length - 2);
    const frac   = t * (trackPts.length - 1) - idx;
    const p0     = trackPts[idx];
    const p1     = trackPts[idx + 1];
    const x      = p0[0] + (p1[0] - p0[0]) * frac;
    const y      = p0[1] + (p1[1] - p0[1]) * frac;
    const dx     = p1[0] - p0[0];
    const dy     = p1[1] - p0[1];
    const angle  = Math.atan2(dy, dx) * (180 / Math.PI);
    return { x, y, angle };
  }

  /* ── Détecter la section visible ── */
  const sectionLabels = {
    hero        : '🏠 Accueil',
    about       : '📖 À propos',
    club        : '👥 Notre Club',
    competition : '🤖 Compétition',
    regles      : '📋 Règlement',
    scoring     : '🏆 Scoring',
    inscription : '✍️ Inscription',
  };
  function getCurrentSection() {
    const secs = document.querySelectorAll('section[id]');
    let current = 'hero';
    secs.forEach(s => {
      if (window.scrollY >= s.offsetTop - window.innerHeight * 0.4) current = s.id;
    });
    return sectionLabels[current] || current;
  }

  /* ── LED clignotante ── */
  let ledOn    = true;
  let ledTimer = 0;

  /* ── Animation principale (RAF) ── */
  let currentT = 0;
  let targetT  = 0;
  let prevT    = 0;

  function onScroll() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    targetT = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Trail history */
  const TRAIL_LEN = 40;
  const trailHist = [];

  function render(ts) {
    requestAnimationFrame(render);

    // Smooth follow
    currentT += (targetT - currentT) * 0.08;
    const { x, y, angle } = getPosOnTrack(currentT);

    // Robot
    robot.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${angle.toFixed(1)})`);
    halo.setAttribute('cx', x.toFixed(2));
    halo.setAttribute('cy', y.toFixed(2));

    // Trail
    trailHist.push([x, y]);
    if (trailHist.length > TRAIL_LEN) trailHist.shift();
    if (trailHist.length > 1) {
      const td = trailHist.map((p, i) => (i === 0 ? `M${p[0].toFixed(1)},${p[1].toFixed(1)}`
                                                    : `L${p[0].toFixed(1)},${p[1].toFixed(1)}`)).join(' ');
      trail.setAttribute('d', td);
    }

    // LED blink basé sur le mouvement
    ledTimer += Math.abs(currentT - prevT) * 3000;
    if (ledTimer > 1) {
      ledOn = !ledOn;
      led.setAttribute('fill', ledOn ? '#00ff88' : '#003322');
      ledTimer = 0;
    }
    prevT = currentT;

    // % badge
    const pct = Math.round(currentT * 100);
    pctBadge.textContent = pct + '%';

    // Section tag
    sectionTag.textContent = getCurrentSection();
  }
  requestAnimationFrame(render);
}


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
const burger     = document.getElementById('burger');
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
  const ctx    = canvas.getContext('2d');
  let W, H, pts = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 70; i++) {
    pts.push({
      x:  Math.random() * 1920,
      y:  Math.random() * 1080,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r:  Math.random() * 3 + 2,
      o:  Math.random() * 0.5 + 0.25,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 160) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(0,255,136,${0.15 * (1 - d / 160)})`;
          ctx.lineWidth   = 1;
          ctx.stroke();
        }
      }
    }
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
      grad.addColorStop(0, `rgba(0,255,136,${p.o})`);
      grad.addColorStop(1, 'rgba(0,255,136,0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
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
    for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

    ctx.lineCap  = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth   = 3;
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur  = 12;

    // Helper to stroke then reset shadow
    function stroke() { ctx.stroke(); ctx.shadowBlur = 0; }

    // ── 1. Right corridor (vertical) ──────────────────────
    ctx.beginPath(); ctx.moveTo(510,18); ctx.lineTo(510,345); stroke();

    // ── 2. Top horizontal FINISH → outer-left ─────────────
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(510,18); ctx.lineTo(22,18); stroke();

    // ── 3. Outer-left column (with Red CP + Diamond) ──────
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(22,18);
    ctx.lineTo(22,95);   // Red CP
    ctx.lineTo(22,175);  // Diamond
    ctx.bezierCurveTo(22,315,32,330,55,330);
    stroke();

    // ── 4. Finger 1  (x=75 up, x=110 down) ───────────────
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(55,330); ctx.lineTo(75,330); ctx.lineTo(75,18); stroke();
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(110,18); ctx.lineTo(110,330);
    ctx.bezierCurveTo(110,342,128,342,145,330); stroke();

    // ── 5. Finger 2  (x=145 up, x=185 down) ─────────────
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(145,330); ctx.lineTo(145,18); stroke();
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(185,18); ctx.lineTo(185,330);
    ctx.bezierCurveTo(185,342,203,342,220,330); stroke();

    // ── 6. Finger 3  (x=220 up, x=258 down) ─────────────
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(220,330); ctx.lineTo(220,18); stroke();
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(258,18); ctx.lineTo(258,330);
    ctx.bezierCurveTo(258,342,275,342,292,330); stroke();

    // ── 7. Short finger 4 (x=292 diagonal → Green CP → START line) ──
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(292,330);
    ctx.bezierCurveTo(292,268,310,222,320,202);   // bottom of finger → Green CP
    stroke();
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(320,202);
    ctx.bezierCurveTo(345,202,375,198,405,198);
    ctx.lineTo(510,198);   // → START on right corridor
    stroke();

    // ── 8. Short upper finger (x=330 → Blue CP → hook → START line) ─
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(330,18);
    ctx.lineTo(330,106);   // down to Blue CP
    ctx.bezierCurveTo(330,118,346,120,360,118);
    ctx.lineTo(400,118);
    ctx.bezierCurveTo(428,118,432,138,432,158);
    ctx.lineTo(432,198);   // meets the horizontal to START
    stroke();

    // ── Labels ────────────────────────────────────────────
    ctx.font = 'bold 10px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000';
    ctx.fillRect(514,8,48,18);
    ctx.fillStyle = '#00ff88';
    ctx.fillText('FINISH', 538,22);

    ctx.fillStyle = '#000';
    ctx.fillRect(514,187,44,18);
    ctx.fillStyle = '#fff';
    ctx.fillText('START', 536,200);

    // ── Checkpoints ───────────────────────────────────────
    const cps = [
      { x:460, y:18,  r:13, color:'#f97316', stroke:'#f97316', label:'+15' }, // Orange
      { x:360, y:118, r:13, color:'#3b82f6', stroke:'#3b82f6', label:'+20' }, // Blue
      { x:320, y:202, r:13, color:'#22c55e', stroke:'#22c55e', label:'+20' }, // Green
      { x:22,  y:95,  r:13, color:'#ef4444', stroke:'#ef4444', label:'+15' }, // Red
      { x:510, y:295, r:13, color:'#111',    stroke:'#888',    label:'+30' }, // Black circle
    ];
    cps.forEach(cp => {
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.r, 0, Math.PI*2);
      ctx.fillStyle = cp.color; ctx.strokeStyle = cp.stroke;
      ctx.lineWidth = 2; ctx.shadowColor = cp.stroke; ctx.shadowBlur = 10;
      ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 8px Inter, sans-serif';
      ctx.fillText(cp.label, cp.x, cp.y+3);
    });

    // ── Diamond (outer-left, mid) ─────────────────────────
    ctx.save();
    ctx.translate(22,178); ctx.rotate(Math.PI/4);
    ctx.beginPath(); ctx.rect(-9,-9,18,18);
    ctx.fillStyle='#fff'; ctx.strokeStyle='#888'; ctx.lineWidth=2;
    ctx.shadowColor='#aaa'; ctx.shadowBlur=6;
    ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.shadowBlur=0;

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
  const step = ts => {
    if (!start) start = ts;
    const p = Math.min((ts - start) / duration, 1);
    el.textContent = Math.floor(p * target);
    if (p < 1) requestAnimationFrame(step);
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
