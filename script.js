const canvas = document.querySelector('.snow');
const context = canvas.getContext('2d');
const greeting = document.querySelector('.greeting');
const button = document.querySelector('#open-greeting');
const result = document.querySelector('#result');
const resultImage = document.querySelector('#result-image');
const resultName = document.querySelector('#result-name');
const resultWish = document.querySelector('#result-wish');
const title = document.querySelector('.greeting__title');
const titleLines = document.querySelectorAll('.greeting__line');
const anotherButton = document.querySelector('#another-greeting');
const homeButton = document.querySelector('#go-home');
const shareButton = document.querySelector('#share-greeting');
const shareDialog = document.querySelector('#share-dialog');
const closeShareButton = document.querySelector('#close-share');
const copyShareButton = document.querySelector('#copy-share');
const telegramShare = document.querySelector('#telegram-share');
const maxShare = document.querySelector('#max-share');
const shareStatus = document.querySelector('#share-status');
const shareUrlInput = document.querySelector('#share-url');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const heroes = [
  {
    id: 'robot',
    name: 'Робот Твинтик',
    wish: 'Я заглянул в 2027 год – в нём полно классных идей, смелых решений и маленьких чудес! Пусть всё важное получается, а батарейка вдохновения всегда будет заряжена.'
  },
  {
    id: 'snowman',
    name: 'Снеговик Пломбир',
    wish: 'Пусть в новом году тают только заботы, а тепло любимых людей остаётся с вами даже в самый морозный день. Желаю уютных вечеров, душевных разговоров и много поводов улыбаться!'
  },
  {
    id: 'deer',
    name: 'Олененок Искрик',
    wish: 'У меня для вас особенный маршрут на 2027 год: к новым мечтам, неожиданным открытиям и большим победам! Пусть каждый поворот ведёт к чему-то доброму, а дорога будет счастливой.'
  },
  {
    id: 'cookie',
    name: 'Пряник Крош',
    wish: 'Пусть жизнь будет сладкой, идеи – свежими, а планы сбываются так же быстро, как исчезают новогодние пряники! Добавьте побольше смеха, щепотку волшебства и целую горсть радости.'
  },
  {
    id: 'star',
    name: 'Звёздочка Люми',
    wish: 'Пусть каждая маленькая мечта в 2027 году находит свой путь к звёздам. Сияйте по-своему, замечайте чудеса вокруг и верьте: самое светлое ещё впереди!'
  }
];

