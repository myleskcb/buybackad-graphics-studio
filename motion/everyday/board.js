import { everydayFilm, families } from "./catalog.js";
import { grades, aspects, shortlist } from "./director.js";
import { editions, preferences } from "./ratings.js";
import { pairs } from "./pairs.js";
import { TRACKS } from "../tracks.js";

const $ = (id) => document.getElementById(id);
const cards = new Map();
const filters = Array.from(document.querySelectorAll("[data-filter]"));
const title = (value) => value[0].toUpperCase() + value.slice(1);
const product = (item) => ({ mac: "MacBook", ipad: "iPad" })[item.recipe.subject] || "iPhone";
let filter = "all",
  visible = [],
  playing,
  queue = [];
const ratings = preferences(refresh, (text, mode) => {
  $("sync").textContent = text;
  $("sync").dataset.mode = mode;
  $("signin").hidden = !["auth", "guest", "retry"].includes(mode);
  $("signin").textContent = mode === "retry" ? "Retry" : mode === "auth" ? "Sign in again" : "Sign in to sync";
  $("signin").onclick = mode === "retry" ? ratings.sync : ratings.signIn;
  $("sync").parentElement.toggleAttribute("data-guest", mode === "guest");
});

function playLabel() {
  $("play").disabled = !visible.length;
  $("play").textContent = playing
    ? "■ Stop"
    : visible.length === editions.length
      ? "▶ Play all"
      : "▶ Play " + visible.length;
}
function stop() {
  queue = [];
  if (playing) {
    const old = playing;
    playing = null;
    old.video.pause();
    old.card.classList.remove("watch");
    old.toggle.textContent = "▶ Play";
    old.media.setAttribute("aria-label", "Play " + old.name);
    old.scrub.style.transform = "scaleX(0)";
    old.video.removeAttribute("src");
    old.video.load();
  }
  playLabel();
}
function start(next, rest = [], scroll = false) {
  stop();
  const c = (playing = cards.get(next.id));
  queue = rest;
  if (scroll || c.card.getBoundingClientRect().bottom > innerHeight) c.card.scrollIntoView({ block: "nearest" });
  $("alert").hidden = true;
  c.video.src = c.url + ".mp4";
  c.video.muted = false;
  c.toggle.textContent = "Loading…";
  playLabel();
  c.video.play().catch((e) => {
    if (playing !== c || e.name === "AbortError") return;
    stop();
    $("alert").hidden = false;
    $("alert").textContent = "Couldn’t play " + c.name + ". Check your connection and press Play to retry.";
  });
}
$("play").onclick = () => (playing ? stop() : start(visible[0], visible.slice(1), true));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
function create(item) {
  const { id, recipe } = item;
  const film = everydayFilm(recipe.key);
  const song = TRACKS.find((t) => t.id === item.music);
  const card = $("card").content.firstElementChild.cloneNode(true);
  const el = (selector) => card.querySelector(selector);
  const name = film.name;
  const url = "../assets/everyday/" + pairs[id];
  const c = { name, card, url, media: el(".media"), video: el("video"), toggle: el(".toggle"), scrub: el(".scrub") };
  cards.set(id, c);
  card.dataset.id = id;
  el("img").src = el(".photo").href = url + ".jpg";
  el(".movie").href = url + ".mp4";
  el("h2").textContent = name;
  el(".direction").textContent = item.design.toUpperCase() + " · " + item.direction;
  el(".product").textContent = product(item) + (recipe.stage_background ? " · Hailuo" : "") + " · 8s";
  el(".song span").textContent = song.title;
  el(".song").title = song.title;
  el(".credit").textContent = (song.credit || song.title) + " · 8s edit";
  c.media.setAttribute("aria-label", "Play " + name);
  c.video.onplaying = () => {
    if (playing !== c) return c.video.pause();
    c.card.classList.add("watch");
    c.toggle.textContent = "Pause";
    c.media.setAttribute("aria-label", "Pause " + name);
  };
  c.video.onpause = () => {
    if (playing === c && !c.video.ended) {
      c.toggle.textContent = "Resume";
      c.media.setAttribute("aria-label", "Resume " + name);
    }
  };
  c.video.ontimeupdate = () => {
    if (playing === c) c.scrub.style.transform = "scaleX(" + c.video.currentTime / 8 + ")";
  };
  c.video.onended = () => {
    if (playing === c) queue.length ? start(queue[0], queue.slice(1), true) : stop();
  };
  c.media.onclick = c.toggle.onclick = () => {
    if (playing !== c) return start(item);
    if (c.video.paused) c.video.play().catch(stop);
    else c.video.pause();
  };
  el(".grades").setAttribute("aria-label", "Rate " + name);
  c.buttons = grades.map((g) => {
    const button = document.createElement("button");
    button.dataset.grade = g;
    button.textContent = title(g);
    button.setAttribute("aria-label", title(g) + " · " + name);
    button.onclick = () => {
      const v = ratings.board.votes[id]?.grade === g ? "" : g;
      const index = visible.indexOf(item);
      ratings.change(id, "grade", v);
      if (card.hidden)
        (cards.get(visible[Math.min(index, visible.length - 1)]?.id)?.buttons[0] || $("reset")).focus({
          preventScroll: true,
        });
    };
    el(".grades").append(button);
    return button;
  });
  c.selects = aspects.map((key) => {
    const label = document.createElement("label");
    label.textContent = key === "effects" ? "Sound effects" : title(key);
    const select = document.createElement("select");
    select.add(new Option("Unrated", ""));
    for (const g of grades) select.add(new Option(title(g), g));
    select.onchange = () => ratings.change(id, key, select.value);
    label.append(select);
    el(".axes").append(label);
    return select;
  });
  c.note = el("textarea");
  c.note.oninput = () => ratings.change(id, "note", c.note.value);
  $("grid").append(card);
}
function refresh() {
  const board = ratings.board;
  const match = (item) =>
    (!$("subject").value || product(item) === $("subject").value) &&
    (!$("family").value || item.direction === $("family").value);
  const grade = (item) => board.votes[item.id]?.grade || "unrated";
  const count = editions.filter((item) => grade(item) !== "unrated").length;
  document.querySelector("progress").value = count;
  $("tally").textContent = count + " of " + editions.length + " rated";
  for (const button of filters) {
    const f = button.dataset.filter;
    button.setAttribute("aria-pressed", String(f === filter));
    if (f !== "top")
      button.querySelector("span").textContent = editions.filter(
        (item) => match(item) && (f === "all" || grade(item) === f),
      ).length;
  }
  visible =
    filter === "top"
      ? shortlist(editions, board, { eligible: match }).winners.map((w) => w.item)
      : editions.filter((item) => match(item) && (filter === "all" || filter === grade(item)));
  for (const item of editions) {
    const c = cards.get(item.id);
    const vote = board.votes[item.id];
    const i = visible.indexOf(item);
    c.card.hidden = i < 0;
    c.card.style.order = i;
    c.buttons.forEach((b) => {
      b.disabled = !ratings.ready;
      b.setAttribute("aria-pressed", String(vote?.grade === b.dataset.grade));
    });
    c.selects.forEach((select, k) => {
      select.disabled = !ratings.ready;
      select.value = vote?.details[aspects[k]] || "";
    });
    c.note.disabled = !ratings.ready;
    if (c.note.value !== (vote?.note || "")) c.note.value = vote?.note || "";
  }
  if (playing?.card.hidden) {
    queue = queue.filter((item) => visible.includes(item));
    if (queue.length) start(queue[0], queue.slice(1), true);
    else stop();
  }
  $("empty").hidden = !!visible.length;
  playLabel();
}
function choose(value) {
  stop();
  filter = value;
  refresh();
  document.querySelector(".tools").scrollIntoView({ block: "nearest" });
}
for (const name of families) $("family").add(new Option(name, name));
for (const b of filters) b.onclick = () => choose(b.dataset.filter);
$("subject").onchange = $("family").onchange = () => choose(filter);
$("reset").onclick = () => {
  $("subject").value = $("family").value = "";
  choose("all");
};
for (const item of editions) create(item);
