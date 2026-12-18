/* ============ Picnic invitation ============ */

const SECRET_CODE = "1023";

/* ---- Your songs: put the files in a /songs folder and edit this list ---- */
const playlist = [
  { title: "Song 1", src: "songs/song1.mp3" },
  { title: "Song 2", src: "songs/song2.mp3" },
  { title: "Song 3", src: "songs/song3.mp3" },
];

/* ---- What happens when you click the picnic items (to be filled in later) ---- */
const actions = {
  controller() { /* TODO: controller action */ },
  letter()     { /* TODO: letter action */ },
  camera()     { /* TODO: camera action */ },
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- twinkling stars (gold + purple) ---------- */
function makeStars(container, count) {
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "star" + (i % 3 === 0 ? " purple" : "");
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.setProperty("--d", 2 + Math.random() * 4 + "s");
    s.style.animationDelay = -Math.random() * 4 + "s";
    container.appendChild(s);
  }
}

/* ---------- ambient sky (stars + glowing orbs) ---------- */
(function buildSky() {
  const sky = $("#sky");
  makeStars(sky, 55);
  for (let i = 0; i < 14; i++) {
    const f = document.createElement("span");
    f.className = "firefly" + (i % 2 ? " lilac" : "");
    f.style.left = Math.random() * 100 + "%";
    f.style.top = 30 + Math.random() * 70 + "%";
    f.style.setProperty("--x", (Math.random() - 0.5) * 160 + "px");
    f.style.setProperty("--y", -40 - Math.random() * 120 + "px");
    f.style.setProperty("--d", 9 + Math.random() * 10 + "s");
    f.style.animationDelay = -Math.random() * 8 + "s, " + -Math.random() * 2 + "s";
    sky.appendChild(f);
  }
})();

/* ---------- flowers (daisy, aster, hibiscus) ---------- */
(function buildFlowers() {
  const petals = (n, rx, ry, cy, fill, stroke) =>
    Array.from({ length: n }, (_, i) =>
      `<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" transform="rotate(${(360 / n) * i} 100 100)"/>`
    ).join("");

  const flowers = {
    daisy: `<svg viewBox="0 0 200 200">${petals(16, 12, 40, 52, "#fffdf6", "#d9d2bd")}
      <circle cx="100" cy="100" r="26" fill="#f2b81c"/><circle cx="100" cy="100" r="26" fill="none" stroke="#c98c0c" stroke-width="3" stroke-dasharray="2 5"/></svg>`,
    aster: `<svg viewBox="0 0 200 200">${petals(22, 6, 44, 50, "#a9a7ee", "#7f7bd0")}
      <circle cx="100" cy="100" r="20" fill="#f6c640"/><circle cx="100" cy="100" r="20" fill="none" stroke="#c98c0c" stroke-width="3" stroke-dasharray="2 4"/></svg>`,
    hibiscus: `<svg viewBox="0 0 200 200">${Array.from({ length: 5 }, (_, i) =>
        `<path d="M100 100C60 80 50 30 100 14C150 30 140 80 100 100Z" fill="#f6e08a" stroke="#d3b95a" stroke-width="2" transform="rotate(${72 * i} 100 100)"/>`
      ).join("")}
      <circle cx="100" cy="100" r="20" fill="#b3202a"/><path d="M100 100L100 52" stroke="#e9c25a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="100" cy="50" r="6" fill="#f6c640"/></svg>`,
  };
  $$("[data-flower]").forEach((el) => (el.innerHTML = flowers[el.dataset.flower]));
})();

/* ---------- music box (hideable, like a phone music widget) ---------- */
const audio = new Audio();
audio.preload = "auto";
let trackIndex = 0;
const player = $("#player");
const vinyl = $("#vinyl");
const miniVinyl = $("#miniVinyl");
const tonearm = $("#tonearm");
const playBtn = $("#playBtn");
const trackTitle = $("#trackTitle");

function loadTrack(i) {
  trackIndex = (i + playlist.length) % playlist.length;
  audio.src = playlist[trackIndex].src;
  trackTitle.textContent = "♪ " + playlist[trackIndex].title;
}
function setPlaying(on) {
  vinyl.classList.toggle("playing", on);
  miniVinyl.classList.toggle("playing", on);
  tonearm.classList.toggle("on", on);
  playBtn.textContent = on ? "⏸" : "▶";
}
function play() {
  const p = audio.play();
  if (p && p.catch) p.catch(() => setPlaying(false));
}
function toggle() { audio.paused ? play() : audio.pause(); }

audio.addEventListener("play", () => setPlaying(true));
audio.addEventListener("pause", () => setPlaying(false));
audio.addEventListener("ended", () => { loadTrack(trackIndex + 1); play(); });
audio.addEventListener("error", () => setPlaying(false)); // e.g. song file not added yet

$("#vinylBtn").addEventListener("click", toggle);
playBtn.addEventListener("click", toggle);
$("#nextBtn").addEventListener("click", () => { loadTrack(trackIndex + 1); play(); });
$("#prevBtn").addEventListener("click", () => { loadTrack(trackIndex - 1); play(); });
loadTrack(0);

