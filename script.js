const target = Date.parse("2027-02-06T00:00:00+08:00");
const fields = ["days", "hours", "minutes", "seconds"].map(id => document.getElementById(id));
const clock = document.getElementById("clock");
let countdownTimeout;

function updateCountdown() {
  clearTimeout(countdownTimeout);
  const remaining = target - Date.now();

  if (remaining <= 0) {
    clock.hidden = true;
    document.getElementById("countdown-label").textContent = "春节快乐";
    document.getElementById("new-year-message").hidden = false;
    return;
  }

  const seconds = Math.ceil(remaining / 1000);
  const values = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60
  ];

  fields.forEach((field, index) => {
    const value = String(values[index]).padStart(2, "0");
    if (field.textContent !== value) field.textContent = value;
  });
  countdownTimeout = setTimeout(updateCountdown, remaining % 1000 || 1000);
}

updateCountdown();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateCountdown();
});

const card = document.querySelector(".card");
const ornaments = document.getElementById("ornaments");
const fireworks = document.getElementById("fireworks");
const ink = ornaments.getContext("2d");
const sparks = fireworks.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const burstInk = "#9e4437";
const palette = ["#ae5948", "#866757", "#a05a49", "#b97a64"];
let width;
let height;
let particles = [];
let stillBursts = [];
let animation = 0;
let lastFrame = 0;
let showTimer;

function random(min, max) {
  return min + Math.random() * (max - min);
}

function diamond(context, x, y, radius) {
  context.beginPath();
  context.moveTo(x, y - radius);
  context.lineTo(x + radius * .6, y);
  context.lineTo(x, y + radius);
  context.lineTo(x - radius * .6, y);
  context.closePath();
  context.fill();
}

function rosette(context, x, y, radius, rays, opacity, phase = 0) {
  context.save();
  context.strokeStyle = burstInk;
  context.fillStyle = burstInk;
  context.lineWidth = 1;

  for (let index = 0; index < rays; index += 1) {
    const angle = index * Math.PI * 2 / rays + phase;
    const reach = radius * (index % 2 === 0 ? 1 : .78);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    context.globalAlpha = opacity * (index % 2 === 0 ? 1 : .66);
    context.beginPath();
    context.moveTo(x + dx * reach * .25, y + dy * reach * .25);
    context.lineTo(x + dx * reach * .84, y + dy * reach * .84);
    context.stroke();
    diamond(context, x + dx * reach, y + dy * reach, index % 2 === 0 ? 2.7 : 1.5);
  }

  context.globalAlpha = opacity;
  diamond(context, x, y, 4);
  context.restore();
}

function drawOrnaments() {
  const randomInk = inkRandom(2027);
  ink.fillStyle = "#544331";
  for (let index = 0; index < Math.min(width * height / 22, 55000); index += 1) {
    ink.globalAlpha = .025 + randomInk() * .065;
    ink.fillRect(randomInk() * width, randomInk() * height, .4 + randomInk() * 1.6, .45);
  }
  ink.globalAlpha = 1;

  const sunX = width * .81;
  const sunY = height * .24;
  const sunRadius = Math.min(width, height) * .045;
  const sun = ink.createRadialGradient(sunX, sunY - sunRadius * .3, 0, sunX, sunY, sunRadius);
  sun.addColorStop(0, "#b44a3594");
  sun.addColorStop(.88, "#b559456b");
  sun.addColorStop(1, "#b5594514");
  ink.fillStyle = sun;
  ink.beginPath();
  ink.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
  ink.fill();

  const rise = Math.min(height, width * .92);
  drawRidge([[0,.55],[.07,.63],[.17,.54],[.27,.46],[.39,.30],[.54,.17],[.66,.34],[.77,.49],[.86,.58],[.92,.68],[1,.56]], rise, "#7d8674", .25, randomInk);
  drawRidge([[0,.64],[.07,.78],[.14,.69],[.22,.57],[.33,.31],[.48,.13],[.63,.12],[.71,.31],[.79,.38],[.88,.53],[1,.65]], rise, "#5e6b59", .37, randomInk);
  drawRidge([[0,.46],[.05,.57],[.10,.51],[.16,.39],[.24,.34],[.32,.2],[.47,.075],[.62,.06],[.69,.21],[.76,.27],[.83,.44],[.90,.5],[.96,.66],[1,.55]], rise, "#38483c", .55, randomInk);
  drawRidge([[0,.23],[.075,.37],[.14,.29],[.22,.22],[.31,.14],[.41,.06],[.65,.015],[.76,.12],[.88,.23],[.93,.335],[1,.27]], rise, "#2c362e", .7, randomInk);
}

function inkRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function drawRidge(peaks, rise, color, opacity, randomInk) {
  const points = [];
  for (let index = 1; index < peaks.length; index += 1) {
    const [fromX, fromY] = peaks[index - 1];
    const [toX, toY] = peaks[index];
    const steps = Math.max(2, Math.ceil((toX - fromX) * width / 4));
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps;
      const x = (fromX + (toX - fromX) * t) * width;
      const y = fromY + (toY - fromY) * t;
      const edge = Math.sin(t * Math.PI) * (randomInk() - .45) * .025;
      points.push([x, height - (y + edge) * rise * .54]);
    }
  }
  points.push([width, height - peaks.at(-1)[1] * rise * .54]);

  const top = Math.min(...points.map(([, y]) => y));
  const wash = ink.createLinearGradient(0, top, 0, height);
  wash.addColorStop(0, color);
  wash.addColorStop(.58, color + "9c");
  wash.addColorStop(1, color + "16");
  ink.save();
  ink.beginPath();
  ink.moveTo(...points[0]);
  for (const [x, y] of points) ink.lineTo(x, y);
  ink.lineTo(width, height);
  ink.lineTo(0, height);
  ink.closePath();
  ink.clip();
  ink.globalAlpha = opacity;
  ink.fillStyle = wash;
  ink.fillRect(0, top, width, height - top);

  ink.strokeStyle = color;
  for (const [x, y] of points) {
    const length = rise * (.02 + randomInk() * .115);
    ink.globalAlpha = opacity * (.02 + randomInk() * .14);
    ink.lineWidth = .4 + randomInk() * 2;
    ink.beginPath();
    ink.moveTo(x, y + rise * randomInk() * .07);
    ink.quadraticCurveTo(x - length * .14, y + length * .45, x - length * .6, y + length);
    ink.stroke();
  }
  ink.restore();
}
function resize() {
  width = card.clientWidth;
  height = card.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2);

  for (const [canvas, context] of [[ornaments, ink], [fireworks, sparks]]) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  drawOrnaments();
  if (motion.matches) drawStillBursts();
}

function drawStillBursts() {
  sparks.clearRect(0, 0, width, height);
  for (const [x, y, radius] of stillBursts) {
    rosette(sparks, width * x, height * y, radius, 20, .95, .18);
  }
}

function burst(x, y, color, power) {
  const count = 48;
  for (let index = 0; index < count; index += 1) {
    const angle = index / count * Math.PI * 2 + random(-.045, .045);
    const speed = random(44, 158) * power;
    particles.push({
      x, y, color,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: random(.65, 1.32),
      size: random(.8, 2)
    });
  }
}

function drawFrame(now) {
  const step = lastFrame ? Math.min((now - lastFrame) / 1000, .035) : 0;
  lastFrame = now;
  sparks.clearRect(0, 0, width, height);
  particles = particles.filter(particle => particle.age < particle.life);

  for (const particle of particles) {
    const previousX = particle.x;
    const previousY = particle.y;
    particle.age += step;
    particle.x += particle.vx * step;
    particle.y += particle.vy * step;
    particle.vx *= Math.exp(-1.35 * step);
    particle.vy = particle.vy * Math.exp(-1.35 * step) + 57 * step;

    sparks.globalAlpha = Math.max(0, 1 - particle.age / particle.life);
    sparks.strokeStyle = particle.color;
    sparks.fillStyle = particle.color;
    sparks.lineWidth = particle.size;
    sparks.beginPath();
    sparks.moveTo(previousX - particle.vx * .027, previousY - particle.vy * .027);
    sparks.lineTo(particle.x, particle.y);
    sparks.stroke();
    diamond(sparks, particle.x, particle.y, particle.size);
  }

  sparks.globalAlpha = 1;
  animation = particles.length ? requestAnimationFrame(drawFrame) : 0;
  if (!animation) lastFrame = 0;
}

