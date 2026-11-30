// Pure Vanilla JS — Huzaifa

const CONTACT_EMAIL = 'huzaifa02322103@gmail.com';
const HERO_TYPEWRITER_TEXT =
  'I TURN IDEAS INTO CLEAN, WORKING SOFTWARE. LESS NOISE, BETTER TASTE, REAL PRODUCTS.';

const PROJECT_DETAILS = {
  kinetix: {
    meta: '01 · Interfaces · 2026',
    title: 'Doomder',
    tagline:
      'A browser tool for tuning spring motion and display typography directly by eye.',
    spark:
      'Most web interfaces feel flat because animation curves are guessed blindly. I wanted a quiet browser tool where stiffness, damping, and type rhythm can be felt directly.',
    shipped:
      'Built from scratch in HTML, CSS, and JavaScript with a live spring solver running smoothly on pure compositor transforms.',
    stack: 'HTML · CSS · JavaScript · Spring Physics',
  },
  relay: {
    meta: '02 · Web App · 2026',
    title: 'Relay',
    tagline:
      'Turns rough voice notes into clear one-page briefs and focused release checklists.',
    spark:
      'Good ideas rarely show up at a desk—they start as messy voice memos. Most note tools bury them inside long folders and cluttered threads.',
    shipped:
      'Built a quiet three-step flow that turns a rough note into a clear brief and a simple release checklist on a single screen.',
    stack: 'HTML · CSS · JavaScript · Voice Notes',
  },
};

const KINETIX_MODES = {
  snappy: { word: 'Snappy.', stiffness: 320, damping: 24, targetX: -84 },
  fluid: { word: 'Fluid.', stiffness: 150, damping: 14, targetX: 0 },
  weighted: { word: 'Weighted.', stiffness: 95, damping: 18, targetX: 84 },
};

const RELAY_STAGES = {
  note: {
    label: 'Raw Note',
    step: '01 / 03',
    title: 'Voice memo at 11:40 PM',
    html: '<p>Need a quiet one-page booking link for independent studios—no login walls, instant calendar lock, clean typography.</p>',
  },
  brief: {
    label: 'Brief',
    step: '02 / 03',
    title: 'One-Page Studio Booking',
    html: `<ul>
      <li><span>Goal</span>Single-link availability picker with zero account friction.</li>
      <li><span>Core</span>Live slot selection, instant confirmation, calendar invite.</li>
      <li><span>Tone</span>Pure white canvas, tabular time grid, quiet interactions.</li>
    </ul>`,
  },
  ship: {
    label: 'Plan',
    step: '03 / 03',
    title: 'Release Checklist',
    html: `<ul>
      <li><span>01</span>Finalize time-slot layout, timezone handling, and mobile taps.</li>
      <li><span>02</span>Connect calendar webhook, test edge bookings, publish link.</li>
    </ul>`,
  },
};

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
const lerp = (a, b, t) => a + (b - a) * t;
const remap = (val, inMin, inMax) => clamp((val - inMin) / (inMax - inMin), 0, 1);
const getDocTop = (el) => el.getBoundingClientRect().top + window.scrollY;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let hoveredSkillDesc = null;
let statementProgress = 0;
let statementWords = [];

/* =========================================================
   1. REVERSE-WIPE HERO ENTRANCE (AVATAR + VIBE CODER TEXT)
   ========================================================= */
function initEntrance() {
  if (prefersReducedMotion) {
    document.body.classList.add('is-ready', 'is-settled');
    return;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.add('is-ready');
      setTimeout(() => {
        document.body.classList.add('is-settled');
      }, 2750);
    });
  });
}

/* =========================================================
   2. PRECISION CUSTOM CURSOR + MAGNETIC PHYSICS
   ========================================================= */
