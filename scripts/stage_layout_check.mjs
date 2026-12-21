// Run with the local studio on 8899. Check a layout rotation in the actual
// maker, including the saved style. No access to the live shop is needed.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { composition, distinct, layoutChoices } from "../motion/stage-layout.js";

const old = { headline: [10, 150, 990, 220], product: [280, 242, 720, 717], number: [100, 800, 630, 900] };
const baseline = composition(old, 1000);
const resize = Object.fromEntries(Object.entries(old).map(([key, r]) => [key, r.map((v) => v * 0.54)]));
assert(!distinct(baseline, composition(resize, 540)));
assert(!distinct(baseline, composition({ ...old, headline: [120, 180, 860, 235] }, 1000)));
assert(!distinct(baseline, composition({ ...old, number: [380, 790, 960, 918] }, 1000)));
assert(distinct(baseline, composition({ ...old, headline: old.product, product: old.headline }, 1000)));
const history = ["ticket", "premiere", "spread"].map((id) => ({ id }));
assert(!history.some((h) => h.id === layoutChoices(11, history)[0]));
assert.deepEqual(layoutChoices(11, history), layoutChoices(11, history));

const origin = (process.env.GFX_BASE || "http://127.0.0.1:8899").replace(/\/$/, "");
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.addInitScript(() => {
    localStorage.setItem("pgfx_local_demo", "1");
    if (!localStorage.getItem("pgfx_motion_v1"))
      localStorage.setItem(
        "pgfx_motion_v1",
        JSON.stringify({
          style: {
            aspect: "1:1",
            duration: 8,
            number: "(562) 999-4994",
            number_label: "TEXT US",
            feed_where: "LONG BEACH",
            area: "Long Beach, CA",
            marketplace: "offerup",
            biz: "iPhones LA",
            feed_claim: "IPHONES LA",
            feed_burst: "",
            feed_line: "HAPPY HOLIDAYS",
            stage_type: "house",
            phones: ["16-pro-max-desert", "17-pro-max-deep-blue"],
            seed: 252060,
            season: "christmas",
            headline: "WE BUY iPHONES",
            points: "New, Used, Sealed",
          },
          full: true,
        }),
      );
  });
  await page.goto(origin + "/motion/", { timeout: 90000 });
  await page.waitForFunction(
    () => document.querySelector("#loading").hidden && document.querySelector("#mix-stage-layout option"),
  );
  await page.click("#tab-media");
  await page.getByText("Music, effects & seasonal looks").click();
  assert(await page.isDisabled("#stage-next"));
  await page.selectOption("#mix-stage", "parcel");
  await page.waitForFunction(() => !document.querySelector("#stage-next").disabled);
  const layouts = [];
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("pgfx_motion_v1")).style);
  for (let j = 0; j < 6; j++) {
    const id = await page.inputValue("#mix-stage-layout");
    assert.equal(id, (await saved()).stage_layout);
    assert(!layouts.slice(-3).includes(id));
    assert.equal(await page.textContent("#stage-note"), "");
    layouts.push(id);
    if (j === 5) break;
    await page.click("#stage-next");
    await page.waitForFunction((id) => document.querySelector("#mix-stage-layout").value !== id, id);
  }
  await page.selectOption("#mix-stage-layout", "marquee");
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("pgfx_motion_v1")).style.stage_pinned);
  await page.reload({ timeout: 90000 });
  await page.waitForFunction(
    () => document.querySelector("#loading").hidden && document.querySelector("#mix-stage-layout").value === "marquee",
  );
  const st = await saved();
  assert.equal(st.number, "(562) 999-4994");
  assert.equal(st.feed_line, "HAPPY HOLIDAYS");
  assert.equal(st.stage_layout, "marquee");
  assert.deepEqual(errors, []);
  console.log("Six selections", layouts, "and saved marquee restored.");
} finally {
  await browser.close();
}