function stopShow() {
  clearTimeout(showTimer);
  cancelAnimationFrame(animation);
  particles = [];
  stillBursts = [];
  animation = 0;
  lastFrame = 0;
  sparks.clearRect(0, 0, width, height);
}

function playFireworks() {
  stopShow();
  const mobile = width < 560;
  const left = mobile ? .23 : .19;
  const right = 1 - left;
  const positions = [
    [left, .25], [right, .73], [right, .23],
    [left, .76], [right, .77], [left, .21]
  ];
  const radius = mobile ? 49 : 72;

  if (motion.matches) {
    stillBursts = [[left, .25, radius], [right, .73, radius]];
    drawStillBursts();
    return;
  }

  function fire(index) {
    const [x, y] = positions[index];
    burst(width * x, height * y, palette[index % palette.length], mobile ? .67 : 1.15);
    if (!animation) animation = requestAnimationFrame(drawFrame);
    if (index + 1 < positions.length) {
      showTimer = setTimeout(() => fire(index + 1), index % 2 === 0 ? 280 : 580);
    }
  }

  fire(0);
}

if (ink && sparks) {
  resize();
  new ResizeObserver(resize).observe(card);
  motion.addEventListener("change", playFireworks);
  playFireworks();
}

const snow = document.getElementById("snow");
const snowToggle = document.getElementById("snow-toggle");
const flakes = document.createDocumentFragment();

for (let index = 0; index < 40; index += 1) {
  const flake = document.createElement("span");
  const duration = random(9, 19);
  flake.style.setProperty("--left", `${random(0, 100)}%`);
  flake.style.setProperty("--rest-top", `${random(0, 100)}%`);
  flake.style.setProperty("--size", `${random(2, 6)}px`);
  flake.style.setProperty("--drift", `${random(-48, 48)}px`);
  flake.style.setProperty("--duration", `${duration}s`);
  flake.style.setProperty("--delay", `${random(-duration, 0)}s`);
  flakes.append(flake);
}

snow.append(flakes);
snowToggle.addEventListener("change", () => {
  snow.hidden = !snowToggle.checked;
});
snowToggle.closest("label").hidden = false;

const wishStorageKey = "new-year-card.wishes";
const wishForm = document.getElementById("wish-form");
const wishInput = document.getElementById("wish-text");
const wishList = document.getElementById("wish-list");
const wishEmpty = document.getElementById("wish-empty");
const wishStatus = document.getElementById("wish-status");

function readWishes() {
  const saved = JSON.parse(localStorage.getItem(wishStorageKey));
  return Array.isArray(saved) ? saved.filter(wish => typeof wish === "string") : [];
}

function makeWishNote(wish) {
  const note = document.createElement("li");
  note.textContent = wish;
  return note;
}

function showWishList() {
  wishEmpty.hidden = true;
  wishList.hidden = false;
}

let wishes = [];
try {
  wishes = readWishes();
} catch {
  // 浏览器禁用存储时，仍可在当前页面贴祝福。
}

if (wishes.length) {
  wishList.append(...wishes.map(makeWishNote));
  showWishList();
}

wishInput.addEventListener("input", () => {
  wishInput.setCustomValidity("");
  wishStatus.textContent = "";
});

wishForm.addEventListener("submit", event => {
  event.preventDefault();
  const wish = wishInput.value.trim();

  if (!wish) {
    wishInput.setCustomValidity("请写一句祝福。");
    wishInput.reportValidity();
    return;
  }

  wishes.unshift(wish);
  wishList.prepend(makeWishNote(wish));
  showWishList();

  try {
    localStorage.setItem(wishStorageKey, JSON.stringify(wishes));
    wishStatus.textContent = "祝福已贴上。";
  } catch {
    wishStatus.textContent = "祝福已贴上，刷新页面后将消失。";
  }

  wishForm.reset();
  wishInput.focus();
});
