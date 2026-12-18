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

/* ---------- Magical background ---------- */
(function makeSparkles() {
  const box = $("sparkles");
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("div");
    s.className = "spark";
    const size = Math.random() * 3 + 1;
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;--d:${3 + Math.random() * 4}s;--delay:${Math.random() * 5}s`;
    box.appendChild(s);
  }
  for (let i = 0; i < 14; i++) {
    const f = document.createElement("div");
    f.className = "spark firefly";
    f.style.cssText = `left:${Math.random() * 100}%;top:${40 + Math.random() * 60}%;width:6px;height:6px;--d:${10 + Math.random() * 10}s;--delay:${Math.random() * 6}s`;
    box.appendChild(f);
  }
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
function toggle() { player.paused ? play() : pause(); }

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
  // If there are no songs yet, still let the vinyl spin for the vibe.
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
  setTimeout(revealMusicBox, 700);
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
const wheelEls = document.querySelectorAll(".wheel");

wheelEls.forEach((w) => {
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
    lockMsg.textContent = "Click! The box opens…";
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
    setTimeout(() => $("stage").classList.add("ready"), 1300);
  }, 700);
}

function sparkleBurst(el) {
  const stage = $("stage");
  const s = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const cx = r.left - s.left + r.width / 2;
  const cy = r.top - s.top + r.height / 2;
  const icons = ["✦", "✧", "✿", "❀", "♡"];
  for (let i = 0; i < 12; i++) {
    const b = document.createElement("span");
    b.className = "burst";
    b.textContent = icons[i % icons.length];
    const angle = (Math.PI * 2 * i) / 12;
    const dist = 70 + Math.random() * 60;
    b.style.left = cx + "px";
    b.style.top = cy + "px";
    b.style.setProperty("--x", Math.cos(angle) * dist + "px");
    b.style.setProperty("--y", Math.sin(angle) * dist + "px");
    b.style.color = i % 2 ? "#f6d58a" : "#f3b8c9";
    stage.appendChild(b);
    setTimeout(() => b.remove(), 950);
  }
}

document.querySelectorAll(".hotspot").forEach((el) => {
  el.addEventListener("click", () => {
    el.classList.remove("clicked");
    void el.offsetWidth;
    el.classList.add("clicked");
    sparkleBurst(el);
    const fn = ACTIONS[el.dataset.item];
    if (fn) setTimeout(fn, 500);
  });
  el.addEventListener("animationend", (e) => {
    if (e.animationName === "wiggle") el.classList.remove("clicked");
  });
});