function initCursorAndMagnetics() {
  if (prefersReducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    return;
  }

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  const label = document.getElementById('cursor-label');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let active = false;

  window.addEventListener('pointermove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!active && dot && ring) {
      active = true;
      dot.classList.add('is-visible');
      ring.classList.add('is-visible');
    }
    if (dot) dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

    if (ring && label) {
      const onDark = Boolean(e.target.closest('.dark-zone, .path-panel-final'));
      ring.classList.toggle('is-dark-surface', onDark);
      const target = e.target.closest('[data-cursor]');
      const mode = target ? target.getAttribute('data-cursor') : null;
      ring.classList.toggle('is-link', mode === 'link');
      ring.classList.toggle('is-inspect', mode === 'inspect');
      label.textContent = mode === 'inspect' ? 'Details' : '';
    }
  });

  document.addEventListener('mouseleave', () => {
    active = false;
    dot?.classList.remove('is-visible');
    ring?.classList.remove('is-visible');
  });

  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    });
  });

  function animateRing() {
    ringX = lerp(ringX, mouseX, 0.14);
    ringY = lerp(ringY, mouseY, 0.14);
    if (ring) ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    requestAnimationFrame(animateRing);
  }
  requestAnimationFrame(animateRing);
}

/* =========================================================
   3. 3D PROJECTED NEURAL SPHERE CANVAS (SECTION 2)
   ========================================================= */
