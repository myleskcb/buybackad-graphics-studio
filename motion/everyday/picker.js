import { everydayFilm } from "./catalog.js";
import { blank, grades, readBoard, remember, shortlist, storageKey } from "./director.js";
import { plan, pool } from "./pool.js";

// Catalog voting follows the approved version of a take, even when
// rendering a preview with the customer's own products and copy.
const editions = plan(blank());
const edition = (key) => editions.find((x) => x.recipe.key === key);

export function everydayPicker(refresh) {
  const field = document.getElementById("day-file");
  const message = document.getElementById("day-status");
  let board = blank();
  try {
    board = readBoard(JSON.parse(localStorage.getItem(storageKey) || "null") || blank(), pool);
  } catch {
    message.textContent = "Ratings unavailable. Import a saved copy to restore them.";
  }
  const save = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(board));
    } catch {
      message.textContent = "Storage unavailable. Save ratings before leaving.";
    }
  };
  field.onchange = async () => {
    if (!field.files[0]) return;
    try {
      const incoming = readBoard(JSON.parse(await field.files[0].text()), pool);
      const count = Object.keys(incoming.votes).length;
      board.votes = { ...board.votes, ...incoming.votes };
      message.textContent = count + " reviews imported";
      save();
      refresh();
    } catch {
      message.textContent = "Choose a valid Everyday ratings JSON file.";
    } finally {
      field.value = "";
    }
  };
  document.getElementById("day-import").onclick = () => field.click();
  document.getElementById("day-save").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(board, null, 2)], { type: "application/json" }));
    a.download = "everyday-ratings.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return {
    suggested() {
      // Rank the approved versions with their current ratings.
      // Preview at most twelve to find three that fit the real customer.
      return shortlist(editions, board, { count: 12 }).winners.map((x) => everydayFilm(x.item.recipe.key));
    },
    used(key) {
      const item = edition(key);
      if (item) {
        remember(board, item);
        save();
      }
    },
    control(key) {
      const item = edition(key);
      if (!item) return;
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Rate " + everydayFilm(key).name);
      select.add(new Option("Rate style", ""));
      for (const g of grades) select.add(new Option(g[0].toUpperCase() + g.slice(1), g));
      select.value = board.votes[item.id]?.grade || "";
      select.onchange = () => {
        board.votes[item.id] = { ...board.votes[item.id], grade: select.value };
        message.textContent = select.value === "bad" ? "Removed from future suggestions." : "Ratings updated.";
        save();
      };
      return select;
    },
  };
}
