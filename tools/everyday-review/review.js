const $ = (id) => document.getElementById(id);
$("release").textContent = items[0].release;
const reviewKey = storageKey + ".ipla." + items[0].release;
const label = (s) => s[0].toUpperCase() + s.slice(1);
const elements = new Map(),
  sections = new Map();
let state = blank(),
  playing,
  sequence = [],
  current = [];
function announce(message) {
  $("storage").textContent = message;
}
try {
  state = readBoard(JSON.parse(localStorage.getItem(reviewKey) || "null") || blank(), items);
  announce("Saved in this browser");
} catch {
  announce("Use Save ratings to keep a copy.");
}
function refreshProgress() {
  const count = items.filter((d) => state.votes[d.id]?.grade).length;
  document.querySelector("progress").value = count;
  $("tally").textContent = count + " of " + items.length + " rated";
}
function persist() {
  refreshProgress();
  try {
    localStorage.setItem(reviewKey, JSON.stringify(state));
    announce("Saved in this browser");
  } catch {
    announce("Browser storage unavailable. Save ratings to a file.");
  }
}
function vote(id) {
  return (state.votes[id] ??= { grade: "", details: {}, note: "" });
}
function stop() {
  sequence = [];
  if (playing) playing.pause();
  playing = null;
  $("play").textContent = "▶ Play selection";
}
function start(id, scroll) {
  const card = elements.get(id),
    video = card.querySelector("video");
  if (playing && playing !== video) playing.pause();
  if (scroll) card.scrollIntoView({ block: "center", behavior: "instant" });
  playing = video;
  video.play().catch((e) => {
    if (e.name !== "AbortError") {
      stop();
      announce("Playback paused. Use the play button on the ad.");
    }
  });
}
function advance() {
  if (sequence.length) start(sequence.shift(), true);
  else stop();
}
$("play").onclick = () => {
  if (playing && !playing.paused) return stop();
  sequence = current.map((x) => x.id);
  advance();
};
function rate(card, d) {
  const root = card.querySelector(".grade");
  function update() {
    for (const b of root.children) b.setAttribute("aria-pressed", state.votes[d.id]?.grade === b.dataset.grade);
  }
  for (const g of grades) {
    const b = document.createElement("button");
    b.textContent = label(g);
    b.dataset.grade = g;
    b.setAttribute("aria-label", label(g) + " · " + d.name);
    b.onclick = () => {
      const v = vote(d.id);
      v.grade = v.grade === g ? "" : g;
      update();
      persist();
      if ($("filter").value) show();
    };
    root.append(b);
  }
  for (const a of aspects) {
    const l = document.createElement("label");
    l.textContent = label(a);
    const select = document.createElement("select");
    select.add(new Option("No rating", ""));
    for (const g of grades) select.add(new Option(label(g), g));
    select.value = state.votes[d.id]?.details[a] || "";
    select.onchange = () => {
      vote(d.id).details[a] = select.value;
      persist();
    };
    l.append(select);
    card.querySelector(".axes").append(l);
  }
  const comment = card.querySelector("textarea");
  comment.value = state.votes[d.id]?.note || "";
  comment.oninput = () => {
    vote(d.id).note = comment.value;
    persist();
  };
  update();
}

function create(d) {
  const card = $("card").content.firstElementChild.cloneNode(true);
  const get = (s) => card.querySelector(s);
  const url = "media/" + d.file;
  get("video").poster = get(".photo").href = url + ".jpg";
  get("video").src = get(".movie").href = url + ".mp4";
  get(".index").textContent = d.id + "  /  " + d.take;
  get(".subject").textContent = d.subject + " · 8s" + (d.live ? " · Hailuo" : "");
  get("h3").textContent = d.name;
  get(".track").textContent = "♫  " + d.title + "  ·  " + d.sounds.slice(0, 2).join(" + ");
  get(".cue").textContent =
    "3D turn   " +
    d.yaw.join("° → ") +
    "°.    " +
    d.cues.map((t, i) => t.toFixed(2) + "s " + d.sounds[i]).join("  /  ") +
    (d.scene ? "  /  " + d.scene.t.toFixed(2) + "s " + d.scene.kind : "");
  get(".credit").textContent = d.credit || d.fullTitle;
  const video = get("video"),
    button = get(".toggle");
  video.setAttribute("aria-label", d.direction + " · " + d.name);
  const toggle = () => {
    if (!video.paused) return stop();
    sequence = [];
    start(d.id, false);
  };
  button.onclick = video.onclick = toggle;
  video.onplay = () => {
    if (playing !== video) return video.pause();
    card.classList.add("playing");
    button.textContent = "Pause";
    $("play").textContent = "■ Stop";
  };
  video.onpause = () => {
    card.classList.remove("playing");
    button.textContent = video.ended ? "Replay" : "▶ Play";
  };
  video.onended = () => {
    if (playing === video) advance();
  };
  rate(card, d);
  return card;
}
function layout() {
  stop();
  elements.clear();
  sections.clear();
  $("grid").replaceChildren();
  for (const [i, [name, idea]] of families.entries()) {
    const part = document.createElement("section");
    part.innerHTML = '<div class="title"><span class="index"></span><h2></h2><p></p></div><div class="grid"></div>';
    part.querySelector(".index").textContent = String(i + 1).padStart(2, "0") + " / 16";
    part.querySelector("h2").textContent = name;
    part.querySelector("p").textContent = idea;
    for (const d of items.filter((x) => x.direction === name)) {
      const card = create(d);
      elements.set(d.id, card);
      part.lastChild.append(card);
    }
    sections.set(name, part);
    $("grid").append(part);
  }
  refreshProgress();
  show();
}
function show() {
  stop();
  const filter = $("filter").value;
  const match = (d) =>
    (!$("family").value || $("family").value === d.direction) &&
    (!$("subject").value || $("subject").value === d.subject);
  const ranked = filter === "top";
  current = ranked
    ? shortlist(items, state, { eligible: match }).winners.map((w) => w.item)
    : items.filter((d) => match(d) && (!filter || filter === (state.votes[d.id]?.grade || "unrated")));
  for (const [name, part] of sections) part.hidden = !current.some((x) => x.direction === name);
  for (const [id, card] of elements) card.hidden = !current.some((x) => x.id === id);
  $("empty").hidden = !!current.length;
  $("play").disabled = !current.length;
  $("play").textContent = "▶ Play " + current.length;
}
for (const [name] of families) $("family").add(new Option(name, name));
for (const key of ["family", "subject", "filter"]) $(key).onchange = show;
$("reset").onclick = () => {
  for (const key of ["family", "subject", "filter"]) $(key).value = "";
  show();
};
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
  a.download = "iphones-la-everyday-ratings.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1200);
};
$("load").onclick = () => $("open").click();
$("open").onchange = async () => {
  if (!$("open").files[0]) return;
  try {
    const incoming = readBoard(JSON.parse(await $("open").files[0].text()), items);
    Object.assign(state.votes, incoming.votes);
    if (incoming.recent.length) state.recent = incoming.recent;
    persist();
    layout();
    announce("Imported " + Object.keys(incoming.votes).length + " reviews");
  } catch {
    announce("Choose an Everyday ratings JSON file.");
  }
  $("open").value = "";
};
layout();
