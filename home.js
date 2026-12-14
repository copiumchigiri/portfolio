const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const signMount = document.querySelector('.sign-mount');
const hangingSign = document.querySelector('[data-hanging-sign]');
const score = document.querySelector('.score');
const scoreTrack = document.querySelector('[data-score]');
const about = document.querySelector('.about');
const aboutArtwork = document.querySelector('.about-art');
const project = document.querySelector('.project-image');
const projectImage = project.querySelector('img');

const restingAngle = -7;
let angle = restingAngle;
let targetAngle = restingAngle;
let velocity = 0;
let previousTime = 0;
let scrollFrame = 0;
let swingFrame = 0;

function clampProgress(progress) {
  return Math.min(1, Math.max(0, progress));
}

function paintScroll() {
  scrollFrame = 0;
  const viewport = window.innerHeight;
  const scoreBounds = score.getBoundingClientRect();
  const aboutBounds = about.getBoundingClientRect();
  const projectBounds = project.getBoundingClientRect();

  const scoreProgress = clampProgress((viewport - scoreBounds.top) / (viewport + scoreBounds.height));
  const aboutProgress = clampProgress((viewport - aboutBounds.top) / (viewport + aboutBounds.height));
  const projectProgress = clampProgress((viewport - projectBounds.top) / (viewport / 2 + projectBounds.height));

  scoreTrack.style.transform = `translateX(${-180 * scoreProgress}px)`;
  aboutArtwork.style.transform = `translateY(${26 - 44 * aboutProgress}px)`;
  projectImage.style.transform = `scale(${1.1 - 0.1 * projectProgress})`;
}

function queueScroll() {
  if (!reducedMotion.matches && !scrollFrame) scrollFrame = requestAnimationFrame(paintScroll);
}

function swing(time) {
  swingFrame = 0;
  const step = previousTime ? Math.min(time - previousTime, 32) / 1000 : 1 / 60;
  previousTime = time;
  velocity += ((targetAngle - angle) * 56 - velocity * 8) * step;
  angle += velocity * step;

  if (Math.abs(targetAngle - angle) < 0.02 && Math.abs(velocity) < 0.08) {
    angle = targetAngle;
    velocity = 0;
    previousTime = 0;
  } else {
    swingFrame = requestAnimationFrame(swing);
  }

  hangingSign.style.transform = `rotate(${angle}deg)`;
}

function setTarget(newTarget) {
  targetAngle = newTarget;
  if (!swingFrame) swingFrame = requestAnimationFrame(swing);
}

function resetSwing() {
  cancelAnimationFrame(swingFrame);
  swingFrame = 0;
  angle = targetAngle = restingAngle;
  velocity = previousTime = 0;
  hangingSign.style.removeProperty('transform');
}

function updateMotion() {
  resetSwing();
  if (reducedMotion.matches) {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    for (const element of [scoreTrack, aboutArtwork, projectImage]) {
      element.style.removeProperty('transform');
    }
  } else {
    queueScroll();
  }
}

window.addEventListener('scroll', queueScroll, { passive: true });
window.addEventListener('resize', queueScroll);
reducedMotion.addEventListener('change', updateMotion);
finePointer.addEventListener('change', resetSwing);

signMount.addEventListener('pointermove', (event) => {
  if (reducedMotion.matches || !finePointer.matches || event.pointerType === 'touch') return;
  const bounds = signMount.getBoundingClientRect();
  const offset = clampProgress((event.clientX - bounds.left) / bounds.width) - 0.5;
  setTarget(restingAngle - offset * 28);
});

signMount.addEventListener('pointerleave', () => {
  if (finePointer.matches && !reducedMotion.matches) setTarget(restingAngle);
});

updateMotion();
