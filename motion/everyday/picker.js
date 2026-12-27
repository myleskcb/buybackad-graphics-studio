import { everydayFilm } from "./catalog.js";
import { grades, readBoard, shortlist } from "./director.js";
import { editions, preferences } from "./ratings.js";

const edition = (key) => editions.find((x) => x.recipe.key === key);
export function everydayPicker(refresh) {
  const byId = (id) => document.getElementById(id);
  const field = byId("day-file"),
    message = byId("day-status");
  // Open the same board in either tab. Import and export remain optional
  // for people who rated the first offline review.
  const ratings = preferences(
    () => {
      refresh();
    },
    (text) => {
      message.textContent = text;
    },
  );
  field.onchange = async () => {
    if (!field.files[0] || !ratings.ready) return;
    try {
      const incoming = readBoard(JSON.parse(await field.files[0].text()), editions);
      ratings.update(incoming.votes);
    } catch {
      message.textContent = "Choose a valid Everyday ratings JSON file.";
    } finally {
      field.value = "";
    }
  };
  byId("day-import").onclick = () => field.click();
  byId("day-save").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(ratings.board, null, 2)], { type: "application/json" }));
    a.download = "everyday-ratings.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return {
    get ready() {
      return ratings.ready;
    },
    get rated() {
      return editions.some((item) => ratings.board.votes[item.id]);
    },
    suggested() {
      return shortlist(editions, ratings.board, { count: 12 }).winners.map((x) => everydayFilm(x.item.recipe.key));
    },
    used(key) {
      const item = edition(key);
      if (item) ratings.used(item);
    },
    control(key) {
      const item = edition(key);
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Rate " + everydayFilm(key).name);
      select.add(new Option("Rate style", ""));
      for (const g of grades) select.add(new Option(g[0].toUpperCase() + g.slice(1), g));
      select.value = ratings.board.votes[item.id]?.grade || "";
      select.disabled = !ratings.ready;
      select.onchange = () => ratings.change(item.id, "grade", select.value);
      return select;
    },
  };
}
