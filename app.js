/* ═══════════════════════════════════════════
   PROJECT ETERNAL — APP.JS
   ═══════════════════════════════════════════ */

'use strict';

/* ── Audio Engine ────────────────────────────
   The <audio> element is created once and
   unlocked on the very first user tap to
   satisfy mobile autoplay policies.
   A lightweight Web Audio context is kept
   only for the chime accent sounds.
─────────────────────────────────────────── */
const bgAudio = new Audio('preview-my-acoustic-feeling.ogg');
bgAudio.loop   = true;
bgAudio.volume = 0;          // start silent, fade in

let audioCtx    = null;      // for chimes only
let audioUnlocked = false;

function initAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;

  // Unlock & play the song
  bgAudio.play().catch(e => console.warn('Audio play failed:', e));
  fadeAudioIn(bgAudio, 0.72, 3000);  // target volume, fade duration ms

  // Web Audio context for chimes
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) {
    console.warn('WebAudio unavailable:', e);
  }
}

/** Smooth volume fade using requestAnimationFrame */
function fadeAudioIn(el, targetVol, durationMs) {
  const steps    = 60;
  const stepTime = durationMs / steps;
  const increment = targetVol / steps;
  let   step = 0;
  function tick() {
    step++;
    el.volume = Math.min(targetVol, el.volume + increment);
    if (step < steps) setTimeout(tick, stepTime);
  }
  tick();
}

function playChime() {
  if (!audioCtx) return;
  [880, 1108, 1318].forEach((freq, i) => {
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 0.01 + i * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.8 + i * 0.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + i * 0.08);
    osc.stop(audioCtx.currentTime + 2.5);
  });
}

/* ── Bokeh Particle System ─────────────────── */
const bokehLayer = document.getElementById('bokeh');
const BOKEH_COUNT = 38;

function makeBokeh() {
  for (let i = 0; i < BOKEH_COUNT; i++) {
    const dot = document.createElement('div');
    dot.className = 'bokeh-dot';
    const size = 6 + Math.random() * 26;
    const hue  = Math.random() > 0.5
      ? `rgba(212,169,106,${0.25 + Math.random() * 0.45})`   // gold
      : `rgba(232,160,180,${0.2  + Math.random() * 0.4})`;    // pink
    dot.style.cssText = `
      width:${size}px; height:${size}px;
      background:${hue};
      left:${Math.random() * 100}%;
      bottom:${-size}px;
      animation-duration:${8 + Math.random() * 16}s;
      animation-delay:${Math.random() * 14}s;
      filter:blur(${size * 0.55}px);
    `;
    bokehLayer.appendChild(dot);
  }
}
makeBokeh();

/* ── Stage Manager ─────────────────────────── */
const stages = ['gateway','threshold','chronology','core','finale'];
let currentStage = 'gateway';

function goTo(id, delay = 0) {
  setTimeout(() => {
    const prev = document.querySelector('.stage.active');
    const next = document.getElementById(id);
    if (!next || prev === next) return;

    prev.classList.add('fade-out');
    setTimeout(() => {
      prev.classList.remove('active','fade-out');
    }, 1200);

    next.classList.add('active');
    currentStage = id;

    // Stage-specific init
    if (id === 'threshold')  initThreshold();
    if (id === 'chronology') initSlideshow();
    if (id === 'core')       initTypewriter();
    if (id === 'finale')     initFinale();
  }, delay);
}

/* ── Gateway ───────────────────────────────── */
document.getElementById('begin-btn').addEventListener('click', () => {
  initAudio();
  playChime();
  goTo('threshold');
});

/* ── Threshold (Loading) ───────────────────── */
function initThreshold() {
  // Auto-advance after heart draws (~3.2 s)
  setTimeout(() => {
    playChime();
    goTo('chronology');
  }, 3400);
}

/* ── Slideshow ─────────────────────────────── */
const SLIDES = document.querySelectorAll('.slide');
const dotsWrap = document.getElementById('slide-dots');
const skipBtn  = document.getElementById('slide-skip');
let slideIndex = 0;
let slideTimer = null;
let slideshowReady = false;

