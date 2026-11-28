(() => {
  'use strict';

  // Admin image overrides are stored locally in the same browser/device.
  const MEDIA_KEY = 'afsonaMediaOverrides';
  try {
    const saved = JSON.parse(localStorage.getItem(MEDIA_KEY) || '{}');
    document.querySelectorAll('[data-admin-image]').forEach((image) => {
      const key = image.dataset.adminImage;
      if (key && typeof saved[key] === 'string' && saved[key].startsWith('data:image/')) {
        image.src = saved[key];
      }
    });
  } catch (error) {
    console.warn('Afsona media overrides could not be read.', error);
  }

  // Small, deterministic particles add a restrained star-like sparkle.
  // Existing extracted star sprites are retained and continue to twinkle too.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seedRandom = (seed) => () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  function addSparkles(container, count, seed, mobile = false) {
    if (!container || container.dataset.sparklesReady === 'true') return;
    container.dataset.sparklesReady = 'true';
    const random = seedRandom(seed);
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'sparkle-particle';
      // Keep the largest concentration in the open cosmic sky, not over copy.
      let x = 48 + random() * 49;
      let y = 3 + random() * 86;
      if (!mobile && i % 5 === 0) {
        x = 18 + random() * 28;
        y = 4 + random() * 22;
      }
      if (y > 77) x = 55 + random() * 43;
      const size = mobile ? 1.0 + random() * 1.25 : 1.0 + random() * 1.65;
      const duration = 2.2 + random() * 3.8;
      const delay = -(random() * duration);
      dot.style.left = `${x.toFixed(2)}%`;
      dot.style.top = `${y.toFixed(2)}%`;
      dot.style.setProperty('--spark-size', `${size.toFixed(2)}px`);
      dot.style.setProperty('--spark-time', `${duration.toFixed(2)}s`);
      dot.style.setProperty('--spark-delay', `${delay.toFixed(2)}s`);
      fragment.appendChild(dot);
    }
    container.appendChild(fragment);
    if (reduceMotion) container.querySelectorAll('.sparkle-particle').forEach((dot) => dot.remove());
  }

  addSparkles(document.getElementById('referenceStars'), 48, 29017, false);
  addSparkles(document.getElementById('mobileSourceStars'), 24, 71029, true);
})();
