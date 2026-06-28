'use strict';

/* ─── State ─────────────────────────────────────────── */
let current = 0;
let animating = false;
const TOTAL = 9;
const WHEEL_THRESHOLD = 120;
let wheelAccum = 0;
let lastWheelTime = 0;

/* ─── DOM refs ──────────────────────────────────────── */
const stage    = document.getElementById('stage');
const pages    = Array.from(document.querySelectorAll('.page'));
const dots     = Array.from(document.querySelectorAll('.dot'));
const counter  = document.getElementById('page-counter');
const navPrev  = document.getElementById('nav-prev');
const navNext  = document.getElementById('nav-next');
const dragHint = document.getElementById('drag-hint');

/* ─── Init ──────────────────────────────────────────── */
function init() {
  pages[0].classList.add('active');
  updateUI();
  setTimeout(() => {
    if (dragHint) dragHint.style.opacity = '0';
  }, 3200);
}

/* ─── Navigation ────────────────────────────────────── */
function goTo(index, direction) {
  if (animating || index === current || index < 0 || index >= TOTAL) return;
  animating = true;

  const fromPage = pages[current];
  const toPage   = pages[index];
  const dir      = direction ?? (index > current ? 'next' : 'prev');

  // Flash effect
  const flash = document.createElement('div');
  flash.className = 'page-flash';
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 400);

  // Outgoing
  fromPage.classList.remove('active');
  fromPage.classList.add(dir === 'next' ? 'exiting-left' : 'exiting-right');

  // Incoming
  toPage.classList.add(dir === 'next' ? 'entering-right' : 'entering-left');

  const dur = parseFloat(getComputedStyle(document.documentElement)
    .getPropertyValue('--flip-duration')) * 1000 || 800;

  setTimeout(() => {
    fromPage.classList.remove('exiting-left', 'exiting-right');
    toPage.classList.remove('entering-right', 'entering-left');
    toPage.classList.add('active');
    current = index;
    animating = false;
    updateUI();
  }, dur);
}

function next() { goTo(current + 1, 'next'); }
function prev() { goTo(current - 1, 'prev'); }

function updateUI() {
  dots.forEach((d, i) => d.classList.toggle('active', i === current));
  counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(TOTAL).padStart(2, '0')}`;
  navPrev.classList.toggle('hidden', current === 0);
  navNext.classList.toggle('hidden', current === TOTAL - 1);
}

/* ─── Button clicks ─────────────────────────────────── */
navNext.addEventListener('click', next);
navPrev.addEventListener('click', prev);
dots.forEach((dot, i) => {
  dot.addEventListener('click', () => goTo(i));
});

/* ─── Keyboard ──────────────────────────────────────── */
document.addEventListener('keydown', e => {
  const map = {
    ArrowRight: next, ArrowLeft: prev, ' ': next,
    Home: () => goTo(0), End: () => goTo(TOTAL - 1)
  };
  if (map[e.key]) { e.preventDefault(); map[e.key](); }
});

/* ─── Mousewheel (accumulator) ──────────────────────── */
window.addEventListener('wheel', e => {
  e.preventDefault();
  const now = Date.now();
  if (now - lastWheelTime > 800) wheelAccum = 0;
  lastWheelTime = now;
  wheelAccum += Math.abs(e.deltaY) + Math.abs(e.deltaX);
  if (wheelAccum >= WHEEL_THRESHOLD) {
    wheelAccum = 0;
    e.deltaY > 0 || e.deltaX > 0 ? next() : prev();
  }
}, { passive: false });

/* ─── Touch swipe ───────────────────────────────────── */
let touchStartX = 0, touchStartY = 0;
window.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

window.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
    dx < 0 ? next() : prev();
  }
}, { passive: true });

/* ─── Drag to flip (live tilt preview) ──────────────── */
let dragging = false, dragStartX = 0;
const DRAG_THRESHOLD = 80;

stage.addEventListener('mousedown', e => {
  if (e.button !== 0) return;
  dragging = true;
  dragStartX = e.clientX;
});

window.addEventListener('mousemove', e => {
  if (!dragging) return;
  const dx = e.clientX - dragStartX;
  const activePage = pages[current];
  const tilt = Math.max(-6, Math.min(6, dx / 30));
  activePage.style.transform = `rotateY(${tilt}deg)`;
});

window.addEventListener('mouseup', e => {
  if (!dragging) return;
  dragging = false;
  const dx = e.clientX - dragStartX;
  const activePage = pages[current];
  activePage.style.transform = '';

  if (Math.abs(dx) >= DRAG_THRESHOLD) {
    dx < 0 ? next() : prev();
  }
});

/* ─── Hover parallax tilt ───────────────────────────── */
stage.addEventListener('mousemove', e => {
  if (dragging || animating) return;
  const activePage = pages[current];
  if (!activePage || activePage.style.transform !== '') return;

  const rect = activePage.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rx = ((e.clientY - cy) / (rect.height / 2)) * 1.5;
  const ry = ((e.clientX - cx) / (rect.width / 2)) * 3;

  activePage.style.transform = `rotateX(${-rx}deg) rotateY(${ry}deg)`;
});

stage.addEventListener('mouseleave', () => {
  const activePage = pages[current];
  if (activePage && !dragging) activePage.style.transform = '';
});

/* ─── Start ─────────────────────────────────────────── */
init();
