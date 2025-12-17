const fileInput = document.getElementById("fileInput");
const audio = document.getElementById("audio");
const songList = document.getElementById("songList");
const nowPlaying = document.getElementById("nowPlaying");
const listenTimeEl = document.getElementById("listenTime");

const progress = document.getElementById("progress");
const volume = document.getElementById("volume");
const playBtn = document.getElementById("playBtn");
const modeBtn = document.getElementById("modeBtn");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");

const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");

canvas.width = 200;
canvas.height = 200;

let audioCtx, analyser, source;
let uiAudioCtx; // ⭐ UI sounds
let songs = [];
let currentIndex = 0;
let playMode = 0;
let listeningTime = 0;

/* ============================
   🔊 UI HOVER SOUND SYSTEM
============================ */
function playHoverSound(freq = 600, duration = 0.03, volume = 0.02) {
  if (!uiAudioCtx) uiAudioCtx = new AudioContext();

  const osc = uiAudioCtx.createOscillator();
  const gain = uiAudioCtx.createGain();

  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.value = volume;

  osc.connect(gain);
  gain.connect(uiAudioCtx.destination);

  osc.start();
  osc.stop(uiAudioCtx.currentTime + duration);
}

/* Attach hover sounds */
function attachHoverSounds() {
  document.querySelectorAll(".card").forEach(el => {
    el.addEventListener("mouseenter", () =>
      playHoverSound(400, 0.05, 0.025)
    );
  });

  document.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("mouseenter", () =>
      playHoverSound(800, 0.02, 0.03)
    );
  });

  document.querySelectorAll(".queue-card li").forEach(li => {
    li.addEventListener("mouseenter", () =>
      playHoverSound(1000, 0.015, 0.02)
    );
  });
}

/* ============================
   🎵 MUSIC PLAYER LOGIC
============================ */

fileInput.addEventListener("change", () => {
  songs = [...songs, ...Array.from(fileInput.files)];
  renderQueue();
  attachHoverSounds(); // reattach for new queue items
});

function setupVisualizer() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    source = audioCtx.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
  }
  drawVisualizer();
}

function drawVisualizer() {
  requestAnimationFrame(drawVisualizer);
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barWidth = canvas.width / data.length;
  data.forEach((v, i) => {
    ctx.fillStyle = "rgba(220,190,255,0.9)";
    ctx.shadowColor = "#cbb7ff";
    ctx.shadowBlur = 12;
    ctx.fillRect(i * barWidth, canvas.height - v, barWidth - 2, v);
  });
}

function renderQueue() {
  songList.innerHTML = "";
  songs.forEach((song, i) => {
    const li = document.createElement("li");
    li.textContent = song.name;
    li.onclick = () => playSong(i);
    songList.appendChild(li);
  });
}

function playSong(i) {
  currentIndex = i;
  audio.src = URL.createObjectURL(songs[i]);
  audio.play();
  playBtn.textContent = "⏸";
  nowPlaying.textContent = "Playing: " + songs[i].name;
  setupVisualizer();
}

function playPause() {
  audio.paused ? audio.play() : audio.pause();
  playBtn.textContent = audio.paused ? "▶" : "⏸";
}

function nextSong() {
  playSong((currentIndex + 1) % songs.length);
}

function prevSong() {
  playSong((currentIndex - 1 + songs.length) % songs.length);
}

function toggleMode() {
  playMode = (playMode + 1) % 3;
  modeBtn.textContent = ["🔁", "🔂", "🔀"][playMode];
}

audio.addEventListener("ended", () => {
  playMode === 1 ? playSong(currentIndex) : nextSong();
});

audio.addEventListener("timeupdate", () => {
  progress.value = (audio.currentTime / audio.duration) * 100 || 0;
  currentTimeEl.textContent = format(audio.currentTime);
  durationEl.textContent = format(audio.duration);
});

progress.addEventListener("input", () => {
  audio.currentTime = (progress.value / 100) * audio.duration;
});

volume.addEventListener("input", () => audio.volume = volume.value);

setInterval(() => {
  if (!audio.paused) listenTimeEl.textContent = ++listeningTime;
}, 1000);

function format(t) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

/* INIT */
attachHoverSounds();
