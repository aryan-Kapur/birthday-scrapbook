(async () => {
  const video = document.querySelector('#memoryVideo');
  const page = document.querySelector('#videoPage');
  const shell = document.querySelector('#bookShell');
  const frame = document.querySelector('.video-frame');
  const previous = document.querySelector('#previousVideo');
  const next = document.querySelector('#nextVideo');
  const counter = document.querySelector('#bookCounter');
  const caption = document.querySelector('#videoCaption');
  const leftNo = document.querySelector('#leftPageNumber');
  const rightNo = document.querySelector('#rightPageNumber');
  const hint = document.querySelector('.video-frame');
  const manifest = await fetch('public/videos.json');
  const videos = manifest.ok
    ? await manifest.json()
    : await fetch('/api/videos').then(response => {
      if (!response.ok) throw new Error('Could not load the video list');
      return response.json();
    });

  // Shuffle a copy for each visit so every supplied clip still gets its own page.
  for (let i = videos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [videos[i], videos[j]] = [videos[j], videos[i]];
  }
  let index = 0;
  let turning = false;

  function fitVideo() {
    if (!video.videoWidth || !video.videoHeight) return;
    const ratio = video.videoWidth / video.videoHeight;
    const style = getComputedStyle(page);
    const horizontalPadding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    const verticalPadding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    const frameStyle = getComputedStyle(frame);
    const frameBorder = parseFloat(frameStyle.borderLeftWidth) + parseFloat(frameStyle.borderRightWidth);
    const maxWidth = Math.max(120, page.clientWidth - horizontalPadding - 14);
    // Leave room for the taped label above and caption below while using the
    // whole remaining page height for taller clips.
    const maxHeight = Math.max(120, page.clientHeight - verticalPadding - 92);
    const width = Math.min(maxWidth, maxHeight * ratio);
    const height = width / ratio;
    const verticalBorder = parseFloat(frameStyle.borderTopWidth) + parseFloat(frameStyle.borderBottomWidth);
    frame.style.width = `${Math.round(width + frameBorder)}px`;
    frame.style.height = `${Math.round(height + verticalBorder)}px`;
  }

  function render() {
    if (!videos.length) {
      video.hidden = true;
      caption.textContent = 'add a video to the book';
      counter.textContent = 'no videos yet';
      return;
    }
    frame.style.width = '';
    frame.style.height = '';
    video.src = `public/videos/${encodeURIComponent(videos[index])}`;
    video.load();
    caption.textContent = `a little moment, kept forever · ${String(index + 1).padStart(2, '0')}`;
    leftNo.textContent = String(index * 2 + 1).padStart(2, '0');
    rightNo.textContent = String(index * 2 + 2).padStart(2, '0');
    counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(videos.length).padStart(2, '0')}`;
    previous.disabled = videos.length < 2;
    next.disabled = videos.length < 2;
  }

  function turn(direction) {
    if (turning || videos.length < 2) return;
    turning = true;
    video.pause();
    page.classList.remove('turn-next', 'turn-previous');
    page.classList.add(direction > 0 ? 'turn-next' : 'turn-previous');
    window.setTimeout(() => {
      index = (index + direction + videos.length) % videos.length;
      render();
    }, 360);
    window.setTimeout(() => {
      page.classList.remove('turn-next', 'turn-previous');
      turning = false;
    }, 790);
  }

  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  // A tap on the title leaf can turn the page. Keep the video leaf out of
  // click-to-turn entirely: native media controls use browser shadow DOM and
  // can otherwise bubble a retargeted click that looks like a page tap.
  shell.querySelector('.book-left-page').addEventListener('click', () => turn(1));
  shell.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); turn(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); turn(1); }
  });
  let startX = 0;
  shell.addEventListener('touchstart', event => {
    const path = event.composedPath();
    if (path.includes(frame) || path.includes(video)) return;
    startX = event.changedTouches[0].clientX;
  }, { passive: true });
  shell.addEventListener('touchend', event => {
    const path = event.composedPath();
    if (path.includes(frame) || path.includes(video)) return;
    const delta = event.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 55) turn(delta < 0 ? 1 : -1);
  }, { passive: true });
  video.addEventListener('loadedmetadata', fitVideo);
  window.addEventListener('resize', fitVideo, { passive: true });
  video.addEventListener('play', () => hint.classList.add('playing'));
  video.addEventListener('pause', () => hint.classList.remove('playing'));
  render();
})().catch(() => {
  const caption = document.querySelector('#videoCaption');
  if (caption) caption.textContent = 'the little video book is waiting for its clips';
});
