(() => {
  const cleanups = [];
  const listen = (target, event, callback, options) => {
    target.addEventListener(event, callback, options);
    cleanups.push(() => target.removeEventListener(event, callback, options));
  };
  window.disposeGallery = () => {
    cleanups.forEach(cleanup => cleanup());
    cleanups.length = 0;
    window.disposeGallery = null;
  };

  (async () => {
    document.body.classList.add('motion-ready');
    const photos = await fetch(document.body.dataset.gallery).then(r => {
      if (!r.ok) throw new Error('Could not load the gallery list');
      return r.json();
    });
    const root = document.body.dataset.photoRoot;
    const frame = document.querySelector('#galleryFrame');
    const screen = document.querySelector('.gallery-screen');
    const image = document.querySelector('#galleryPhoto');
    const count = document.querySelector('#galleryCount');
    const stage = document.querySelector('.gallery-stage');
    let index = 0;
    let locked = false;

    function fitFrame() {
      if (!image.naturalWidth || !image.naturalHeight) return;
      const ratio = image.naturalWidth / image.naturalHeight;
      const chromeHeight = 76;
      const maxWidth = Math.min(1080, stage.clientWidth - 44);
      const maxHeight = Math.min(innerHeight * .82, 680) - chromeHeight;
      const width = Math.min(maxWidth, maxHeight * ratio);
      const height = width / ratio;
      frame.style.width = `${Math.round(width)}px`;
      frame.style.height = `${Math.round(height + chromeHeight)}px`;
      screen.style.height = `${Math.round(height)}px`;
    }

    function show(nextIndex, direction = 'next') {
      if (locked || !photos.length) return;
      locked = true;
      index = (nextIndex + photos.length) % photos.length;
      frame.classList.remove('next', 'previous');
      frame.classList.add('changing', direction);
      const next = new Image();
      next.onload = () => window.setTimeout(() => {
        image.src = next.src;
        image.alt = `Photo ${index + 1} of ${photos.length}`;
        count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
        fitFrame();
        frame.classList.remove('changing', 'next', 'previous');
        frame.classList.add('in-view');
        locked = false;
      }, 140);
      next.onerror = () => {
        frame.classList.remove('changing', 'next', 'previous');
        locked = false;
      };
      next.src = `${root}/${encodeURIComponent(photos[index])}`;
    }

    listen(document.querySelector('#previousPhoto'), 'click', () => show(index - 1, 'previous'));
    listen(document.querySelector('#nextPhoto'), 'click', () => show(index + 1, 'next'));
    listen(window, 'resize', fitFrame, { passive: true });
    let startX = 0;
    listen(frame, 'touchstart', e => { startX = e.changedTouches[0].clientX; }, { passive: true });
    listen(frame, 'touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) show(index + (dx < 0 ? 1 : -1), dx < 0 ? 'next' : 'previous');
    }, { passive: true });
    listen(document, 'keydown', e => {
      if (e.key === 'ArrowLeft') show(index - 1, 'previous');
      if (e.key === 'ArrowRight') show(index + 1, 'next');
    });
    show(0);

    let parallaxFrame = 0;
    const moveBackdrop = () => {
      if (parallaxFrame) return;
      parallaxFrame = requestAnimationFrame(() => {
        const y = document.querySelector('.memory-gallery')?.getBoundingClientRect().top || 0;
        document.querySelector('.memory-gallery')?.style.setProperty('--gallery-parallax', `${Math.max(-24, Math.min(24, -y * .05))}px`);
        parallaxFrame = 0;
      });
    };
    listen(window, 'scroll', moveBackdrop, { passive: true });
    moveBackdrop();
  })().catch(() => {
    const count = document.querySelector('#galleryCount');
    if (count) count.textContent = 'could not load photos';
  });
})();