// Не оставляем короткие слова и предлоги на краю строки в динамических пожеланиях.
function keepShortWords(text) {
  return text.replace(
    /(^|[\s(«])((?:[а-яё]{1,2})|(?:без|для|при|под|над|про|что|как))\s+(?=[а-яё0-9])/giu,
    (_, before, word) => `${before}${word}\u00a0`
  );
}

let currentHero = null;
let flakes = [];
let stars = [];
let settlingSnow = [];
let fallingSnow = [];
let snowTimers = [];
let frame = 0;
let width = 0;
let height = 0;
let lastTime = 0;

function makeFlake(fromTop = false) {
  return {
    x: Math.random() * width,
    y: fromTop ? -20 - Math.random() * height : Math.random() * height,
    size: 1.4 + Math.random() * 3.2,
    speed: 15 + Math.random() * 32,
    sway: Math.random() * Math.PI * 2,
    alpha: .32 + Math.random() * .46
  };
}

function makeStar(fromTop = false) {
  return {
    x: Math.random() * width,
    y: fromTop ? -12 - Math.random() * 50 : Math.random() * height,
    size: 3 + Math.random() * 4.5,
    speed: 18 + Math.random() * 25,
    sway: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI / 3,
    alpha: .45 + Math.random() * .4
  };
}

function resize() {
  const bounds = greeting.getBoundingClientRect();
  width = bounds.width;
  height = bounds.height;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  flakes = Array.from({ length: Math.min(80, Math.max(26, Math.round(width / 21))) }, () => makeFlake());
  stars = Array.from({ length: Math.min(44, Math.max(16, Math.round(width / 42))) }, () => makeStar());
  settlingSnow = [];
  fallingSnow = [];
  buildSnowMounds();
  if (reducedMotion.matches) context.clearRect(0, 0, width, height);
}

function buildSnowMounds() {
  title.querySelector('.greeting__snow-layer')?.remove();
  const titleRect = title.getBoundingClientRect();
  if (!titleRect.width) return;
  const layer = document.createElement('span');
  layer.className = 'greeting__snow-layer';
  layer.setAttribute('aria-hidden', 'true');
  const fragment = document.createDocumentFragment();
  const style = getComputedStyle(title);
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  let index = 0;

  for (const [lineIndex, line] of [...titleLines].entries()) {
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (let i = 0; i < node.length; i++) {
        if (!/[\p{L}\p{N}]/u.test(node.textContent[i])) continue;
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        if (!rect.width) continue;
        const ink = measure.measureText(node.textContent[i]);
        const inkWidth = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight;
        const inkLeft = rect.left - ink.actualBoundingBoxLeft;
        const inkTop = rect.top + ink.fontBoundingBoxAscent - ink.actualBoundingBoxAscent;

        const mound = document.createElement('span');
        mound.className = 'greeting__mound';
        if (node.parentElement.closest('.greeting__digits')) mound.classList.add('greeting__mound--digit');
        const moundWidth = inkWidth * (.43 + .2 * (Math.sin(index * 2.3) + 1) / 2);
        const moundHeight = Math.min(15, Math.max(5, rect.height * (.1 + .045 * Math.sin(index * 1.7))));
        mound.style.left = `${inkLeft - titleRect.left + (inkWidth - moundWidth) / 2}px`;
        mound.style.top = `${inkTop - titleRect.top - moundHeight * .47}px`;
        mound.style.width = `${moundWidth}px`;
        mound.style.height = `${moundHeight}px`;
        mound.style.setProperty('--snow-tilt', `${Math.sin(index * 1.3) * 7}deg`);
        mound.style.setProperty('--snow-delay', `${.12 + lineIndex * .2 + (Math.sin(index * .9) + 1) * .28}s`);
        fragment.append(mound);
        index++;
      }
    }
  }
  layer.append(fragment);
  title.append(layer);
}

function pourSnowOnTitle() {
  const scene = greeting.getBoundingClientRect();
  for (const mound of title.querySelectorAll('.greeting__mound')) {
    const rect = mound.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const x = rect.left - scene.left + Math.random() * rect.width;
      const y = -12 - Math.random() * 110;
      const landingY = rect.top - scene.top + rect.height * .5;
      settlingSnow.push({
        x, y, landingY,
        speed: (landingY - y) / (1.15 + Math.random() * 1.4),
        size: 1.1 + Math.random() * 2.4,
        sway: Math.random() * Math.PI * 2
      });
    }
  }
}

function shedTitleSnow() {
  const scene = greeting.getBoundingClientRect();
  for (const mound of title.querySelectorAll('.greeting__mound')) {
    const rect = mound.getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      fallingSnow.push({
        x: rect.left - scene.left + Math.random() * rect.width,
        y: rect.top - scene.top + Math.random() * rect.height,
        vx: (Math.random() - .5) * 55,
        vy: 15 + Math.random() * 65,
        size: 1.5 + Math.random() * 3.2,
        alpha: .65 + Math.random() * .35
      });
    }
  }
}

function stopTitleSnow() {
  snowTimers.forEach(clearTimeout);
  snowTimers = [];
  settlingSnow = [];
  fallingSnow = [];
  greeting.classList.remove('is-snowy', 'is-shedding');
}

