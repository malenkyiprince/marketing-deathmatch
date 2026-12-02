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
