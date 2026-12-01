/* ==========================================================
   CONFIGURACIÓN DE LA CARTA PARA LUNA
   ========================================================== */
const CONFIG = {
  photos: [
    'assets/foto1.jpg',
    'assets/foto2.jpg',
    'assets/foto3.jpg',
    'assets/foto4.jpg',
    'assets/foto5.jpg',
    'assets/foto6.jpg',
    'assets/foto7.jpg',
    'assets/foto8.jpg',
    'assets/foto9.jpg',
    'assets/foto10.jpg',
    'assets/foto11.jpg',
    'assets/foto12.jpg',
    'assets/foto13.jpg',
    'assets/foto14.jpg',
  ],
  slideIntervalMs: 5500,
  wishes: [
    'Que la noche siempre te cuide, Luna. 🖤',
    'Siempre es bonito coincidir contigo. 🌙',
    'Ojalá esta carta te saque al menos una sonrisa hoy.',
  ],
};

/* ---------- Elementos del DOM ---------- */
const introOverlay = document.getElementById('intro-overlay');
const openBtn = document.getElementById('open-letter-btn');
const mainContent = document.getElementById('main-content');
const bgSlides = document.querySelectorAll('#bg-carousel .bg-slide');

const audioEl = document.getElementById('bg-audio');
const musicPlayer = document.querySelector('.music-player');
const playToggle = document.getElementById('play-toggle');
const playIcon = document.getElementById('play-icon');
const trackStatus = document.getElementById('track-status');

const moonWishBtn = document.getElementById('moon-wish-btn');
const wishMessage = document.getElementById('wish-message');

/* ---------- Apertura de la carta ---------- */
openBtn.addEventListener('click', () => {
  introOverlay.classList.add('fade-out');
  mainContent.classList.remove('hidden');
  mainContent.setAttribute('aria-hidden', 'false');

  tryPlayAudio();
  setTimeout(observeReveals, 180);
});

/* ---------- Reproductor de música ---------- */
let audioAvailable = true;

audioEl.addEventListener('error', () => {
  audioAvailable = false;
  trackStatus.textContent = 'Agrega assets/sweater-weather.mp3';
});

function setPlayingUI(isPlaying) {
  musicPlayer.classList.toggle('playing', isPlaying);
  playIcon.textContent = isPlaying ? '❚❚' : '▶';
  if (audioAvailable) {
    trackStatus.textContent = isPlaying
      ? 'The Neighbourhood · Sonando'
      : 'The Neighbourhood · En pausa';
  }
}

async function tryPlayAudio() {
  if (!audioAvailable) return;
  try {
    await audioEl.play();
    setPlayingUI(true);
  } catch {
    setPlayingUI(false);
  }
}

playToggle.addEventListener('click', () => {
  if (!audioAvailable) {
    trackStatus.textContent = 'Falta assets/sweater-weather.mp3';
    return;
  }
  if (audioEl.paused) {
    tryPlayAudio();
  } else {
    audioEl.pause();
    setPlayingUI(false);
  }
});

/* ---------- Carrusel de fondo en blanco y negro ---------- */
function startBackgroundCarousel() {
  if (bgSlides.length < 2 || CONFIG.photos.length === 0) return;

  let photoIdx = 0;
  let activeSlideIdx = 0;

  bgSlides[0].style.backgroundImage = `url('${CONFIG.photos[0]}')`;
  bgSlides[0].classList.add('active');

  setInterval(() => {
    photoIdx = (photoIdx + 1) % CONFIG.photos.length;
    const nextSrc = CONFIG.photos[photoIdx];
    const nextSlideIdx = activeSlideIdx === 0 ? 1 : 0;

    const preloader = new Image();
    preloader.onload = () => {
      bgSlides[nextSlideIdx].style.backgroundImage = `url('${nextSrc}')`;
      bgSlides[nextSlideIdx].classList.add('active');
      bgSlides[activeSlideIdx].classList.remove('active');
      activeSlideIdx = nextSlideIdx;
    };
    preloader.src = nextSrc;
  }, CONFIG.slideIntervalMs);
}

/* ---------- Detalle interactivo final ---------- */
let wishIndex = 0;
moonWishBtn.addEventListener('click', () => {
  wishMessage.textContent = CONFIG.wishes[wishIndex % CONFIG.wishes.length];
  wishMessage.classList.add('visible');
  wishIndex += 1;
  spawnSparkles(18);
});

/* ---------- Scroll Reveal ---------- */
function observeReveals() {
  const els = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  els.forEach((el) => observer.observe(el));
}

/* ---------- Cielo nocturno en Canvas ---------- */
const canvas = document.getElementById('night-sky');
const ctx = canvas.getContext('2d');
let stars = [];
let sparkles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  createStars();
}

function createStars() {
  const count = Math.min(130, Math.floor((canvas.width * canvas.height) / 11000));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.3,
    alpha: Math.random() * 0.6 + 0.15,
    speed: Math.random() * 0.012 + 0.004,
    phase: Math.random() * Math.PI * 2,
  }));
}

function spawnSparkles(count) {
  const cx = canvas.width / 2;
  const cy = canvas.height * 0.65;
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * 2.2 + 0.8;
    sparkles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 0.8,
      life: 1,
      size: Math.random() * 2.2 + 1,
    });
  }
}

function animateSky() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  stars.forEach((s) => {
    s.phase += s.speed;
    const twinkle = s.alpha + Math.sin(s.phase) * 0.22;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(226, 232, 240, ${Math.max(0.05, twinkle)})`;
    ctx.fill();
  });

  sparkles = sparkles.filter((p) => p.life > 0.02);
  sparkles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.life *= 0.96;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(241, 245, 249, ${p.life})`;
    ctx.fill();
  });

  requestAnimationFrame(animateSky);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
animateSky();
startBackgroundCarousel();