function startTitleSnow() {
  stopTitleSnow();
  if (greeting.classList.contains('is-result') || document.hidden) return;
  if (reducedMotion.matches) {
    greeting.classList.add('is-snowy');
    return;
  }
  snowTimers.push(setTimeout(() => {
    greeting.classList.add('is-snowy');
    pourSnowOnTitle();
  }, 120));
  snowTimers.push(setTimeout(() => {
    greeting.classList.add('is-shedding');
    shedTitleSnow();
  }, 3100));
  snowTimers.push(setTimeout(() => greeting.classList.remove('is-snowy', 'is-shedding'), 5400));
  snowTimers.push(setTimeout(startTitleSnow, 7100));
}

function drawStar(star) {
  const radius = star.size;
  context.save();
  context.translate(star.x, star.y);
  context.rotate(star.rotation);
  context.beginPath();
  context.moveTo(0, -radius);
  context.quadraticCurveTo(radius * .22, -radius * .22, radius, 0);
  context.quadraticCurveTo(radius * .22, radius * .22, 0, radius);
  context.quadraticCurveTo(-radius * .22, radius * .22, -radius, 0);
  context.quadraticCurveTo(-radius * .22, -radius * .22, 0, -radius);
  context.closePath();
  context.fillStyle = `rgba(246, 188, 78, ${star.alpha})`;
  context.shadowColor = '#ffe5a7';
  context.shadowBlur = 5;
  context.fill();
  context.restore();
}

