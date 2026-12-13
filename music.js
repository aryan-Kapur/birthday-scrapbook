(() => {
  const tracks = {
    home: 'public/audio/birds-dont-sing.mp3',
    memories: 'public/audio/ivy.mp3',
    book: 'public/audio/birds-of-a-feather.mp3',
    favorites: 'public/audio/sure-thing.mp3'
  };
  const player = document.createElement('audio');
  player.id = 'sectionMusic';
  player.preload = 'auto';
  player.volume = .34;
  player.style.display = 'none';
  document.body.append(player);
  let unlocked = sessionStorage.getItem('birthday-music-unlocked') === 'yes';
  let activeTrack = '';
  let fadeTimer;

  function currentTrack() {
    if (document.documentElement.classList.contains('site-locked')) return tracks.home;
    const page = document.body.dataset.musicPage;
    if (page === 'memories') return tracks.memories;
    if (page === 'favorites') return tracks.favorites;
    if (page !== 'home') return '';
    const song = document.querySelector('#song');
    if (song && song.getBoundingClientRect().top < innerHeight * .72 && song.getBoundingClientRect().bottom > innerHeight * .28) return '';
    const book = document.querySelector('#book');
    if (book && book.getBoundingClientRect().top < innerHeight * .72 && book.getBoundingClientRect().bottom > innerHeight * .28) return tracks.book;
    return tracks.home;
  }

  function playTrack(track) {
    if (!unlocked || !track) return;
    if (activeTrack === track && !player.paused) return;
    clearInterval(fadeTimer);
    const originalVolume = .34;
    if (activeTrack === track && player.paused) {
      player.volume = .12;
      player.play().then(() => {
        fadeTimer = setInterval(() => {
          player.volume = Math.min(originalVolume, player.volume + .04);
          if (player.volume >= originalVolume) clearInterval(fadeTimer);
        }, 80);
      }).catch(() => {});
      return;
    }
    const start = () => {
      player.pause();
      activeTrack = track;
      player.src = track;
      player.currentTime = 0;
      player.volume = .02;
      player.play().then(() => {
        fadeTimer = setInterval(() => {
          player.volume = Math.min(originalVolume, player.volume + .045);
          if (player.volume >= originalVolume) clearInterval(fadeTimer);
        }, 80);
      }).catch(() => {});
    };
    if (player.paused) {
      start();
      return;
    }
    fadeTimer = setInterval(() => {
      player.volume = Math.max(0, player.volume - .07);
      if (player.volume <= .01) {
        clearInterval(fadeTimer);
        start();
      }
    }, 65);
  }

  function refreshMusic() {
    const track = currentTrack();
    if (!track) {
      clearInterval(fadeTimer);
      player.pause();
      return;
    }
    playTrack(track);
  }
  window.setBirthdayMusicPage = page => {
    document.body.dataset.musicPage = page;
    refreshMusic();
  };

  function unlockFromGesture() {
    unlocked = true;
    sessionStorage.setItem('birthday-music-unlocked', 'yes');
    refreshMusic();
  }
  // Browsers require a real visitor gesture before playing sound.
  // A page tap or click unlocks playback; changing sections then changes tracks automatically.
  document.addEventListener('pointerdown', unlockFromGesture, { capture: true });
  document.addEventListener('keydown', unlockFromGesture, { capture: true });
  ['scroll', 'resize'].forEach(name => addEventListener(name, refreshMusic, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshMusic(); });

  const video = document.querySelector('#memoryVideo');
  if (video) {
    video.addEventListener('play', () => { player.volume = .12; });
    video.addEventListener('pause', () => { player.volume = .34; });
    video.addEventListener('ended', () => { player.volume = .34; });
  }
  refreshMusic();
})();
