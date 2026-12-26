import {everyday, families} from "../everyday/catalog.js";
import {everydayPicker} from "../everyday/picker.js";
import { FILMS, DIRECTIONS } from "../commercial.js";

import {directors} from "../year-studies.js";

const rows = new Map(DIRECTIONS.map(([id])=>[id,FILMS.filter(f=>f.kind===id)]));
const days=families.map((name,i)=>{
  const key="day-"+i;
  rows.set(key,everyday.filter(f=>f.family===i));
  return [key,"Everyday · "+name];
});
const years = ["Premieres", "Showtime", "City lights", "Finales"].map((name,i)=>{
  const key="yr-"+i;
  rows.set(key,directors.slice(4*i,4*i+4));
  return [key,"New Year 2027 · "+name];
});

// A row at a time. No audio, writes to the project or off-screen frame loop.
export function sceneGallery({ make, apply, marks }) {
  const box = document.getElementById("scene-gallery");
  const grid = document.getElementById("scene-cards");
  const picker = document.getElementById("scene-direction");
  const play = document.getElementById("scene-play");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  for (const [id, name] of [...DIRECTIONS,["day-picks","Everyday · Suggested for you"],...days,...years]) picker.add(new Option(name, id));
  let selected = false;
  const preferences=everydayPicker(() => {
    if (!selected && preferences.rated) picker.value = "day-picks";
    render();
  });
  let run = 0, raf, active = false, moving = !reduce.matches, buildId;
  const button = () => { play.textContent = moving ? "Pause previews" : "Play previews"; };
  function stop() {
    run++;
    cancelAnimationFrame(raf);
    grid.replaceChildren();
  }
  async function render() {
    stop();
    if (!box.open || box.hidden || !active || document.hidden) return;
    const current = run;
    const cards = [];
    let reason="";
    button();
    const suggested=picker.value==="day-picks";
    document.getElementById("day-tools").hidden=!picker.value.startsWith("day-");
    document.getElementById("day-status").hidden=!picker.value.startsWith("day-");
    if (suggested && !preferences.ready) return;
    for (const f of suggested ? preferences.suggested() : rows.get(picker.value) || []) {
      if(cards.length===3 && suggested) break;
      const b = document.createElement("button");
      b.type = "button";
      b.disabled = true;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 270;
      b.append(canvas, document.createTextNode(f.name));
      b.setAttribute("aria-label","Use " + f.name);
      const cell=f.everyday?document.createElement("div"):b;
      if(f.everyday) cell.append(b);
      grid.append(cell);
      try {
        const ad = await make(f.key,canvas.width);
        if (current !== run) return;
        if (ad.stage?.s.key !== f.key) throw Error("Layout unavailable");
        const ctx = canvas.getContext("2d");
        ad.stillAt(ctx);
        marks(ctx,canvas.width);
        b.disabled = false;
        b.onclick = () => { box.open = false; preferences.used(f.key); apply(f.key); };
        if (f.everyday) cell.append(preferences.control(f.key));
        cards.push({ad,ctx});
      } catch (error) {
        if (current !== run) return;
        reason ||= error.message;
        if(suggested) cell.remove();
        else b.append(document.createTextNode(" · unavailable"));
      }
    }
    if (suggested && !cards.length) {
      const note = document.createElement("p");
      note.className = "mo-note";
      note.textContent = "No suggestions fit this offer. " + (reason || "Try another direction.");
      grid.replaceChildren(note);
    }
    if (!moving) return;
    const start = performance.now();
    let last = -100;
    function animate(now) {
      if (run !== current) return;
      if (now-last >= 100) {
        last = now;
        for (const {ad,ctx} of cards) {
          ad.still = null;
          ad.frame(ctx, ((now-start)/1000)%ad.st.duration, {subsFly:1,subsMove:1});
          marks(ctx,ctx.canvas.width);
        }
      }
      raf = requestAnimationFrame(animate);
    }
    raf = requestAnimationFrame(animate);
  }
  new IntersectionObserver(([entry])=>{
    active = entry.isIntersecting;
    render();
  }).observe(box);
  play.onclick = () => {
    moving = !moving;
    button();
    if (moving) render();
    else cancelAnimationFrame(raf);
  };
  picker.onchange = () => { selected = true; render(); };
  box.ontoggle = render;
  document.addEventListener("visibilitychange",render);
  return (id, disabled) => {
    box.hidden = disabled;
    if (disabled) box.open = false;
    if (id !== buildId) {
      buildId = id;
      render();
    }
  };
}