/* hide / show the player (music keeps playing while it is hidden) */
let autoHideTimer = null;
const isPhone = () => window.matchMedia("(max-width: 700px)").matches;
function hidePlayer() { clearTimeout(autoHideTimer); player.classList.add("collapsed"); }
function showPlayer() { clearTimeout(autoHideTimer); player.classList.remove("collapsed"); }
$("#hideBtn").addEventListener("click", hidePlayer);
$("#miniBtn").addEventListener("click", showPlayer);
$("#playerCard").addEventListener("pointerdown", () => clearTimeout(autoHideTimer));

/* ---------- open the card ---------- */
const book = $("#book");
const cover = $("#cover");
let opened = false;

cover.addEventListener("click", () => {
  if (opened) return;
  opened = true;
  cover.classList.add("opened");
  book.classList.add("open");
  play(); // starts the first song (must run inside the click for autoplay rules)
  setTimeout(() => {
    player.classList.add("pop"); // the vinyl pops out on the side
    // on phones, tuck it away by itself after a few seconds so it doesn't cover the card
    if (isPhone()) autoHideTimer = setTimeout(hidePlayer, 5000);
  }, 900);
});

/* ---------- views: invite / lock / no ---------- */
function showView(id) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === id));
}
$("#btnYes").addEventListener("click", () => {
  showView("viewLock");
  setTimeout(() => digits[0].focus(), 300);
});
$("#btnNo").addEventListener("click", () => {
  const img = $("#angryGif");
  const wrap = $(".angry-wrap");
  // use the gif only if it actually loads, otherwise the animated face shows
  wrap.classList.remove("has-gif");
  const test = new Image();
  test.onload = () => wrap.classList.add("has-gif");
  test.src = img.getAttribute("src");
  showView("viewNo");
});
$("#btnBack").addEventListener("click", () => showView("viewInvite"));

/* ---------- lock code ---------- */
const codeBox = $("#code");
const digits = $$("input", codeBox);
const errorEl = $("#codeError");
let unlocking = false;

digits.forEach((inp, i) => {
  inp.addEventListener("input", () => {
    inp.value = inp.value.replace(/\D/g, "").slice(-1);
    errorEl.textContent = "";
    if (inp.value && i < digits.length - 1) digits[i + 1].focus();
    if (digits.every((d) => d.value)) checkCode();
  });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !inp.value && i > 0) digits[i - 1].focus();
    if (e.key === "Enter") checkCode();
  });
  inp.addEventListener("paste", (e) => {
    e.preventDefault();
    const text = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 4);
    text.split("").forEach((c, k) => (digits[k].value = c));
    if (text.length === 4) checkCode();
  });
});
$("#btnUnlock").addEventListener("click", checkCode);

function checkCode() {
  if (unlocking) return;
  const value = digits.map((d) => d.value).join("");
  if (value.length < 4) { errorEl.textContent = "Kulang pa ang code…"; return; }
  if (value === SECRET_CODE) {
    unlocking = true;
    digits.forEach((d) => d.blur());
    openMagicDoor();
  } else {
    errorEl.textContent = "Hindi pa yan… try again 💭";
    codeBox.classList.remove("shake");
    void codeBox.offsetWidth;
    codeBox.classList.add("shake");
    digits.forEach((d) => (d.value = ""));
    digits[0].focus();
  }
}

/* ---------- magical door → picnic scene ---------- */
let doorSparksBuilt = false;
function openMagicDoor() {
  const overlay = $("#doorOverlay");
  if (!doorSparksBuilt) { makeStars($("#doorSky"), 40); doorSparksBuilt = true; }

  overlay.classList.add("show");
  setTimeout(() => overlay.classList.add("open"), 1000);   // keyhole flares, door swings open
  setTimeout(() => overlay.classList.add("enter"), 3000);  // we walk into the light
  setTimeout(() => {
    $("#scene").classList.add("show");
    $("#intro").classList.add("gone");
    overlay.classList.add("out");
  }, 4500);
  setTimeout(() => overlay.classList.remove("show", "open", "enter", "out"), 5600);
}

/* ---------- clickable picnic items ---------- */
function sparkles(x, y) {
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.textContent = ["✦", "✧", "❀", "♡"][i % 4];
    s.style.left = x + "px";
    s.style.top = y + "px";
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
    s.style.setProperty("--dx", Math.cos(a) * d + "px");
    s.style.setProperty("--dy", Math.sin(a) * d + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 950);
  }
}

$$(".sticker").forEach((el) => {
  el.addEventListener("click", (e) => {
    const name = el.dataset.item;
    el.classList.remove("clicked");
    void el.offsetWidth;
    el.classList.add("clicked");
    setTimeout(() => el.classList.remove("clicked"), 1000);

    if (name === "camera") {
      const f = $("#flash");
      f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
    }
    const r = el.getBoundingClientRect();
    sparkles(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);

    if (typeof actions[name] === "function") actions[name]();
  });
});