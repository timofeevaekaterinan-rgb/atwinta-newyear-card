const music = document.querySelector('#background-music');
const musicToggle = document.querySelector('#music-toggle');

music.volume = .35;

function updateMusicButton() {
  const playing = !music.paused;
  const label = playing ? 'Выключить музыку' : 'Включить музыку';
  musicToggle.classList.toggle('is-playing', playing);
  musicToggle.setAttribute('aria-label', label);
  musicToggle.setAttribute('aria-pressed', String(playing));
  musicToggle.title = label;
}

musicToggle.addEventListener('click', () => {
  if (!music.paused) {
    music.pause();
  } else {
    music.play().catch(updateMusicButton);
  }
  updateMusicButton();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause();
});
music.addEventListener('play', updateMusicButton);
music.addEventListener('pause', updateMusicButton);

updateMusicButton();
