export function mountHero(main) {
  const element = main.querySelector('[data-scene="hero-latte"]');
  if (!element) return () => {};

  const poster = element.querySelector('.hero-poster');
  const preferences = matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
  const saveData = navigator.connection?.saveData;
  const lowPower =
    (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  let attempt = 0;
  let scene;

  function showFallback() {
    if (!poster.hasAttribute('src')) poster.src = poster.dataset.src;
    element.classList.add('is-fallback');
  }

  async function update() {
    const current = ++attempt;
    scene?.destroy();
    scene = undefined;
    if (!preferences.matches || saveData || lowPower) {
      showFallback();
      return;
    }

    element.classList.remove('is-fallback');
    try {
      const { mountScene } = await import('./scenes.js');
      if (current !== attempt) return;
      const mounted = await mountScene(element, 'hero-latte', { onUnavailable: showFallback });
      if (current !== attempt) {
        mounted?.destroy();
        return;
      }
      scene = mounted;
      if (!scene) showFallback();
    } catch {
      if (current === attempt) showFallback();
    }
  }

  preferences.addEventListener('change', update);
  update();
  return () => {
    ++attempt;
    preferences.removeEventListener('change', update);
    scene?.destroy();
  };
}
