/* =========================================================
   SETTINGS — edit these
   ========================================================= */

// Add your songs here later. Put the files in /assets/ and list them:
// { title: "Song name", src: "assets/song1.mp3" }
const SONGS = [
  // { title: "First song", src: "assets/song1.mp3" },
  // { title: "Second song", src: "assets/song2.mp3" },
];

const SECRET_CODE = "1023";

// What happens when she taps each picnic item. Fill these in later.
const ACTIONS = {
  controller() { console.log("controller clicked"); },
  letter()     { console.log("letter clicked"); },
  camera()     { console.log("camera clicked"); },
};

/* =========================================================
   Helpers
   ========================================================= */
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);

/* ---------- Morning ambience: dust motes in the sunlight ---------- */
(function makeMotes() {
  const box = $("sparkles");
  for (let i = 0; i < 40; i++) {
    const m = document.createElement("div");
    m.className = "mote";
    const size = rand(3, 9);
    m.style.cssText =
      `left:${rand(0, 100)}%;top:${rand(20, 100)}%;width:${size}px;height:${size}px;` +
      `--d:${rand(12, 24)}s;--delay:${rand(0, 8)}s`;
    box.appendChild(m);
  }
})();

/* ---------- Foreground grass blades (intro backdrop) ---------- */
(function makeBlades() {
  const svg = $("blades");
  const NS = "http://www.w3.org/2000/svg";
  const layers = [
    { count: 140, min: 40,  max: 110, colors: ["#7a9a55", "#86a360", "#6f8f4c"], blur: 1.2 },
    { count: 160, min: 60,  max: 150, colors: ["#5d7d3b", "#678a40", "#4f6f33"], blur: 0 },
  ];
  layers.forEach((L) => {
    const g = document.createElementNS(NS, "g");
    if (L.blur) g.setAttribute("style", `filter: blur(${L.blur}px)`);
    for (let i = 0; i < L.count; i++) {
      const x = (i / L.count) * 1460 - 10 + rand(-5, 5);
      const h = rand(L.min, L.max);
      const bend = rand(-18, 18);
      const w = rand(4, 8);
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d",
        `M${x} 200 Q${x + bend * 0.2} ${200 - h * 0.6} ${x + bend} ${200 - h} ` +
        `Q${x + w + bend * 0.3} ${200 - h * 0.5} ${x + w} 200 Z`);
      p.setAttribute("fill", L.colors[Math.floor(rand(0, L.colors.length))]);
      g.appendChild(p);
    }
    svg.appendChild(g);
  });
})();

/* =========================================================
   Music box
   ========================================================= */
const player = $("player");
const musicbox = $("musicbox");
const nowPlaying = $("now-playing");
const btnPlay = $("btn-play");
let songIndex = 0;

function loadSong(i) {
  if (!SONGS.length) { nowPlaying.textContent = "♪ songs coming soon"; return; }
  songIndex = (i + SONGS.length) % SONGS.length;
  player.src = SONGS[songIndex].src;
  nowPlaying.textContent = "♪ " + SONGS[songIndex].title;
}

function setPlaying(on) {
  musicbox.classList.toggle("playing", on);
  btnPlay.textContent = on ? "⏸" : "▶";
}

function play() {
  if (!SONGS.length) return;
  player.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
}
function pause() { player.pause(); setPlaying(false); }
function toggle() {
  if (!SONGS.length) { setPlaying(!musicbox.classList.contains("playing")); return; }
  player.paused ? play() : pause();
}

function next() { loadSong(songIndex + 1); play(); }
function prev() { loadSong(songIndex - 1); play(); }

player.addEventListener("ended", next);
btnPlay.addEventListener("click", toggle);
$("btn-next").addEventListener("click", next);
$("btn-prev").addEventListener("click", prev);
$("vinyl").addEventListener("click", toggle);
$("vinyl").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
});

