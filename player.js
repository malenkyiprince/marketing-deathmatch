const audio = document.querySelector("#recording");
const player = document.querySelector("#player");
const playButton = document.querySelector("#play");
const position = document.querySelector("#position");
const time = document.querySelector("#time");
const filename = document.querySelector("#filename");
const status = document.querySelector("#status");

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

function updateTime() {
  position.value = audio.currentTime;
  time.textContent = formatTime(audio.currentTime) + " / " +
    (Number.isFinite(audio.duration) ? formatTime(audio.duration) : "—:—");
}

function updateButton() {
  playButton.firstElementChild.textContent = audio.paused ? "▶" : "Ⅱ";
  playButton.setAttribute("aria-label", audio.paused ? "Відтворити" : "Призупинити");
}

audio.addEventListener("loadedmetadata", () => {
  if (Number.isFinite(audio.duration)) {
    position.max = audio.duration;
    position.disabled = false;
  }
  filename.textContent = new URL(audio.currentSrc).pathname.split("/").pop();
  updateTime();
});
audio.addEventListener("timeupdate", updateTime);
audio.addEventListener("play", updateButton);
audio.addEventListener("pause", updateButton);
audio.addEventListener("ended", updateButton);
position.addEventListener("input", () => { audio.currentTime = Number(position.value); });
playButton.addEventListener("click", async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }
  try {
    await audio.play();
    status.hidden = true;
  } catch {
    status.textContent = "Не вдалося відтворити запис.";
    status.hidden = false;
  }
});

audio.hidden = true;
player.hidden = false;

const music = document.querySelector("#background-music");
const musicToggle = document.querySelector("#music-toggle");
const musicState = document.querySelector("#music-state");

function setMusicVolume() {
  music.volume = audio.paused ? 0.42 : 0.08;
}

function showMusicState() {
  musicToggle.setAttribute("aria-pressed", String(!music.paused));
  musicState.textContent = music.paused ? "вимк." : "увімк.";
}

audio.addEventListener("play", setMusicVolume);
audio.addEventListener("pause", setMusicVolume);
audio.addEventListener("ended", setMusicVolume);
music.addEventListener("play", showMusicState);
music.addEventListener("pause", showMusicState);
musicToggle.addEventListener("click", async () => {
  if (!music.paused) {
    music.pause();
    return;
  }
  setMusicVolume();
  try {
    await music.play();
    showMusicState();
  } catch {
    musicState.textContent = "недоступна";
  }
});
musicToggle.hidden = false;

for (const [index, egg] of [...document.querySelectorAll("[data-easter-egg]")].entries()) {
  const message = egg.querySelector(".easter-egg-message");
  message.id = "hidden-message-" + (index + 1);
  document.body.append(message);
  egg.setAttribute("aria-controls", message.id);
  let timer;

  function close() {
    clearTimeout(timer);
    timer = undefined;
    egg.setAttribute("aria-expanded", "false");
    message.setAttribute("aria-hidden", "true");
  }

  function reveal() {
    const anchor = egg.getBoundingClientRect();
    const inset = 12;
    const gap = 6;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    message.setAttribute("aria-hidden", "false");
    const { width, height } = message.getBoundingClientRect();
    const below = anchor.bottom + gap;
    const above = anchor.top - gap - height;
    const preferredY = below + height <= viewportHeight - inset ? below : above;
    const x = Math.max(inset, Math.min(anchor.left, viewportWidth - width - inset));
    const y = Math.max(inset, Math.min(preferredY, viewportHeight - height - inset));
    message.style.left = x + "px";
    message.style.top = y + "px";
    egg.setAttribute("aria-expanded", "true");
  }

  function schedule() {
    if (timer !== undefined || egg.getAttribute("aria-expanded") === "true") return;
    timer = setTimeout(() => {
      timer = undefined;
      reveal();
    }, 1500);
  }

  egg.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") schedule();
  });
  egg.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") close();
  });
  egg.addEventListener("click", (event) => {
    if (egg.classList.contains("brand-mark") || event.pointerType === "touch" ||
        window.matchMedia("(hover: none)").matches) schedule();
  });
  egg.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      schedule();
    }
  });
  egg.addEventListener("blur", close);
  window.addEventListener("scroll", close, { passive: true });
  window.addEventListener("resize", close);
  document.addEventListener("pointerdown", (event) => {
    if (!egg.contains(event.target)) close();
  });
}