function draw(time) {
  if (reducedMotion.matches || document.hidden) {
    frame = 0;
    return;
  }

  const delta = Math.min((time - (lastTime || time)) / 1000, .05);
  lastTime = time;
  context.clearRect(0, 0, width, height);

  if (greeting.classList.contains('is-result')) {
    for (const star of stars) {
      star.y += star.speed * delta;
      star.sway += delta * .65;
      star.x += Math.sin(star.sway) * 7 * delta;
      star.rotation += delta * .08;
      if (star.y > height + 12) Object.assign(star, makeStar(true));
      drawStar(star);
    }
    frame = requestAnimationFrame(draw);
    return;
  }

  for (const flake of flakes) {
    flake.y += flake.speed * delta;
    flake.sway += delta * .7;
    flake.x += Math.sin(flake.sway) * 9 * delta;
    if (flake.y > height + 10) Object.assign(flake, makeFlake(true));

    context.beginPath();
    context.arc(flake.x, flake.y, flake.size * .58, 0, Math.PI * 2);
    context.fillStyle = `rgba(125, 117, 184, ${flake.alpha * .68})`;
    context.shadowColor = '#fff';
    context.shadowBlur = 7;
    context.fill();
    if (flake.size > 3.2) {
      context.beginPath();
      for (let arm = 0; arm < 3; arm++) {
        const angle = arm * Math.PI / 3;
        const dx = Math.cos(angle) * flake.size * 1.65;
        const dy = Math.sin(angle) * flake.size * 1.65;
        context.moveTo(flake.x - dx, flake.y - dy);
        context.lineTo(flake.x + dx, flake.y + dy);
      }
      context.strokeStyle = `rgba(125, 117, 184, ${flake.alpha * .68})`;
      context.lineWidth = 1;
      context.stroke();
    }
  }
  settlingSnow = settlingSnow.filter(particle => {
    particle.y += particle.speed * delta;
    particle.sway += delta;
    if (particle.y >= particle.landingY) return false;
    context.beginPath();
    context.arc(particle.x + Math.sin(particle.sway) * 2, particle.y, particle.size, 0, Math.PI * 2);
    context.fillStyle = 'rgba(255, 255, 255, .9)';
    context.shadowColor = '#a4b7df';
    context.shadowBlur = 4;
    context.fill();
    return true;
  });
  fallingSnow = fallingSnow.filter(particle => {
    particle.vy += 290 * delta;
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    if (particle.y > height - 22) return false;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 255, 255, ${particle.alpha})`;
    context.shadowColor = '#a4b7df';
    context.shadowBlur = 5;
    context.fill();
    return true;
  });
  context.shadowBlur = 0;
  frame = requestAnimationFrame(draw);
}

function updateMotion() {
  cancelAnimationFrame(frame);
  lastTime = 0;
  if (reducedMotion.matches) {
    context.clearRect(0, 0, width, height);
  } else if (!document.hidden) {
    frame = requestAnimationFrame(draw);
  }
}

function showHero(hero, updateUrl = true) {
  stopTitleSnow();
  currentHero = hero;
  resultImage.src = `assets/${hero.id}.webp`;
  resultImage.alt = hero.name;
  resultName.textContent = hero.name;
  resultWish.textContent = keepShortWords(hero.wish);
  if (shareDialog.open) shareDialog.close();
  result.hidden = false;
  greeting.classList.add('is-result');
  resize();
  result.style.animation = 'none';
  void result.offsetWidth;
  result.style.animation = '';
  updateMotion();
  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set('hero', hero.id);
    history.pushState({ hero: hero.id }, '', url);
  }
  resultName.setAttribute('tabindex', '-1');
  resultName.focus({ preventScroll: true });
}

function showHome(updateUrl = true) {
  currentHero = null;
  greeting.classList.remove('is-result');
  result.hidden = true;
  resize();
  updateMotion();
  startTitleSnow();
  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.delete('hero');
    history.pushState({}, '', url);
  }
  button.focus({ preventScroll: true });
}

function pickHero() {
  const choices = heroes.filter(hero => hero !== currentHero);
  return choices[Math.floor(Math.random() * choices.length)];
}

function restoreFromUrl() {
  const id = new URLSearchParams(location.search).get('hero');
  const hero = heroes.find(item => item.id === id);
  if (hero) showHero(hero, false);
  else if (currentHero) showHome(false);
}

window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  updateMotion();
  startTitleSnow();
});
reducedMotion.addEventListener('change', () => {
  updateMotion();
  startTitleSnow();
});
window.addEventListener('popstate', restoreFromUrl);

button.addEventListener('click', () => showHero(pickHero()));
anotherButton.addEventListener('click', () => showHero(pickHero()));
homeButton.addEventListener('click', () => showHome());
shareButton.addEventListener('click', () => {
  if (!currentHero) return;
  const url = new URL(window.location.href);
  url.searchParams.set('hero', currentHero.id);
  const message = `${currentHero.name} поздравляет с Новым годом!`;
  shareUrlInput.value = url.href;
  shareUrlInput.hidden = true;
  shareStatus.hidden = true;
  telegramShare.href = `https://t.me/share/url?url=${encodeURIComponent(url.href)}&text=${encodeURIComponent(message)}`;
  maxShare.href = `https://max.ru/:share?text=${encodeURIComponent(`${message} ${url.href}`)}`;
  shareDialog.showModal();
  copyShareButton.focus();
});

async function copyShareLink() {
  let copied = false;
  try {
    await navigator.clipboard.writeText(shareUrlInput.value);
    copied = true;
  } catch (error) {
    shareUrlInput.hidden = false;
    shareUrlInput.focus();
    shareUrlInput.select();
    try {
      copied = document.execCommand('copy');
    } catch (copyError) {
      copied = false;
    }
  }
  if (copied) {
    shareStatus.textContent = 'Ссылка скопирована';
    shareUrlInput.hidden = true;
    copyShareButton.focus();
  } else {
    shareStatus.textContent = 'Скопируйте выделенную ссылку';
  }
  shareStatus.hidden = false;
}

copyShareButton.addEventListener('click', copyShareLink);

closeShareButton.addEventListener('click', () => shareDialog.close());
shareDialog.addEventListener('click', event => {
  if (event.target === shareDialog) shareDialog.close();
});
shareDialog.addEventListener('close', () => shareButton.focus({ preventScroll: true }));

resize();
updateMotion();
restoreFromUrl();
startTitleSnow();