function initNeuralSphere() {
  const canvas = document.getElementById('neural-canvas');
  const section = document.getElementById('statement');
  if (!canvas || !section) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const N = 220;
  const points = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const radiusAtY = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    points.push({
      x: Math.cos(theta) * radiusAtY,
      y,
      z: Math.sin(theta) * radiusAtY,
      accent: i % 19 === 0,
    });
  }

  let mouseNX = 0;
  let mouseNY = 0;
  let smoothMX = 0;
  let smoothMY = 0;
  let pulseWave = 0;
  let time = 0;
  let isVisible = false;

  const visObs = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    },
    { threshold: 0 }
  );
  visObs.observe(section);

  section.addEventListener('pointermove', (e) => {
    const rect = section.getBoundingClientRect();
    mouseNX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    mouseNY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
  });

  section.addEventListener('click', () => {
    pulseWave = 1;
  });

  function drawSphere() {
    if (isVisible) {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(rect.width, 1);
      const h = Math.max(rect.height, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      smoothMX = lerp(smoothMX, mouseNX, 0.05);
      smoothMY = lerp(smoothMY, mouseNY, 0.05);
      pulseWave = lerp(pulseWave, 0, 0.045);
      if (!prefersReducedMotion) time += 0.0045;

      const rotY = time + statementProgress * 2.1 + smoothMX * 0.65;
      const rotX = 0.25 + smoothMY * 0.45 + statementProgress * 0.55;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const isMobile = w < 768;
      const cx = isMobile ? w * 0.5 : w * 0.68;
      const cy = isMobile ? h * 0.52 : h * 0.5;
      const baseR = (isMobile ? w * 0.44 : Math.min(w, h) * 0.34) * (1 + statementProgress * 0.25 + pulseWave * 0.18);
      const projected = [];

      for (let i = 0; i < N; i++) {
        const pt = points[i];
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = pt.y * sinX + z1 * cosX;

        const perspective = 2.6 / (2.6 - z2);
        const sx = cx + x1 * baseR * perspective;
        const sy = cy + y2 * baseR * perspective;
        projected.push({ sx, sy, z: z2, p: perspective, accent: pt.accent });
      }

      ctx.lineWidth = 0.7;
      for (let i = 0; i < N; i += 2) {
        const a = projected[i];
        if (a.z < -0.15) continue;
        for (let j = i + 1; j < Math.min(i + 16, N); j++) {
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dist = dx * dx + dy * dy;
          if (dist < 4400) {
            const alpha = (1 - dist / 4400) * 0.14 * (0.6 + pulseWave * 1.4);
            ctx.strokeStyle = a.accent
              ? `rgba(225, 29, 46, ${alpha * 1.9})`
              : `rgba(255, 255, 255, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < N; i++) {
        const node = projected[i];
        const depthAlpha = clamp((node.z + 1.1) / 2.1, 0.08, 0.92);
        const size = (node.accent ? 2.6 : 1.55) * node.p + pulseWave * 1.2;
        ctx.fillStyle = node.accent
          ? `rgba(225, 29, 46, ${Math.min(1, depthAlpha + 0.25)})`
          : `rgba(255, 255, 255, ${depthAlpha * 0.52})`;
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    requestAnimationFrame(drawSphere);
  }

  requestAnimationFrame(drawSphere);
}

/* =========================================================
   4. SPLIT MANIFESTO WORDS
   ========================================================= */
function initStatementWords() {
  const el = document.getElementById('statement-text');
  if (!el) return;

  const nodes = Array.from(el.childNodes);
  el.innerHTML = '';
  statementWords = [];

  nodes.forEach((node) => {
    const isAccent = node.nodeType === 1 && node.getAttribute('data-accent') === 'true';
    const tokens = (node.textContent || '').split(/(\s+)/);
    tokens.forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) {
        el.appendChild(document.createTextNode(' '));
      } else {
        const span = document.createElement('span');
        span.className = `statement-word${isAccent ? ' is-accent' : ''}`;
        span.textContent = tok;
        el.appendChild(span);
        statementWords.push(span);
      }
    });
  });
}

/* =========================================================
   5. TWO CLEAN INTERACTIVE SPECIMENS (KINETIX & RELAY)
   ========================================================= */
function initBuildSpecimens() {
  // Build 01: Kinetix real spring physics specimen (responsive travel width)
  const wordEl = document.getElementById('kinetix-word');
  const puckEl = document.getElementById('kinetix-puck');
  const trackEl = puckEl?.parentElement;
  const kinetixBtns = Array.from(document.querySelectorAll('[data-kinetix]'));

  if (wordEl && puckEl && kinetixBtns.length > 0) {
    let mode = KINETIX_MODES.snappy;
    const getTargetPx = () => {
      const halfSpan = Math.max((trackEl?.clientWidth || 260) * 0.36, 48);
      if (mode.targetX < 0) return -halfSpan;
      if (mode.targetX > 0) return halfSpan;
      return 0;
    };
    let x = getTargetPx();
    let v = 0;

    kinetixBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.kinetix;
        if (!key || !KINETIX_MODES[key]) return;
        mode = KINETIX_MODES[key];
        wordEl.textContent = mode.word;
        v += (getTargetPx() - x) * 1.4;
        kinetixBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    function tickSpring() {
      const dt = 0.016;
      const targetPx = getTargetPx();
      const force = -mode.stiffness * (x - targetPx) - mode.damping * v;
      v += force * dt;
      x += v * dt;

      const tilt = clamp(v * 0.014, -6, 6);
      const scale = 1 + clamp(Math.abs(v) * 0.00022, 0, 0.07);
      puckEl.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      wordEl.style.transform = `translate3d(${(x * 0.12).toFixed(2)}px, 0, 0) skewX(${(-tilt).toFixed(2)}deg) scale(${scale.toFixed(4)})`;

      requestAnimationFrame(tickSpring);
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(tickSpring);
    } else {
      puckEl.style.transform = `translate3d(${getTargetPx()}px, 0, 0)`;
    }
  }

  // Build 02: Relay calm paper-sheet stage switcher
  const sheet = document.getElementById('relay-sheet');
  const labelEl = document.getElementById('relay-label');
  const stepEl = document.getElementById('relay-step');
  const titleEl = document.getElementById('relay-title');
  const bodyEl = document.getElementById('relay-body');
  const relayBtns = Array.from(document.querySelectorAll('[data-relay]'));

  if (sheet && labelEl && stepEl && titleEl && bodyEl && relayBtns.length > 0) {
    relayBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.relay;
        const data = key ? RELAY_STAGES[key] : null;
        if (!data) return;

        relayBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        sheet.classList.add('is-switching');
        setTimeout(() => {
          labelEl.textContent = data.label;
          stepEl.textContent = data.step;
          titleEl.textContent = data.title;
          bodyEl.innerHTML = data.html;
          sheet.classList.remove('is-switching');
        }, 140);
      });
    });
  }
}

/* =========================================================
   6. UNIFIED SILKY DAMPED SCROLL ENGINE
   ========================================================= */
function initScrollEngine() {
  const header = document.getElementById('site-header');
  const rail = document.getElementById('scroll-rail');
  const railTrack = document.getElementById('rail-track');
  const railFill = document.getElementById('rail-fill');
  const railIndex = document.getElementById('rail-index');

  const heroTrack = document.querySelector('.hero-track');
  const wordTop = document.getElementById('hero-word-top');
  const wordBottom = document.getElementById('hero-word-bottom');
  const backdrop = document.getElementById('hero-backdrop');
  const disc = document.getElementById('hero-disc');
  const ringOuter = document.getElementById('hero-ring-outer');
  const portrait = document.getElementById('hero-portrait');
  const heroLeft = document.getElementById('hero-left');
  const heroRight = document.getElementById('hero-right');
  const heroRule = document.getElementById('hero-rule');
  const heroTypedText = document.getElementById('hero-typed-text');
  const heroCaret = document.getElementById('hero-caret');
  const heroLinks = document.getElementById('hero-links');
  const disciplineBtns = Array.from(document.querySelectorAll('.discipline-btn'));
  const scrollCue = document.getElementById('scroll-reveal-btn');

  const statementTrack = document.querySelector('.statement-track');
  const statementBar = document.getElementById('statement-progress-bar');
  const statementPct = document.getElementById('statement-pct');

  const projectCards = Array.from(document.querySelectorAll('[data-project-card]'));

  const pathTrack = document.getElementById('path-track');
  const pathReel = document.getElementById('path-reel');
  const pathPanels = Array.from(document.querySelectorAll('.path-panel'));
  const pathFill = document.getElementById('path-progress-fill');
  const pathActiveNum = document.getElementById('path-active-num');

  const revealTargets = Array.from(document.querySelectorAll('.line-reveal, .reveal-fade'));

  const sections = ['home', 'statement', 'work', 'path']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let currentScroll = window.scrollY;
  let targetScroll = window.scrollY;
  let prevScroll = currentScroll;

  let pxTarget = 0;
  let pyTarget = 0;
  let px = 0;
  let py = 0;

  window.addEventListener(
    'scroll',
    () => {
      targetScroll = window.scrollY;
      if (header) header.classList.toggle('is-scrolled', targetScroll > 24);
    },
    { passive: true }
  );

  // Interactive click on custom right-edge scroll rail
  railTrack?.addEventListener('click', (e) => {
    const rect = railTrack.getBoundingClientRect();
    const frac = clamp((e.clientY - rect.top) / Math.max(rect.height, 1), 0, 1);
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: frac * maxY, behavior: 'smooth' });
  });

  window.addEventListener('pointermove', (e) => {
    if (window.innerWidth <= 1024 || prefersReducedMotion) return;
    pxTarget = (e.clientX / window.innerWidth - 0.5) * 2;
    pyTarget = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  if (scrollCue && heroTrack) {
    scrollCue.addEventListener('click', () => {
      const targetY = getDocTop(heroTrack) + (heroTrack.offsetHeight - window.innerHeight) * 0.86;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  }

  function tick() {
    const vh = window.innerHeight;
    prevScroll = currentScroll;
    currentScroll = prefersReducedMotion ? targetScroll : lerp(currentScroll, targetScroll, 0.11);
    const velocity = clamp(currentScroll - prevScroll, -55, 55);

    px = lerp(px, pxTarget, 0.06);
    py = lerp(py, pyTarget, 0.06);

    // Global custom progress rail & dark-zone header detection
    const docMax = Math.max(document.documentElement.scrollHeight - vh, 1);
    const docProg = clamp(currentScroll / docMax, 0, 1);
    if (railFill) railFill.style.transform = `scaleY(${docProg})`;

    let activeIdx = 0;
    let onDark = false;
    const probeY = currentScroll + 64;
    sections.forEach((sec, idx) => {
      const secTop = getDocTop(sec);
      if (probeY >= secTop) {
        activeIdx = idx;
        onDark = sec.classList.contains('dark-zone');
      }
    });
    if (railIndex) railIndex.textContent = `0${activeIdx + 1}`;
    if (header) header.classList.toggle('is-on-dark', onDark);
    if (rail) rail.classList.toggle('is-on-dark', onDark);

    // Guaranteed-visible header reveals
    revealTargets.forEach((el) => {
      if (!el.classList.contains('is-in')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96) {
          el.classList.add('is-in');
        }
      }
    });

    // A. Section 1: Reverse-Wipe Arrival + Bidirectional Curtain-Parting Hero
    if (heroTrack && window.innerWidth > 1024) {
      const heroTop = getDocTop(heroTrack);
      const maxScroll = Math.max(heroTrack.offsetHeight - vh, 1);
      const p = clamp((currentScroll - heroTop) / maxScroll, 0, 1);

      if (p > 0.004 && !document.body.classList.contains('is-settled')) {
        document.body.classList.add('is-ready', 'is-settled');
      }

      const splitT = remap(p, 0.04, 0.48);
      const splitEase = 1 - Math.pow(1 - splitT, 3);
      const titleFade = 1 - remap(p, 0.3, 0.56);
      const isSettled = document.body.classList.contains('is-settled');

      if (wordTop && wordBottom && backdrop && isSettled) {
        const shiftVW = splitEase * 58;
        wordTop.style.transform = `translate3d(${-shiftVW}vw, 0, 0)`;
        wordBottom.style.transform = `translate3d(${shiftVW}vw, 0, 0)`;
        backdrop.style.opacity = String(titleFade);
      }

      const discT = remap(p, 0.1, 0.44);
      const discEase = 1 - Math.pow(1 - discT, 3);
      if (disc) {
        const scale = 0.04 + discEase * 0.96;
        disc.style.transform = `translate3d(${px * -8}px, ${py * -6}px, 0) scale(${scale})`;
        disc.style.opacity = String(remap(p, 0.08, 0.22));
      }

      const ringT = remap(p, 0.16, 0.5);
      const ringEase = 1 - Math.pow(1 - ringT, 3);
      if (ringOuter) {
        const rScale = 0.72 + ringEase * 0.28;
        const rRot = -14 + p * 40;
        ringOuter.style.transform = `translate3d(${px * -13}px, ${py * -9}px, 0) scale(${rScale}) rotate(${rRot}deg)`;
        ringOuter.style.opacity = String(remap(p, 0.16, 0.4));
      }

      if (portrait && isSettled) {
        const pScale = 1 + remap(p, 0, 0.55) * 0.025;
        portrait.style.transform = `translate3d(${px * 8}px, 0, 0) scale(${pScale})`;
      }

      const leftT = remap(p, 0.26, 0.48);
      const leftEase = 1 - Math.pow(1 - leftT, 3);
      const isInteractive = leftT > 0.55;

      if (heroLeft) {
        heroLeft.style.opacity = String(leftEase);
        heroLeft.style.transform = `translate3d(${(1 - leftEase) * -26}px, -50%, 0)`;
        heroLeft.classList.toggle('is-interactive', isInteractive);
      }

      if (heroRule) {
        heroRule.style.transform = `scaleX(${remap(p, 0.3, 0.52)})`;
      }

      if (heroTypedText && heroCaret) {
        if (hoveredSkillDesc && isInteractive) {
          heroTypedText.textContent = hoveredSkillDesc;
          heroCaret.classList.remove('is-typing');
        } else {
          const typeT = remap(p, 0.34, 0.88);
          const count = Math.floor(typeT * HERO_TYPEWRITER_TEXT.length);
          heroTypedText.textContent = HERO_TYPEWRITER_TEXT.slice(0, count);
          heroCaret.classList.toggle('is-typing', typeT > 0.01 && typeT < 0.99);
        }
      }

      if (heroLinks) {
        heroLinks.classList.toggle('is-shown', p > 0.62);
      }

      if (heroRight) {
        heroRight.classList.toggle('is-interactive', isInteractive);
      }
      disciplineBtns.forEach((btn, i) => {
        const start = 0.28 + i * 0.07;
        const t = remap(p, start, start + 0.18);
        const ease = 1 - Math.pow(1 - t, 3);
        btn.style.opacity = String(ease);
        btn.style.transform = `translate3d(${(1 - ease) * 38}px, 0, 0)`;
      });

      if (scrollCue) {
        const cueOpacity = 1 - remap(p, 0.02, 0.16);
        scrollCue.style.opacity = String(cueOpacity);
        scrollCue.style.transform = `translate3d(0, ${(1 - cueOpacity) * 8}px, 0)`;
        scrollCue.style.pointerEvents = cueOpacity > 0.1 ? 'auto' : 'none';
      }
    }

    // B. Section 2: Keynote Word-by-Word Scrubbed Manifesto
    if (statementTrack && statementWords.length > 0 && !prefersReducedMotion) {
      const top = getDocTop(statementTrack);
      const span = Math.max(statementTrack.offsetHeight - vh, 1);
      statementProgress = clamp((currentScroll - top) / span, 0, 1);

      const litCount = Math.floor(statementProgress * (statementWords.length + 1));
      statementWords.forEach((word, i) => {
        word.classList.toggle('is-lit', i < litCount);
      });

      if (statementBar) statementBar.style.transform = `scaleX(${statementProgress})`;
      if (statementPct) {
        statementPct.textContent = `${String(Math.round(statementProgress * 100)).padStart(2, '0')}%`;
      }
    }

    // C. Section 3: Gentle Scroll-Linked Arrival for the Two White Projects
    if (projectCards.length > 0 && !prefersReducedMotion) {
      projectCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const prog = clamp((vh * 1.05 - rect.top) / (vh * 0.42), 0, 1);
        const ease = 1 - Math.pow(1 - prog, 3);
        const y = (1 - ease) * 26;
        const scale = 0.975 + ease * 0.025;
        card.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        card.style.opacity = String((0.25 + ease * 0.75).toFixed(3));
      });
    }

    // D. Section 4: Smooth Continuous Zoom Path (Desktop Horizontal + Mobile Vertical Viewport Focus)
    if (pathTrack && pathReel && window.innerWidth > 1024) {
      const top = getDocTop(pathTrack);
      const span = Math.max(pathTrack.offsetHeight - vh, 1);
      const hp = clamp((currentScroll - top) / span, 0, 1);
      const maxX = Math.max(pathReel.scrollWidth - window.innerWidth, 0);
      const skew = prefersReducedMotion ? 0 : clamp(-velocity * 0.035, -1.4, 1.4);

      pathReel.style.transform = `translate3d(${(-hp * maxX).toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      if (pathFill) pathFill.style.transform = `scaleX(${hp})`;

      const count = pathPanels.length;
      const focusPos = hp * (count - 1);
      const activeStep = clamp(Math.round(focusPos), 0, count - 1);
      if (pathActiveNum) pathActiveNum.textContent = `0${activeStep + 1}`;

      pathPanels.forEach((panel, idx) => {
        const dist = Math.abs(idx - focusPos);
        const linear = clamp(1 - dist / 1.15, 0, 1);
        const smooth = linear * linear * (3 - 2 * linear);

        if (!prefersReducedMotion) {
          const pScale = 0.86 + smooth * 0.17;
          const pOp = 0.42 + smooth * 0.58;
          const pY = (1 - smooth) * 18;
          panel.style.transform = `translate3d(0, ${pY.toFixed(2)}px, 0) scale(${pScale.toFixed(4)})`;
          panel.style.opacity = pOp.toFixed(3);
          panel.style.setProperty('--focus', smooth.toFixed(3));
        } else {
          panel.style.setProperty('--focus', idx === activeStep ? '1' : '0');
        }
      });
    } else if (pathPanels.length > 0 && window.innerWidth <= 1024) {
      // Mobile vertical smooth continuous zoom + live active counter & progress bar
      let bestIdx = 0;
      let bestSmooth = -1;
      const midY = vh * 0.5;

      pathPanels.forEach((panel, idx) => {
        const rect = panel.getBoundingClientRect();
        const centerY = rect.top + rect.height * 0.5;
        const dist = Math.abs(centerY - midY) / (vh * 0.62);
        const linear = clamp(1 - dist, 0, 1);
        const smooth = linear * linear * (3 - 2 * linear);

        if (smooth > bestSmooth) {
          bestSmooth = smooth;
          bestIdx = idx;
        }

        if (!prefersReducedMotion) {
          const pScale = 0.93 + smooth * 0.07;
          const pOp = 0.62 + smooth * 0.38;
          panel.style.transform = `scale(${pScale.toFixed(4)})`;
          panel.style.opacity = pOp.toFixed(3);
          panel.style.setProperty('--focus', smooth.toFixed(3));
        } else {
          panel.style.transform = 'none';
          panel.style.opacity = '1';
          panel.style.setProperty('--focus', '1');
        }
      });

      if (pathActiveNum) pathActiveNum.textContent = `0${bestIdx + 1}`;
      if (pathFill) pathFill.style.transform = `scaleX(${(bestIdx + 1) / pathPanels.length})`;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

/* =========================================================
   7. LIGHT-MODE CASE STUDY MODAL
   ========================================================= */
function openCaseModal(projectId) {
  const project = PROJECT_DETAILS[projectId];
  const modal = document.getElementById('case-modal');
  if (!project || !modal) return;

  document.getElementById('modal-meta').textContent = project.meta;
  document.getElementById('modal-title').textContent = project.title;
  document.getElementById('modal-tagline').textContent = project.tagline;
  document.getElementById('modal-spark').textContent = project.spark;
  document.getElementById('modal-shipped').textContent = project.shipped;
  document.getElementById('modal-stack').textContent = project.stack;

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('modal-close')?.focus();
}

function closeCaseModal() {
  const modal = document.getElementById('case-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
}

/* =========================================================
   8. INTERACTIVE WIRING
   ========================================================= */
function copyEmailToClipboard(btn) {
  const label = btn.querySelector('.copy-label');
  const finish = () => {
    if (!label) return;
    const prev = label.textContent;
    label.textContent = 'Copied ✓';
    setTimeout(() => {
      label.textContent = prev;
    }, 2200);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(CONTACT_EMAIL).then(finish).catch(() => {
      fallbackCopy(CONTACT_EMAIL);
      finish();
    });
  } else {
    fallbackCopy(CONTACT_EMAIL);
    finish();
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {
    // Ignore restricted clipboard contexts
  }
  document.body.removeChild(ta);
}

function initInteractions() {
  // Hero 01–04 disciplines: hover updates manifesto preview, click scrolls smoothly to section
  document.querySelectorAll('.discipline-btn').forEach((btn) => {
    btn.addEventListener('pointerenter', () => {
      hoveredSkillDesc = btn.dataset.desc || null;
    });
    btn.addEventListener('pointerleave', () => {
      hoveredSkillDesc = null;
    });
    btn.addEventListener('click', () => {
      const targetSel = btn.dataset.target || '#work';
      document.querySelector(targetSel)?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Case study open triggers
  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => openCaseModal(btn.dataset.openProject));
  });

  // Header "Email Huzaifa" CTA smoothly scrolls to full footer & highlights direct contact box
  const headerCta = document.getElementById('header-email-cta');
  const footerEmailGroup = document.getElementById('footer-email-group');
  headerCta?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
    if (footerEmailGroup) {
      footerEmailGroup.classList.remove('is-highlighted');
      void footerEmailGroup.offsetWidth;
      footerEmailGroup.classList.add('is-highlighted');
      setTimeout(() => footerEmailGroup.classList.remove('is-highlighted'), 1800);
    }
  });

  // All Copy Email buttons
  document.querySelectorAll('.copy-email-btn').forEach((btn) => {
    btn.addEventListener('click', () => copyEmailToClipboard(btn));
  });

  // Back to top button
  document.getElementById('back-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Modal dismissal
  const modal = document.getElementById('case-modal');
  document.getElementById('modal-close')?.addEventListener('click', closeCaseModal);
  document.getElementById('modal-done')?.addEventListener('click', closeCaseModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeCaseModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCaseModal();
  });

  // Mobile navigation drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    const closeDrawer = () => {
      drawer.hidden = true;
      menuBtn.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.addEventListener('click', () => {
      const opening = drawer.hidden;
      drawer.hidden = !opening;
      menuBtn.classList.toggle('is-open', opening);
      menuBtn.setAttribute('aria-expanded', String(opening));
    });
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeDrawer));
  }
}

/* =========================================================
   BOOT
   ========================================================= */
initEntrance();
initStatementWords();
initBuildSpecimens();
initNeuralSphere();
initCursorAndMagnetics();
initInteractions();
initScrollEngine();