function initSlideshow() {
  if (slideshowReady) return;
  slideshowReady = true;

  // Build dots
  SLIDES.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Slide ${i + 1}`);
    d.addEventListener('click', () => showSlide(i));
    dotsWrap.appendChild(d);
  });

  // Show skip after 2 s
  setTimeout(() => skipBtn.classList.add('visible'), 2000);

  // Auto-advance every 5 s
  slideTimer = setInterval(() => {
    const next = (slideIndex + 1) % SLIDES.length;
    showSlide(next);
    if (next === SLIDES.length - 1) {
      clearInterval(slideTimer);
      setTimeout(() => skipBtn.classList.add('visible'), 500);
    }
  }, 5000);

  skipBtn.addEventListener('click', advanceFromSlideshow);
}

function showSlide(idx) {
  SLIDES[slideIndex].classList.remove('active');
  dotsWrap.querySelectorAll('.dot')[slideIndex]?.classList.remove('active');
  slideIndex = idx;
  SLIDES[slideIndex].classList.add('active');
  dotsWrap.querySelectorAll('.dot')[slideIndex]?.classList.add('active');
  // Reset Ken Burns by cloning the img div
  const img = SLIDES[slideIndex].querySelector('.slide-img');
  const clone = img.cloneNode(true);
  img.parentNode.replaceChild(clone, img);
  playChime();
}

function advanceFromSlideshow() {
  clearInterval(slideTimer);
  goTo('core');
}

/* ── Typewriter v2 ─────────────────────────── */
const MESSAGE = `Through every moment, you've shown me what love truly means.\n\nNot just in words, but in sacrifices, patience, and care.\n\nEverything I am today is because of both of you.\n\nThank you for building this beautiful life together.\n\nHappy Anniversary ❤️`;

function initTypewriter() {
  const el      = document.getElementById('typewriter-text');
  const contEl  = document.getElementById('core-continue');
  const words   = MESSAGE.split('');
  let   i       = 0;

  // Cursor
  const cursor  = document.createElement('span');
  cursor.className = 'cursor-blink';
  el.appendChild(cursor);

  function typeNext() {
    if (i >= words.length) {
      cursor.remove();
      contEl.classList.remove('hidden');
      return;
    }
    const ch = words[i++];
    if (ch === '\n') {
      el.insertBefore(document.createElement('br'), cursor);
      el.insertBefore(document.createElement('br'), cursor);
      typeNext();
      return;
    }
    const span = document.createElement('span');
    span.textContent = ch;
    span.style.opacity = '0';
    span.style.transition = 'opacity 0.25s ease';
    el.insertBefore(span, cursor);
    requestAnimationFrame(() => { span.style.opacity = '1'; });

    // Organic delay: punctuation pauses longer
    const pause = /[.,!?❤️]/.test(ch)
      ? 260 + Math.random() * 120
      : /[\s]/.test(ch)
      ? 45  + Math.random() * 30
      : 38  + Math.random() * 28;

    setTimeout(typeNext, pause);
  }
  setTimeout(typeNext, 600);
}

document.getElementById('finale-btn').addEventListener('click', () => {
  playChime();
  goTo('finale');
});

/* ── Confetti Physics Engine ───────────────── */
function initFinale() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx    = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Particle definitions
  const PARTICLE_COUNT = 140;
  const palette = [
    '#f5c842','#d4a96a','#f5e0b0',  // golds
    '#e8a0b4','#d4607a','#fce4ec',  // pinks
    '#fff9f4'                         // white
  ];

  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x    = Math.random() * canvas.width;
      this.y    = initial ? Math.random() * -canvas.height * 0.4 - 20 : -20;
      this.size = 5 + Math.random() * 9;
      this.color= palette[Math.floor(Math.random() * palette.length)];
      this.vx   = (Math.random() - 0.5) * 2.4;
      this.vy   = 1.2 + Math.random() * 2.4;
      this.rot  = Math.random() * Math.PI * 2;
      this.rotV = (Math.random() - 0.5) * 0.12;
      this.type = Math.random() > 0.45 ? 'heart' : 'leaf';
      this.opacity = 0.8 + Math.random() * 0.2;
      this.wobble = Math.random() * Math.PI * 2;
    }

    update() {
      this.wobble += 0.035;
      this.x  += this.vx + Math.sin(this.wobble) * 0.6;
      this.y  += this.vy;
      this.vy += 0.028; // gravity
      this.rot += this.rotV;
      if (this.y > canvas.height + 30) this.reset();
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle   = this.color;

      if (this.type === 'heart') {
        drawHeart(ctx, 0, 0, this.size);
      } else {
        drawLeaf(ctx, 0, 0, this.size);
      }
      ctx.restore();
    }
  }

  function drawHeart(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.4);
    ctx.bezierCurveTo(x, y - r * 0.2, x - r, y - r * 0.2, x - r, y + r * 0.4);
    ctx.bezierCurveTo(x - r, y + r,   x,       y + r * 1.4, x,      y + r * 1.6);
    ctx.bezierCurveTo(x,     y + r * 1.4, x + r, y + r,    x + r, y + r * 0.4);
    ctx.bezierCurveTo(x + r, y - r * 0.2, x,     y - r * 0.2, x,   y + r * 0.4);
    ctx.fill();
  }

  function drawLeaf(ctx, x, y, r) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.45, r, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());

  let rafId;
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    rafId = requestAnimationFrame(loop);
  }

  // Start burst after a short delay
  setTimeout(loop, 400);

  // Slow down confetti after 8 s (reduce velocity)
  setTimeout(() => {
    particles.forEach(p => { p.vy *= 0.5; p.vx *= 0.5; });
  }, 8000);
}

/* ── Secret Modal ──────────────────────────── */
const secretBtn   = document.getElementById('secret-heart');
const modal       = document.getElementById('secret-modal');
const modalClose  = document.getElementById('modal-close');

function openModal() {
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.add('visible'));
  playChime();
}
function closeModal() {
  modal.classList.remove('visible');
  setTimeout(() => modal.classList.add('hidden'), 500);
}

secretBtn.addEventListener('click', openModal);
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

/* ── Prevent pull-to-refresh / overscroll ──── */
/* Allow scrolling inside #core (message stage), block everywhere else */
document.body.addEventListener('touchmove', e => {
  const core = document.getElementById('core');
  if (core && core.contains(e.target)) return; // let core scroll naturally
  e.preventDefault();
}, { passive: false });
