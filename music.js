const music = document.querySelector('#background-music');
const musicToggle = document.querySelector('#music-toggle');
let musicEnabled = true;

try {
  musicEnabled = localStorage.getItem('atwinta-music-muted') !== '1';
} catch (error) {
  // В приватном режиме доступ к хранилищу может быть ограничен.
}

music.volume = .35;

function updateMusicButton() {
  const playing = !music.paused;
  const label = playing ? 'Выключить музыку' : 'Включить музыку';
  musicToggle.classList.toggle('is-playing', playing);
  musicToggle.setAttribute('aria-label', label);
  musicToggle.setAttribute('aria-pressed', String(playing));
  musicToggle.title = label;
}

function startMusic() {
  if (!musicEnabled || !music.paused || document.hidden) return;
  music.play().catch(() => {
    // Автовоспроизведение может быть запрещено до первого действия пользователя.
    updateMusicButton();
  });
}

musicToggle.addEventListener('click', () => {
  if (!music.paused) {
    musicEnabled = false;
    music.pause();
  } else {
    musicEnabled = true;
    startMusic();
  }
  try {
    localStorage.setItem('atwinta-music-muted', musicEnabled ? '0' : '1');
  } catch (error) {
    // Без хранилища выбор сохраняется до закрытия страницы.
  }
  updateMusicButton();
});

function startAfterInteraction(event) {
  if (musicEnabled && !(event.target instanceof Element && event.target.closest('#music-toggle'))) startMusic();
}

document.addEventListener('pointerdown', startAfterInteraction);
document.addEventListener('keydown', startAfterInteraction);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause();
  else startMusic();
});
music.addEventListener('play', updateMusicButton);
music.addEventListener('pause', updateMusicButton);

updateMusicButton();
startMusic();
