/* ============================================================
   HIBBA SALEEM PORTFOLIO — MAIN JAVASCRIPT
   Handles: custom cursor, particle canvas, scroll animations,
            mobile nav toggle, audio player, page transitions
   ============================================================ */

/* ────────────────────────────────────────────────────────────
   1. CUSTOM CURSOR
   Moves two elements: a dot (cursor) and a larger ring
   (cursor-follower) that lags slightly behind for a smooth feel
──────────────────────────────────────────────────────────── */
const cursor         = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

// Mouse position tracking
let mouseX = 0, mouseY = 0;   // real position
let followX = 0, followY = 0; // lagged follower position

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  // Dot snaps immediately
  if (cursor) {
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  }
});

// Smooth follower using requestAnimationFrame
function animateFollower() {
  followX += (mouseX - followX) * 0.12; // lerp factor — lower = more lag
  followY += (mouseY - followY) * 0.12;
  if (cursorFollower) {
    cursorFollower.style.left = followX + 'px';
    cursorFollower.style.top  = followY + 'px';
  }
  requestAnimationFrame(animateFollower);
}
animateFollower();

// Hide system cursor when entering the page
document.addEventListener('mouseenter', () => {
  if (cursor) cursor.style.opacity = '1';
  if (cursorFollower) cursorFollower.style.opacity = '1';
});

document.addEventListener('mouseleave', () => {
  if (cursor) cursor.style.opacity = '0';
  if (cursorFollower) cursorFollower.style.opacity = '0';
});


/* ────────────────────────────────────────────────────────────
   2. FLOATING PARTICLES (cherry blossom petals effect)
   Draws small rotated rectangles on a fixed canvas that float
   downward and sway side-to-side to mimic falling petals
──────────────────────────────────────────────────────────── */
const canvas = document.getElementById('particles-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');

  // Resize canvas to fill the viewport
  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Petal colour palette — plum / rose tones
  const petalColors = [
    'rgba(199, 88, 126, 0.55)',
    'rgba(240, 163, 188, 0.4)',
    'rgba(196, 160, 212, 0.45)',
    'rgba(92,  26,  107, 0.5)',
    'rgba(240, 232, 244, 0.2)',
  ];

  // Create an array of petal objects
  const PETAL_COUNT = 38;
  const petals = Array.from({ length: PETAL_COUNT }, () => createPetal(true));

  // Factory: make one petal with random starting state
  function createPetal(startRandom = false) {
    return {
      x:       Math.random() * window.innerWidth,
      y:       startRandom ? Math.random() * window.innerHeight : -20,
      w:       Math.random() * 8 + 4,   // width  4–12px
      h:       Math.random() * 4 + 2,   // height 2–6px
      angle:   Math.random() * Math.PI * 2,
      speed:   Math.random() * 0.8 + 0.3,   // fall speed
      drift:   Math.random() * 0.5 - 0.25,  // horizontal sway
      spin:    (Math.random() - 0.5) * 0.04, // rotation per frame
      opacity: Math.random() * 0.5 + 0.2,
      color:   petalColors[Math.floor(Math.random() * petalColors.length)],
      sway:    Math.random() * 2,            // sway cycle offset
    };
  }

  // Animation loop
  function drawPetals(timestamp) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    petals.forEach(p => {
      // Update position
      p.y     += p.speed;
      p.x     += p.drift + Math.sin(timestamp / 1200 + p.sway) * 0.3;
      p.angle += p.spin;

      // Reset petal when it exits the bottom
      if (p.y > canvas.height + 20) {
        Object.assign(p, createPetal(false));
      }

      // Draw the petal
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      // Slightly rounded ellipse using bezierCurvePath
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w, p.h, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(drawPetals);
  }
  requestAnimationFrame(drawPetals);
}


/* ────────────────────────────────────────────────────────────
   3. SCROLL REVEAL — IntersectionObserver
   Watches elements with class .reveal or .reveal-stagger
   Adds .visible when they enter the viewport
──────────────────────────────────────────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Once revealed, stop observing (performance)
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }   // trigger when 12% of element is visible
);

// Observe all reveal elements
document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => {
  revealObserver.observe(el);
});


/* ────────────────────────────────────────────────────────────
   4. SKILL PROGRESS BARS — animate fill when visible
   Each bar has data-width="75" on the fill element
──────────────────────────────────────────────────────────── */
const barObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.progress-bar-fill');
        if (fill) {
          const target = fill.getAttribute('data-width') || '0';
          // Small delay so CSS transition is visible
          setTimeout(() => { fill.style.width = target + '%'; }, 200);
        }
        barObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.3 }
);

document.querySelectorAll('.progress-bar-wrap').forEach(el => {
  barObserver.observe(el.parentElement || el);
});


/* ────────────────────────────────────────────────────────────
   5. MOBILE NAV TOGGLE
   Opens/closes the slide-in nav panel on small screens
──────────────────────────────────────────────────────────── */
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
    // Animate hamburger lines → X
    hamburger.classList.toggle('active');
  });

  // Close nav when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
    });
  });
}


