import { asset } from './views.js';

const chapterStarts = [0, 3, 6, 9];

export function mountLatteVideo(main, motionPreference) {
  const video = main.querySelector('[data-latte-video]');
  if (!video) return () => {};

  const controller = new AbortController();
  const { signal } = controller;
  const buttons = [...main.querySelectorAll('[data-action="stage"]')];
  const steps = [...main.querySelectorAll('[data-ritual-step]')];
  let activeChapter;

  function showChapter(chapter) {
    if (chapter === activeChapter) return;
    activeChapter = chapter;
    video.dataset.step = String(chapter);
    buttons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === chapter));
      steps[index].classList.toggle('current-step', index === chapter);
    });
  }

  function prepareVideo() {
    if (video.hasAttribute('src')) return;
    video.poster = asset('ube-latte-video-poster.webp');
    video.src = asset('ube-latte-preparation.mp4');
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) prepareVideo();
    else video.pause();
  });
  observer.observe(video);
  showChapter(0);

  main.addEventListener('ubeba:recipe-step', (event) => {
    const chapter = event.detail;
    prepareVideo();
    video.preload = 'auto';
    video.currentTime = chapterStarts[chapter];
    showChapter(chapter);
    if (motionPreference.matches) video.pause();
    else video.play().catch(() => {});
  }, { signal });

  video.addEventListener('timeupdate', () => {
    const chapter = chapterStarts.findLastIndex((start) => video.currentTime >= start);
    showChapter(chapter);
  }, { signal });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  }, { signal });

  return () => {
    controller.abort();
    observer.disconnect();
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
  };
}
