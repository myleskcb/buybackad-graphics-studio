import { everydayFilm } from "./catalog.js";
import { grades, aspects, shortlist } from "./director.js";
import { reviews as editions, preferences } from "./ratings.js";
import { pairs } from "./pairs.js";
import { TRACKS } from "../tracks.js";

const $ = (id) => document.getElementById(id);
const cards = new Map();
const filters = Array.from(document.querySelectorAll("[data-filter]"));
const title = (value) => value[0].toUpperCase() + value.slice(1);
const product = (item) =>
  ({ mac: "MacBook", ipad: "iPad", macdesk: "Mac desktop" })[item.recipe.subject] || "iPhone";
const sets = [...document.querySelectorAll("[data-set]")];
const collection = (item) => item.set || "everyday";
let set = "",
  filter = "all",
  visible = [],
  playing,
  queue = [];
const ratings = preferences(refresh, (text, mode) => {
  $("sync").textContent = text;
  $("sync").dataset.mode = mode;
  $("signin").hidden = !["auth", "guest", "retry"].includes(mode);
  $("signin").textContent =
    mode === "retry" ? "Retry" : mode === "auth" ? "Sign in again" : "Sign in to sync";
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
  if (scroll || c.card.getBoundingClientRect().bottom > innerHeight)
    c.card.scrollIntoView({ block: "nearest" });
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

  const song = item.pair ? item : TRACKS.find((t) => t.id === item.music);
  const card = $("card").content.firstElementChild.cloneNode(true);
  const el = (selector) => card.querySelector(selector);
  const name = item.name || everydayFilm(recipe.key).name;
  const url =
    item.set === "cinema"
      ? "../assets/cinema48/" + item.pair
      : item.pair
        ? "../assets/offerup-ny27/" + item.pair
        : "../assets/everyday/" + pairs[id];
  const c = {
    name,
    card,
    url,
    media: el(".media"),
    video: el("video"),
    toggle: el(".toggle"),
    scrub: el(".scrub"),
  };
  cards.set(id, c);
  card.dataset.id = id;
  el("img").src = el(".photo").href = url + ".jpg";
  el(".movie").href = url + ".mp4";
  el("h2").textContent = name;
  el(".direction").textContent = item.design.toUpperCase() + " · " + item.direction;
  el(".product").textContent = product(item) + (recipe.stage_background ? " · Hailuo" : "") + " · 8s";
  if (item.set === "cinema") {
    el(".casting").hidden = false;
    el(".casting").textContent = item.cast;
  }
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
  $("shop").hidden = !ratings.shop || set === "cinema";
  const board = ratings.board;
  const match = (item) =>
    (!set || collection(item) === set) &&
    (!$("subject").value || product(item) === $("subject").value) &&
    (!$("family").value || item.direction === $("family").value);
  const grade = (item) => board.votes[item.id]?.grade || "unrated";
  const scope = editions.filter((item) => !set || collection(item) === set);
  const count = scope.filter((item) => grade(item) !== "unrated").length;
  document.querySelector("progress").max = scope.length;
  document.querySelector("progress").value = count;
  $("tally").textContent = count + " of " + scope.length + " rated";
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
function saveFilters() {
  const link = new URL(location.href);
  for (const [key, value] of [
    ["set", set],
    ["product", $("subject").value],
  ]) {
    if (value) link.searchParams.set(key, value);
    else link.searchParams.delete(key);
  }
  history.replaceState(null, "", link);
}
function selectSet(value, subject = "") {
  set = sets.some((b) => b.dataset.set === value) ? value : "";
  const group = editions.filter((item) => !set || collection(item) === set);
  for (const button of sets) {
    const id = button.dataset.set;
    button.setAttribute("aria-pressed", String(id === set));
    button.querySelector("span").textContent = editions.filter(
      (item) => !id || collection(item) === id,
    ).length;
  }
  $("scope").textContent =
    {
      "new-year":
        "The 16 original New Year designs. Rate a specific OfferUp cut in the mix to override its design rating.",
      holiday: "Eight dated holiday ads and 14 versions for recurring schedules.",
      mix: "The 16 dated ads and 11 recurring versions for December 25 through January 3, including standard styles.",
      cinema:
        "Rate 48 commercials in 3D. Open the details to rate the motion, music and effects separately. Your ratings shape the Cinema top three. They leave the original ads and OfferUp queue unchanged.",
      everyday: "The 48 Everyday designs used for your video maker suggestions.",
    }[set] || "";
  $("scope").hidden = !set;
  $("family").length = 1;
  for (const name of new Set(group.map((x) => x.direction))) $("family").add(new Option(name, name));
  $("family").hidden = $("family").length === 2;
  $("subject").value = "";
  for (const opt of $("subject").options)
    opt.disabled = !!opt.value && !group.some((item) => product(item) === opt.value);
  $("subject").hidden = new Set(group.map(product)).size < 2;
  if (subject && group.some((item) => product(item) === subject)) $("subject").value = subject;
  saveFilters();
}
for (const b of sets)
  b.onclick = () => {
    selectSet(b.dataset.set);
    choose("all");
  };
const params = new URL(location.href).searchParams;
selectSet(params.get("set"), params.get("product"));
for (const b of filters) b.onclick = () => choose(b.dataset.filter);
$("subject").onchange = () => {
  saveFilters();
  choose(filter);
};
$("family").onchange = () => choose(filter);
$("reset").onclick = () => {
  selectSet("");
  choose("all");
};
for (const item of editions) create(item);
