import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const motion = gsap.matchMedia();

motion.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.to('[data-score]', {
    x: -180,
    ease: 'none',
    scrollTrigger: {
      trigger: '.score',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 0.6,
    },
  });

  gsap.fromTo('.about-art', { y: 26 }, {
    y: -18,
    ease: 'none',
    scrollTrigger: {
      trigger: '.about',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 0.6,
    },
  });

  gsap.fromTo('.project-image img', { scale: 1.1 }, {
    scale: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: '.project-image',
      start: 'top bottom',
      end: 'bottom center',
      scrub: 0.6,
    },
  });
});

motion.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
  const artwork = document.querySelector<HTMLElement>('.hero-art');
  const pendant = document.querySelector<HTMLElement>('[data-pendant]');
  if (!artwork || !pendant) return;

  const rotate = gsap.quickSetter(pendant, 'rotation', 'deg');
  let target = -6;
  let angle = target;
  let velocity = 0;

  const followPointer = (event: PointerEvent) => {
    const bounds = artwork.getBoundingClientRect();
    const offset = (event.clientX - bounds.left) / bounds.width - 0.5;
    target = -6 - offset * 34;
  };

  function release() {
    target = -6;
  }

  function swing(_time: number, deltaMs: number) {
    if (Math.abs(target - angle) < 0.01 && Math.abs(velocity) < 0.01) return;

    const step = Math.min(deltaMs, 32) / 1000;
    velocity += ((target - angle) * 56 - velocity * 8) * step;
    angle += velocity * step;
    rotate(angle);
  }

  artwork.addEventListener('pointermove', followPointer);
  artwork.addEventListener('pointerleave', release);
  gsap.ticker.add(swing);

  return () => {
    artwork.removeEventListener('pointermove', followPointer);
    artwork.removeEventListener('pointerleave', release);
    gsap.ticker.remove(swing);
    gsap.set(pendant, { clearProps: 'transform' });
  };
});
