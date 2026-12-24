import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function enhanceMotion(main) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection?.saveData;
  const lowPower =
    (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  const settings = gsap.matchMedia();
  const controller = new AbortController();
  const steps = [...main.querySelectorAll('[data-ritual-step]')];
  const controls = [...main.querySelectorAll('[data-action="stage"]')];
  const latte = main.querySelector('[data-scene="latte"]');
  const ritual = main.querySelector('.ritual');
  let selected = 0;

  const showStep = (step) => {
    selected = step;
    if (latte) latte.dataset.step = String(step);
    controls.forEach((button, i) =>
      button.setAttribute('aria-pressed', String(step === i)),
    );
    steps.forEach((article, i) =>
      article.classList.toggle('current-step', step === i),
    );
  };
  showStep(0);

  main.addEventListener(
    'ubeba:recipe-step',
    (event) => showStep(event.detail),
    {
      signal: controller.signal,
    },
  );

  if (reduced.matches) return () => controller.abort();

  settings.add('(prefers-reduced-motion: no-preference)', () => {
    const heroItems = main.querySelectorAll(
      '.hero-copy h1, .hero-copy h2, .hero-copy > p, .hero-actions, .hero-visual-shell',
    );
    if (heroItems.length) {
      gsap.from(heroItems, {
        opacity: 0,
        y: 26,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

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
        const sequence = ritual?.querySelector('.ritual-layout');
        let progress = selected;
        const inputs = new AbortController();

        if (sequence && steps.length > 1) {
          let manualScroll = null;
          const setProgress = (value) => {
            progress = value;
            instances.get(latte)?.setProgress(value);
            showStep(Math.round(value));
          };
          const sync = (trigger) => {
            const scroll = window.scrollY;
            if (manualScroll !== null && Math.abs(scroll - manualScroll) < 14)
              return;
            manualScroll = null;
            setProgress(trigger.progress * (steps.length - 1));
          };
          triggers.push(
            ScrollTrigger.create({
              trigger: sequence,
              start: 'top 88px',
              end: 'bottom bottom',
              onRefresh: sync,
              onUpdate: sync,
            }),
          );
          const options = { signal: inputs.signal };
          main.addEventListener(
            'ubeba:recipe-step',
            (event) => {
              event.preventDefault();
              manualScroll = window.scrollY;
              setProgress(event.detail);
            },
            options,
          );
        }

        const mountTarget = (element) => {
          const kind = element.dataset.scene;
          element.classList.add('is-loading');
          import('./scenes.js')
            .then(({ mountScene }) =>
              stopped ? null : mountScene(element, kind),
            )
            .then((scene) => {
              if (!scene) {
                if (!stopped) element.classList.add('is-fallback');
                return;
              }
              if (stopped) {
                scene.destroy();
                return;
              }
              instances.set(element, scene);
              if (kind === 'latte') scene.setProgress(progress);
              else if (kind === 'pouch')
                triggers.push(
                  ScrollTrigger.create({
                    trigger: element,
                    start: 'top bottom',
                    end: 'bottom top',
                    onUpdate: (self) => scene.setProgress(self.progress),
                  }),
                );
            })
            .catch(() => {
              if (!stopped) element.classList.add('is-fallback');
            })
            .finally(() => element.classList.remove('is-loading'));
        };

        const lazy = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              lazy.unobserve(entry.target);
              mountTarget(entry.target);
            }
          },
          { rootMargin: '600px' },
        );

        main.querySelectorAll('[data-scene]').forEach((element) => {
          if (element.dataset.scene === 'hero-latte') mountTarget(element);
          else lazy.observe(element);
        });

        return () => {
          stopped = true;
          inputs.abort();
          lazy.disconnect();
          instances.forEach((scene) => scene.destroy());
          triggers.forEach((trigger) => trigger.kill());
        };
      },
    );

  return () => {
    controller.abort();
    settings.revert();
  };
}