/* ────────────────────────────────────────────────────────────
   6. ACTIVE NAV LINK — highlight based on current page
──────────────────────────────────────────────────────────── */
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(link => {
  if (link.getAttribute('href') === currentPage) {
    link.classList.add('active');
  }
});


/* ────────────────────────────────────────────────────────────
   7. AUDIO PLAYER BAR
   Plays a background ambient track (looped, low volume)
   Toggle button changes play/pause state and animates EQ bars
──────────────────────────────────────────────────────────── */
const audioBtn  = document.getElementById('audio-btn');
const eqBars    = document.querySelector('.eq-bars');
const audioEl   = document.getElementById('bg-audio');

if (audioBtn && audioEl) {
  let isPlaying = false;

  audioBtn.addEventListener('click', () => {
    if (isPlaying) {
      audioEl.pause();
      audioBtn.textContent = '♪';              // show play icon
      audioBtn.setAttribute('aria-label', 'Play music');
      eqBars && eqBars.classList.add('paused');
    } else {
      // Must be triggered by user gesture (browser policy)
      audioEl.volume = 0.25;                   // quiet background level
      audioEl.play().catch(err => console.warn('Audio blocked:', err));
      audioBtn.textContent = '■';              // show pause icon
      audioBtn.setAttribute('aria-label', 'Pause music');
      eqBars && eqBars.classList.remove('paused');
    }
    isPlaying = !isPlaying;
  });
}


/* ────────────────────────────────────────────────────────────
   8. PAGE TRANSITION EFFECT
   Adds a slide-out/in overlay when navigating between pages
──────────────────────────────────────────────────────────── */
const overlay = document.querySelector('.page-transition');

if (overlay) {
  // On load: slide the overlay up and away
  window.addEventListener('DOMContentLoaded', () => {
    overlay.classList.add('slide-out');
  });

  // On link click: slide overlay in, then navigate
  document.querySelectorAll('a[href]').forEach(link => {
    // Only internal .html links
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http')) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      overlay.classList.add('slide-in');
      setTimeout(() => { window.location.href = href; }, 450);
    });
  });
}


/* ────────────────────────────────────────────────────────────
   9. TYPEWRITER EFFECT (optional, for hero subtitle)
   Cycles through an array of role strings
──────────────────────────────────────────────────────────── */
const typewriterEl = document.getElementById('typewriter');

if (typewriterEl) {
  const phrases = [
    'Computer Science Student',
    'Based in UAE 🌸',
    'Writer & Journaler ✍️',
    'Tech Enthusiast 💻',
    'Creative Soul 🌙',
  ];
  let phraseIndex = 0;
  let charIndex   = 0;
  let deleting    = false;
  const TYPING_SPEED   = 65;  // ms per character
  const DELETING_SPEED = 35;
  const PAUSE_END      = 1800;
  const PAUSE_START    = 400;

  function typewrite() {
    const current = phrases[phraseIndex];
    if (!deleting) {
      typewriterEl.textContent = current.slice(0, ++charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(typewrite, PAUSE_END);
        return;
      }
    } else {
      typewriterEl.textContent = current.slice(0, --charIndex);
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(typewrite, PAUSE_START);
        return;
      }
    }
    setTimeout(typewrite, deleting ? DELETING_SPEED : TYPING_SPEED);
  }
  typewrite();
}


/* ────────────────────────────────────────────────────────────
   10. NAVBAR BACKGROUND ON SCROLL
   Makes nav slightly more opaque when user scrolls down
──────────────────────────────────────────────────────────── */
const navbar = document.querySelector('nav');
if (navbar) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.style.background = 'rgba(13, 8, 16, 0.95)';
    } else {
      navbar.style.background = 'rgba(13, 8, 16, 0.75)';
    }
  }, { passive: true });
}


/* ────────────────────────────────────────────────────────────
   11. CONTACT FORM SUBMISSION (client-side only)
   Shows a success message; replace with real backend/API later
──────────────────────────────────────────────────────────── */
const contactForm = document.getElementById('contact-form');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();  // prevent actual page reload

    const btn      = contactForm.querySelector('button[type="submit"]');
    const original = btn.textContent;

    // Visual feedback
    btn.textContent = 'Sending…';
    btn.disabled    = true;

    // Simulate a small delay (replace with fetch() to a backend)
    setTimeout(() => {
      btn.textContent = '✓ Sent!';
      btn.style.background = 'linear-gradient(135deg, #2e7d5c, #3da87b)';

      // Reset form
      contactForm.reset();

      // Restore button after 3s
      setTimeout(() => {
        btn.textContent     = original;
        btn.disabled        = false;
        btn.style.background = '';
      }, 3000);
    }, 1200);
  });
}


/* ────────────────────────────────────────────────────────────
   12. SMALL UTILITIES
──────────────────────────────────────────────────────────── */

// Smooth scroll for anchor links (fallback for browsers without CSS smooth-scroll)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Update year in footer automatically
const yearEl = document.getElementById('current-year');
if (yearEl) { yearEl.textContent = new Date().getFullYear(); }
