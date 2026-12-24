import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function enhanceMotion(main) {
  const saveData = navigator.connection?.saveData;
  const lowPower =
    (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  const settings = gsap.matchMedia();
  settings.add('(prefers-reduced-motion: no-preference)', () => {
    for (const text of main.querySelectorAll('[data-reveal]')) {
      gsap.from(text, {
        opacity: 0,
        y: 24,
        duration: 0.68,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: text, start: 'top 90%', once: true },
      });
    }

    const cards = [...main.querySelectorAll('[data-card-reveal]')];
    if (cards.length) {
      ScrollTrigger.batch(cards, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.from(batch, {
            opacity: 0,
            y: 28,
            scale: 0.98,
            duration: 0.72,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }),
      });
    }
  });

  if (!saveData && !lowPower)
    settings.add(
      '(min-width: 761px) and (prefers-reduced-motion: no-preference)',
      () => {
        let stopped = false;
        const instances = new Map();
        const triggers = [];
        async function mountTarget(element) {
          const kind = element.dataset.scene;
          try {
            const { mountScene } = await import('./scenes.js');
            if (stopped) return;
            const scene = await mountScene(element, kind);
            if (!scene) return;
            if (stopped) {
              scene.destroy();
              return;
            }
            instances.set(element, scene);
            if (kind === 'pouch') {
              triggers.push(ScrollTrigger.create({
                trigger: element,
                start: 'top bottom',
                end: 'bottom top',
                onUpdate: (self) => scene.setProgress(self.progress),
              }));
            }
          } catch {
            // Keep the photograph visible if WebGL fails to start.
          }
        }

        const lazy = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              lazy.unobserve(entry.target);
              mountTarget(entry.target);
            }
          },
          { rootMargin: '160px' },
        );

        main.querySelectorAll('[data-scene]').forEach((element) => {
          if (element.dataset.scene === 'hero-latte') mountTarget(element);
          else lazy.observe(element);
        });

        return () => {
          stopped = true;
          lazy.disconnect();
          instances.forEach((scene) => scene.destroy());
          triggers.forEach((trigger) => trigger.kill());
        };
      },
    );

  return () => settings.revert();
}
