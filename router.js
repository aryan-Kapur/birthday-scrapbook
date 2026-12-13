(() => {
  const routeNames = { 'index.html': 'home', 'memories.html': 'memories', 'favorite-pics.html': 'favorites' };
  const body = document.body;
  const homeHeader = body.dataset.musicPage === 'home' ? document.querySelector('.topbar') : null;
  const homeMain = body.dataset.musicPage === 'home' ? document.querySelector('main') : null;
  const homeTitle = document.title;
  let homeScroll = 0;
  let busy = false;

  function pageFromPath(path) {
    const file = path.split('/').pop() || 'index.html';
    return routeNames[file] || '';
  }

  function cleanGallery() {
    if (typeof window.disposeGallery === 'function') window.disposeGallery();
    const playingVideo = document.querySelector('#memoryVideo');
    if (playingVideo) playingVideo.pause();
  }

  function clearView() {
    cleanGallery();
    document.querySelector('.topbar')?.remove();
    document.querySelector('body > main')?.remove();
  }

  function configureBody(doc, page) {
    body.dataset.musicPage = page;
    body.classList.toggle('memory-page', page !== 'home');
    if (page === 'home') {
      delete body.dataset.gallery;
      delete body.dataset.photoRoot;
    } else {
      body.dataset.gallery = doc.body.dataset.gallery || (page === 'memories' ? 'photos.json' : 'fav-pics.json');
      body.dataset.photoRoot = doc.body.dataset.photoRoot || (page === 'memories' ? 'public/photos' : 'public/fav-pics');
    }
  }

  async function showPage(url, { push = true, hash = '' } = {}) {
    if (busy) return;
    const target = new URL(url, location.href);
    const page = pageFromPath(target.pathname);
    if (!page) return;
    if (page === 'home' && homeHeader && homeMain) {
      busy = true;
      if (body.dataset.musicPage !== 'home') {
        clearView();
        body.prepend(homeHeader, homeMain);
      }
      configureBody({ body: { dataset: {} } }, 'home');
      document.title = homeTitle;
      if (push) history.pushState({ scrapbook: true }, '', target.pathname + target.hash);
      if (window.setBirthdayMusicPage) window.setBirthdayMusicPage('home');
      window.scrollTo(0, target.hash ? 0 : homeScroll);
      if (target.hash) document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' });
      busy = false;
      return;
    }
    if (page === 'home' && (!homeHeader || !homeMain)) return;
    busy = true;
    if (body.dataset.musicPage === 'home') homeScroll = window.scrollY;
    clearView();
    try {
      const response = await fetch(target.pathname);
      if (!response.ok) throw new Error('Page could not be loaded');
      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const header = doc.querySelector('.topbar');
      const main = doc.querySelector('main');
      if (!header || !main) throw new Error('Page content is incomplete');
      body.prepend(header, main);
      configureBody(doc, page);
      document.title = doc.title || homeTitle;
      if (push) history.pushState({ scrapbook: true }, '', target.pathname + target.hash);
      if (window.setBirthdayMusicPage) window.setBirthdayMusicPage(page);
      window.scrollTo(0, 0);
      if (doc.querySelector('script[src*="gallery.js"]')) {
        const script = document.createElement('script');
        script.src = `gallery.js?route=${Date.now()}`;
        document.body.append(script);
      }
    } catch (error) {
      location.href = target.href;
    } finally {
      busy = false;
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) return;
    const target = new URL(link.href, location.href);
    if (target.origin !== location.origin || !pageFromPath(target.pathname)) return;
    if (pageFromPath(target.pathname) === 'home' && !homeHeader) return;
    if (target.pathname === location.pathname && !target.hash) return;
    event.preventDefault();
    showPage(target.href, { push: true });
  });

  addEventListener('popstate', () => {
    const page = pageFromPath(location.pathname);
    if (page === 'home' && homeHeader) showPage(location.href, { push: false });
    else showPage(location.href, { push: false });
  });
})();