function revealMusicBox() {
  musicbox.classList.add("show");
  loadSong(0);
  // Opening the card is a user click, so browsers allow autoplay here.
  play();
  // If there are no songs yet, still let the vinyl spin.
  if (!SONGS.length) setPlaying(true);
}

/* =========================================================
   Card
   ========================================================= */
const card = $("card");
let opened = false;

function openCard() {
  if (opened) return;
  opened = true;
  card.classList.add("open");
  setTimeout(revealMusicBox, 800);
}
$("leaf").addEventListener("click", openCard);

/* ---------- Yes / No ---------- */
$("btn-yes").addEventListener("click", () => {
  $("panel-ask").classList.add("hidden");
  $("panel-lock").classList.remove("hidden");
});

const noModal = $("no-modal");
const gif = $("angry-gif");
gif.addEventListener("error", () => {
  gif.classList.add("hidden");
  $("angry-fallback").classList.remove("hidden");
});
$("btn-no").addEventListener("click", () => noModal.classList.remove("hidden"));
$("btn-retry").addEventListener("click", () => noModal.classList.add("hidden"));

/* =========================================================
   Lock code
   ========================================================= */
const digits = [0, 0, 0, 0];

document.querySelectorAll(".wheel").forEach((w) => {
  const i = Number(w.dataset.i);
  const span = w.querySelector("span");
  const set = (d) => { digits[i] = (d + 10) % 10; span.textContent = digits[i]; };
  w.querySelector(".up").addEventListener("click", () => set(digits[i] + 1));
  w.querySelector(".down").addEventListener("click", () => set(digits[i] - 1));
});

const wheelsBox = $("wheels");
const lockMsg = $("lock-msg");

$("btn-unlock").addEventListener("click", () => {
  if (digits.join("") === SECRET_CODE) {
    wheelsBox.classList.add("good");
    lockMsg.textContent = "Click. The box opens…";
    setTimeout(showPicnic, 1100);
  } else {
    wheelsBox.classList.remove("shake");
    void wheelsBox.offsetWidth; // restart animation
    wheelsBox.classList.add("shake");
    lockMsg.textContent = "Hmm, that's not it. Read the clue again.";
  }
});

/* =========================================================
   Picnic scene
   ========================================================= */
function showPicnic() {
  document.body.classList.add("picnic-mode");
  $("scene-card").classList.remove("active");
  setTimeout(() => {
    $("scene-picnic").classList.add("active");
    setTimeout(() => $("stage").classList.add("ready"), 1500);
  }, 800);
}

// Petals scatter when an item is tapped
function petalBurst(el) {
  const stage = $("stage");
  const s = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const cx = r.left - s.left + r.width / 2;
  const cy = r.top - s.top + r.height / 2;
  const colors = ["#e8b8b0", "#f3e6c8", "#e7c76a", "#c98e84", "#fff8e6"];
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    const angle = (Math.PI * 2 * i) / 14 + rand(-0.2, 0.2);
    const dist = rand(70, 140);
    p.style.left = cx + "px";
    p.style.top = cy + "px";
    p.style.setProperty("--x", Math.cos(angle) * dist + "px");
    p.style.setProperty("--y", Math.sin(angle) * dist + 30 + "px"); // petals drift down
    p.style.setProperty("--s", rand(9, 15) + "px");
    p.style.setProperty("--rot", rand(-300, 300) + "deg");
    p.style.setProperty("--c", colors[i % colors.length]);
    stage.appendChild(p);
    setTimeout(() => p.remove(), 1150);
  }
}

document.querySelectorAll(".hotspot").forEach((el) => {
  el.addEventListener("click", () => {
    el.classList.remove("clicked");
    void el.offsetWidth;
    el.classList.add("clicked");
    petalBurst(el);
    const fn = ACTIONS[el.dataset.item];
    if (fn) setTimeout(fn, 500);
  });
  el.addEventListener("animationend", (e) => {
    if (e.animationName === "wiggle") el.classList.remove("clicked");
  });
});