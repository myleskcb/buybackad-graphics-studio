# Learning log

Append-only. Newest at the bottom. Read the last three entries at session start.

---

## 2026-08-28 — Program setup (Hermes)

Studied:
  Read DESIGN-LAW.md in full (42 rules, 680 lines) plus the app structure, to
  find where a curriculum should attach without repeating settled work.

Measured:
  - app.js 7,724 lines / ~560KB; index.html 955; styles.css 1,166
  - 243 templates in the library; 153 designer templates audited by the
    existing DESIGN-LAW work
  - Live site verified 200 at buybackad-graphics-studio.netlify.app
  - studio.scans.ad: record present on Netlify NS, absent from public DNS.
    Root cause: registrar delegation to Namecheap, Netlify zone not
    authoritative. Documented in OPERATIONS.md, needs registrar access.
  - reselling.us/GFX returns 200 but serves RU CRM v1, a different app.

Changed:
  - Committed and pushed 5,080 lines of uncommitted design-law work that had
    been sitting unbacked since the July 8 commit (c301fd4).
  - Added docs/: README, SESSION-PROTOCOL, CURRICULUM, COLOR-THEORY,
    FIELD-RESEARCH, OPERATIONS, and this log.

Rejected:
  - Teaching beginner colour theory. The project is already past it: OKLab
    colour maths, split-complementary accent derivation at ±160°, glyph-masked
    contrast, discord-band hue rules. The curriculum was rewritten to target
    the actual gaps (semantic colour, saliency ordering, CVD simulation,
    reflow regression) instead.
  - Changing DNS at the registrar. It moves a live product's records and is a
    human decision; documented both fix options instead.

RESUME HERE (superseded by the entry below):
  Module 3, gap 3 in COLOR-THEORY.md — simulate deuteranopia and protanopia
  over the 243-template library and re-run the existing contrast audit under
  each simulation. Any template that passes normally and fails simulated is a
  hidden defect. Start by locating the existing contrast audit entry point in
  app.js (search `HOUSE DESIGN LAW` and the COLOUR_FIX table), reuse its
  glyph-masking rather than writing a new sampler — bounding-box sampling is a
  known false-positive trap (bandKnockout: 1.21:1 bbox vs 12.06:1 masked).


---

## 2026-08-28 — Module 3, gap 3: colour-vision deficiency (Hermes)

Studied:
  Colour-vision deficiency as a legibility and commercial concern. Brettel/
  Vienot dichromacy simulation, and why it must run on LINEAR RGB via LMS for
  the same reason DESIGN-LAW rule 40 puts colour maths in a perceptual space.

Measured:
  All ten theme decks, accent against its own gradient start, normal vision vs
  protan/deutan/tritan simulation, WCAG contrast.

  - **Crimson x Mint: 5.26 normal -> 3.84 deuteranopia.** A red ground with a
    green accent, the one pairing deuteranopia collapses. It sits 151 degrees
    apart, squarely inside the band rule 41 approves, so it reads as a
    confident complementary choice and is the worst performer in the set for
    ~5% of men.
  - **Royal x Tangerine: 4.58 -> 4.15 protanopia.** Milder, but it started with
    no margin above 4.5.
  - Teal x Coral fails at 2.75 under NORMAL vision. Pre-existing, unrelated to
    CVD, found incidentally by the sweep. Not fixed — flagged.

  The headline finding: **hue harmony and CVD safety are independent.**
  Satisfying rule 41 says nothing about whether a pairing survives.

Changed:
  - DESIGN-LAW.md rule 43 appended (APPENDED, not spliced — rule 42).
  - scripts/cvd_audit.py — runnable, --json flag, exits 1 on failure so it can
    gate a deploy later.
  - docs/ study program added (README, SESSION-PROTOCOL, CURRICULUM,
    COLOR-THEORY, FIELD-RESEARCH, OPERATIONS, this log).

Rejected:
  - Repainting Crimson x Mint on the spot. Rule 14 is explicit that colour
    theory selects from the vocabulary the real references use, and no field
    research has been done yet to say what replaces mint. Measuring the defect
    and naming it is the finished unit of work; guessing a replacement is not.
  - Guessing template ground colours to audit COLOUR_FIX pairs. First attempt
    used invented hexes and produced numbers that contradicted the file's own
    measurements. Thrown away; the theme decks are authored flat colours and
    are the honest thing to measure without a canvas.
  - Changing scans.ad DNS at the registrar. See OPERATIONS.md.

RESUME HERE:
  Decide the fix for Crimson x Mint and Royal x Tangerine. Do the
  FIELD-RESEARCH.md sampling FIRST so the replacement hue comes from observed
  competitor ads rather than from taste — that is what rule 14 requires. Then
  extend cvd_audit.py from the ten theme decks to the 243 rendered templates,
  reusing the existing glyph-masked sampler in app.js rather than writing a new
  one.


---

## 2026-08-28 (later) — Asset recreation: the background library is undersized

Studied:
  The Designer Library's 153 background photographs in assets/bg/, audited
  against assets/bg/MANIFEST.md and against what the export pipeline actually
  demands at each plan cap.

Measured:
  - 153/153 files present, 0 missing, 0 orphaned. The manifest and the folder
    agree perfectly on WHICH files exist.
  - **All 153 are 1200x1200. The manifest specifies 2160x2160.** Every file in
    the library is off-spec, and has been since it was built.
  - Export demand, because the plan cap applies to the SHORT side while a square
    background must cover the LONG side:
      Square 1:1   at Pro 2160 -> needs 2160  (1.80x upscale)
      Flyer 8.5x11 at Pro 2160 -> needs 2796  (2.33x)
      Story 9:16   at Pro 2160 -> needs 3840  (3.20x)
      Wide 16:9    at Pro 2160 -> needs 3840  (3.20x)
  - Not only a Pro problem: `exportSize` defaults to 1440 short side, so a Story
    at the DEFAULT already needs 2560. At the Free 1080 cap a Story needs 1920.
    Every non-square format upscales for every user on every plan.
  - Visual A/B on the most detailed image in the set
    (dl_cars_ticketStub_mono, water beading on a car panel), native vs 3.2x at
    matched display size: **visibly softer, not broken.** Droplet edges lose
    crispness, speculars smear slightly. A customer would not file a bug; a
    designer comparing exports against a competitor would see it.

Changed:
  - DESIGN-LAW.md rule 44 (appended, per rule 42).
  - scripts/asset_audit.py — checks presence, orphans, dimensions and
    per-tier sufficiency; --tier free|pro, --json; exits non-zero on failure.
    Currently exits 1 on both tiers.

Rejected:
  - **A spectral high-frequency-energy metric for sharpness.** It separated a
    native image from a 2x-upscaled copy of ITSELF by only 0.42 vs 0.40 — far
    too weak to gate anything. Do not re-derive it and trust it. The A/B render
    at matched display size is the honest test, and asset_audit.py deliberately
    does not score sharpness.
  - **A first sharpness check that sampled a black region** of a phones
    background and concluded "no visible artifacts". It was measuring an area
    with no detail in it. Find the highest-variance tile before judging.
  - **Regenerating the 153 images in this session.** That is a generation job
    needing the ORCHARD photo engine or an image model, it costs real compute,
    and it changes 32MB of committed product assets. Measuring the defect and
    making it enforceable is the finished unit of work.

RESUME HERE:
  Decide the regeneration target before generating anything. 2160 satisfies the
  manifest but still upscales 1.78x on Story/Wide; 3840 satisfies every format
  at the Pro cap with no upscale, at roughly 3.2x the file size (32MB -> ~100MB
  committed, which is a real repo-weight decision the owner should make).
  Recommended: regenerate at 3840 for the ~20 templates whose backgrounds carry
  visible detail (the cars/silver/strips sets score highest on local variance),
  and leave the heavily-defocused ones at 2160 where the upscale is invisible.
  Re-run `python3 scripts/asset_audit.py` after; it should exit 0 for the tier
  being targeted.


---

## 2026-09-04 — Theme grammar transplant into the production studio

Studied:
  The useful logic behind four campaign looks from the GFX Grammar prototype,
  then mapped it onto the production editor's existing `COLOR_THEMES` and
  semantic layer roles. The object of study was role hierarchy and campaign
  intent, not copying template geometry or rebuilding the product UI.

Measured:
  - Four of four new theme records pass normal, protan, deutan, and tritan
    checks against both gradient stops.
  - Worst reading-ink contrast: Hot Sale 10.94, Electric Trust 16.57, Fresh
    Cash 8.67, Night Neon 16.47.
  - Worst action-accent contrast: 3.93, 5.27, 4.37, 7.35 respectively.
  - Worst support-role contrast: 4.77, 7.88, 6.96, 11.51 respectively.
  - Accent/ink separation: 2.39, 2.77, 1.88, 2.06 respectively; floor 1.7.
  - The rendered Easy Studio exposes all 21 palettes, exactly four are tagged
    GFX Grammar, and all four can be selected through the existing control.

Changed:
  - Added Hot Sale, Electric Trust, Fresh Cash, and Night Neon as campaign
    intents inside `COLOR_THEMES`.
  - Split small trust/qualification copy into a support role while preserving
    the existing plate-ownership rule.
  - Added active/pressed state and intent labels to the current theme strip.
  - Added `scripts/audit_theme_grammar.mjs` for colour-role checks and
    `scripts/preview_theme_grammar.mjs` for rendered UI reachability.
  - Appended DESIGN-LAW rule 51: a theme is a set of jobs, not a bag of
    attractive swatches.

Rejected:
  - Replacing the existing studio with the standalone prototype. The useful
    unit was the theme logic, so it was transplanted into the mature codebase.
  - Copying Canva layouts, uncontrolled neon, and starburst treatments. They
    conflict with the production design law and add irrelevant visual noise.
  - Recolouring text that sits on its own plate. The theme does not own that
    ground and therefore cannot guarantee the contrast.

RESUME HERE:
  Give the older 17 theme records the same explicit intent/support schema, then
  reconcile the pre-existing failures in `scripts/theme_law.mjs` one palette
  at a time. Do not mass-retune them from the audit table alone; render each
  candidate in representative phone, gold, car, and sports templates first.

---

## 2026-09-26 — The study session into the templates, and the photographs back

Studied:
  The study session "Teaching the Engine Design" (iphoneslainv, 2026-09-24..26)
  and the video maker built beside it: design rules as numbers (hierarchy
  1.3x, 6% margins, 28px at 1200, contrast letter by letter, the 160px
  thumbnail test, two type families), the copy rules (no dollar figures, no
  dashes, no invented reviews or years, no competitor names, no promise about
  how long an offer lasts) and the layering ladder (ground, atmosphere as light
  and shade only, graphic, device, copy). The owner: the video maker had moved
  far ahead of the image templates, the 50 offer cards lacked "a big/medium
  phone number", and then, of the old colour work, "not these ugly hideous
  overlaid colors and duotone background images."

Measured:
  - The number: showcase median 58px on the 1080 canvas (digits ~6px tall in a
    160px tile), classics median 64px, 149 classics under 72px.
  - The copy: on 971 showcase cards, "SINCE 2015" on 145, a rating on 144, a
    price figure on 83, invented hours on 46, an em dash on 61, 43 signed
    testimonials; the classics carried the same set at the source.
  - The colour: 766 of 971 showcase photographs painted as duotones, 483 tinted
    veils; 129 of 243 classics colour-graded; 12 of 21 Easy Mode themes failing
    theme_law.mjs.
  - Layout, on pixels: the street price tags hid 37-53% of the category word
    behind the cash; the ribbons 54-63% of their item line behind the product;
    59 classic lines ran past their own plate.
  - The audits, re-measured: two measures held readable cards back. The line
    gate averaged the letters' soft shadow in as ink (a #101014 label on a
    cyan plate at 6:1 scored 2.85); the critic's per-letter check read each
    number against a ring that fell off its plate (471 of 971 "failed" at
    about 2.5). Both now judge the core of the strokes. After the fixes:
    critical lines under 3:1 went 188 -> 9, the critic holds back 243 for
    real reasons (hierarchy 128, three families 83, headline too small in a
    tile 61, number under 72px 26, number off its plate 9), and 684 of 971
    cards are live (780 before, on a looser bar).

Changed:
  - The number rebuilt on 945 showcase cards and 165 classics (median 84px and
    108px), one of the card's two families, on one axis with its plate.
  - Honest copy on 340 cards (943 lines) and in the classics' source.
  - The design-school critic: its rejects hold a card back as a defect, its
    warnings keep a card off the hero wall.
  - Photographs in their own colour under a neutral shade solved per line of
    copy (rule 56): showcase 0 duotones, 0 tinted veils; classics 128 of 129 via
    assets/ground-fix.json; big pastel panels neutral at the same luminance.
  - The 12 failing themes re-solved in OKLCH, every hue kept: 21 of 21 pass.
  - Products moved off the words on 8 street layouts; four plates sized to
    their words; the spec-check number kept on its bar.
  - Nothing on the number: 38 cards had a rule, cue icon or frame border
    across it after it moved (scripts/clear_number.mjs removes decoration
    there); the critic now rejects a number more than 8% off its plate.
  - 127 weak headline, number or CTA lines repaired in lightness (hue kept)
    or neutral ink (scripts/repair_showcase_ink.mjs).
  - The iPhones LA link now sends pictures that show the phone number (owner:
    "Yes, allow the number").
  - The site's pages: the video maker, what is checked, the data kept.

Rejected:
  - Editing motion/. It mirrors the phone ad engine's repo; its untrue copy is
    listed in docs/handoff-offer-cards-number.md for that repo.
  - Holding every line to its old contrast when the old ground was a crushed
    duotone: the shade then came out near-black. Each line clears 4.5:1 or
    keeps its old ground, whichever is further, so none is darker than it needs.
  - Flipping a coloured line's ink to make one shade work. Only neutral lines
    change side; a coloured one would lose its job.
  - Touching the 50 offer cards: they are in loganipad/iphoneslainv.

RESUME HERE:
  Draft-deploy this branch (netlify deploy, then look at the preview on a
  phone) before --prod. Then the iPhones LA session: run the paste-ready
  prompt in docs/handoff-offer-cards-number.md, and check its server accepts
  pictures that carry the number.

---

## 2026-09-26 — Video ad field research

Studied:
  The owner asked to "expand the video ad logic", then redirected: study
  competitors, good "we buy" video ads and good commercials, and find what grabs
  attention, keeps it and converts in short-form marketplace ads. Four parallel
  research passes: platform creative guidance (Meta, TikTok, Google), 23 "we
  buy" brands and formats, commercials and direct-response craft (System1,
  Ehrenberg-Bass, Nielsen, IPA, DRTV, subtitle standards, flash regulation), and
  marketplace mechanics (surfaces, formats, policy, browser encoding).
  Output: docs/VIDEO-AD-RESEARCH.md.

Measured:
  - There is no video code to expand: app.js, index.html and
    phonegfx-studio.html contain no video / MediaRecorder / captureStream / WebM
    reference. The research file is the spec to build it from.
  - 48 of 243 templates default to "up to" pricing (gold 12, cars 11, phones 9,
    coins 4, sports 4, strips 3, pokemon 3, silver 2), from the category decks.
    4 phone templates advertise iCloud-locked phones, 2 say "blacklisted".
    0 carry health or financial-status phrasing. scripts/claims_audit.mjs.
  - In the 16 national "we buy" ads with a usable description, only 2 show a
    dollar figure, and both are "up to" store credit. 11 of 16 make a speed
    claim; 14 of 16 send the viewer to a URL or app rather than a phone.

Changed:
  - docs/VIDEO-AD-RESEARCH.md (new), docs/README.md map entry.
  - scripts/claims_audit.mjs (new) — counts flagged default copy in the loaded
    library; exits non-zero on a page error. Takes CHROME and GFX_BASE.

Rejected:
  - Treating any figure as verified. The container's egress proxy blocked the
    page fetcher on every help-centre and research domain, and the shared
    search budget (200) ran out, so every figure is from a search extract
    except GitHub-hosted sources. The file labels each one.
  - TikTok's effect sizes (+152% / +280% / +312%) as magnitudes. They are
    observational, self-published comparisons of top ads. Direction only.
  - "More colours and effects" as decoration. No evidence found that glitch,
    particles, flares or money rain help; flashing is prohibited by Meta,
    Google, TikTok, WCAG 2.3.1 and the UK ASA. Colour as hierarchy and
    information-carrying motion are what the evidence supports.
  - Repainting the "up to" copy. That is an owner decision under rule 24; this
    session names the defect and makes it countable.
  - Adding rules V1–V7 to DESIGN-LAW. There is no video output to measure them
    against yet.

RESUME HERE:
  Before building anything for Marketplace, read Facebook's Marketplace commerce
  policy in full by hand — its help text (search excerpt only) says "in search
  of" posts and services are not allowed, which a "we buy" post arguably is.
  Then build the engine from section 8 of VIDEO-AD-RESEARCH.md, starting with
  the rule that frame 0 is the static template and a frame-as-pure-function-of-t
  renderer encoded through WebCodecs.


---

## 2026-09-27 — Reunifying the branches

Studied:
  Why three sessions on 2026-09-26 produced work the owner called "super old
  design language": each started from `main`, which had not moved since
  2026-08-28.

Measured:
  - 14 remote branches. `claude/finished-copy-site-manf7r` (2026-09-26 22:19)
    already contained phone-ad-maker, live-2026-09-22, the three project
    threads, the iPhones LA link, the 2K asset library and the 09-16 backup.
  - Not contained: vibrant-hawking (26 commits, merges clean), vibrant-lovelace
    (1 commit, stale base, 2 small conflicts), busy-allen (1 commit, stale
    base, conflicts in app.js/index.html/headers and 25 modify/delete cut-outs
    the trunk had replaced with 2K WebP), fervent-pascal (2 commits, stale base).
  - The trunk after merging: 243 templates, landing, /motion and library.html
    load with 0 page errors and 0 failed requests.

Changed:
  - Merged vibrant-hawking and vibrant-lovelace into the trunk.
  - claude/fervent-pascal-w6mthe reset to the trunk (its two stale commits,
    bf45814 and ee650df, superseded; see OPEN-ITEMS §J for what survives).
  - OPEN-ITEMS §J: the verified port list. AGENT-BRIEF landmine 6: check that
    `main` is current before building.

Rejected:
  - Merging busy-allen or the old fervent-pascal: both would lay August code
    over September work (old default copy over the study session's honest
    copy, `.png` cut-out names the trunk no longer has, a landing the owner
    abandoned). Ported item by item instead.
  - A `-s ours` merge to mark them "merged": it would claim work was
    integrated when none of it was.

RESUME HERE:
  1. Owner decision: fast-forward `main` to this trunk so new sessions start
     from current code (main is an ancestor, so it is a fast-forward).
  2. The owner's reported card defects (overlaps; colour theory on the pale
     palettes), then OPEN-ITEMS §J items 5–9 (small, verified), then 1–2.

## 2026-09-27 (later) — One design language: collisions, guides, the Glass Card, the curated 400

Studied:
  The owner's four asks after the reunification: overlaps and legibility
  ("audit any overlapping elements, poor quality assets, or hard to read
  designs"), the guides ("make sure everything fits within the guides"), the
  Glass Card ("the asset should be on the inner card while a tile PNG of
  money … in BG"), and "of the 780 possible themes, take out at least half …
  so we have the 400 that showed the least mistakes". Plus the device art the
  owner uploaded (devices, ad-backs, iPad, Mac, Watch), and "main text doesn't
  seem to be centered".

Measured:
  - A bounding-box overlap audit could not see the faults (a box round italic
    type is mostly air; rule 50). scripts/audit_collisions.mjs renders each
    layer alone into an ink mask. Baseline: 285 of 684 live cards collided at
    6% of the smaller party's ink, and copy sat in the 6% margin on 293.
  - Each layout repeated ONE fault: the phone plate over the CTA line
    (scriptRetro, hudTech, ticketStub), the website under the plate (arcCrown,
    neonNight), the product under three step cards (47 stepsFlow), left-aligned
    copy outside its ticket or glass panel, a sticker disc on the item line.
  - My own first plate fix made 5 layouts collide that had been clean: a plate
    grown about its centre reaches the line below it. The audit caught it on
    the next run; growth is now limited to clear space.
  - Redundancy: 632 of 690 live cards sat in 91 (category, layout) groups of
    four or more, up to 17 recolours of one composition. Pixel similarity
    separated same-layout from different-layout pairs by 4.90 vs 5.24, too
    weak to decide anything, so redundancy is judged structurally.
  - Device art: the site's renders are 640px squares with the device at 400
    to 560px; the qs- copies had been capped at 400 and two were unusable
    (Mac mini 155x62, Watch 47x55).

Changed:
  - alignPass: 2c one axis for centred stacks; 4 plates grow into clear space
    only; 4b words stay on their plate (widen, slide in, then shrink, with a
    72% floor); 4c decoration yields (a sticker is removed, never moved);
    4d the product keeps clear of the copy; 5 fitInsideGuides moves the whole
    composition into the 6% margin. After: live collisions 269 -> 52, copy in
    the margin 293 -> 0.
  - Glass Card restaged (53 records): money-fall ground, card solid enough
    to read, product on the card between the headline and the selling points.
  - 12 cards read WE BUY IPHONES over an Apple Watch photograph with watch
    selling points: the headline was the slip, now WE BUY WATCHES.
  - Curation (scripts/curate_showcase.mjs): 65 disqualified (collisions,
    critic rejects, a critical line under 3:1); the rest ranked by the
    critic's warnings, contrast shortfalls and the measured overlaps; kept in
    proportion per category, round-robin across layouts so every design's
    best card comes before any design's second. 400 kept, 114 of 118
    designs, largest recolour group 17 -> 8, the owner's hero picks all kept.
    Thumbnails of the 400 re-rendered through the new engine.
  - 165 device cutouts imported under the owner's floors, 26 upgraded in place.
  - Device catalogue (118 models, 139 finishes) and variants: one card re-set
    for any device, the finish chosen to answer the palette. A finish's colour
    is measured where finishes DIFFER (the body), not over the whole cut-out:
    the first measure read the shared wallpaper, five MacBook Air finishes as
    one blue.
  - Regression caught by the critic: the "taller than its plate" rule shrank
    phone numbers on snug pills (76 -> 55px, 63 cards). Fixed to fire only on
    real overflow and never on the number.
  - Chrome: the public Look menu removed (it offered the abandoned ember look),
    the header fits 390 to 1440px, CSS_FALLBACK regenerated, ASSET_REV ported.

Rejected:
  - Moving a clashing sticker to the nearest clear spot: it landed as a bare
    disc mid-photograph with its curved label dark on dark. Removed instead.
  - Forcing a centred stack onto the card's centre: a column set beside a
    product would slide into it. The widest line's axis is used.
  - Restyling /motion here: it is synced from the phone ad engine's repo, and
    the next sync would undo it. Listed in OPEN-ITEMS §K.

RESUME HERE:
  1. Owner decision: fast-forward `main` to this trunk.
  2. OPEN-ITEMS §K.

## 2026-09-27 (evening) — Colour kept, everything moves, fonts you can see

Studied:
  The owner's notes on the curated library ("make sure it still keeps good
  colors. a lot of these have a white haze overlay", "doesn't look great"),
  then "make everything animateable", "make sure the type faces render as
  previews of their name typed out", category variants ("sell your macbook
  air pro neo … with multiple") and "use supportive highlights on some themes
  if it looks good".

Measured:
  - 238 of the 400 kept cards shaded their photograph with white paper at
    0.3 to 0.6 (rule 56 allowed paper under dark ink). On a photograph it is a
    milky veil.
  - First dark pass: 31 cards held back by coloured dark copy. Rendered, two
    failures the solver could not see: a light line left on a pale
    see-through band, and dark copy on a see-through plate that turned
    mid-grey once the ground under it darkened (about 2:1).
  - The studio had no animation at all; only /motion (phones, its own looks).
  - Font menus: <option> font-family is honoured only by some desktop Chrome
    builds, so on a Mac or a phone every name showed in the system font.
  - The support colour was on 213 of 400 cards, always on frames, ribbons or
    plates, never on the supporting copy rule 51 assigns it to.

Changed:
  - scripts/darken_grounds.mjs (rule 62): 224 of 226 hazed cards re-grounded
    dark (128 graded, 96 flat, median 0.56), 826 lines re-inked light,
    coloured lines keep their hue with the lightness turned over, 218 bands
    under the copy follow what the eye saw.
  - Video export on every design (the living-still engine, ported from the
    superseded bf45814): Easy Mode "Download as video", the editor's "Video".
  - Font picker: a button in the current face, a list with every name in its
    own face, lazy-loaded, searchable.
  - Whole-line variants: All iPhones / iPads / MacBooks / Macs / Watches /
    AirPods / Everything Apple, the models side by side on the card.

Rejected:
  - Leaving coloured-ink cards in their haze (the first pass): the owner's
    complaint was the haze.
  - Re-inking coloured copy white: the palette would be gone.
  - Sizing a line-up to the single product it replaced: three MacBooks as
    stamps.

## 2026-09-27 — The video engine: built, self-audited, run against the library

Studied:
  Built the engine from docs/VIDEO-AD-RESEARCH.md §8 (`video.js`, loaded after
  app.js; Export → Make it a video ad). Owner asked twice mid-build: does it
  apply to all our ads, and is it self-audited so it only produces correct
  graphics.

Measured:
  - Frame 0 and the last frame are byte-identical to the Export PNG on every
    template audited (video_audit.mjs: 0 differing values at 6/10/15 s).
  - A price that counts up at 30 fps FAILS the flash check: 10 flashes/s over
    33% of a region. Built as a cascade instead.
  - drawImage downscaling misreads cell luminance by up to 0.29 against an
    exact linear-light average (0.05 at half resolution). The flash check
    reads every pixel.
  - The first self-audit run caught "UP TO" overlapping "$1,100" (a `$` rises
    above cap height). Price layout now stacks on measured glyph bounds.
  - The first library sweep crashed out of memory after 28 templates:
    renderers held five or six frame-sized canvases each. Added dispose().
  - Encoded files decode back to 300 frames, 10.0 s, frame 0 at 40 dB PSNR
    against the still. Under the production CSP (injected, rule 49) the panel
    produces a download with zero policy violations.
  - Library sweep (243 templates x story + square, every length): IN PROGRESS
    at this commit; 141/243 story templates passed with no failures so far.

Changed:
  - video.js (new), vendor/mediabunny-1.60.0.min.mjs (MPL-2.0, licence
    beside it), index.html (button, panel, script tag), styles.css (+ the
    regenerated CSS_FALLBACK line in app.js, nothing else in app.js), cache
    rules in _headers and netlify.toml, README section.
  - scripts/video_audit.mjs, scripts/video_library_audit.mjs,
    scripts/video_gallery.mjs, scripts/gallery/ (playback gallery builder).
  - Playback gallery for the owner: https://claude.ai/artifact/G9CVJtTGMTQBpYA3AyZQmj
    (20 clips, posters only until a clip is played, one video loaded at a time).

Rejected:
  - A counting price (flash, above). A seamless-loop crossfade (the loop
    already closes on the still).
  - Blocking export on "up to" copy. It is a copy decision (rule 24), so the
    panel warns and cites the FTC finding.
  - Blocking export when the ad has no phone number: some sellers trade by
    DM. The bar carries their call to action and the panel says so.

Not verified here:
  - The H.264 encoder itself: this container's Chromium has none, and Chrome
    for Testing could not be downloaded (403). The MP4 muxer was exercised
    with VP9 inside it.

RESUME HERE:
  Export one clip from real Chrome or Safari, play the MP4, and upload it to
  a Reel and a TikTok draft before announcing the feature. Then read
  Facebook's Marketplace commerce policy by hand (research §7.2).

---

## 2026-09-27 (later) — Library sweep result

Measured:
  scripts/video_library_audit.mjs, all 243 templates x story + square = 486
  clips:
  - frame 0 vs the Export PNG: 0 differing; last frame vs frame 0: 0 differing
  - self-audit at 6, 10 and 15 s (1,458 runs): 0 failures
  - whole-clip flash check: 0 failures (worst: 4 transitions/s over 6.9% of a
    region; the limit is 25%)
  - number on screen: at least 99% in every clip; contrast fix needed: 0 clips
  - accent fell back to white: 66 of 486 clips

Changed:
  DESIGN-LAW rules 51-54 (appended, per rule 42).

RESUME HERE:
  Unchanged from the entry above: one real MP4 from Chrome or Safari, then the
  Marketplace commerce policy. Colour lever for later: the 66 white-accent
  clips could take a hue from their backdrop photo (OKLCH, rule 40) instead of
  white. Measure the contrast before changing it.

---

## 2026-09-27 (night) — The video rebuilt on the new language; plate air

Owner:
  "this is still bound by our OLD design language", "the bg images / colors
  don't look very good", "it is a good theme for ads to then shift to a CTA..
  starts a fully made graphic image ad", "these colored hazes don't look
  great. Unify with the new design language", "primarily 1:1 or 3:4 but
  occasionally we will do the 9:16", "primarily design for the square
  format", and, on CALL FOR INSTANT OFFER edge to edge on its badge, "why
  can't we seem to catch this? it would need to be shrunk 10-15% to make a
  minimum margin on the sides".

Changed:
  - video.js is gone. The video is the trunk's living still plus a shift to
    the card's own call to action at 5.8 s (DESIGN-LAW rule 65): its own
    parts on its own photograph, the shade near-black and graded to the copy,
    dark lines turned light as rule 62 turns them, lines carried with their
    plates, the words before the picture. Exact encoder, frame-0 gate and
    flash gate on every download (rule 66).
  - plateAir() after alignPass, and the same margin measured by
    audit_collisions.mjs (rule 64).
  - The three video scripts pin their stub account, assert the card that
    opened, wait for the photograph, and take --format (rule 67).
  - Merged the trunk (fervent-pascal: white haze lifted, supportive
    highlights, rule 63) and the audit thread (vibrant-hawking: the 50 offer
    cards' big number) before measuring.
  - The rules this log cited as "51-54" in the two entries above were my
    first build's drafts; the trunk's rules own those numbers. Their findings
    are restated as rule 66.

Measured:
  scripts/motion_audit.mjs, merged trunk:
  - square, curated 398: call to action on 398 (383 with the headline),
    frame 0 fails 0, flash fails 0 (worst 13.9% of a region, limit 25%)
  - square, classics 243: call to action on 238, frame 0 0, flash 0
  - 3:4, curated 398: call to action on 398, flash 0; frame 0 refused one
    card per pixel (faint-halo rounding, worst block 4.9 levels), which the
    block gate passes; a clipped shadow blocks at 17 to 23
  - 9:16, first 60 curated: 60 of 60, frame 0 0, flash 0
  scripts/audit_collisions.mjs, --no-air-fix vs plateAir:
  - classics short of air 25 -> 1, collisions 48 -> 48
  - showcase records short of air 187 -> 1 (live 56 -> 0), collisions
    102 -> 101 (live 0 -> 0)
  scripts/motion_export_check.mjs: both buttons, production CSP, 10.0 s,
  300 frames, VP9 + Opus, 0 violations, 0 errors.
  Gallery v2: 26 clips (18 square, 6 at 3:4, 2 at 9:16), all pass.

Learned:
  - This repository is public. The first draft of the audit quoted the
    owner's private repositories; the commit was stopped and those lines went
    to the owner directly. Before writing a finding into `docs/`, ask where
    it came from.
  - A straddle test cannot see a line that fills its plate: 97% inside is
    "inside". Air is its own measurement, and it has to be taken in the
    plate's frame and on ink.
  - Fourteen "failures" of one shape on fourteen different cards were one
    classic measured fourteen times (rule 67). Suspect the harness first.
  - The second pass of the ink turn made a white halo round white type, the
    haze the owner had just rejected. A treatment tuned to one ink is wrong
    for the other: the halo goes with the outline. The cards' own light
    glows (WE BUY GOLD JEWELRY, a green number plate) did the same once the
    call to action shaded their ground: re-cut dark (rule 27).
  - A gate turns a quiet flaw into a refused download. The living still had
    always clipped the tail of a scaled product's shadow (fabric scales a
    shadow with its object; the bake padded by the unscaled blur); frame 0
    missed the still by 4,076 pixels on scriptRetro-cd06-15, and the new gate
    refused it. Fixed at the cause, not by loosening the gate.
  - A preview must be the download scaled down, not a smaller render: at 480px
    the call to action re-decided on softer pixels and one card lost its
    headline in the gallery while keeping it in the file.

RESUME HERE:
  Export one real MP4 from Chrome or Safari and play it. Then the 3:4 audit
  of the curated set (scripts/motion_audit.mjs --format three4) if it has not
  been run, and the one classic still short of air
  (dl_strips_duoSplit_emerald: its headline is 1.26x its panel).

## 2026-09-27 — The offer cards in every category, and what must not ship

Asked:
  "Double the variation and make an alternate prompt for the same style but
  more variations.. the best ones we go ahead and apply to multiple
  categories." Then, mid-way: "Audit any overlapping issues, bad assets, or
  inaccurate info / flaws. or bad copy gets removed", and the buying lines
  next to phones (Samsung, Pixel, foldables, Meta glasses, consoles, PS5 and
  Xbox, Steam Deck and ROG Ally, Switch, gaming PCs, headphones and gaming
  headsets, controllers, monitors, SSDs, mini PCs, sealed Chromebooks):
  "this is alternate media and we will create some alternate categories for".

Measured:
  - The product pictures, as pictures: OCR over all 478 cutouts found garbled
    lettering on 14 (BOLD gold bars, WILD GOLD silver, FDDERALRESDRVENOTE,
    "copslock", Addrorid); an edge test (a crop meets the frame with fully
    opaque pixels, a real edge is anti-aliased) found 24 used ones cut off at
    the frame; by eye, three "iPhones" were Android phones, the test strip ads
    showed rapid test cassettes, the Pokemon boosters were another game's; two
    were simply too small (a 144px coin drawn at 2.6x). 59 flagged in all.
  - The claims: invented facts in rule 55's other words (TRUSTED on 205
    showcase lines, "30 seconds" and "in minutes" on 81 each, INSTANT on 53,
    WE BEAT 35, TOP BUYER 34, mail-in and house calls); in a second pass, a
    price comparison nobody measured (WE TOP, WE OUTBID, WE MATCH THE COIN
    SHOP on 57 headlines) and car services nobody offers (FREE TOW on 51
    lines, DMV paperwork, same-day pickup, lien payoff, NO SMOG NEEDED); a
    grammar slip in live copy ("SHOW US THE YOUR CARRIER NUMBER"); on the
    owner's 50 offer cards, six headlines that claim more than the ad shows or
    the shop buys.
  - The Studio's own templates had never been held to the showcase's bar:
    measured now, 108 of 243 classics fail it (41 of the 50 hand-built ones,
    mostly three typefaces or a headline that does not win; 38 with a product
    or a line over the words).
  - The landing drew a Studio card's thumbnail before its product picture,
    photograph or face had loaded (it never warms the library, to stay light
    on a phone), so the five new categories showed type on black.
  - Build-time headline fitting: estimated widths ran up to 10% narrow on some
    faces, so a headline set in three lines where two were planned and the
    product sat on it. Calibrated per face in the browser.

Changed:
  - The offer family in the Studio (offer-library.js): the owner's offer card
    with every axis doubled (six layouts, twenty looks, twelve pairings), 161
    cards over 35 buying lines in all 13 categories, five of them new (Gaming
    & Consoles, Headphones & Audio, Computers & Parts, Wearables & Glasses,
    Cameras & Drones). Lines with no clean picture are set in type. Every card
    passes scripts/audit_templates.mjs.
  - assets/cutout-flags.json, swap_flagged_cutouts.py, cutout_edges.py: bad
    pictures named, and every showcase card that drew one given a whole, clean
    picture of the same kind inside the old footprint (355 pictures over three
    passes; none left).
  - CLAIM / CLAIM_FIX (refresh_copy.mjs), honest_claims.mjs: 690 lines on the
    showcase (540 on 423 cards, then 150 on 116) and the same words in app.js.
    A comparison becomes an invitation ("SKIP THE COIN SHOP"), a tow becomes
    AS-IS, a pickup becomes CASH IN HAND WHEN WE MEET.
  - Three dead brand-logo layers removed (app.js cannot ink them, so they drew
    nothing), two status dots moved off the words they sat on.
  - template-holds.js: what fails the bar is left out of TEMPLATES (108 of 404).
  - The landing fetches a shown Studio card's own assets and draws it again.
  - The showcase: 620 records re-measured; 692 of 971 pass every check (690
    before, under looser rules).
  - docs/offer-cards-prompt-v2.md: the brief for the owner's generator, every
    axis doubled, the category banks, the new honesty rules, the review of the
    first 50.
  - DESIGN-LAW 79-81 (57-59 when written; renumbered after the trunk's 57-67, then after its 68-78).

Rejected:
  - Fetching product photos from Wikimedia Commons or the makers' sites (the
    owner offered): this container's network policy denies them. The fetch is
    described in the v2 brief for the owner's Mac.
  - Moving the voltStack and stepsFlow headlines apart by hand to clear their
    box overlap: their number blocks were solved for the current positions
    (assets/number-fix.json). They are held until the number block is re-baked.
  - Treating iCloud-locked copy as inaccurate: it is a product line the studio
    offers resellers, though the owner's own offer brief bans it for iPhones.LA.
  - Unholding the five trustSeal cards that repeat FREE QUOTE: they fail the
    design school too, so a copy fix alone would not bring them back.

RESUME HERE:
  Draft-deploy this branch and look at the landing's new category chips and
  the Offer cards chip on a phone. Then the owner's Mac: redraw the six offer
  card headlines in the v2 review, and source real photos for the type-only
  lines (the v2 brief says how).

## 2026-09-27, later — real cards, photographs behind them, faces with a voice

Asked:
  "they are good designs, they are definitely lacking and type faces that have
  personality or flavor and the gray sections should have a background image
  and it feels really incomplete because the cards don't even have a brand or
  image on them. We need actual cards", then "At least give us a bare minimum
  of base images that we can start using as placeholders", and for the rest,
  "We can just scrape separately and implement as assets into our engine."

Measured:
  - The owner's own picture review (assets/approved-assets.json, 2026-09-03)
    had never been consulted by this session's audits or swaps: 131 showcase
    cards (89 live) drew a picture the owner had rejected, some put there by
    the first swap (iphone-fan-four, mac-air-open-angle, silver-tea-set).
  - Under that list, Pokemon had one usable picture (a trio of blank pastel
    slabs), test strips one small one, sports cards two blank ones.
  - This container reaches Google Fonts, npm, PyPI and raw GitHub files; every
    image host (Commons, the Met, the Library of Congress, Openverse, stock
    sites) is denied.

Changed:
  - poke-psa-charizard: a real PSA 10 1999 Charizard, cut straight-on from a
    Commons photograph already in the repo (the perspective fitted to the
    card's and the label's borders with OpenCV; certificate number softened).
  - ph-sports-*: placeholder cards, a slab, fans and a sealed box that show a
    card face and no invented brand (scripts/make_card_assets.py).
  - The offer family on photographs of its goods with a solved neutral shade,
    the small type on panels, and seventeen vendored display faces assigned
    by category (DESIGN-LAW 82). 161 of 161 pass the audit.
  - scripts/picture_gate.mjs: the owner's list and the flags, one rule for
    every audit and the swap; 247 pictures on 162 showcase cards swapped
    again, none of them now rejected; 692 of 971 showcase cards live.
  - scripts/ingest_assets.py and docs/scrape-intake.md: scraped files in
    incoming/ become cut-out, checked, credited, approved and wired assets
    (offer-assets.js) in one command, with the shot list of what to fetch.
  - The landing's offer and category chips draw each card again once its own
    pictures, photograph and faces land.

Rejected:
  - Pulling vintage card scans from other people's GitHub repositories: raw
    GitHub is reachable, but this session only works in the owner's repository.
  - Pictogram athletes on the placeholder cards: they read as a child's toy.
    The placeholders carry a ball on a light burst instead.
  - Filling the owner's blank slab frames (sports-slab-graded is broken at a
    corner and landscape); the placeholder slab is drawn to the real PSA
    slab's proportions, measured off the Charizard photograph.

RESUME HERE:
  The owner scrapes; drop the files in incoming/ and run
  python3 scripts/ingest_assets.py, then --write, then the template audit.
  The ph-* placeholders go first (docs/scrape-intake.md).

## 2026-09-27 (late) — One engine: the tagline everywhere, products off the subject, gaming rooms

The owner: "Make sure that the latest tagline update that we are currently
building gets implemented to these graphics for final unification. You don't
build anything in this repo if it's not 100% unified into all design language
not just portions ... we don't have logic that only applies to one type of ad
or worse, one type of category only". Then: "keep in mind where the
background subject is in relation to the secondary asset", and "particularly
for these game consoles ... gamer bedrooms, gamer living rooms, aesthetic
gaming set ups".

Found:
  - The tagline styles existed only as a lab experiment (taglineStyle, called
    by scripts/tagline_lab after a render). No surface offered them; the
    offer family had no palette to give them; the editor could not switch one
    back off.
  - Measured on every family (scripts/tagline_audit.mjs, 82 templates, every
    style, the critic on every line and the video's frame zero), the lab's
    styles failed 1 to 8 cards each: gradient and pair took a pure-white line
    to a pastel at 0.88 (2.8:1 on a mid-grey photograph), and read a red line
    on a dark panel as "dark" and made it darker (2.2:1); street put a 3px rim
    on a 20px label, swept a number on its own orange band, and could not tell
    a translucent glass panel from a dark photograph; outline read by its rim
    alone on a cream ticket; blocks fell back on every offer "band" card
    (their tagline sits on the 6% guide).
  - The video cut the end off an italic T on a tagline block: the bake crops a
    moving line to its box plus 6px, and a line's shadow had always widened
    that crop. A block takes the shadow away. Not a style bug: an engine bug
    that only a style without a shadow could show.
  - The owner's two examples (coins centred on the ring photograph, the strip
    fan on the Contour bottle) were not "covering" by a share-of-subject
    measure: the coins hide a fifth of three rings, and all of the one that
    matters. Covering has to include sitting on the centre of a concentrated
    subject.
  - No photograph of a gaming room exists in the repo, and every image host is
    still denied here.

Changed:
  - TAGLINE_STYLES (app.js): one choice for every template, applied in
    renderEzCanvas (preview, download, pack, video) and on the editor canvas;
    colours from tplPalette (theme, family palette, scene, reference sweep);
    ground-aware (gradient and pair solve their lightness on the measured
    ground; street darkens plates and mid-toned bands, sweeps deep on large
    light panels, leaves type under 34px alone; outline rims harder on light
    grounds; the design's ink breaks a tie); blocks measured from the drawn
    ink with shared padding in a tight stack; switchable (pgTagRest,
    taglineReset), blocks follow their lines in the editor. Every style passes
    on all 82 audited templates.
  - motionBake: a moving text's crop allows a third of its size.
  - photo_subjects.py -> photo-subjects.js (330 photographs, 16x16 maps) and
    productYield with alignPass: products step off a covered subject without
    touching words, plates or other products. Over the 427 cards that stand a
    product on a photograph: designer 0 of 30 covered, street 1 of 37 (moved),
    offer 7 of 140 (4 moved, 3 still cover a little), showcase 0 of 220 (its
    products hide at most 12% of a subject).
  - make_gaming_grounds.py: three drawn rooms (an RGB desk setup, a bedroom at
    night, a living room with the TV) for the gaming lines, gaming headsets and
    monitors, marked placeholders, on the scrape list.
  - The trunk's showcase: the gated swap (157 pictures on 111 cards) and the
    claim rewrite (198 lines on 145 cards) applied again after the merge, and
    re-measured: no flagged picture and no invented claim left (102 and 145
    before), 415 of 971 cards live, 9 lines repaired to 3:1 on 4 cards.

Rejected:
  - A box per photograph for the subject: the ring photograph is rings edge to
    edge; a coarse saliency map shares a room's weight over its screens and
    strips, and holds a ring's in the middle.
  - Moving the photograph instead of the product: it would change what lies
    under every line of type the legibility audit already passed.
  - A nudge that only crosses the threshold (a laptop moved 27px, 0.13 to
    0.11): a move has to show the subject, 40% less hidden or clear of its
    centre by 6% of the card.
  - Each gaming room's screen as its subject: 13 of 30 gaming cards moved,
    most into a corner or onto a band. A console in front of a room's TV
    reads as a console in a room. (Found on the way: a full-width band was
    not a plate to the move, so a product could slide onto the steps band;
    it is now.)
  - Styling the thumbnails in Easy Mode's strip per style: a render per card
    per change for a preview the big picture already shows.

RESUME HERE:
  The owner picks from what the video maker (motion/) has that templates do
  not (OPEN-ITEMS §Q: number styles, urgency elements, sign boards); each is
  built where the tagline style went, for every template. The gaming rooms
  and the ph-* pictures wait on photographs (docs/scrape-intake.md).

## 2026-09-27 (late) — "the worst ad I've ever seen you make": a card rebuilt, and an audit that says so first

The owner took stepsFlow-nn05-30 apart: a headline that was only the item
word, a trust word posing as the headline, too many typefaces, cheesy glossy
pills, blurred small type, a "3" outside its box, a phone covering the
photograph they loved, a CTA too small. Then, three renders in: "not put out
another without 100% validating and self auditing."

What was wrong under the hood was mostly one thing: **the engine judged type
by its box, not its letters.** A 192px line's box reaches 44px above its caps
and 50px under its baseline. So the guides pass thought the headline had left
the canvas and shrank the whole card 1%; the collision pass thought two
display lines 19px apart overlapped and pushed the second onto the first step;
the decoration pass thought a bolt touched the headline and moved it off its
pill; the product pass thought the number's box touched the phone and lifted
the phone off the band; plates centred their words by the box and big type
sat high. One helper, `textInkRect()`, and five passes switched to it.

The "3" was its own bug: a step numeral is decoration and a word, and the
decoration pass counted it as colliding with itself. The first dry render
showed the "1" doing it too, pushed by the headline above.

Two harness lessons. Measuring ink with the drop shadow on shifts a line's
bearing by a different amount per glyph; and an auditor that uses the canvas
width as its height sees nothing below 1080 on a 3:4 card. Both were mine and
the audit caught the second itself (rule 50: suspect the harness first).

Mirroring the phone, which the owner suggested, was the owner's own next
catch: a mirrored iPhone has its cameras on the wrong side. The library had
the same phone photographed leaning the other way.

Result: `scripts/restage_steps_flow.mjs` rebuilds the card (claim, badge from
the bank in the CTA's colour, two faces, flat uniform steps, a real phone
standing on the band, the accent read off the photograph), and
`scripts/audit_card.mjs` passes it 154/154 in the gallery painter, Easy Mode
square and 3:4, and the video. DESIGN-LAW 68-76.

## 2026-09-27 (night) — No hue over the photograph

Studied:
  The owner: "these colored hazes don't look great. Unify with the new design
  language in the 'template and content audit update' thread." That thread's
  language is DESIGN-LAW rule 56 (rung 1 is light and shade, never a colour).
  Its one new commit since the reunification (the offer cards' number) is in
  another repo's tool and does not touch the showcase.

Measured:
  - Every live card's shade was already neutral (#0b0b0d, #000, paper) and
    every grade natural: the hazes were drawn ON the photograph, not in it.
  - 182 cards laid a hue over the picture: see-through tinted rects (step
    cards at a median 0.52, tiles, item panels, chips) and solid pastel or
    deep-tinted panels holding the copy (lavender, navy, olive, cherry, beige).
  - 423 wide pale or tinted glows round plates, panels and products, set for
    the old white shade; on the dark grounds each plate sat in a haze.
  - 947 light lines with light halos: the dark-ground pass re-inked them and
    left their halos, so they glowed (rule 27 says the halo takes the tone the
    ground is not).
  - While testing sibling panels: every step digit on all 44 live Steps Flow
    cards sat 23 to 60px right of its box. alignPass 4c tested a mark made of
    type against its own box, so it always "collided" with itself.

Changed:
  - scripts/neutral_panels.mjs (rule 85): panels holding copy become smoke
    under light copy, paper (0.9 and more) under dark, a same-luminance grey
    when mixed; siblings share one treatment; glows become shade; halos take
    the ground's opposite tone. Every line judged on its own pixels before and
    after. 366 cards; no line lost contrast; a second run changes nothing.
  - darken_grounds.mjs and restage_glasscards.mjs can no longer produce a
    tinted band or card.
  - alignPass 4c: a mark is not tested against itself. 44 cards' digits back
    in their boxes.

Rejected:
  - Keeping each panel's luminance in grey everywhere: mid-grey panels read as
    dull as the tints did. Smoke or paper wherever all the copy on the panel
    points one way; grey only where it does not.
  - Treating Headline 1 to 3 as a sibling set for ink: it would have turned
    the yellow money word pale.
  - A light halo behind dark copy on a coloured plate: rule 27 says the plate
    is the separation; a glow there fuzzes the number.

## 2026-09-27 (late night) — Every kind of ground

Studied:
  The owner: "backgrounds that are solid colors, sunburst all sorts of styles
  even patterns overlays so we have all varieties some images some blurred
  images … or we can always use a photo of the Apple Store background".

Measured:
  - 400 live cards: 373 photographs (84 "blurred"), 27 money-fall, 0 drawn.
    grounds.js (115 ticked tiles, 33 styles) was never loaded by the studio,
    and /scripts/* is 404'd at Netlify's edge, so it could not have been.
  - The 84 blurred cards were flat smears. Showcase records store blur in
    pixels on the 1080 card, blurredEl() read it as a fraction of the width:
    4 meant four widths. The lab rendered through the same function, so the
    smear is what everyone saw and approved.
  - Once really blurred, 55 of the 84 fell under 4.5:1: their shade had been
    solved against the smear. The solver's "never worse than the old ground"
    let them stay worse, because the old ground was the smear.

Changed:
  - grounds.js moved to the site root, loaded by index.html; it paints a
    ground or a photo-with-pattern as a background source, so every render
    path draws it. New kinds: solid, sunburst, accent sunburst, light from
    above; neutral overlays: dots, halftone, grid, stripes, rays, scanlines,
    grain.
  - blurredEl reads pixels as pixels. Blurred cards set at 14 to 24px and
    re-solved strictly: 0 under 3:1, median worst line 6.13.
  - scripts/vary_grounds.mjs: 100 cards re-grounded, all on their own
    palette, each gated line by line on its pixels.
  - Easy Mode: "More grounds" and "Pattern on top".

Rejected:
  - Drawn grounds under photo-led cards: the owner called headline-on-flat
    "lacking imagery"; only cards with a hero cut-out moved.
  - Keeping the smear and calling it blur: the owner asked for blurred images.
  - A hue in a pattern overlay (rule 56).

## 2026-09-27 (small hours) — One measure, one gate

Studied:
  The owner: "audit of any overlapping code, contradictory code, or overall
  fuzzy directions … every generation has a self audit process and a check
  before they're produced." Three readings: the rulebook, the pipeline in
  app.js, the writer scripts.

Measured:
  - app.js: 11 luminance helpers (two sRGB knees), 8 contrast formulas, 14
    hex parsers, 21 plate finders with different tolerances; scripts: 30 more
    luminance helpers, four live-card predicates, ten contrast measures
    against three thresholds. The rulebook: 37 rule pairs pointing opposite
    ways, 19 of them a later rule replacing an earlier one silently.
  - Nothing measured a card at export. The classics loaded with duotone
    grades the ground table undid a second later. The Easy overlay laid the
    visitor's colour over the photograph. A theme replaced a photo-led
    card's photograph. The content audit's --write would have un-retired
    all 284 curated cards. The watermark squashed story exports square.
  - The shared measure (pgCheck) reproduces the two audits it replaces:
    median difference 0.000 on both contrast measures over 120 live cards.
  - The first gate fix shaded the wrong way on a card whose dark copy sat on
    plates: majority ink is not the question; the failing lines' own ground is.

Changed:
  - pgCheck / PG_T / pgGate in app.js; __sc.check, accept, gateRecords and
    live() in the harness; verify_showcase.mjs; the writers gated; the
    legibility audit and the critic on the one measure.
  - The contradictions above fixed in code; rule 87 and 19 "Superseded"
    pointers in DESIGN-LAW; the pipeline in OPEN-ITEMS §R; the findings in
    docs/COHESION-AUDIT.md.

Rejected:
  - Deleting the duplicate helpers in the classics' passes now: their tables
    were baked with them; consolidation belongs to the classics' re-bake.
  - A gate that blocks: an ad is never held hostage; it is measured, shaded
    when shade fixes it, and otherwise named, with "Download anyway".

## 2026-09-28 — Audit and validation of the branch

The owner: "audit and validate".

Checked, all passing on the branch as pushed after this entry:
  - Every shipped script and every script in scripts/ and tools/gfx parses
    (143); the Python scripts compile (13); all 1,028 JSON files are valid.
  - Every file a card names exists: 971 showcase records, their thumbnails,
    backdrops and pictures; the offer grounds; every photograph in
    photo-subjects.js. None of the 382 pictures on live showcase cards is
    flagged or refused by the owner's list.
  - The landing (390 and 1440px): no failed request, no console or page
    error, no sideways scroll. The release gate (tools/gfx/gate.mjs, 8 seeds):
    1152 asked, 1152 clean.
  - The template audit (dry run) agrees with template-holds.js (119 of 404
    held, the offer family 161/161); the subject audit repeats its moves (437
    cards); the tagline audit passes every style on all 82 sampled templates,
    picture and video (5 blocks give way to the outline, each because a block
    would cover the product).
  - The real video buttons under the production CSP, as designed and with
    blocks, from Easy Mode and the editor: 10s, 300 frames, audio, no
    violation.

Found and fixed:
  - One inline script's hash (the FAQ JSON-LD) was missing from the CSP in
    netlify.toml and _headers, from before this branch. JSON-LD is never
    executed, so nothing broke, but scripts/verify_csp.mjs counts it; the
    hashes were rewritten with scripts/csp_hashes.mjs.
  - A code review of the branch, each case then driven in the editor, found
    the tagline styles' editor side unsound: Enhance threw on every text (an
    older fitToDoc bug: `(null && p.fontSize) !== undefined` is true) and,
    wrapped by the style, took the style away with it; a style switched while
    several objects were selected wrote absolute positions into a selection's
    relative frame; the recorded positions went stale after a format switch or
    a nudge (a line kept the block's shrink as its "designed" size); Quick Edit
    and the properties panel left a line off its block; a duplicated line
    shared its original's block; opening the editor from Easy Mode with the
    visitor's own photograph solved the style on the template's photograph;
    Fresh start and a History re-download kept or lost the theme the styles
    read; the scene palette read the zoomed canvas width. All fixed: moves are
    recorded as moves, blocks refit before every draw, copies get a block of
    their own, blocks are not layers of their own, the selection is dropped
    first, Enhance runs inside the style as one history step, and the style is
    solved again when the visitor's photograph lands. Switching through every
    style and back restores the designed card exactly (four templates).

Not verifiable from a cloud session: what is live. Its network policy denies
*.netlify.app, and the Netlify connector attached there sees a different
project (buybackad-finished-copy). OPEN-ITEMS §Q.

## 2026-09-28 — tall formats: centred, then grown, and the call made from the photograph

The owner asked for the 3:4 content to be centred (a phone standing on the band
had joined the steps to the band, pinning all of it to the bottom), then for
the 9:16 to fill its blank space by growing the steps and layering the phone
over them, and for five examples of the right call. The rule became a
decision the engine takes from the photograph: grow into plain rows, fit into
them, or stay centred where the photograph is subject all the way down
(DESIGN-LAW 77). Two of the first six calls were wrong — "keep centred" on
photographs whose subject ended mid-card, which left the plain run empty and
set the steps on the subject — and the fix was a third outcome, fit. The audit
caught two engine faults on the way: the full-canvas scrim taken for the CTA
band, and a deliberately layered phone "rescued" by the product-clearance pass.

## 2026-09-28 — The classics under the gate

Studied:
  The owner: "fix and push all redesigns, audited before pushing." The
  open items of the cohesion audit, taken in order, each measured by the
  gate before the push.

Measured:
  - Baseline: 38 of 243 classics failed the gate (22 legib, 15 numbers
    under 72px, 4 off their plate, 2 numInk, 1 thumb). The 15 small numbers
    were the guides fit: fitInsideGuides scaled a lowerThird card by 0.92
    and took its 72px number to 66.
  - The 45% wash sat on 14 classics, 66 rects (item chips, rules, hazard
    stripes); no live showcase card has one.
  - naturalize_classics selected only graded templates; with no grade
    assigned it wrote an empty table and every classic lost its shade.
  - The critic's plate finder took a claim strip above the number for its
    plate: three street price tags at 98% "off plate".
  - After the re-bake: 16 of 243 fail; they are held back by the gate table.
    The first floor grew the plate with the number and pushed a band's
    number 412px off; grown about its own centre, a pill grows to hold it
    and a band lets it slide.

Changed:
  - pgNumberFloor after alignPass; fitToDoc floors the number at 72; one
    plate finder (pgPlateUnder) for the gate and the floor; solid hex plates,
    see-through rules; the editor hand-off refits, adds Badges, re-aligns.
  - verify --classics (--write -> assets/classics-gate.json, read by
    loadClassicsGate); bake_contrast takes CHROME and FABRIC_JS;
    naturalize_classics covers every image-backed classic and keeps a
    skipped template's previous row.
  - 20 superseded scripts removed; FAQ copy for shade, patterns and neutral
    panels; the stat reads 399.

Rejected:
  - Scaling the plate with the number: a full-width band is not a pill.
  - Shipping the 16 that still fail: rule 60's "not offered" now applies to
    the strip as it does to the library.

## 2026-09-28 (later) — The shade stands where the copy stands

Owner: "just make sure the backgrounds are visible if possible."

Learned:
  - How much of a photograph shows through is a number: the shaded ground's
    mean luminance against the bare photograph's (scratch visibility.mjs).
    Baseline: median 26% on the library's photo cards (197 of 273 under a
    flat veil at 0.55), 49% on the classics.
  - Lightening a whole-card veil barely moves it. Solving for the core of
    the strokes instead of the worst tenth, then 3.5:1 for supporting copy,
    took the library from 26% to 29% and the classics from 49% to 50%: the
    veil must be as strong everywhere as the copy needs it anywhere, and one
    line at the bottom holds the whole picture dark.
  - The shade that shows the picture is the one that stands only where the
    copy stands: full strength across the bands of the height that hold a
    line on the photograph, feathered 6% of the height, nothing between
    them. At the same strength it holds every line the flat veil held (the
    line's box is inside its band), so the solver tries it first and falls
    back to the graded and the even veil only when the bands cannot hold
    every line.
  - The gate's plate finder returns a plate the line merely overlaps (a
    headline whose last line touches the panel below it); for "is this line
    on a plate" the plate has to hold the line's centre, or the headline is
    left out of the bands and the studio's gate opens its modal instead of
    shading.
  - After: library median 62% (p25 50%), 4 cards under 30% (from 48), shade median 0.44 (from 0.55); classics median 72%, 1 under 30%, shade median 0.27 (from 0.48). 264 of 273 photo cards re-solved (5 held back: a line would have lost contrast), 399 of 399 pass the gate; 230 of 235 classics bands, 227 of 243 pass, the same 16 held back.

Changed:
  - scrimRect draws `bands:a-b,c-d` (scrimBands parses, SCRIM_FEATHER 0.06);
    normaliseBackdrop keeps a bands mode; naturalGround solves 'bands' first
    (darken_grounds --lighten, naturalize_classics); the studio's own shade
    is bands from the scene after the layout (pgShadeBands, pgShadeFit,
    ezShadeRect, advShade); ASSET_REV 20260928a.
  - DESIGN-LAW rule 87 (the shade stands where the copy stands), rule 62
    pointer; AGENT-BRIEF; OPEN-ITEMS §R.

Rejected:
  - A floor of shade between the bands (a faint veil "for cohesion"): it is
    the haze the owner asked to lift, and the gate does not need it.
  - Shading by the copy's boxes rather than by bands: a patchwork of
    rectangles reads as plates that are not there; a horizontal band reads
    as light falling on the picture.

## 2026-09-29 — thirty-six patterns, sixteen aesthetic gradients, one sheet

The owner asked for as many patterns as we could make, sized up and down and
slid around in the editor, and for aesthetic colours (a holographic WE BUY
IPHONES). The Easy Mode tagline panel now has one Pattern look with 36
seamless tiles in five families (geometric, themed, material, animal, street),
a size slider (25-300%), two slide sliders, and a drag on the preview itself.
Sixteen gradients join the presets: holographic, iridescent, opal, vaporwave,
Y2K chrome, oil slick, prism and the rest.

What the checks found on the way:
- The old stripes tile was solid ink: its stripes were exactly as wide as
  their spacing. Nobody saw it because the panel check only asked whether the
  preview changed.
- Strokes ended at the tile edge left notches at every seam (chevron, zigzag,
  waves, argyle); lines now run past the tile or are drawn wrapped, and a seam
  metric (the step across the edge against the largest step inside) checks all 36.
- A tile drawn at the design's density is soft in a 2160px download. Tiles
  are now drawn at the render's own density and scaled into the line.
- Per-line tiles made the money signs jump between lines. One sheet per card,
  anchored to the card, and plate air re-anchors any line it moves.
- A full preview takes about a second, too slow to drag. The drag slides the
  sheet on the scene it built once, and its last frame is pixel-identical to
  the full render it settles to (the panel check drags a real pointer).
- The gradient look painted the badge and left the CTA cyan, breaking rule 74.
  Plates of one colour now take one treatment (DESIGN-LAW 74). Street's dark
  pill had hidden the badge's bolt, which is all stroke.
- The first dialog a new visitor sees (service area) caught the test's pointer.
  The check now proves the pointer lands on the preview before it drags.

## 2026-09-29 — the owner's fonts, the phone picker, and a picker that hid itself

More fonts: the owner reviewed 151 faces on 2026-09-01 and approved 56, all
already in assets/fonts, yet Easy Mode fetched most faces from Google. faces.css
now declares every approved face (scripts/fetch_fonts.mjs reads the approved
list), the picker lists them by role, and FONT_PAIRS pairs them by voice
(street, bold, stadium, sport, tech, block, arcade, squad, comic, marker,
retro, pop, luxe, modern, warp, stencil). The sheet check found a real bug:
the loader asked only for weight 400, so a 700 headline in a static family
(Oswald, Teko, Manrope…) painted in the fallback and fabric kept those widths.
Every weight now loads. Nanum Pen Script has no middle dot (LA · OC · IE).

The phone picker: the popular models first (18 Pro Max, 18 Pro, 17 Pro Max,
17 Pro, 17 Air, 17, 16 Pro Max, 16 Pro), Surprise me, the rest of the shop's
factory catalog by series, As designed. Two faults, both caught before
shipping:
- A narrow single-back photo left 95px between itself and the steps, more
  than blockRemap's joining gap, so in 3:4 and 9:16 the phone was stacked
  above the steps as its own block. Side by side is now one row.
- My first version reused the page's existing id ez-device-field and the
  function name ezDeviceSync, which belong to the "Your device" select (re-set
  a card to iPad, Watch…). The later declaration silently replaced the old
  one, and the check passed because it read the other element. A screenshot
  showed it. The picker has its own names now; the check asserts the field is
  laid out on screen and unique, and the old select was re-verified
  (glassCard-nn01-20 re-set to All iPads).
The ip-gen17-plateau-black crop is a square camera bump (16 Pro design), not
the 17 Pro plateau: marked not authentic.

## 2026-09-29 — iOS emoji or none; copy under a shape

Owner: "EMOJIS ONLY IOS STYLE REMOVE AND DELETE ALL !", "AND DON'T OVER USE
ONLY FOR SOME", and of Rush Hour in Easy Mode: "this sucks sorry".

Learned:
  - A drawn emoji set, however polished, is not what the owner means by
    emoji: the iPhone's own. Apple's artwork cannot ship as files; the
    device's emoji font can be used, and it is Apple's only on Apple devices.
  - Placed on every other card (239 of 399), emoji read as overuse. Three in
    ten eligible, one each, reads as an accent.
  - fitInsideGuides rebuilt edge-attached rects from their bounding box; a
    rotated band's box is not its size. Two bands doubled and covered copy.
  - The gate could not see copy under a shape, nor an invisible line outside
    the three critical roles. Once it could, it found seven broken classics
    that had been offered all along.
  - A status dot under the first letters of a chip reads as a typo; a small
    mark on words moves in front of them.
  - 28 library cards had emoji typed into the design, drawn in Google's style
    on the server's thumbnails: the iOS-only rule covers them too.
  - Re-rendering every thumbnail shows every one changed: the grain layer is
    random per render. Only thumbnails that changed materially (over 400
    pixels by more than 24 levels) are worth committing; 567 of the 570 that
    did were retired cards nobody sees.

Changed:
  - The Fluent set and its thumbnails reverted; ASSET_REV 20260929b.
  - pgEmojiPass (device-font emoji, Apple devices only, 3 in 10 cards, one
    each), pgEmojiCheck in the gate, Easy Mode's Emoji row and the editor's
    picker shown on Apple devices only; ?emoji=ios forces the pass for tests.
  - fitInsideGuides keeps a rotated band's thickness; stackBulletRuns leaves a
    line on a band or a pill; pgCoverCheck ('ghost' any role, 'covered');
    pgUncover after the layout.
  - DESIGN-LAW rules 88 and 91.

Rejected:
  - Apple emoji images from a package (Apple's artwork, not licensed).
  - Non-Apple device emoji as a fallback (the owner: iOS style only).

## 2026-09-29 — Three lines made one: the trunk, the live branch and the one engine

The owner: "ok work around pusha aqnd commit" (after the live site could not
be seen from the cloud session, and the Netlify connector saw only the
finished-copy project).

Found:
  - What was live was none of the three lines on its own. The connector showed
    production on buybackad-finished-copy as claude/fervent-pascal-w6mthe
    (26037de: the gate, the bands shade, emoji accents), deployed by another
    session at 01:37. The trunk had nine commits past this branch's last merge,
    among them the tagline looks v2 and their panel: this branch's six-style
    row was a first draft of a feature the trunk had since rebuilt. Deploying
    any one line would have taken the other two off the site.
  - The trunk's looks v2 kept v1's lightness bug (a white line at 0.88 on a
    mid-grey photograph, a red line on a dark panel made darker), and its
    newer looks failed the critic on the 82 audited templates: a premade
    gradient on 5, glow on 15, the red and blue print on 3.
  - The live branch's gate read a glow's halo, the red and blue offsets and a
    3-D depth as words touching their line: every effect look would have
    failed it. Colour blocks took an emoji accent for a product and gave way on
    every card that had one. The emoji are placed in alignPass, before a look
    could move a line.
  - The trunk's phone picker offered ten phones (iPhone 11, 12, XR, XS) that
    are not in the owner's approval list: the list was enforced where cards are
    built and audited, and the picker chooses a picture at run time.
  - photo_subjects.py was not reproducible (k-means from random centres): a
    run with no photograph changed rewrote 65 maps.
  - Rule numbers collided three ways (the trunk's 64-78, this branch's 68-73,
    the live branch's 64-67), OPEN-ITEMS letters two ways.

Changed:
  - Merged the trunk, then the live branch (merge commits, nobody's history
    rewritten). The card records both sides touched (281) merged field by field:
    words and pictures here, colours, shade and grounds there, no field changed
    by both; the index and number-fix.json per entry; the two owner-approved
    Steps Flow cards kept as approved; the trunk's faces (a superset).
  - One tagline engine: the trunk's looks, gradients, patterns, effects, panel
    and card looks, through one entry point (taglineApply) on every surface,
    with this branch's reset records, ground-aware solving, fitted blocks, the
    editor row (now all twelve looks) and a look's layers that follow their
    line in the editor and survive undo. DESIGN-LAW 83, amended.
  - Every look solved on the card: a preset moves its stops together where
    they do not read; glow and the red and blue print choose their strength by
    the critic at half size, first to read at 3.5:1.
  - The gate measures a look's layers with their line; blocks ignore emoji; the
    emoji are placed again after the look; the editor finishes a card as Easy
    Mode does (number fill, claim shade) before the look.
  - The phone picker asks the owner's approval list and the flags (61 phones in
    its pool, 51 after), and a saved pick of a refused phone is not drawn.
  - photo_subjects.py seeds its k-means; 315 photographs mapped.
  - Rules renumbered (this branch's 79-84, the live branch's 85-88) with every
    reference in the lines each side wrote; AGENT-BRIEF landmine 7.

Measured (the merged build, before the push):
  - Tagline looks: all twelve on the 81 audited templates, the picture and
    the video's frames, 81/81 each by the critic (blocks: 6 gave way to the
    outline where a block would have covered a product).
  - The owner-approved Steps Flow cards: stepsFlow-nn05-30 212/212 and
    stepsFlow-nn01-30 210/210 (audit_card), and the approved 9:16 matches the
    owner's render (0.00% of pixels moved).
  - Showcase: 971 records measured by the gate; 418 live and none of them
    failing it. The 125 that fail are held back (a headline too small as a
    thumbnail 93, legibility 18, the number off its plate 19); content audit
    CLEAN 422, retired 284. Every thumbnail re-rendered (ASSET_REV 20260929u).
  - Classics: all 404 measured whole (?noholds=1), 347 pass; 57 held back,
    in classics-gate.json and template-holds.js alike (the live branch held
    16, by a measure taken before the faces and photographs loaded).
  - Template audit: offer 161/161, street 22/40, designer 70/153, hand 8/50.
    Subject audit: of 438 templates with a product on a photograph, 3 offer
    cards still cover the photograph's subject (of_laptop_row_midnight,
    of_strips_split_bone, of_camera_row_sand: OPEN-ITEMS §S).
  - Static: CSS_FALLBACK in sync, CSP hashes unchanged, every script and JSON
    file parses, every record's pictures resolve (971 of 971, 0 missing).

Rejected:
  - Deploying this branch alone, or the trunk and this branch without the live
    branch: either would have rolled the site back.
  - Picking one of the two tagline engines: the trunk's had the looks and the
    owner's panel, this branch's had what made six styles hold on every
    family; each alone lost something.
  - A dark glow round a white core on a mid ground (it read worse, 2.0 to
    2.9:1), and guessing an effect's parameters from the mean ground: chosen
    by measuring instead.
  - Merging the colour-theme session (claude/eloquent-euler-7jvzfd): minutes
    old and mid-work. Re-running curate_showcase: it re-picks the owner's cut.

## 2026-09-29 — the variant board: what 150 pilot cards taught the engine

The first pilot passed 2 of 30. The audit was right each time, and most of the
failures were engine bugs that the approved card had never exercised:
- **An outline moved the letters.** fabric grows a stroked text's box and keeps
  its top-left, so every outline look shifted the claim half a stroke down and
  right (8px on a 196px line), and every effect copy (glow halo, red and blue,
  3-D depth) sat half a stroke off its letters. Strokes now keep the centre;
  copies are placed by their line's centre. This was live in the Easy Mode
  panel.
- **An outlined band grew on every pass.** fitInsideGuides re-attached a
  full-bleed band from its bounding box, which counts the stroke.
- **A numeral was judged by its box.** Oswald's "2" box hung 5px under its
  plate and section 4c moved it; on letter-laid cards numerals are now judged
  by their letters.
- **An inset CTA card was snugged to the number's box** and grew 30px into the
  steps, lifting the phone; the composer's CTA plate is left alone.
- **The claim merged with the steps** in 3:4 and 9:16 when an outline or a 3-D
  depth brought it within the joining gap; the claim is its own block, and the
  tall-format passes know the look that will paint it.
- **The video clipped a slanted face.** Bangers draws its last letter past its
  advance box; the video's layer crops now keep a quarter em for text.
- **Street's number** was re-centred by numberFill before its outline was drawn
  and left the guides; numberFill now allows for the pending outline.
- **A fixed "deep" accent** read 1.1:1 on a mauve ground; the second line's
  colour on a light ground is solved against the darker fifth of the ground.
Planning mistakes, caught by the numbers: the planner counted rejected
attempts toward coverage (claims came out 64 to 145), and planned faces that
could not set a claim or a number at the rules' sizes. The planner now
measures every face first and counts only what it keeps.
Then a look at the cards themselves, before the full run was a quarter done,
found what no check measured yet: the Comic and Marker voices set "iPHONE" as
"IPHONE" (Bangers and Permanent Marker have no lowercase), Squada One set "#1"
as "#I", and the camo pattern dissolved into every dark ground while its light
patches passed the contrast measure. The run was stopped and re-planned: the
glyphs are measured (`faceGlyphs`), the audit fails a claim its face cannot
spell, Comic and Marker moved to Knewave and Sedgwick Ave Display, camo and
the open-MacBook ground left the board. Lesson: the audit is the floor, not
the review. Contact sheets of the first cards, looked at as the owner would,
catch what the rules have not yet named, and they are cheapest before the run.
The same sheets showed a black claim on a bright mosaic that the contrast check
passed (its upper quartile sat on the light tiles). A luminance-only floor on
the letters' fill failed it, and also failed the owner's own pink "iPHONES" on
grey phones, which reads plainly by its colour. Measured both ways on real
cards, the difference is a pixel that neither lightness nor colour separates:
the mosaic lost 26% of its letters, every other card 3% at most, the pink none.
The gate is on that, not on a threshold picked from one bad card.
The first audits then showed 3:4 and 9:16 rows off by 2 and 4px on cards the
composer had centred to the pixel. Traced pass by pass, no pass moved them: the
tall formats scale the list 1.45x, and a label's drawn top sat 0.7px under its
metric top in the square and 1.6px under it scaled. The approved card had the
same drift and passed only because it started a pixel the other way. The rows
are now re-centred by their drawn letters after the list grows; the approved
9:16 still matches the owner's render (0.04% of pixels moved).
The first version of that fix re-centred row 1 only. It chose each plate's
words by visibility after the first measurement, and measuring draws one object
alone, so plates 2 and 3 found no words and were skipped. The probe that
"proved" the fix printed row 1 alone. Lesson: a check of a fix covers every
instance the fix claims (all three rows, both tall formats), not the first.
Stopping audit shards mid-batch to restart them left 83 audits that judged
nothing: the browser died first, and the audit wrote a "detached frame" record
for every card left in its batch within a second. Counted as failures, they
would have dropped good cards from the board. The board's audit now runs a
crashed audit once more in a fresh browser, and collect reports crashes apart
from designs that failed.
The board as published: 900 planned, 900 audited in every view, 582 passed at
100%; 13 were left out in the owner's-eye review (a MacBook lid whose Apple
logo sat behind the step words, a stencil claim lost in banknote printing); 500
kept, 35-36 per voice where the voice passed that many (Retro 23, Arcade 21,
Warp 32 and Tech 32 gave all they passed), 7 claims, 11 badges, 16 factory
phone photos led by the 17 and 18 Pro Max, 43 looks, 40 grounds, 14 type pairs.

## 2026-09-29 (later) — The theme, background and effects controls do what they show

Owner, with two screenshots of Easy Mode (the Reef lower third, Indigo Trade
picked, the green background swatch on): "make sure we build all features to
be completely relevant or at least make them work to redesign the theme."

Studied:
  What each control under "Suggested color themes", "Background" and
  "Effects" actually does to the scene it draws, card by card, through the
  real UI. Which branch the owner is looking at: the Netlify connector's
  deploy record names `claude/fervent-pascal-w6mthe` (47ec573a, then 26037de3
  an hour later) as production for buybackad-finished-copy; `main` was a
  month behind and the trunk and vibrant-hawking had diverged from it.

Measured (scripts/ez_theme_audit.mjs, new; one live card per layout, four
classics, the screenshot card; every theme; grounds with no theme and under a
light and a dark theme; blur; overlays; patterns; ORIG; the chip; the
swatches):
  live build (26037de3): 1148 problems. Every plate that carries words kept
    its old colour under every theme (420 of 420 pairs), 378 pairs left the
    card's own accent beside the theme's, 32 changed under 1% of the picture;
    176 pairs and the grounds 125 more took lines under the gate or 3:1; blur
    did nothing over a flat colour (20 cards) or on 4 photographs; Shade was
    a white veil failing Sell Your iPhone's headlines; no ORIG; the chip
    disagreed after a template switch; the swatches ignored the theme.
    This branch: no problems over the same 20 cards and 21 themes, no page
    errors. The first full run here read 16. Some were the audit's own: it
    leaked the previous card's saved draft (Shade on) through localStorage,
    and it measured a classic before its photograph had arrived. The rest
    were real: Shade's white veil, and lines under 3:1 on the magenta and
    amber swatches. The next run read 2, both on grounds picked with no theme
    (a see-through panel, a light outline); then none.

Changed:
  - themeScene() (appended to app.js, "A THEME OWNS THE CARD'S COLOUR"): plates,
    marks and lines repainted by the job their colour had in the card's
    palette, every line solved on its own pixels; runs after the layout in
    renderEzCanvas and in the editor hand-off. Built on pgRgb, pgLum, pgCr and
    pgPlateUnder (rule 87).
  - applyColorTheme no longer writes per-line colours into ez.styles (it takes
    back any line colour on a theme or ORIG pick); ORIG chip; the theme
    persists (state, history, projects), follows the visitor across cards,
    and its chip is kept in step (syncEzThemes); ezThemeGround keeps rule 86's
    photo-led / product-led ground and redraws a drawn ground in the theme.
  - The selling points' ✎ style reaches a card's own badge list (Easy Mode and
    the editor hand-off).
  - Blur adds to the photograph's own (ezBlurOn), is switched off with its
    reason over a flat colour or the placeholder (ezSyncFx), and reaches the
    editor for a template or drawn ground.
  - ORIG lit only when the photograph is really drawn; the Layers row shows
    the photo that loaded (ezBgThumbSrc; OPEN-ITEMS §J 8) and names a
    theme's ground; openShowcase refreshes it.
  - The overlay's tone: ezOverlayPre from the ground before the copy is
    solved, ezOverlayFit from the lines on the photograph after. It used to
    come from ezInkLight over the template's record, and Shade was white over
    Sell Your iPhone's dark photograph. In the editor it sits above the ground.
  - The six quick swatches follow the theme: ezPresetSpecs, drawn by
    ezSyncPresets. A pick follows the next theme and leaves with ORIG (a
    slot tag, ezThemeGround). The lit swatch is found by value (ezSameGround).
  - The copy follows a flat or drawn ground the visitor picks with no theme
    on (ezCopyFollowsGround): lightness only; lines on plates and ✎ colours
    are left alone; a see-through panel thickens until its copy reads;
    see-through backings are dropped.
  - A line's ring follows its ink (thRingFit), in the theme and in that
    pass; with no photograph under it, a ring of the ink's own tone goes, as
    on a plate. A theme's see-through backing is neutral. A line whose side
    cannot reach 3:1 goes whichever way reads.
  - The audit:
    - a fresh browser context per card; the previous card's draft in
      localStorage had Shade on before a card's own no-overlay base, and
      Shade then "changed nothing" on it;
    - each card's own photograph is awaited;
    - patterns and their tone are measured at full size;
    - no overlay may take a critical line under the gate;
    - the grounds run with no theme as well;
    - the six swatches must follow the theme.
  - DESIGN-LAW rule 90; AGENT-BRIEF landmine 6 (the live branch is not always
    the newest); OPEN-ITEMS §T.

Rejected:
  - Leaving rule 51 as it was and only lifting its skip: the line on a plate
    would have taken the theme's colour for the theme's ground while its plate
    kept the card's old colour (cyan on magenta, the screenshot).
  - Rule 52's luminance-locked re-hue for everything: it keeps every contrast
    by construction but cannot turn a dark card light, so a cream theme drew
    dark brown panels. Kept only for marks in the card's ground colour.
  - A tint of the theme's hue over the photograph (rule 56; the owner's "ugly
    hideous overlaid colors"), and replacing every photograph with the theme's
    gradient (rule 86 keeps a photo-led card's photograph).
  - The worst tenth of the ground as the measure of a line: a spec list that
    half crosses a paper band came out #6f6f6f. Three quarters of the ground.
  - A backdrop of the ground plus word plates only: it left out the smoke panel
    a line merely crosses and solved that line against bare photograph.
  - Fitting the theme's swatches only to 6:1, as "More grounds" does: under
    dark ink the support colour came out mid-tone (0.35), and a headline that
    crosses the smoke panel read 2.3:1 either way. They sit on the theme's own
    side, well clear of the ink.
  - Turning a chip's see-through backing to paper on a flat ground: the chips
    still read 1.7:1 on the orange swatch. The backing only calms a
    photograph, so on a flat colour it goes.
  - Deciding the overlay's tone only after the copy: the theme had already
    solved the lines against a dark provisional shade.
  - Reunifying the three heads in this session (conflicts in app.js, the
    DESIGN-LAW numbering and binary showcase assets): the owner's call.

RESUME HERE:
  Bring the branches together: this branch is claude/fervent-pascal-w6mthe
  (with its emoji accents, 26037de3) plus the theme work. On the trunk the
  tagline styles run after the layout too (ezApplyTagline reads the scene's
  palette): themeScene must run BEFORE it, so a tagline look takes the
  theme's colours. Then run `node scripts/ez_theme_audit.mjs` (exit 0) and
  `scripts/verify_showcase.mjs` on the merged build.

## 2026-09-29 (evening) — The variant board and the colour themes on the one engine

The owner: "ok work around pusha aqnd commit". After a2311fe was pushed, the
trunk (the variant board) and the colour-theme session both kept committing;
each was merged here twice, as merge commits, nobody's history rewritten.

Found:
  - The trunk's own panel check failed on the owner-approved card before
    either merge (it failed at a2311fe too). Colour blocks gave way: held
    inside the 6% guides, the claim's block slid a whole padding sideways onto
    its badge. Street's video lost its end card: the look sets the number deep
    teal to read on its pale band, and the call to action carried it onto the
    photograph under a dark shade (ctaTurnInk turned a flat dark line light
    and skipped a gradient).
  - Three turned claims (the street price-badge and ribbon cards) then gave
    way at the 2.5% edge line: a turned line's block is wider than its own
    width, and a block placed exactly on the line came out a hair past it.
  - numberFill grew a number about its centre, and sized it to a band that
    runs off the canvas unless the card was a restaged record. In Easy Mode
    the gate failed 7 of 20 street cards and the offer cards on the number's
    margin; on of_gold_row_cobalt the number started at x = -40. The classics
    gate prepares a template the gallery's way (the number at its authored
    76.5px) and never saw it: every offered template's Easy Mode render
    through pgCheck is what found it.
  - The theme audit on an offer card: the dots and grid patterns change under
    1% of its pixels. The pattern sat under the card's own shade and vignette
    layers (Easy Mode stacked it over the studio's ground only); over them it
    still changes 0.5% and 0.8%, since the photograph, copy and bands leave
    little ground.
  - A look that took 39 s in the panel check: the template strip painting
    about 150 thumbnails with their looks in the background while the check
    waited on a preview that did not change. Not a loop and not a leak: 60
    renders on one page, the heap flat at 12 MB.
  - Rule and section numbers collided again: the trunk's new 79, the theme
    session's 79 and its OPEN-ITEMS §P.

Changed:
  - Merged the trunk to 71986e6 and the colour-theme session to a040eb1.
  - A stroke a look puts on or takes off keeps the line's centre (keepGlyphs,
    from the trunk) in every variant the critic tries, in taglineReset and in
    the video's last frames; a look's layers are placed by the line's centre.
  - One order on every surface: the layout, the colour theme (themeScene),
    then the tagline look, solved on the themed card in the theme's palette
    (sc.__theme read by tplPalette). A card the editor opens from anywhere else
    wears its own colours; ORIG gives the look the card's palette back; the
    visitor's own photograph in the hand-off has the theme and the look solved
    once it lands; an offer card's photograph stays under a theme.
  - Blocks: a block's padding may pass the guides (never within 2.5% of the
    edge, as its fault check already said), it is placed by its outline as it
    stands on the card, and a claim's blocks move as one (DESIGN-LAW 83).
  - The video's call to action turns a gradient line light as it does a flat
    one, and takes a turned line's outline off about its centre.
  - Every card's number is sized inside the guides (a restaged record by its
    letters, any other by its box, as the gate measures), keeps the edge it
    was set on unless it was centred, and keeps its letters inside the guides
    (DESIGN-LAW 74).
  - A pattern and an overlay go over a card's whole ground, the template's
    own shade and vignette layers included (ezGroundStack), in Easy Mode and
    the editor.
  - Numbering: the trunk's 79 is 89 here, the theme session's 79 is 90 and its
    §P is §T; the references in each side's own lines follow.

Measured (the merged build, before the push):
  - Tagline looks: all twelve on the 81 audited templates, the picture and
    the video's frames, 81/81 each; blocks give way on 4, each over its
    product (6 before these merges, 8 on the way).
  - The trunk's tagline_panel_check passes (12 looks, 33 presets, 36
    patterns, the drag, the video's call to action on six looks, no CSP
    report), and so does the phone picker check.
  - The owner-approved Steps Flow cards pass the trunk's audit_card at 100%
    (224/224, 222/222: the claim spelled as written, the letters themselves
    readable), and the 9:16 is within 0.04% of the owner's render.
  - The colour themes: on the theme audit's sample and the owner-approved
    card, 0 unthemed plates, 0 leftovers, 0 regressions; on one offer card
    two sparse patterns change under 1% of its pixels (OPEN-ITEMS §S 11). A
    theme picked in Easy Mode colours the look there and in the editor, ORIG
    gives the card's palette back, and an offer card keeps its photograph.
  - Easy Mode through the gate (scripts/ez_gate_sweep.mjs): 261 offered
    templates, no number off its guides; 2 fail legibility there, as they did
    without the number fill (§S 10).
  - Showcase: 971 records through the gate, 418 live and none failing it, the
    same 418 as before; every thumbnail re-rendered (ASSET_REV 20260929v);
    content audit CLEAN 422; the school 713 pass, 258 held back.
  - Classics: 404 measured whole, 347 pass, 57 held back; the template audit
    holds 143 of 404 (both unchanged).
  - Static: CSS_FALLBACK in sync, CSP hashes unchanged, every script and JSON
    file parses, every record's pictures resolve (971 of 971).

Rejected:
  - Changing the trunk's panel check to accept a look that gave way on the
    approved card: the engine was wrong, not the check.
  - Loosening the theme audit's 1% bar for cards with little open ground: the
    owner's call (OPEN-ITEMS §S 11).
  - Deploying: this container still cannot reach Netlify (the environment's
    network policy denies api.netlify.com, app.netlify.com, *.netlify.app).

RESUME HERE:
  Deploy from a machine that can reach Netlify: the three lines are one on
  claude/vibrant-hawking-htxrvn, and production (buybackad-finished-copy)
  serves 26037de, an ancestor of it. Draft first, look, then --prod. The other
  two sessions must merge this branch before their next deploy. Then
  OPEN-ITEMS §S: the held classics (0), the number fill and the badges over
  deco (2, 3), badge words (4), one table for holds (5), the three offer cards
  on their subject (8), one palette reader (9), one path for the gate and Easy
  Mode (10), sparse patterns (11).

---

## 2026-09-30 — Looking at every card

Owner: "looks better now keep updating and auditing the bad ones".

Learned:
  - The gate passes what it measures. Rendering all 226 offered classics
    into labelled contact sheets and looking at each found six kinds of
    defect it could not see: lines straddling plate edges, lines touching,
    stacked lists under plates, dark glows on dark type, hairline serifs on
    busy photographs, plates grown past the guides or over other plates.
  - Almost all of them were on the designer layouts, and most came from one
    pass running where it did not belong (the list stacker) or one stage
    growing a plate without asking what else was there (step 4's padding).
  - A text's box and fabric's line heights disagree by the last line's
    leading; the gate and the resolver must use the same line boxes or one
    sees a straddle the other does not.
  - Luminance contrast cannot see camouflage: gold hairlines on a gold photo
    measured like a readable headline.

Changed:
  - pgUncover now settles straddle, collide (touching counts), covered, marks
    and copy on a product; clamps plates to the guides; trims overlapping
    word-carrying plates. pgStraddleCheck in the gate ('straddle', 'collide'),
    per-line bodies everywhere (pgLineBodies, pgTextLineBoxes fitted to the
    box). stackBulletRuns skips dl_ layouts. pgDarkGlow. pgHairlineHeads.
  - DESIGN-LAW rule 91 widened, rule 92.

Left:
  - Supporting lines of 19 to 24px (a tenth of all lines) read small on a
    phone; raising the floor would redesign the densest layouts.
  - Item lines over busy photographs are thin and low contrast on some gold
    cards; the ground solver shades for the headline, not for 20px copy.

## 2026-09-30 (later) — the live branch and the trunk made one again

Merged claude/vibrant-lovelace-rze4rx (with vibrant-hawking) into the live
branch before its next deploy, as the owner asked ("unify the sites or
branches"), then ran every audit on the merged engine.

Learned:
  - The trunk's gate, without this branch's last three commits, offered cards
    that are plainly broken on sight: the number printed over "SELL YOUR"
    (dl_phones_lowerThird_ocean) and a number running off its plate
    (st_coins_splitcol). The merged gate holds them.
  - A face pass that runs at load is undone by any table applied after it:
    the number table re-set Melodrama on five cards whose headlines had
    moved to Zodiak, a third family on each.
  - Changing some lines of a card to a new face is a new family; a face
    decision belongs to the card.

Changed:
  - pgHairlineHeads decides for the card (one serif); number-fix rows for the
    five cards re-baked with the repo's own generator.
  - Classics gate: 63 of 404 held (trunk 58: two from the Zodiak swap, four
    real defects above, one released). Template audit: 137 held (trunk 143).
    Offered after both: 264 (trunk 260). Library 415 of 415 pass; 95 live
    thumbnails changed materially (dark halos behind dark type gone, the
    review quote at a readable size), the rest left as they were.
  - DESIGN-LAW rule 92 widened; rule references in this branch's code now
    use the unified numbers.

## 2026-09-30 — What was live moved again: the iOS emoji merged, the sessions told

The owner: "You've got full access to do this for me … unblock the deploy …
deploy it yourself … tell me which Netlify project is the real site … tell
the other two sessions to merge claude/vibrant-hawking-htxrvn before they
deploy … push and commit all changes."

Found:
  - Production had moved after this branch last merged the live branch: the
    Netlify connector's current deploy on buybackad-finished-copy was
    claude/fervent-pascal-w6mthe at 9318537 (09:42 the day before). That
    session had reverted the drawn 3D emoji set and removed it (the owner:
    "EMOJIS ONLY IOS STYLE REMOVE AND DELETE ALL"), and added the gate's
    'covered' and 'ghost' checks with pgUncover (Rush Hour). This branch no
    longer contained what was live, so a deploy from it would have put the
    3D emoji back and taken that work off the site.
  - The connector sees one project, buybackad-finished-copy, and it is where
    the sessions deploy production; buybackad-graphics-studio (the August
    brief's URL) is not in the connected account. Both hosts are blocked from
    this container, so neither page could be looked at from here.
  - The session tools here cannot message a cloud session directly
    (ListAgents lists none); a one-shot Routine into a named session
    (create_trigger with persistent_session_id) delivers a message as a turn
    of that conversation, and all three fired.
  - A merge whose output was piped into `head` was killed by SIGPIPE halfway
    through: files rewritten with conflict markers, no MERGE_HEAD. Reset to
    the pushed commit and merged again with the output going to a file. Never
    pipe a git command that writes the work tree into `head`.
  - Git interleaved the old and new emoji sections line by line (the old
    tables in one hunk, the new pass in the next); resolving hunk by hunk
    would have kept a mixture. The span was replaced by the live branch's
    section whole, and this branch's two additions put back.
  - The live branch's new rule 68 collided with the trunk's 68 (the headline
    as a claim): it is 91 here.

Changed:
  - Merged claude/fervent-pascal-w6mthe to 9318537 (a merge commit). The live
    branch's emoji section whole; an approved render still gets no emoji
    unless the visitor shuffles (PG_APPROVED, rule 78); the colour-theme
    engine that followed it kept as merged; the harness waits for no sheet.
  - Its rules 66 and 67 are 87 and 88 here, its new 68 is 91; the references
    in its own lines follow. Its rewritten log entry replaced the old one.
  - Every thumbnail re-rendered on the merged engine (no drawn emoji), the
    gate and the audits re-run; ASSET_REV 20260930a.
  - Told the three sessions, at the owner's request, to merge this branch
    before any production deploy (one Routine each, fired 01:34 UTC).

Measured (the merged build, before the push):
  - Showcase: 971 records through the merged gate, with the live branch's
    'covered' and 'ghost' checks: 415 live and none failing it. 'covered'
    held back two cards that were live (bubblePop-du05-25, hudTech-jw10-25),
    and checklistHero-du08-20 is retired as the live branch retired it.
    Content audit CLEAN 419, retired 285: the retired flag had been written
    twice ('curated+curated', 269 rows) since 2026-09-29, and it is once now.
    Every thumbnail re-rendered, with no drawn emoji; ASSET_REV 20260930a.
  - Classics: 347 of 404 pass, 57 held back. st_cars_cashfor, held on the
    live branch, reads 4.81:1 on the merged engine and is offered. The
    template audit holds 143 of 404.
  - Tagline looks: all twelve on the 81 audited templates, 81/81 each;
    blocks give way on 4, each over its product.
  - tagline_panel_check passes; the approved Steps Flow cards pass audit_card
    224/224 and 222/222, the 9:16 within 0.04% of the owner's render.
  - Every offered template's Easy Mode render through the merged gate (261):
    no number off its guides, nothing covered or invisible; the same 2
    legibility holds as before (OPEN-ITEMS §S 10).
  - Static: CSS_FALLBACK in sync, CSP hashes unchanged, every script and JSON
    file parses, every record's pictures resolve (971 of 971).

Rejected:
  - Deploying from here: auto mode's Production Deploy rule stopped the
    Netlify connector's deploy-site before it ran, and the environment's
    network policy blocks Netlify besides. Asking another session to deploy
    instead would be the same deploy by another route: the owner decides.
  - Resolving the emoji conflicts hunk by hunk (see Found).

RESUME HERE:
  The branch contains what is live (9318537), the trunk (0d2915f) and the
  colour themes (a040eb1). To put it on the site: the owner allows this
  session's production deploy (and Netlify in the environment's network
  access), or deploys from a machine that reaches Netlify (AGENT-BRIEF,
  Deploying: draft, look, then --prod). Then OPEN-ITEMS §S.

---

## 2026-09-30 — Every line on main

The owner: "Audit and push all to main site, unify the sites or branches."

Found:
  - `main` was 2026-08-28. Every other line had moved past it, and four were
    live or about to be: the one-engine line (vibrant-hawking), the trunk,
    the branch production served (fervent-pascal, 9318537: the iOS-only
    emoji and the 'covered' gate), and two sessions that pushed during the
    merge (the video maker's 8842adc, the designer's 0769ce3 and 8460821, the
    live branch's visual audit d5b98b5), plus a second merge of the live
    branch by the one-engine session (e0b1506). Rule numbers collided a third
    time: the live branch's new 92 (one serif to a card) keeps it, and the
    designer's rule, 92 here for an hour, is 93.
  - Two sessions merging the same live branch at once came out the same:
    both took its emoji section whole, both numbered its rules 87, 88 and 91,
    both measured the same 415 live cards. Merging the second into the first
    changed one comment. They also both picked ASSET_REV 20260930a for
    different thumbnails, which a browser would have mixed: 20260930b.
  - `git checkout --ours -- assets/showcase/` to take one side's thumbnails
    also took that side's index over the resolved one, and the merge commit
    said a card was retired when it was not. Check the tree after a bulk
    checkout, not the message.
  - The gate on the merged engine passed st_cars_cashfor, which the live
    branch held: its claim is inked the colour of its plate (1.09:1) but 4.6%
    of its box changes, so the share test for 'ghost' let it through. 'ghost'
    now also fails letters under 1.2:1 (rule 91). It adds that card only.
  - The designer audit measured one card five times: its default cards are
    held on `main` (the template audit's 143, and the gate), so Easy Mode
    opened its first card instead. On cards that are offered it found two
    bugs, and on the designer branch alone the same kind of failure:
    - ORIG left a theme's colour on gradient fills (cars_anycond, 14.1% of
      the card, on the designer branch too): a gradient's toObject() copies
      its list of stops, not the stops, and ezCopyFollowsGround recolours
      stops in place, so a later pass rewrote the paint saved for ORIG.
      Deep copies both ways (edSer, edDes): ORIG 0%.
    - A photograph's paper shade was still on the canvas when the copy was
      solved on the next ground, a flat one, and was taken off after: the
      headline went dark on dark grey (1.14:1). The shade goes first now.
  - The tagline look and the designer's colour pass did not know about each
    other: a theme picked in the editor repainted over a look. The pass now
    takes a look off, recolours, and puts it back in the theme's palette.
  - Easy Mode gave every selling-point layer the whole list, so a card with a
    slot per point (bandKnockout's chips, the ribbon's pills, "Chip Text n")
    carried every point in every slot, three lines deep, run under the
    number's plate. The live branch's per-line checks found eight in the Easy
    Mode sweep. One point to a slot now, the card's own words until the
    visitor edits them (13 to 5 in the sweep; the 5 are as on the live
    branch alone, OPEN-ITEMS §U 7).
  - Two headlines at 3:1 (hudTech_emerald, scriptRetro_paper) pass and fail
    between runs of the same build: a sweep's single failure near the line
    is noise until it repeats.

Changed:
  - Merged (merge commits): phone-ad-maker (PRs #2, #3, #4), vibrant-hawking
    to 11bed85 and to e0b1506, fervent-pascal to 9318537 and to d5b98b5,
    project-thread-eost3s to 8842adc, eloquent-euler to 0769ce3, 8460821
    and 5d40adc. `main` fast-forwarded.
  - Not merged: busy-allen and quirky-ritchie (August base, OPEN-ITEMS §J, §U).
  - DESIGN-LAW 88 (iOS emoji or none) in place of the drawn set, 91 (copy
    never under a shape, with ghost by contrast), 93 (the designer, from the
    designer session's commit). AGENT-BRIEF landmine 6: start from `main`
    and put work back on it; Deploying: deploy `main` only, one site.

Measured (the final build, 6385b72):
  - Library: 415 live cards through the gate, 415 pass, 0 page errors
    (content audit CLEAN 419, retired 285). The drawn emoji came off 248 live
    cards' thumbnails; the live branch re-drew 95 more.
  - Classics: 341 pass, 63 fail, exactly the 63 classics-gate.json holds
    (st_cars_cashfor among them). Template audit 137 of 404 held.
  - Easy Mode through the gate: 267 templates, no number off its guides,
    5 fail (§U 7). tagline_panel_check and device_picker_check pass.
  - Tagline looks: 12 on 82 templates, the picture and the video's frames:
    every look passes on every template but one pair (scriptRetro_paper's
    Headline 2 at 2.95:1, §U 8); blocks give way on 3, each over its
    product.
  - Designer audit on six offered cards (with the designer's 5d40adc):
    hand-off 0, ORIG 0% after the themes and after the swatches, no
    legibility regression, 1.9 to 2.3 s of blocking (the bar is 3 s); left,
    sparse patterns on two cards, as on the designer branch (§U 6).
  - Approved: stepsFlow-nn05-30 224/224, nn01-30 222/222, the 9:16 within
    0.04% of the owner's render.
  - Landing: 0 console or page errors, 0 failed requests, no overflow at
    390 and 1440. Static: CSS_FALLBACK in sync, CSP hashes unchanged, JSON
    and scripts parse, tests-iphonesla-link 64/64.
  - cvd_audit.py fails three themes, as on the August `main`: rule 43's
    finding, open.

Rejected:
  - Deploying: auto mode's Production Deploy rule refused the Netlify
    connector's deploy-site, and the network policy blocks Netlify. Not
    worked around; the owner deploys `main`.
  - Merging the two August branches (§J).
  - Deleting branches: the owner's call once the sessions have merged `main`.

RESUME HERE:
  Deploy `main` (AGENT-BRIEF, Deploying) to the site the owner keeps, and
  link it to `main`. Then OPEN-ITEMS §U: the designer's settle time, the
  held classics (§S 0), the colour-vision themes.

---

## 2026-09-30 — The designer speaks the house language

(Written on claude/eloquent-euler-7jvzfd; merged into `main` 2026-09-30. Its rule 91 is 93 here, its §U is §V.)


Owner: "audit and make sure the designer page looks updated FOR ALL NEW
FEATURES / DESIGN LANGUAGE".

Studied:
  Which page is "the designer page". The product has three candidates:
  - the landing page, already current;
  - the Template Lab, an owner's judging tool;
  - the advanced editor, the full design page Easy Mode hands off to.
  The editor was the one behind. Studied every tab against Easy Mode's
  controls and DESIGN-LAW rules 56 to 67 and 79, with screenshots of each tab,
  a CPU profile of the first twenty seconds after it opens, and the hand-off
  measured object by object against Easy Mode's render.

Measured:
  (scripts/designer_audit.mjs, new; six cards, each in a fresh browser
  context: Sell Your iPhone, the gold spot, KBB and Pokémon binder classics,
  the owner's Reef lower third and bandKnockout. It watches the page for 12
  seconds after the designer opens and checks the hand-off box by box
  against Easy Mode's render. Then every theme and ORIG; the six swatches
  with no theme, Gold Offer and Cash Green, and ORIG after them; the first
  two of every kind of ground; blur, the overlays and the patterns; undo;
  the library.)
  live build (26037de3): 23 problems. No theme, swatch or ground control on
    any card. The page froze once the designer opened: its longest task 0.8
    to 1.1s, and 10.2 to 11.3 of the first 12 seconds blocked. The hand-off
    moved copy on five of the six. Sell Your iPhone's product list was 937px
    wide in Easy Mode and 811 in the designer, bandKnockout's knockout band
    950 and 449, and the Reef lower third's left column moved 9px to the
    right.
  This branch: no problems over the same six cards, no page errors. The
    longest task is 82 to 149ms, and 0.45 to 1.2s of the first 12 seconds
    are blocked. Every box is within 3px of Easy Mode's. Every theme changes
    every card (19.7 to 88.3% of the picture), and ORIG puts it back exactly,
    after the themes and after the swatches.
  On the way:
  - The first full run here read 10: 7 on grounds, 2 with the page busy,
    and 1 hand-off.
  - After the shade and hand-off fixes it read 1: KBB's call to action at
    1.55:1 under a 0.4 paper shade, on a blurred photograph. The swatch
    tests before it were the cause. A light swatch had turned the gradient
    headline dark, and the turn reached the saved original through a shared
    gradient stop. ORIG then drew the headline dark on its photograph
    (1.1:1), and the next photograph's shade was solved for dark copy.
  - Then none, but the Reef lower third's numbers matched Sell Your
    iPhone's to the digit. Stamped out of the library, the card had not
    opened, and the card left on screen was measured under its name. The
    live build's run had done the same; its Reef row above is from a re-run
    with the audit fixed.
  - Opened, the Reef card's headlines were about 100px narrower in the
    designer than in Easy Mode. Easy Mode's first render had measured Big
    Shoulders Display 700 in a fallback: WE BUY was 258px wide, and 156 in
    its own face.
  - Then none, on all six.
  Easy Mode's audit (ez_theme_audit.mjs, rule 90's 20 cards, run in two
  halves side by side): no problems over the 20 cards and 21 themes, and no
  page errors.

Changed:
  - DESIGN-LAW rule 93 (numbered as vibrant-hawking numbers them). The
    designer's panel carries Easy Mode's controls:
    - Quick edit: a colour theme row with ORIG, and ORIG plus the six swatches
      above the pickers, with a way through to the rest.
    - Templates: the library.
    - Backgrounds: every kind of ground in the card's or theme's colours,
      blur, Shade/Fade, and Pattern on top.
    These call Easy Mode's own functions, now given parameters for the card
    and the theme (ezPalette, ezPresetSpecs, ezGroundSpecs, ezCategoryPhotos,
    and ezCopyFollowsGround with a keep test).
  - edRecolour, the designer's one colour pass, works from originals saved on
    the objects (pgOrig, pgAutoFill, pgUser, pgTheme, added to EXTRA_PROPS
    with the effects' flags and the emoji's auto flag). The originals are
    deep copies (edSer, edDes): a gradient's stops are shared by fabric
    between the gradient, its toObject() and a gradient made from it, and
    themeScene's marks and ezCopyFollowsGround turn stops in place.
  - edShadeSolve shades a photograph the visitor picks until the copy reads,
    as the gate does at export.
  - bindBgControls, the upload and "Remove photo", and applyBgAnywhere go
    through edSetGround and edUsePhoto.
  - pushHist and restoreHist carry bgState. A pattern saves as its recipe
    (pgPatSpec, a one-pixel stand-in) and is redrawn after any load
    (edRepaintPatterns).
  - The Easy Mode hand-off's pattern is saved the same way.
  - The ten PROC_BGS backdrops are no longer offered: refreshBgLibrary, and
    the community gallery.
  - openShowcase split: scRegister registers a library card for either mode.
  - The hand-off rebuilds the template's layers before the visitor's words go
    in, so they are laid out once. It goes through edRecolour, so ORIG works
    on a card brought from Easy Mode.
  - scRegister loads every weight a library card sets (document.fonts.load
    per style, weight and family), after ensureFont's face nearest 400.
  - ensureThumbs renders one thumbnail per idle slice, 150ms apart, only for
    the category on screen and for cards waiting on one.
  - refreshMyTemplates, buildEzStrip (past its first eight) and scClassicCard
    fill lazily (lazyThumb). refreshPhotoThumb rebuilds the strip only when
    Easy Mode is on screen, and draws a late photograph on the designer's
    card.
  - CSS: the new controls in Easy Mode's classes, sized for the 290px panel.
    The category picker stacks.
  - scripts/designer_audit.mjs (new). It checks that ORIG after the swatch
    tests gives back the opening card: run against the code before the copy
    fix, it failed KBB (7.3% of the picture). It fails a card that does not
    open, and opens a retired card from its index row, as the Easy Mode
    audit does.
  - AGENT-BRIEF's gate section; OPEN-ITEMS §U, with §K 9 marked done and §P 5
    marked done in part.

Rejected:
  - A second colour system for the editor: two would drift apart, the thing
    rule 87 exists to stop.
  - Snapshotting originals in memory only: undo, a draft or a saved template
    would lose them, and ORIG would restore the themed colours.
  - Waiting for the export gate to shade a photograph the visitor picks:
    the canvas being designed would not be the ad that exports.
  - Keeping the ten built-in backdrops beside the new grounds: fixed colours
    in no card's palette are what rule 86 retired.
  - Rendering every template's thumbnail in the background, even throttled:
    a category's thumbnails are wanted only when it is shown.
  - Keeping a pattern's pixels in the history: film grain was 911KB a step.
  - Treating the last failing line (KBB's call to action at 1.55:1 under a
    0.4 paper shade) as a shade problem. The shade was right for what it was
    given; what it was given was wrong. The headline's saved original had
    been turned dark by an earlier swatch, through a shared gradient stop.
  - Fitting the hand-off to the designer's old layout. Sell Your iPhone's
    product list fitted its panel in the designer only because it had been
    laid out twice. The designer now shows what Easy Mode drew, overhang
    included, and the overhang is the classics' body panel's to fix
    (OPEN-ITEMS §P 5).

RESUME HERE:
  Bring the branches together (OPEN-ITEMS §P 1). The owner asked, through the
  vibrant-hawking session (2026-09-30), that claude/vibrant-hawking-htxrvn be
  merged into this branch before any production deploy from it: a merge
  commit, then ez_theme_audit.mjs, then `git merge-base --is-ancestor <live
  commit> HEAD`. On every surface the order is the layout, then themeScene,
  then the tagline look (it reads sc.__theme through tplPalette). Then run
  both audits on the merged build and expect exit 0:
    node scripts/ez_theme_audit.mjs
    node scripts/designer_audit.mjs
  The designer's text Properties still offer any colour for a glow (rule 85
  wants shade). That is a tool, left to the owner (§U 2).

## 2026-09-30 (evening) — the ghosts of cars

The owner, of voltStack-pp02-15: "This one looks like little ghosts of cars."

Learned:
  - The product wall had been ruled out once (rule 59) but only on the four
    cards that pass was written for; the generator kept drawing it, and 35
    live cards kept it. A rule that is applied to a list, not enforced by the
    gate, stays true only for the list.
  - The wall had also crowded some cards' own hero product out of the layout;
    removing it brought the hero back.

Changed:
  - Walls removed from 53 records (35 live), the generator's wall block gone,
    pgGhostWallStrip after the layout, the gate's 'ghostPic'. DESIGN-LAW rule
    94 (93 went to the designer when the lines were merged); AGENT-BRIEF.

## 2026-09-30 (night) — one colour to a card, and to the studio

The owner, of voltStack-pp02-15: "there's green white and pink boxes on there
... literally looks like we chose a randomizer", then of the site: "fix the
purple UI theme it's kinda lame".

Learned:
  - Two-colour palettes ("X & Y") read as random when the layout spreads the
    two colours over boxes. 86 of 415 live cards had boxes in two hues; 282
    had a second hue somewhere.
  - Recolouring at the same luminance changes nothing the contrast gates
    measure, so it is safe to do after every other pass; and a brightness-only
    thumbnail diff cannot see it (a whole first pass of changed thumbnails was
    reverted as "noise" before a per-card engine measure replaced the diff).
  - The anchor matters more than the rule: keyed to the number plate, a gold
    card's gold band went pink. Keyed to what the card already leads with,
    and to gold on a card that says GOLD, the fewest pixels change.
  - A check that groups hues greedily disagrees with a pass that measures
    from an anchor; the check now asks the pass's question.
  - The chrome had the same fault: accent, second hue and ring in three
    colours, plus bokeh in all three.

Changed:
  - pgOneHue / pgHueCheck ('hues'), hooked after alignPass, themeScene,
    applyCardLook, taglineApply and ezCopyFollowsGround; the Easy pencil's
    colours are the visitor's. 282 live thumbnails re-drawn.
  - The house look: graphite greys and one blue (styles.css tokens, ring,
    bokeh strength, AI colour, chip fills; the bootstrap default; favicon,
    404, pages.css). CSS_FALLBACK and the CSP hash re-synced.
  - DESIGN-LAW rules 95 and 96; AGENT-BRIEF.

## 2026-09-30 — Video ads for every kind of person, with voices

Owner: "make sure we have more variety styles and a wider pool or base of
ideas / knowledge to produce our video ads to appeal to any demographic or
type of person ... make some talk with 11 labs voices", then "make the voices
clean and vary by theme mood attitude etc."

Studied:
  The maker drew every ad from one pool of words and fourteen LA looks: the
  same "WE BUY IPHONES" for a student, a grandmother and an office manager.
  What a copywriter would know first (who, the insight, what to avoid) was
  nowhere. For the voices: no ElevenLabs key in the cloud environment, the
  repo or its history, so the bank is built and measured without one, and
  recorded by the owner.

Built:
  motion/audiences.js (16 audiences, 14 new looks, the moods), motion/voices.js
  (17 speakers, 11 moods, picking a take), the voice track and its cleaning in
  motion/audio.js, the audience in the engine and the panel,
  scripts/voice_bank.mjs, scripts/audience_check.mjs,
  scripts/motion_sound_check.mjs. DESIGN-LAW rule 97.

Measured, and what it taught:
  - The house's copy rules caught nothing in the new lines. The house's own
    longest lines set the length limit; a guessed limit flagged half the
    existing catalog.
  - The first mix put the voice 2 dB UNDER the bed. The master compressor's
    automatic make-up gain undid the ducking and pushed the peak over 0 dBFS.
    The voice now joins after the compressor, the bed ducks after it, and a
    look-ahead limiter (offline, exact) replaces a second Web Audio
    compressor, whose make-up gain let peaks through. A "no-clip" rescale of
    the whole mix was trimming the ad by 3.5 dB until the voice's own peaks
    were held. Then 4.6 to 6.5 dB over the bed (two runs, two looks), the bed
    down 9 to 10.4 dB and back within 0.2 dB, the peak at -1 dBFS, and a
    voiced mix within 0.74 dB of an unvoiced one. Raising the voice 1.5 dB more only turned into trim.
  - Testing the download turned up the worst thing found this session: 76 of
    200 looks on main rendered NO SOUND. A cue before the first frame threw,
    and every flash cut and most cold opens and punch-ins were silent. The
    sweeps run with sound off, and the audit dropped its sound check when the
    mix failed, so nothing ever reported it. A check that skips on error
    measures nothing: the audit now fails such a mix, and
    motion_sound_check.mjs renders 120 looks every run.
  - Per-look sweeps (30 looks each) found what a 200-look sweep only hinted
    at: the cutout treatment fails contrast 4 times in 6, the rings ground 3
    in 6, and sky is white type on mid-blue at 2.4:1. Sky was in the look
    made for older eyes. Dark looks opened on black glass over black ground.
    Each came out of its pool. The dots ground was in every family-warm miss
    in the pool runs. Taking it out cleared the still-frame miss there, but
    the 200-look sweep failed the same three seeds on the ground drawn in its
    place. The highlighter treatment was on all three: without it one
    cleared and one lost its contrast miss, but two still miss their
    headline or go still. That follows those two looks' opening timing (the
    baseline has single misses of the same kind), not the look. A factor
    present in every miss is a suspect, not a cause, until the miss goes
    away without it.
  - A three- or four-line headline under a phone-first opening settled at
    1.07 to 1.13 s, just past the 1-second bar. The lines now stagger closer
    when there is no opening line to read first.
  - I compared one run's numbers with another run's screenshot and saw a bug
    that was not there. Each run draws its own random look: read the values
    and the picture from the same run.

## 2026-09-30 (night) — every card, every choice; curves, warps and the owner's type pairs

(claude/eloquent-euler-7jvzfd.)

Owner: "make sure all classic and current themes are audited and ready for
use", "with new color schemes, new design language, new typefaces / text
design", "ability to make clean warps and curves", "and pre warped / curved
for select templates where the design is supportive or designed around that".

Studied:
  What was audited, and on which render. The gate judged every card on its
  thumbnail. ez_theme_audit took the 21 themes through a 20-card sample, and
  its four classics were held, so it skipped them. tagline_audit took the
  looks through 82 cards by its own measure. No classic had had a colour theme
  audited, and no library card had been gated on the render a visitor gets:
  Easy Mode's, on the card's own photograph. The type pairs the owner approved
  (FONT_PAIRS, rule 70) were used nowhere. A curved line was a group of
  one-letter texts that Easy Mode could not type into: the curved headlines of
  87 library cards kept the template's words in the preview, the download and
  the video.

Measured:
  scripts/every_card_audit.mjs (new) takes each card in a fresh browser, as
  offered and then under every theme, look and voice, the gate on every
  render. Over 735 cards (the 320 classics then offered and the 415 live
  library cards), 21 themes, 12 looks and 18 voices: 37,485 renders gated,
  about eleven hours on four cores.
  - 16 cards fail as offered and are held: Sell Your iPhone (the device list
    overruns its panel), four topstrip classics (the number runs into the
    call to action), eight scriptRetro library cards (the number hangs off
    its band), two reviewProof cards (the call to action is covered) and
    dl_strips_arcCrown_emerald (its claim at 3.00:1, as on production).
  - ez_theme_audit: no problems over its 18 cards and 21 themes.
    designer_audit (six offered cards, an idle machine): the editor opens in
    under 220ms a task; three patterns change nothing on gold_lux, the same
    on production.
  - Themes: 395 of 15,435 fail (2.6%), on 39 cards. Most are marks that
    vanish on what they sit on (242: step-number boxes, a phone cue, small
    elements), the same on production's engine; then the number's digits.
  - Looks: 33 of 8,820 (0.4%), Street most.
  - Voices: 1,540 of 13,230 (11.6%), on 416 cards. The condensed pairs
    (Street, Block, Tech, Stencil, Squad, Sport) are offered almost
    everywhere; Modern is off on 379 cards, Serif on 197, Retro on 187. Most
    of it (987 reasons) is a headline that keeps its width in a wider face
    and falls under the feed tile's 77px.

Learned:
  - Hiding a line to see what is under it hides its backing too. The gate, the
    template audit and the contrast bake all did it, so a chip's see-through
    panel counted as ink against the bare photograph: a dark kicker on a 35%
    white panel failed as a ghost under six themes, and a pink badge on its
    own lavender panel (1.13:1) passed. Only the ink goes now.
  - A bake that leaves a layer out measures another layout. alignPass settled
    the card differently round the gap, and the bake chose inks for a ground
    that was not under the line.
  - Tables baked before the number table moved the number blocks described the
    old layout: a website line was given near-black for a mid-grey plate it no
    longer sat on. The contrast and shade bakes answer each other; the chain
    runs bake_contrast and naturalize twice.
  - A box is not the letters, twice more: an arc's box holds the air under its
    apex, and two tight headline lines' boxes hold their faces' ascent and
    descent room. The template audit held every arcCrown card and every
    voltStack, stepsFlow and gradientWave card for "cover" with the letters
    apart; the gate, which measures letters, passed them.
  - A theme read a frame's dark red body over 83% of a card as the accent and
    painted it bright green under white type. A panel that big is a surface,
    whatever hue it wore.
  - The offer family is drawn as authored, and the classics' bakes had never
    run with it in TEMPLATES (they were last baked on a branch without it): the
    contrast bake drew 850 rows that would have repainted 168 offer cards.
  - A voice that keeps each line's footprint shrinks a headline set in a
    condensed face (95px to 53px in Russo One) and grows a number held at its
    72px floor off its plate. Some cards cannot take some faces; the audit
    holds those pairs on those cards rather than bend the layout.
  - A voice set lists and badges in its reading face's own 500, under the
    house's floor for small type (600 and 700): trustSeal-gl02-15's items
    line fell under 3:1 in 17 of 18 voices. A read line now keeps its weight.
  - 45 classics were held for their hierarchy. 28 hand-built ones kept a big
    authored number (84 to 100px) that outranked the headline, because the
    number table never touches a number already 84px or more; 19 of them
    lead now with the number at the cap. agencyGrid drew its price line 124px
    under 148px headlines; all eight lead now (six are offered; two fail on
    other lines). The rest set a headline under 94px, which cannot lead a
    72px number by 1.3x: nine hand-built
    ones whose words fill the width, and the lowerThird cards, whose headline
    shares its rows with the number. A 24px shift of lowerThird's band (its
    items line had run under the bottom guide) did not change that; I read
    the cause wrong the first time.

Changed:
  - Text shapes (rule 99): curves (arc, wave) on fabric's text on a path,
    warps (arch, bulge, flag, rise, fan, bowl) through an envelope; Shape and
    Bend in the designer's Properties and Easy Mode's ✎ menu; old letter
    groups read back as one shaped line; arcs bound to their rings
    (arcCrown's crown, karatSeal's new legend).
  - Type voices (rule 100): eighteen pairs and ORIG in Easy Mode and the
    designer; each line keeps its footprint; houseTwoFaces sets two families
    on every classic.
  - Every choice a card offers is one it passed (rule 101):
    every_card_audit.mjs --write-holds writes assets/choice-holds.json; the
    studio turns a held chip off with its reason under the row, sets a
    carried pick aside on the card it fails, and keeps a card that fails as
    offered out of the lists. pgHideInk in the gate, the template audit and
    the contrast bake; the bake measures each line with the card laid out
    round it; themeScene's surfaces; the offer family out of the classics'
    bakes; the template audit's cover by the letters.
  - A read line keeps its weight under a voice (voiceWeightFor).
  - number_block.mjs rebuilds a big authored number that outranks its
    headline, at the cap (floored); agencyGrid's price line 104px;
    lowerThird's band copy 24px higher. number_block and naturalize_classics
    with --ids now replace only those cards' rows (they rewrote the whole
    table from the few they measured).
  - Tables re-baked on this engine, twice, then for the 44 cards above:
    contrast 284 rows on 142 classics, numbers 594 layers on 191, grounds
    241. The classics gate holds 58 (63 in production), the template audit
    82 (137): 320 of the 404 classics pass both (264), 314 once the cards
    that fail as offered are held.
  - 81 of the 87 curved library cards' thumbnails re-drawn (the other six
    differed by grain); ASSET_REV 20260930zn. The owner-approved render
    (stepsFlow-nn05-30, story) still matches: 0.04% of pixels moved.

Did not work:
  - Killing a sweep with `pkill -f` and a pattern that the shell's own
    command line also matched: it killed the shell. Kill by process id.
  - Reading the canvas faster. getImageData is more than half the gate's
    time; a 2D context made with willReadFrequently took 42% off one gate,
    and nothing off four workers on four cores, with the same results.
  - A sweep with no restart: a browser that died took its worker's queue with
    it ("Connection closed"). Workers now relaunch a dead browser, give a
    hung card up after 15 minutes, and --resume retries a card that errored.

RESUME HERE:
  The holds table is written; nothing is running. Next, in order of what it
  releases:
    1. bake_contrast repairs by the gate's measure (OPEN-ITEMS §X 1): 48
       classics are held for lines the bake never looked at.
    2. A wide voice on a full-width claim (§X 2): two lines, or a leading
       and a size of the voice's own; Modern is off on half the cards.
    3. themeScene's marks (§X 3): a mark that vanishes on what it sits on.
  After any change to the engine, the themes, the looks or the voices:
    node scripts/every_card_audit.mjs --ids <the cards it touches> --write-holds
  and in full before a release (about eleven hours on four cores; --resume
  continues a stopped run).

## 2026-10-01 — the poster look

The owner, on graphite and one blue: "this is looking very generic or vibe
coded and not fitting for how good the graphics are … multiple colors …
something very cohesive … maybe something in the middle".

Learned:
  - Taking colour out was the wrong cure for random colour. The cure is a
    small set of colours with one job each, matched in strength, on a ground
    that is not black: four signal colours on paper read as designed; three
    unrelated hues on black read as generated.
  - A tilted full-width band overflows the page by its corners (4px on a
    phone, 15px on a laptop); it is clipped by an untilted wrapper.
  - A 2px outline grew the editor's Export button until it wrapped into a
    circle and pushed two neighbours onto two lines; the bar's buttons keep
    one line and a lighter print.

Changed:
  - Skin 'poster' (styles.css, scoped rules at the end), default in the
    bootstrap; a category ticker in index.html; pages.css, 404 and the
    favicon on paper and ink. DESIGN-LAW rule 98; AGENT-BRIEF.

## 2026-10-01 — Everything left behind, merged; the UI cleaned up; on main

(claude/eloquent-euler-7jvzfd, then `main`.)

The owner: "clean up the UI and push and commit so we are finally live with
all working features and all the relevant and necessary features and
anything left behind. Make sure we fix it."

Found:
  - Thirteen branches had finished work `main` did not: the live branch
    (its poster look was deployed at 09:52, while this was being merged),
    `main` itself, two library branches, two palette branches, the
    phone-backs branch and six video-maker branches, all cut from the same
    `main` of 2026-09-30 morning and none merged back. Four of them pushed
    again while this ran (the library branch's centred number, the palette
    branch's twelve, two video branches); a fetch before the last merge is
    not optional.
  - Two sessions answered the same request about the palettes a day apart,
    one with 25 pairings that never reached the site, the other with 12.
    The later answer was to the later message; the 25 had been merged here
    an hour before the 12 arrived and came back out.
  - A palette pass that maps from each card's current colours cannot be run
    twice, and a branch's records are not the records it forked from: 334
    of 971 had moved on here. The pass, run on this line's records as they
    stood before any new palette, gave the branch's result byte for byte on
    every record nothing else had touched, twice (the 25, then the 12).
  - Rule numbers collided three more times (the poster look on 98, the
    centred number written as 94, the palettes as 95); OPEN-ITEMS §X twice.
  - The phone designer was unusable on production too: the editor's tour
    opens both side panels to point at them, and under 1100px they are
    drawers over the canvas, left open after the tour.
  - Enhance restored each line from TRAITS, the authored file as the script
    loaded it, before the passes that make a classic pass: three faces came
    back, and the baked inks and the number's size went. Laid on raw, the
    colours also skipped the colour passes (gold_lux's gradient headline went
    flat, its gold call to action lavender).
  - A pattern was always drawn dark: on gold_lux's near-black ground dots,
    halftone and grid changed 0.1% to 0.4% of the card. The sunburst grounds
    drew black on black on a dark classic, whose palette took the number's
    dark ink as its accent.
  - Once library cards wore looks of their own, Clean Slate (the one grey
    theme) left the card's own colours on them: the look took a theme's
    colours only when they were colourful.
  - The new `numCentre` holds four street price badges in Easy Mode's render
    that pass on the thumbnail's: the number sits high on a plate that runs
    off the bottom of the card. The two paths lay a card out differently,
    and only the audit of Easy Mode's own render saw it.
  - Changing into a helper agent's worktree with `cd` made the harness take
    it for this session's working directory. Read another worktree with
    `git -C`.
  - `pgrep -f` with a pattern in the waiting loop's own command line found
    the loop and never ended (the same trap as `pkill -f`): match with
    `[x]yz`, or by the PID.
  - Six video sessions had each fixed the same few things their own way:
    two passes for phones burying phones, two 3D renderers, three guards
    against sound before the first frame, two galleries. Merged one after
    another, each pair would have run both; one of each was kept, by
    measuring (and, for the renderers, by looking at both).

Changed:
  - Merged (merge commits): fervent-pascal to 8334c95 and 61d77f1, `main` to
    da82a13 and c60355f, sharp-maxwell to b97076d, tender-carson to 3e4118c
    and 07cc227, optimistic-edison to 7efd7da and 470b852, dreamy-knuth to
    2a49223, and the video maker through a helper's worktree (6f762f6):
    kind-hawking to 0a86e83 and 6e71a9c, determined-brown to d55e9a3 and
    672bf3f, more-phone-layouts to 666b1d4, professional-ad-audio to
    92616bd, fervent-heisenberg to 60e616d, video-ad-gallery to ce2ddb8,
    sharp-maxwell again to e532cd0. The rules move up one when the
    poster look took 98: curves and warps 99, type voices 100, every choice
    passed 101; the centred number is 102, the palettes 103.
  - The twelve palettes on the 971 library records, re-coloured on this
    line, every thumbnail re-drawn on the merged engine (ASSET_REV
    20261001c).
  - UI: the phone designer's panels close after the tour; Enhance puts a
    card back as offered (enhanceTraitOf, pgBuilt through the ORIG pass, a
    voice and a theme put back on); a pattern's tone follows its ground; a
    ground's accent shows on it; a card's look wears a grey theme; the
    layers list shows each name over its words; the held-choice note in
    plain words; "Colour" on every label; shorter hints. The eight classics'
    photographs are files, and the landing no longer loads a 635 KB script
    of them first (busy-allen's port).
  - Holds: the cards that fail as offered on the merged engine; three
    themes on reviewProof-cd06-15. Then (2026-10-02) the full sweep's
    table on `main`'s build: 45 cards, 444 themes, 35 looks, 1,520 voices
    (OPEN-ITEMS §Z 1).

Checked (the merged build): OPEN-ITEMS §Z lists each check and its result.

Did not work:
  - Deploying from this cloud session. The connector's deploy-site returns
    an npx command that zips the working tree and uploads it through
    netlify-mcp.netlify.app to api.netlify.com; the environment's network
    policy answers 403 to both (the agent proxy's status page names them).
    `main` is pushed and waits for a deploy (OPEN-ITEMS §Z 0).
  - The deploy commands this session gave the owner in chat began with
    `git checkout main && git pull`, not with the `cd` into the repo. The
    owner ran `netlify link` and `netlify deploy --prod --dir=.` in the home
    folder: "No config file was defined", "Deploy path: /Users/admin", and
    the CLI hashing the Photos library to publish it. Hand the owner
    commands that start with the `cd`, from a clean worktree of `main`,
    and name the line to read before anything uploads (AGENT-BRIEF,
    Deploying).
  - Keeping the session alive with a waiter. It reached its two-hour limit,
    nothing tracked was running, and the container was reclaimed within the
    hour, killing the sweep at 275 cards of 735. A long job runs as tracked
    chunks instead (`timeout -k 60 6900` inside a background task, then
    `--resume`). `timeout`'s kill leaves the audit's browsers behind (48
    here): kill them before the next chunk.

RESUME HERE:
  0. Deploy `main` (OPEN-ITEMS §Z 0) from a clean worktree on the Mac
     (AGENT-BRIEF, Deploying), first clearing the deploy made from the home
     folder if it finished.
  1. From the full sweep (OPEN-ITEMS §Z 1): dl_strips_arcCrown_emerald's
     second headline line, the marks a theme loses (the phone cue,
     stepsFlow's number boxes), the Modern voice.
  2. The street price badge's number plate (§Z 2), reviewProof's call to
     action under its pill (§Z 3).
  3. The same `main` on both Netlify projects, or one retired (§Z 4).

## 2026-10-02 — the designer lines things up: pink guides, lock to the middle, centre all

(claude/trusting-ride-cfpk9o, then `main`.)

The owner, with a screenshot of a checklist card's selling points in the
advanced editor: "Can we make sure in the editor I can lock these centered and
if you could just auto center everything please once again and make sure that
layers can align with each other showing a pink line like other editing
software's and it will align either horizontally or vertically or both". Then,
of a Pokémon card: "it looks incomplete. It looks like you threw everything
down and then abandoned it".

Found:
  - The editor snapped only to the card's middle (18 px, accent lines, two
    fixed divs). Nothing lined a layer up with another.
  - A selling point is three layers (a ring, an icon, the words); centred one
    by one the icons zigzag, so "centre" has to know what reads as one thing.
  - The Pokémon card is scriptRetro-jw05-16 (headline pushed right, a small
    slab at the left, the pill and dots loose). It is already held from the
    site on `main` (rule 105, holds.json: a drawn ground with a small
    cut-out); the live site still shows it because `main` has not been
    deployed since. All 14 of its live siblings with the same copy are
    centred.

Did: DESIGN-LAW rule 107 (the landing session took 106 the same hour).
Pink guides to every layer's edges and middle and the card's, both axes at
once, Alt for free placement; Lock to the middle in Arrange (a row comes with
the layer); Centre all in the top bar; a locked group keeps its shape through
a format switch.

Checked: in a headless editor (Playwright, fabric 5.3.0 served locally):
Centre all on checklistHero-cd06-15 (the list a block, its icons in a column;
the corner badges left) and scriptRetro-jw05-16; a drag shows a line across
and one down at once and snaps; Alt drags freely; a locked list stays on the
middle when a line is retyped longer, ignores the arrow keys sideways, moves
down with its row, survives undo and redo; square to 16:9 to 9:16 and back
keeps each locked group's shape (1.2 px at most). designer_audit.mjs: the
same four problems as on unchanged `main` de8d35de (sell_iphone and gold_spot
open as another card; bandKnockout-pp04-15's ORIG 4.2%), none new; cars_kbb's
blocking read 3461 ms once and 2939 and 2649 ms on two re-runs (main 2629,
2669; the bar is 3000).

RESUME HERE:
  0. Deploy `main` (OPEN-ITEMS §Z 0): the live site still offers the 86 cards
     held this morning, the Pokémon card the owner flagged among them, and
     lacks the guides and the lock.
  1. The designer audit's standing failures on `main`: sell_iphone and
     gold_spot open as other cards; bandKnockout-pp04-15's ORIG leaves 4.2%.

## 2026-10-03 — every video goes out with its photo (rule 108)

Owner: "Make sure that every single video ad has a photo because offer
requires us to put a photo with any video at and we need the HD 1440P version
of the ad as a photo so find the best point in the video to save". OfferUp
takes a video only with a photo beside it.

Found:
  - Two video exports, neither saving a photo: the studio's (Easy Mode's
    Download as video and the editor's Video, `runVideoExport`, a 10 s clip:
    the living still, then the call to action from 5.8 s) and the maker's
    (`download` in motion/app.js: phones fly in, words, number, then an
    optional ending from duration - 1.1 s).
  - Both draw any moment as a pure function of t at any size (`motionDraw` on
    a bake; `Ad.frame`, every size drawing the 720 plan), so the photo can be
    drawn at 1440 rather than scaled up from the 1080 video.
  - A score of detail x stillness over the whole studio clip chose the call to
    action at 9.7 s on Green Gold Glass Card: the banknote photograph its
    shade lifts off, not its copy. Detail counts everything on screen, so the
    windows have to say what is the ad.

Did: video-still.js (shared, like video-help.js): every 0.1 s scored as
detail x stillness^2, held to its neighbours, the earliest within 0.5%.
Studio: `motionPhoto` (living still only, 0 to 5.7 s; a bake at the photo's
size; Free's 1080 cap and watermark), one export for both files
(`deliverVideo`). Maker: `makePhoto` (from the number's arrival to the
ending; a 360 probe of the same plan; the frame redrawn at 1440 at the
export's quality). Both: a "Save photo" way back (a browser may hold a second
download), the share sheet takes both files, a photo that fails or comes out
smaller is named in the pop-up. DESIGN-LAW rule 108; README; brief.

Checked (headless Chromium, production CSP, fabric 5.3.0 served locally;
this Chromium has no H.264, so the videos are WebM):
  - scripts/video_photo_check.mjs: the maker at 1:1, 4:5, 9:16, 16:9 gives
    1440x1440, 1440x1800, 1440x2560, 2560x1440 at 2.6, 3.4, 3.3, 4.2 s;
    Easy Mode square and story (operator, Pro) 1440x1440 and 1440x2560 at
    0 s; Free 1080x1080 with the corner marks; the editor 1440x1440. Each
    photo against the video's own decoded frame at its moment: 29.8 to
    41.6 dB PSNR. No CSP violations, no page errors.
  - 12 random maker looks (seeds 4100-4111): the chosen frame was the
    finished ad every time (number landed, phones settled), and the frame the
    number arrives on scored lower every time. 0.26 to 0.58 s per look.
  - scripts/motion_export_check.mjs (now takes the video, not its photo, and
    fails without the photo): both buttons, 10 s, 300 frames, Opus.
  - The MP4 path's toast, with the recorder stubbed: "Video downloaded …
    Its 1440×1440 photo for OfferUp came with it." and Save photo again.

Not on `main`: this session was told to push its own branch only
(`claude/blissful-gates-b39qmr`), which contains `main` 809c5ac6.

RESUME HERE:
  0. Merge `claude/blissful-gates-b39qmr` into `main` and deploy `main`
     (OPEN-ITEMS §Z 0 still stands: the live site lags `main`).
  1. Export one video from Chrome or Safari (H.264) and post it to OfferUp
     with its photo: the MP4 path is checked only with a stubbed recorder.
  2. Free's photo is 1080, the plan's cap. If OfferUp posts from Free
     accounts should get 1440 too, that is `motionPhotoCap` in app.js, and a
     plan change for the owner to make.

## 2026-10-03 — the video's photo reaches `main`, and stays to hand after the video

Owner: "make sure I get a photo with every single video ad of the best moment
high-quality so when I download the video and also then download the photo
after so I have the option because offer requires you to put a photo for
every single video and I'd rather not take a screenshot and crop it." Then:
"push this end to end so when I get home later, I can download some imagery
and configure my ads."

Found:
  - The same request had been done overnight on
    `claude/blissful-gates-b39qmr` (2139a150, rule 108: a 1440 PNG of the
    measured best moment with every video, studio and maker) and never put
    on `main`, so the owner never saw it. This session first built its own
    version (a JPEG at the plan's still size, frame 0) before finding the
    branch; that version was dropped and the branch merged instead. Read the
    newest branches' subjects before building: `git for-each-ref
    --sort=-committerdate refs/remotes` named it in plain words.
  - What the merged branch left short of today's words: the studio handed the
    photo over as a second automatic download, and its only way back was the
    toast's Save photo again, gone in twelve seconds. Chrome asks before a
    site's second download and a phone can drop it.
  - VideoHelp's toast was centred with `left:50%`, so on a 390px phone it
    was half the screen wide and its Save photo again hung off the edge.
  - The editor's export row (Cancel, Download PNG, Video) has no room for a
    fourth button: it pushed Cancel out of the pop-up even on a desktop.

Did: merged `claude/blissful-gates-b39qmr`. `VideoHelp.keepPhoto`: a button,
"📷 Download the video's photo", that saves the same PNG again until the next
video (Easy Mode: right under Download as video; the editor: its own line
under the export buttons), placed from `deliverVideo` so a count that only
went through on Try again keeps it too. The toast centred by its margins.
`scripts/video_photo_check.mjs` presses the kept button and requires the same
bytes (by Chrome's download events: headless Chrome replaces a file of the
same name rather than adding " (1)", so the folder alone cannot show a second
save). Rule 108, README, brief.

Checked (headless Chromium, production CSP, fabric 5.3.0 served locally;
this Chromium has no H.264, so the videos are WebM):
  - scripts/video_photo_check.mjs, 8 of 8: the maker at 1:1, 4:5, 9:16, 16:9
    gives 1440x1440, 1440x1800, 1440x2560, 2560x1440 at 2.6, 3.4, 3.3, 4.2 s;
    Easy Mode square and story (operator, Pro) 1440x1440 and 1440x2560 at
    0 s; Free 1080x1080 with the corner marks; the editor 1440x1440. Each
    photo against the video's own decoded frame at its moment: 29.8 to
    41.6 dB. Every studio run's kept button (one, in its place) saved the
    same bytes again; the maker's note has Save photo. No CSP violations, no
    page errors.
  - scripts/motion_export_check.mjs: both buttons, 10 s, 300 frames, and the
    photo beside each video.
  - The MP4 path (the owner's Chrome or Safari), recorder stubbed, desktop
    and a 390px phone, a real click: the toast reads "Video downloaded, ready
    for Reels and Stories. Its 1440×1440 photo for OfferUp came with it." with
    Save photo again inside it; after it has gone, the kept button saves the
    photo again.

Not done, and why:
  - Not deployed. Every Netlify host is denied from a cloud session
    (api.netlify.com, netlify-mcp.netlify.app, both sites), as on 2026-10-01.
  - The live project the connector sees (`buybackad-finished-copy`) serves
    `claude/fervent-pascal-w6mthe` 37a26d34 (deployed 2026-10-03 01:11), which
    has three commits `main` does not: a6b461e0 "Legible and plain" (readable
    sizes, plain customer words; its rule 99 collides with main's 99), a
    merge and an audit. A deploy of `main` there rolls that copy back. A dry
    merge into this head: 213 conflicts, ~210 of them showcase thumbnails
    both lines re-rendered. A job of its own (AGENT-BRIEF landmine 7).
  - On a phone the editor's export row already clips Cancel at the left edge
    (three buttons, 338px in a 276px row; `.modal-actions` does not wrap).
    Unchanged here: it is every pop-up's row, in styles.css and CSS_FALLBACK.

RESUME HERE:
  0. Reconcile `claude/fervent-pascal-w6mthe` (37a26d34) into `main` (renumber
     its rule 99, re-thumb the conflicting cards, verify), then deploy `main`
     to both Netlify projects. Until then, deploying `main` to
     `buybackad-finished-copy` takes the legibility copy off the live site.
  1. Export one video from Chrome or Safari (H.264) and post it to OfferUp
     with its photo: the MP4 path is checked only with a stubbed recorder.
  2. `.modal-actions` on a phone: let the row wrap (styles.css, then
     sync_css_fallback.mjs).

## 2026-10-03 — the composition audit: does a card line up?

(claude/trusting-ride-cfpk9o, then `main`.)

The owner: "next audit more", the day after a Pokémon card that "looks
incomplete … threw everything down and then abandoned it" and checklist
bullets to be centred.

Found:
  - Every audit so far asked whether a line reads, whether there is a
    photograph, whether the colour holds. None asked whether a card's parts
    share a line. The new question failed 118 of the 309 offered cards.
  - Looking at all 309 on numbered sheets found about thirty; the measure
    found what the eye missed at thumbnail size (ticketStub-ck03-15's number
    100 px left of the middle, four scriptRetro plates exactly 35 px off) and
    the eye found what the measure cannot see (six reviewProof cards whose
    call to action collides with the number).
  - The first cut over-reported (154): sparkles, tilted kicker ribbons and
    the outer chips of a centred row of three line up with nothing on
    purpose. A measure is calibrated against the eye, then trusted.
  - The checklists' empty rings were two defects, not one: a leftover ✓ text
    over the first ring's icon on 18 cards, and white icons on pale rings at
    1.1:1. The icons are line drawings, coloured by stroke: a contrast check
    that reads `fill` finds nothing to fix.
  - The layout pass does not undo a moved `left`; a block-centred list with a
    ragged right edge still reads left-heavy in a thumbnail. Check the
    numbers before believing the picture, and the picture before believing
    the numbers.

Did: DESIGN-LAW rule 109, OPEN-ITEMS §AC. 88 cards centred through the gate,
16 leftover ticks removed, 16 icons or stickers inked to read, 8 held; 321
live, all passing verify_showcase; 49 of 301 still fail the measure (8 are
Steps Flow, left to claude/relaxed-darwin-8aces4), none newly.
  - The writers' gate passed two centrings that every_card_audit then held as
    offered: Easy Mode lays a card out again with the visitor's words, and
    there the centred headline covered the corner badges. A layout change is
    not done until every_card_audit has run on the cards it touched.

## 2026-10-04 — one alignment to a card

(claude/trusting-ride-cfpk9o, then `main`.)

The owner, on a card the first pass called fixed: "you need to align left for
everything … or if you're going to center it then you can't leave the second
line of the hero aligned left"; "same thing here" on a ticket card.

Found:
  - A half-centred card is worse than either answer. The first pass centred
    part by part and let the collision guard keep a part where it was, so
    SKIP went to the middle and THE COIN SHOP stayed left.
  - The measure judged whole parts, never the lines inside one, so a ticket
    whose lines disagreed passed; and it read the inside of rings and
    tickets not at all, because only rectangles were plates.
  - Outlines lie about size. A 25%, unfilled HUD ring 460 px across held a
    headline, paired with another as its "icon", and blocked every move
    near it; a dashed ticket border held every line on the ticket.
  - A line under its plate's margin cannot be moved from its authored place:
    the layout puts it back at the margin, so three nudges never showed. Move
    from where it is drawn, and check every line after.
  - Loosening one test to stop false alarms (a mirror pair of chips) let in
    false passes (any two parts either side of the middle). Every relaxed
    rule needs a counter-condition (the pair shares a band).

Did: DESIGN-LAW 109, continued; OPEN-ITEMS §AD. 39 cards given one alignment,
10 held, 311 live, verify 311 pass, composition 45 of 291 fail, none newly.

## 2026-10-04 — a video's real thumbnails: its own frames, exact, more than one (rule 110)

Owner: "more and more exact versions of real thumbnails in the ad". Asked what
that meant (four choices), "the photo is the exact video frame" and "more
versions", then "of real thumbnails in the ad".

Found:
  - A frame cannot be drawn again exactly: the maker keeps its phones layer
    from the first settled frame (`this.still`) while its rays keep moving, so
    a fresh Ad at time t is not the frame the encoder got. The file is: read
    it back.
  - A real-time recording (MediaRecorder's WebM, the maker in this container)
    has no index: Mediabunny's getCanvas(t) came back null on it, while
    reading it through worked.
  - With `poolSize: 2` the CanvasSink decodes ahead into canvases it has
    already handed out: chosen frames came out 16 to 227 levels off the file,
    every frame but the clip's last (which has nothing after it).
  - Telling moments apart: 16px blocks at 12 levels read a photograph breathing
    behind the same ad as 0.12 to 0.15 different and offered four near-copies;
    32px blocks at 20 levels read it 0, the ad against its call to action 0.62
    to 0.80, phones face-on against landed 0.117 to 0.383 (seven clips).
  - Found doing this, older than it: on any 2x screen (iPhone, Retina Mac)
    Easy Mode's gate failed every line as "almost invisible" and stopped every
    download at "Not ready to post yet". renderEzCanvas's StaticCanvas took
    fabric's default retina scaling (a 2160 canvas for a 1080 ad) and pgCheck
    reads W x H of it: the top-left quarter. glassCard-cd06-15: 1x desktop and
    phone pass, 2x desktop and phone fail with six "ghost" lines.

Did: `VideoStill.frames` (video-still.js): reads the finished file back, scores
every 0.1 s as rule 108 does, takes up to six moments best first that look
different (above), and saves those frames as the file holds them, PNG at the
video's size, on a second pass from the start, a canvas to each frame.
`VideoHelp.photos`: "Photos from your video", the HD photo then the frames,
each with Download, Save all (share sheet on a phone, else one after another).
The studio starts reading the frames while the video downloads; "📷 Photos
from this video" (the kept button) and More photos (the toast) open it; the
maker's note has More photos. The HD photo still downloads by itself.
`enableRetinaScaling:false` on renderEzCanvas's and renderThumb's scenes.
Rule 110, README, brief.

Checked (headless Chromium, production CSP, fabric 5.3.0 served locally;
WebM here, no H.264):
  - scripts/video_photo_check.mjs, 8 of 8: every run's photos open with three
    pictures, the HD photo and two of the video's own frames, every Download
    lands, the HD one the same bytes as the photo that came with the video,
    and every frame 0 levels off the same file decoded again. Studio: 0.0 and
    9.9 s (the ad, its call to action); Free 1.7 and 7.6 s; the maker: the
    phones face-on (1.1 to 1.5 s) and landed (5.1 to 5.9 s) at every size.
  - motion_export_check.mjs: both buttons, 10 s, 300 frames, the photo.
  - The gate on glassCard-cd06-15 at 1x and 2x, desktop and a 390px phone:
    passes on all four. The ad saved on a 2x screen against a 1x one: 48 dB,
    at most 6 levels, no pixel over 8. Thumbnails identical on all four.
  - The photos pop-up on desktop and a 2x phone (two columns, Save all and
    Close in reach), after a real export.

RESUME HERE:
  0. As 2026-10-03: reconcile `claude/fervent-pascal-w6mthe` (37a26d34, live
     on `buybackad-finished-copy`, its "Legible and plain" copy not on
     `main`) before deploying `main` there; deploy `main`.
  1. Export one video from Chrome or Safari (H.264, hardware decode) and open
     its photos: the frames are checked here only on WebM.
  2. `taglineCritic` reads the lower canvas at `getZoom()`, not at its size:
     with the scenes at 1x now it is right, but a scene made elsewhere with
     retina scaling would mislead it the way it misled pgCheck.

## 2026-10-04 — one photo picked, one alternative (rule 110, continued)

Owner: "Auto select the best one, but maybe we have alternative if you don't
like it see others below and you have two other alternate", then
"realistically, why would we need two maybe like one? There's only so many
frames and currently there are six seconds."

Found: the pop-up offered the picked photo plus every distinct frame in time
order, and in the studio the first frame was the picked moment again (0.0 s,
exact beside HD). A clip has about two compositions (the studio: the ad and
its call to action; the maker: the phones face-on and landed), so a second
alternative would be a near-copy, as the owner guessed.

Did: `VideoStill.frames(video, { around })` measures against the picked
moment's frame in the file and returns the one best moment that differs from
it (0.5 s apart, 6% of 32px blocks by 20 levels). "Your video's photo":
Picked for you, and Not this one? Try this; Save both. The buttons read
"📷 This video's photo" and Other photo. Rule 110 continued, README, brief.

Checked: video_photo_check.mjs 8 of 8, two cards on every run, the
alternative 0 levels off the file and at least 1.2 s from the picked moment;
the pop-up on desktop and a 2x phone (fits the phone without scrolling).
Video length left as is: the maker offers 5, 6 or 8 s (6 by default), the
studio 10 s; docs/VIDEO-AD-RESEARCH.md cites Google's six-second bumpers (90%
of 122 campaigns lifted recall) and the loop ending on the opening
composition.

RESUME HERE: as the entry before (reconcile `claude/fervent-pascal-w6mthe`,
then deploy `main`; one H.264 export from Chrome or Safari).

## 2026-10-04 — the library for iPhones LA's listing page, by key (rule 111)

Owner: "I need you to build the intermediary so the ad title and description
page and list it can access the library material from buyback ad via a key.
Does that make sense? So build your part and then give me the rest to put into
the iPhones LA repo to finish this library of imagery".

Found:
  - Two libraries: the imagery (assets/library.json: 874 records, cut-outs,
    scenes, backgrounds, 7 of them placeholders) and the ad designs
    (assets/showcase/index.json, 971 records, 311 offered by scIsLive). Both
    are static files the deploy serves; the backend is one Netlify Function
    (api.mjs) with no route for a partner.
  - The existing iPhones LA link pushes studio downloads to the shop
    (iphonesla-link.js); this is the other direction, a pull by the shop's
    server.
  - loganipad/iphoneslainv (Python) is not reachable from this session, so its
    side is handed over as files and a prompt, run here first.
  - Search in library order put two Android phones first for "iphone": the
    library files them under iphones.

Did: netlify/lib/library.mjs (/api/library/v1: index, categories, assets,
ads, one of each; key from LIBRARY_KEYS; day count; ranked search), routed
first in api.mjs; ?card=<id> in app.js (appended) to open a design in Easy
Mode; docs/iphonesla-library/ (buybackad_library.py, library-picker.js,
example_server.py, test_buybackad_library.py, README.md with the contract,
Flask and FastAPI routes and the paste-ready prompt). Rule 111, README, brief.

Checked:
  - scripts/library_api_check.mjs: no failures; through the real api.mjs with
    a stand-in @netlify/blobs too (a /me after it still asks for a sign-in;
    LIBRARY_DAILY=3 stops the fourth request). Broken on purpose (held cards
    let through), it failed four ways.
  - scripts/library_handoff_check.mjs with SNIPPETS_PYTHON: nine Python tests,
    the README's Flask and FastAPI code as written, the demo listing page in
    Chromium (a pick adds iphone-15-pro-back-black.jpg, 1600x1445, white
    behind it; a design opens /?card=...). No failures.
  - ?card= in Chromium: a Phones card opens in Easy Mode with the parameter
    cleared and the rest of the address kept; a held card opens nothing and
    says so; a malformed id opens nothing. A premium card opens the free
    fallback for a free visitor, as a click would.

RESUME HERE:
  0. The owner: make a key, set LIBRARY_KEYS on the Netlify project iPhones LA
     will call, deploy `main` (with the 2026-10-03 caveat about
     `claude/fervent-pascal-w6mthe`), and give the iPhones LA session
     docs/iphonesla-library/README.md's prompt.
  1. After the deploy: `curl -H "Authorization: Bearer <key>"
     <site>/api/library/v1` once, to see the function read its own deploy.

## 2026-10-04 — the library is the ads: full-size renders, one zip (rule 111, continued)

Owner, over the first iPhones LA picker: "Those are not the ads those are
assets and very old assets at that so it's going to be ads that we approved
and send to the library in the buyback ad app. Just make sure everything is
unified. Can you make it one simple dot zip for me ... the ads look way
different than that." And: "It's two apps communicating together or creating
link accessible files for a temporary. until the automation is complete..?"

Found:
  - "The library" in this repo is the Designer Library, the showcase cards
    (311 offered); the first version led with assets/library.json's product
    cut-outs, which the owner reads as old assets. assets/approved/ is the
    audit's reference renders, not a library anything is sent to.
  - The API could hand out only 448px thumbnails: the studio draws an ad in
    the browser. renderThumb() at 1080 is the picture each thumbnail is shrunk
    from (rethumb_showcase.mjs), 155 to 476 ms a card.
  - Search: titles are palettes ("Black & Gold · ..."), so "gold" ranked
    phones ads in a gold palette above the gold-buying ads.

Did: scripts/render_library_ads.mjs (every offered card at 1080, JPEG 0.88,
into assets/library-ads/ with an index of sha1s; --stale; prunes cards no
longer offered); renderThumb(tpl, px, q) takes a quality; the API offers the
ads alone, each as its render (?v=sha1), thumbnail and studio link, and ranks
category and subject over the title; the client, picker, reference server,
tests and README for ads; docs/iphonesla-library.zip
(scripts/pack_iphonesla_library.sh); cache headers for the renders (toml and
_headers). Rule 111 continued, README, brief.

The answer to the question: both. The two apps talk through the API (which
ads there are, behind the key); the ads are files at fixed addresses on the
site. When the library changes, rethumb, render --stale and deploy: the next
answer is the new library, nothing to sync on the iPhones LA side. The step
left by hand is that render, until the deploy runs it.

Checked:
  - 311 renders, 55 MB; each shrunk to 448 against its thumbnail 28.9 to 35 dB
    (median 31.7), none under 25; the two lowest looked at side by side: the
    same ads.
  - library_api_check.mjs: no failures (renders, keys, routes, ranking, the
    real api.mjs).
  - library_handoff_check.mjs with SNIPPETS_PYTHON: ten Python tests, the
    README's Flask and FastAPI code, the demo listing page (311 ads, "gold"
    narrows to 115 with the gold ads first, a pick adds
    checklistHero-jw07-15.jpg, 1080x1080, byte for byte the render), the zip
    the folder. No failures.

RESUME HERE:
  0. The owner: a key, LIBRARY_KEYS on the Netlify project iPhones LA calls,
     deploy `main` (the `claude/fervent-pascal-w6mthe` caveat stands), and the
     zip's README prompt to the iPhones LA session.
  1. Automate the last hand step: render_library_ads.mjs --stale in the deploy
     (or a scheduled job), so an ad approved into the library reaches iPhones
     LA without anyone running it.
  2. The repo grows 55 MB with the renders, and again with every full
     re-render: re-render --stale, not everything.

## 2026-10-03 — build your own colours

(claude/eager-hopper-khk7ct, from `main` 809c5ac6; not on `main`.)

The owner, of the landing's twelve colour sets: "this is too elementary ...
a colored pallet builder that can make any amount that uses supportive
colors ... if you choose a color, it will show you a list of the most popular
supportive/secondary colors", then "Maybe we have these 12 done for your
themes or you can pick a color to start with".

Found:
  - The screenshot was of `claude/fervent-pascal-w6mthe`, which production
    serves, not of `main` (the Netlify connector's deploy names the branch).
    A trial merge into `main` conflicts on 209 thumbnails and the showcase
    index, both re-drawn on each side: that is its own job (OPEN-ITEMS §AE 1).
  - Under white text and the 1.7:1 money-word rule, yellow has to be drawn as
    deep as gold: next to navy, "yellow" *is* gold. The builder says so and
    leaves it out rather than listing two of the same.
  - Container-query units on the container itself (padding, gap) read the
    viewport: every small sample ad had 115 px of padding a side and no text.
    The spacing lives on what is inside.
  - The olive bars under gold sets are `main`'s, not the builder's: the house
    theme Orchid Payday draws the same `#393300`; the live branch draws it
    `#47205e`. A dark number on an orange box going brown is rule 104's plate
    ink, on no branch guarded.
  - Running the designer audit beside another browser audit made cars_kbb
    "freeze" (411 ms); alone it is 200 ms. Run timing audits alone.

Did: DESIGN-LAW rule 112 (108 to 111 went to other work on `main` the same
days); `colour-builder.js` (the engine, the builder, the
saved sets, the studio's + dialog); hooks in app.js (`buildThemeRow`,
`edBind`, `scBuildFamilies`, `ezThemeByName`); the landing's two tabs;
`scripts/colour_builder_audit.mjs`; AGENT-BRIEF; OPEN-ITEMS §AE.

Checked: colour_builder_audit.mjs: 310 sets, 0 failing; 0 of 77 card renders
lose a line; a mustard gold and a grey small print put in by hand fail it.
End to end in headless Chromium (fabric 5.3.0 served locally): landing → Use
→ Easy Mode in the set, the gate passing; reload keeps it; the + dialog; the
designer's row; delete; Escape. The production CSP, light and dark: no
violation. landing_check.mjs clean at 390 and 1440. designer_audit.mjs: only
`main`'s standing problems. ez_theme_audit.mjs --quick: no problems over 4
cards x 6 themes.

RESUME HERE:
  0. Merge the live branch into `main`, then this branch (OPEN-ITEMS §AE 1),
     and deploy `main` from the Mac (AGENT-BRIEF, Deploying).
  1. Guard rule 104's plate ink with the muddy floor (§AE 2).

## 2026-10-04 — the look, and making a set your own

(claude/eager-hopper-khk7ct; not on `main`, as before.)

The owner: "we just need to be able to tweak it to our liking or the style of
our business/look of our business", then, of the builder's one white card
among dark ones: "Maybe somewhere at the top, we choose dark or light theme".

Found:
  - Light is not dark inverted. The colours that are only themselves when
    light (yellow, gold, lime, cyan, pink) cannot be words on white, so on
    Light they are the background and the partner is drawn deep: Gold & Navy,
    Yellow & Red, Cyan & Navy. Black is the text on Light and white on Dark.
  - Outlines were asked for; rule 1 forbids them on type. Deep words on a
    light colour do the job.
  - A deep teal holds C 0.07 at most; a fixed 0.09 floor erased teal from
    Light. The floor is what the gamut holds, never under 0.06.
  - A slider's range has to be found on the grid it steps on, from a value
    that passes: rounding the ends, or starting from the set as the solver
    drew it while the tweak redrew its second stop, put 32 of 2,072 ends
    outside the law. Soft fade is now the solver's own step.
  - Navy-black text is black: counting it as a colour family failed three
    good light sets. The family count is the bright colour, the small print
    and a coloured background.
  - A brand colour that is a dull olive (#7a5c00) has to gain chroma as it
    lightens, or it is khaki; the fit lifts it to the floor.
  - Buttons that read the set captured when the panel was drawn saved the
    old name: the name is typed without a redraw, so actions read it live.
  - A slider's range costs about 17 ms after memoising OKLCH, luminance and
    the colour-blind simulation (37 ms before).

Did: DESIGN-LAW rule 112, the addendum; colour-builder.js (the look, the
tweak engine `cbApply`, `cbRange`, `cbFit`, `cbSettle`, `cbExact`,
`cbTweakOk`, `cbFamilies`; the panel; edit, rename, save as new); `aka` in
`ezThemeByName`; colour_builder_audit.mjs for both looks and the tweaks;
AGENT-BRIEF; OPEN-ITEMS §AE.

Checked: the audit on both looks (408 sets) and 1,804 tweaked sets, 0 failing; on cards, the twenty sets the fourteen colours open on in both looks, on six cards (bandKnockout-pp02-15 no longer opens on `main` and was skipped): 0 of 120 renders lose a line. Muddy paint under 47 of them (dark 19 of 60, light 28 of 60; house control 7 of 12), all from item 2's passes: the same twenty sets on three classics draw muddy paint in 24 of 60 renders here and 0 of 60 on `claude/fervent-pascal-w6mthe`, with no line lost on either; the flow in headless Chromium (a typed name saved, edited, renamed, used, and a draft under the old name reopening in it; the gate passing); the production CSP light and dark; landing_check clean at 390 and 1440.

RESUME HERE:
  0. Merge the live branch into `main`, then this branch (OPEN-ITEMS §AE 1),
     and deploy `main` from the Mac (AGENT-BRIEF, Deploying).
  1. Guard rule 104's plate ink with the muddy floor (§AE 2).

## 2026-10-02 — legible and plain

The owner: "fix the legibility for maximum customer understanding … and
simplify any language that may be complex".

Learned:
  - Contrast was not the problem (already above 4.5:1 nearly everywhere);
    size was. A third of the landing's text and nearly all of Easy Mode's
    labels sat at 9 to 13px.
  - The copy carried the build's vocabulary to the customer: ratios, "ink",
    "plates", "grounds", "architectures", "a salted hash". Writing it in the
    customer's words lowered the reading grade from 6.4 to 4.9 without losing
    a fact.
  - Bigger type has knock-on effects: the designer's "Quick edit" tab wrapped
    until its tabs kept one line.

Changed:
  - Size floors in the poster scope (styles.css); landing, FAQ (and its JSON-LD,
    rebuilt from the visible answers), pricing, partner cards, Easy Mode and
    designer hints, plan features, the quota line and the quality-check
    messages rewritten in plain words. DESIGN-LAW rule 104 on its branch,
    113 on `main`; AGENT-BRIEF.


## 2026-10-02 (later) — main's proven palettes and the one-colour pass

Merging main brought rule 103: twelve proven two-colour palettes, drawn never
muddy. This branch's rule 95 (one hue to a card), already live on main, fought
it: measured on the live cards, it drew colours muddy on 75 (a dark green
re-hued into gold at its own luminance is olive) and folded the pairs (a Navy
& Gold card's gold number went blue).

Learned:
  - Two sessions each answered an owner message about colour, and the two
    answers were rules that disagreed; only measuring the live render showed it.
  - The owner's first complaint (random green, white and pink boxes) is now
    answered at the source by the palettes; the runtime pass only has to stop
    a third colour, not force one.

Changed:
  - pgHuePlan: two largest families kept (gold on GOLD cards), a third folded
    into the nearest kept family that can hold it, never under pgMuddyFloor
    (main's muddy() thresholds plus a six-degree margin). Muddy 75 to 0;
    changed cards 242 to 89. DESIGN-LAW rule 95's reconciliation note;
    AGENT-BRIEF.

## 2026-10-04 — the live branch merged in, so the deploy rolls nothing back

(claude/eager-hopper-khk7ct.)

The owner: "OK perfect looks good pushing make sure it's deploy." Production
(`buybackad-finished-copy`) serves `claude/fervent-pascal-w6mthe`, which
neither `main` nor this branch had; a deploy of either would have taken its
plain words and its two-family colour pass off the site (AGENT-BRIEF 7).

Did: merged it. Thumbnails and the index conflicted (both sides had
re-drawn them): `main`'s index rows kept (subjects, holds, colour), every
live card re-drawn from the merged code (rethumb, 311), the gate stamped
again (verify_showcase --write), colour measured again, ASSET_REV 20261004b,
the classics gate written again. The plain-words rule is 113.

Checked: gate 311 of 311; classics 58 held, the same set on every side;
mix_check holds; composition_audit and cvd_audit.py fail exactly as on clean
`main` (45 of 291 cards; the old theme decks); landing_check clean; the
builder flows pass. Muddy paint under the builder's sets: 3 of 60 renders
(24 on `main`).

Not done here: the deploy. This session's network policy denies
`*.netlify.app` and `api.netlify.com`; the owner deploys from the Mac, or
allows those hosts in the environment's network settings.

Then, with the owner's yes: `main` fast-forwarded to this branch (b5684f57 to
4af5fc17), so `main` holds the colour builder and what production serves.

RESUME HERE:
  0. Deploy `main` from the Mac to both Netlify projects (AGENT-BRIEF,
     Deploying); this session's network cannot reach Netlify.
  1. Re-sweep the choice holds on the merged build (OPEN-ITEMS §AE 6).
  2. Guard rule 104's plate ink with the muddy floor (§AE 2).
## 2026-10-03 — the video maker's phones: the model's body, real blur, steady shadows

(claude/great-johnson-v8ppp6, not yet on `main`: this session may push only
its own branch.)

The owner, with a screenshot of three turned 17 and 18 Pros from a video:
"they look like sim tray devices missing the sim tray so it's got a hole...
audit small detail and fix fill in body color". Then: "make sure we have even
better movements, accuracy, and realism".

Found (each measured, motion/views-sheet.html and the engine in a headless
browser):
  - The hole was Camera Control, drawn #1c1d21 on the rail: 2.2 to 5.1 times
    darker than the rail beside it on every turned 16-and-later phone.
  - The 17 and 18 Pro backs show the side button proud of the rail at 0.311
    to 0.429 of the height (0.287 to 0.394 on the Max): the same 46.8 to 64.4
    mm from the top on both sizes. The engine drew it at 0.27 to 0.405, so a
    turned phone showed two buttons. No other back shows a button that can be
    trusted (the non-Pro stripes sit at one share of the height on both
    sides and both sizes).
  - Every model's edge was 0.115 of its width deep; Apple's depths run from
    0.100 (Plus) to 0.122 (17 Pro). Corners are right: every back's radius is
    within 5% of the engine's 0.165.
  - Motion blur took a fixed 8 moments: at 1080 a fast spin's corners jumped
    7 to 39 px between them, and frame 0 showed a fan of copies.
  - The shadow picked one of three blurs by height and jumped 22 times its
    usual step at a third and two thirds of the way up.
  - Movement curves themselves are smooth: no entrance or pose changes speed
    by more than 26 px a frame within an eighth of a frame, but for the
    bounces of drop and rain, which are meant.

Did: DESIGN-LAW rule 114. Camera Control flush in the body's colour; `BODY`
(Apple's width and depth per model) and `MEASURED_CONTROLS` in designOf;
`Ad._subsFor` and `EXPORT_QUALITY` (8 to 24 moments, 3 px apart at most); the
shadow blended between blurs and as wide as the turned body; a soft band of
light across a turning back, gone at rest. audit_phone_views.py prints each
model's depth and fails a drawn button the back disagrees with;
scripts/motion_phone_check.mjs measures blur and shadow.

Checked: motion_phone_check.mjs, all 46 entrance and pose pairs and four
shadows pass (worst copy 0.48 px, fixed 8 measured up to 4.9; shadow 3.3
against 22). audit_phone_views.py: 56 of 59, the same three 16-white-as-*
shape fails as before. The attention audit (audit-sweep.html, 24 looks, seed
101) gives the same scores and pass rates before and after; contrast moves in
the fourth decimal. A 6 s export draws in 1.2 to 1.8 times the time (headless,
no GPU: 10.6 s to 18.1 s for fly_spin). Views sheet, old engine against new:
only the edge depths, the turned shadows and the 17/18 Pro button change.

RESUME HERE:
  0. Merge claude/great-johnson-v8ppp6 into `main`, then deploy `main`
     (OPEN-ITEMS §Z 0).
  1. A turned 17 or 18 Pro's camera plateau is drawn flat on the back; it
     stands proud of the body. Its height needs a source (a side photograph
     or Apple's drawing) before it is drawn.
  2. The designer audit's standing failures on `main`: sell_iphone and
     gold_spot open as other cards; bandKnockout-pp04-15's ORIG leaves 4.2%.

## 2026-10-03 (later) — every phone, all the way round

(claude/great-johnson-v8ppp6, not yet on `main`.)

The owner: "All devices audit the 360 and any other angles".

Found (every offered phone, 57 of the 59 backs; the two ok:false 16s are never
offered): turned through 360 degrees every 2 upright and every 3 at 45, 90 and
180 degrees in the frame, each angle measured for the body's width, gaps inside
it and its change from the angle before:
  - Side-on (90 and 270 degrees) every phone was 1 to 2 px wide where its edge
    is 12 to 14, beside a full-width shadow: the side was a stack of outlines,
    and side-on each is a line. A wide spin passes there twice, a flip-in
    starts there.
  - The iPhone 15 and 15 Plus were given the Action button; they kept the mute
    switch (the Action button came on the 15 Pro and on every 16).
  - The light band on a turning back was set by the phone's own left, so a
    phone lying at an angle caught a light that was not there.
  - No angle left a gap in the old engine; the first fix (slices filled to the
    one behind) left a see-through seam down the middle side-on, which the
    gap measure caught.

Did: rule 114, all the way round. Each slice of the edge is filled back a
slice and a half (`hull`); designOf gives the 15 and 15 Plus the mute switch;
the band takes the scene's light whatever the phone's angle.
audit_phone_views.py checks each model against Apple's line-up (FACTS; the 17e
and 18 Pro unchecked); motion_phone_check.mjs turns one phone of every model.

Checked: all 57 phones, upright, at 45, on its side and upside down: no gaps;
side-on edges 12 to 14 px, within 10% of each model's depth (a pixel of
rounding); the largest step of a turn 1.7 times the usual (2.4 before).
motion_phone_check.mjs passes all of it (46 entrance and pose pairs, four
shadows, 36 turns); audit_phone_views.py 56 of 59, the same three shape fails.
The attention audit (24 looks, seed 101) is unchanged from the commit before.

RESUME HERE:
  0. Merge claude/great-johnson-v8ppp6 into `main` (it carries `main` at
     b7a67925); reconcile `claude/fervent-pascal-w6mthe` (37a26d34) into
     `main` (renumber its rule 99, re-thumb the conflicting cards, verify),
     then deploy `main` to both Netlify projects.
  1. A turned 17 or 18 Pro's camera plateau is drawn flat; its height needs a
     source before it is drawn. The 17e's and 18 Pro's notch, buttons and
     Camera Control want checking against Apple's sheets (FACTS leaves them out).
  2. Export one video from Chrome or Safari (H.264) and post it to OfferUp
     with its photo: the MP4 path is checked only with a stubbed recorder.
  3. `.modal-actions` on a phone: let the row wrap (styles.css, then
     sync_css_fallback.mjs).
  4. The designer audit's standing failures on `main`: sell_iphone and
     gold_spot open as other cards; bandKnockout-pp04-15's ORIG leaves 4.2%.

## 2026-10-04 — the 17 and 18 Pro's sides, in their own colour

(claude/great-johnson-v8ppp6, not yet on `main`.)

The owner, with a side-on Cosmic Orange 17 Pro from the turn sheet: "Much
better, but the orange looks a little bit too light. Wouldn't you say from the
side angle?"

Found: the side was drawn from index.json's `metal`, read off the back's thin
rim, where the studio light catches it. On a 17 or 18 Pro the plateau is the
sides' own aluminium, so the photograph says what the side should be: `metal`
was 13 to 55 levels a channel off it on all twelve backs (1.1 to 3.4 times its
light). Side-on the orange's average light was right (0.99) and its colour was
not: the shading mixed it toward black at the rims and white between, brown
and peach. With the plateau's colour under the old shading the light finishes
went dark (0.61 to 0.68).

Did: `RAIL` (each 17 and 18 Pro back's plateau colour, the median of two clear
patches) and `litRail` (the colour scaled by the light in linear terms, a faint
white glint, averaging to itself) for those sides; the older backs keep `metal`
and the old shading, having no part of their frame's metal to measure.
audit_phone_views.py: `rail`. DESIGN-LAW rule 114, a side is its metal's colour.

Checked: side-on, the twelve sides average 0.89 to 1.10 of their plateau
(0.67 to 2.65 before); audit_phone_views.py 56 of 59, the old `metal` fails
`rail` on all twelve.

RESUME HERE:
  0. Merge claude/great-johnson-v8ppp6 into `main` (it carries `main` at
     b7a67925); reconcile `claude/fervent-pascal-w6mthe` (37a26d34) into
     `main` (renumber its rule 99, re-thumb the conflicting cards, verify),
     then deploy `main` to both Netlify projects.
  1. A turned 17 or 18 Pro's camera plateau is drawn flat; its height needs a
     source before it is drawn. The 17e's and 18 Pro's notch, buttons and
     Camera Control want checking against Apple's sheets (FACTS leaves them out).
  2. Export one video from Chrome or Safari (H.264) and post it to OfferUp
     with its photo: the MP4 path is checked only with a stubbed recorder.
  3. `.modal-actions` on a phone: let the row wrap (styles.css, then
     sync_css_fallback.mjs).
  4. The designer audit's standing failures on `main`: sell_iphone and
     gold_spot open as other cards; bandKnockout-pp04-15's ORIG leaves 4.2%.

## 2026-10-04 (later) — no flash at the edge as a phone comes flat

(claude/great-johnson-v8ppp6, not yet on `main`.)

The owner, watching the turntable reel: "There seems to be a minor bug that's
clear in the burgundy 18 Pro Max that the left side kind of does a little bit
of a flash and it's a little dark on the edge and then it disappears as the
device goes flat. It's not gradual at all not very cohesive if you're staring
at that specific location."

Found: within 0.86 degrees of flat (|sin| 0.015) drawPhone drew the bare
photograph, and turned it drew the slab; coming flat, one 0.05 degree step
changed 4,161 to 8,188 pixels by over 16 levels, on every model, back and
screen (the usual step: 0 to 15). The slab did not match the photograph in
five ways, found one after another by measuring what was left:
  - its outline was a rounded rectangle the photo's full size, but the 17 and
    18 Pro backs are trimmed to the side button (0.7% of the width proud of
    the body) and the 14 to 16 Pro backs are rounder at the left corners (0.18
    of the width, against 0.15 at the right): a dark sliver of side;
  - the lens was focused on the middle of the body, so the face stood half a
    percent large and the phone jumped a pixel and a half;
  - the last strip of the face ran 0.6 px past it, and each strip was stretched
    17% over its overlap;
  - side-on detail: the canvas draws an image's rectangle with hard, snapped
    edges, and the backs are trimmed to the phone, so the outline jumped a
    pixel column at a time (the spikes of 420 pixels);
  - the side buttons keep most of a pixel of perspective square on, and swapped
    edges as the phone passed flat.
A hand-over moved to 0.006 degrees still stepped (the photo's soft edge over
the side), and a fast path for dead flat put a step back and saved no time;
both went.

Did: rule 114, no hand-over to see. The slab at every angle (`bodyOf`, the
photograph's outline 0.8 px inside; the lens on the seen face; buttons in
over 3.4 degrees; `padded`; strips sampled; the screen at twice the size).
motion_phone_check.mjs: `flat`, the last 2 degrees in steps of 0.05.

Checked: motion_phone_check.mjs passes all of it on the new engine (flat: the
worst step 17 pixels) and fails `flat` on all 36 model faces of the commit
before (4,161 to 8,188 at 0.90 degrees); audit_phone_views.py 56 of 59; the
attention audit (24 looks) unchanged. Still phones: the flat back changes by
about its outline's anti-aliasing (400 pixels a phone), the screen's hairline
frame stays as crisp. A 6 s export's frames: 13.2 to 15.7 s (flat), 16.7 to
20.0 s (turntable), headless.

RESUME HERE:
  0. Merge claude/great-johnson-v8ppp6 into `main` (it carries `main` at
     48ab3caf); reconcile `claude/fervent-pascal-w6mthe` (37a26d34) into
     `main` (renumber its rule 99, re-thumb the conflicting cards, verify),
     then deploy `main` to both Netlify projects.
  1. The owner: make a key, set LIBRARY_KEYS on the Netlify project iPhones LA
     will call, give the iPhones LA session docs/iphonesla-library/README.md's
     prompt; after the deploy, curl /api/library/v1 with the key once.
  2. A turned 17 or 18 Pro's camera plateau is drawn flat; its height needs a
     source. The 17e's and 18 Pro's notch, buttons and Camera Control want
     checking against Apple's sheets (FACTS leaves them out).
  3. Export one video from Chrome or Safari (H.264) and post it to OfferUp
     with its photo: the MP4 path is checked only with a stubbed recorder.
  4. `.modal-actions` on a phone: let the row wrap (styles.css, then
     sync_css_fallback.mjs).

## 2026-10-02 — Steps Flow: one gap down to the CTA (DESIGN-LAW 115)

(claude/relaxed-darwin-8aces4, from `main` at 8f4d1e72.)

The owner, over two Steps Flow cards in the library: "Can we audit the margin
between each bubble? I particularly think the CTA should have even margin",
"if we have three boxes of the same color, maybe the CTA is a different
color? Or maybe it has a highlight? See the green one looks a little more
cohesive", then "most importantly, continue the same margin between each
bubble".

Found:
  - The three step cards were evenly spaced on every one of the 83 cards
    (11 to 15px). The CTA plate was never on that rhythm: from 26px over the
    third card to 33px under it. Each pass was right by its own measure (the
    guides fit, the number floor, the plate fit), and none of them looked at
    the space between the plate and the rows. The gate could not see it
    either: overlapping plates are not copy on copy.
  - Easy Mode was worse than the thumbnails (the plate over the bottom 24px
    of GET PAID), because the number grows to fill its plate there.
  - Moving the plate was the wrong lever: it sits on the bottom guide, and
    the headline sits right on top of the rows on most cards (2 to 30px), so
    there was nowhere to push the stack. The rows give: they had 25px of air
    over and under their words.
  - First run: 7 of 83 still uneven. A 14px sheen was counted as a row's
    words (thin was < 14px), and the classics' tilted number boxes are 107px
    tall, so their rows could not come down far enough without the plate.
    Letting the plate give first fixed it and made the Easy Mode number 20%
    smaller; the owner has asked for this CTA to be bigger before, so the rows
    give first and the plate last.
  - Six CTA plates were the rows' own neutral; the first card the owner showed
    (du08-15) was one. Their accent was already on the card (the kicker pill,
    the step numbers), so the plate takes that and the card keeps one hue.
  - The every-choice audit caught what the thumbnail audit could not: on
    du02-20 under Electric Trust the theme repainted the recoloured plate in
    its own accent, the number then widened it under the phone cue, and the
    cue read 1.6:1. Proved on `main`'s build served beside this one (the
    same audit, one card: no problem there), then fixed. A pass that
    recolours early has to be checked again after everything that runs
    later.

Tooling in a cloud session: no puppeteer and cdnjs blocked. puppeteer-core
and fabric 5.3.0 from npm into the scratchpad, `node_modules` symlinked into
the repo (gitignored as a directory, so the symlink shows as untracked: do not
add it), CHROME=/opt/pw-browsers/chromium-1194/chrome-linux/chrome and
FABRIC_JS pointing at the npm fabric.min.js.

RESUME HERE:
  0. Merge `claude/relaxed-darwin-8aces4` to `main` and deploy (OPEN-ITEMS
     §AF); the earlier RESUME items stand.
  1. `stepsFlow-pp06-35`'s number onto its band (§AF 1).

## 2026-10-03 — the headline is the hero (DESIGN-LAW 116)

(claude/relaxed-darwin-8aces4.)

The owner, over the first before-and-after of rule 115, at stepsFlow-du01-20's
one-word "iPHONE": "How many times do I have to tell you this is not a hero.
It's tiny little text that looks extremely out of place compared to every
other graphic seriously????"

Found:
  - I put a card with a caption-sized headline into a sheet meant to show
    finished work, because the sheet was about the gaps and I looked only at
    the gaps. A before-and-after shows the whole card; every card on it has
    to be one I would ship.
  - The gate passes it: 'thumb' reads font size (77px and up passes), and
    104px of an extra-condensed face on one short word is small. Coverage of
    the letters is the measure the owner's eye uses: 99k px² for the median
    live card, 15k for du01-20.
  - The first fit broke three ways, each caught only by looking: a row's
    number badge pushed out of its card by the layout making room, a headline
    jammed against the grade's 10, a second line across a slab label's edge
    (no percentile of the ground can see a one-row border; the row and column
    medians can). On the live run it dropped the product out of three Glass
    Cards, which every number passed. Every constraint in the script is one
    of those pictures.

RESUME HERE:
  0. Merge `claude/relaxed-darwin-8aces4` to `main` and deploy (§AF, §AG).
  1. The four Glass Cards' headline and product (§AG 1), with the owner.
## 2026-10-04 — real photographs of the goods

(claude/trusting-ride-cfpk9o, then `main`.)

The owner, of the fanned trading-card photographs: "go ahead and remove",
then "replace everything and please use images of real things. People buy.
This is like so classic AI slop … It's a placeholder at very best."

Found:
  - 87 offered cards stood on photographs the studio generated and 37 on
    drawn placeholders; only 89 of 288 on real photographs. Fifteen of the
    nineteen sports photographs were the same three card fans.
  - My first answer moved the sports cards onto four other sports photographs
    from the same generated set. It looked like progress and was the same
    thing; the owner's next message said so. Read the complaint for its
    class, not its instance.
  - Commons search is a poor stock library: of 81 photographs fetched for the
    thin categories, 6 were usable. Sports cards and Pokémon return trade
    cards from the 1800s and tournament crowds. Unsplash, Pexels, Openverse
    and Flickr are blocked by the cloud network policy.
  - The gate passes a card whose ground is a flat black field: three cards
    on the slabbed Morgan photograph passed every line and looked like a
    blank card. I blamed the wrong photograph first; check which file a bad
    card actually stands on before excluding one.
  - The hand-built templates borrow their photograph from the pool of the
    designer and street templates, so redirecting one set moves them; a
    shade table keyed by src skips a row whose photograph changed, so
    restoring old rows does nothing.

Did: DESIGN-LAW 117, OPEN-ITEMS §AH.
## 2026-10-02 (evening) — the phone mark joins the number; two car cards finished

(claude/beautiful-wozniak-xmvvuk, from `main` at de8d35de.)

The owner sent two car cards from the live site: "The Phone icon by the CTA
looks super out of place and we could always color match it ... the white box
should be color match to blue or the CTA should be matched to white ... needs
a background image", then "Same thing with this one", then asked for a list of
why cards look unfinished, whether they need to supply photographs, and for a
quick view where their own edits could teach the generator.

Found:
  - Both cards had been held on `main` that morning for exactly this (no
    photograph). The live site predates the hold. Check holds.json and the
    deploy's commit before treating a screenshot as the product.
  - One remark about one icon was a library-wide defect: the phone mark was
    coloured and placed for the number as it stood at generation, and every
    later pass moved the number and not the mark (60 of 60 shown in the wrong
    colour). Measure the remark across the library before fixing the card.
  - `ICONS[name] || ICONS.sparkle` hides missing art: 55 phone marks and 265
    other marks on 148 live cards drew as a star. A fallback that draws
    something is a defect generator; the gate cannot see it.
  - A pass that tracks "did the visitor move this" by comparing positions is
    fooled by the next pass that moves it. The designer's own
    `object:modified` is the signal.
  - A grown box exactly as wide as it must be fails a strict comparison by a
    float: one card lost its mark to that.

Tools: the cloud session cannot reach cdnjs; `npm i fabric@5.3.0
puppeteer-core` in the scratchpad, `node_modules` linked into the repo
(gitignored), and FABRIC_JS / CHROME=/opt/pw-browsers/chromium run every
harness script.

RESUME HERE:
  0. Deploy `main` (OPEN-ITEMS §Z 0): the owner is reviewing a site that is
     behind it.
  1. The sparkle stand-ins (OPEN-ITEMS §AI 2): map, draw or drop the 31
     missing mark names, sheet for the owner, gate.
  2. Photographs for the 63 drawn-ground holds (§AI 1); sports, coins, gold
     and silver need the owner's photographs first.
  3. The owner's review view (§AI, proposed), if the owner wants it.

## 2026-10-03 — the generator's marks; marks clear of the headline; 39 cards back with a photograph

(claude/beautiful-wozniak-xmvvuk.)

The owner: "keep working on the style", after the list of why a card looks
unfinished (OPEN-ITEMS §AI).

Found:
  - The 265 sparkles were not missing art. retheme_lab.mjs draws its own 46
    marks into the page it renders with; app.js never had 44 of them. Before
    drawing a mark, look for the one the generator already drew.
  - Restoring the right glyphs made a second problem visible: the layout
    passes had moved headlines up to the floating marks the generator had
    set 118px out. A fallback that draws something hides more than one
    defect.
  - A dollar sign or a tick reads as a letter beside a headline at any
    distance. Distance is not the rule for a glyph-like mark; the row is.
  - "Gate passes" is not "finished". All 39 photograph cards passed the gate
    first time; seven still had a white strip beside a coloured box, found
    by looking.
  - A record's CTA ink is not what is drawn (the passes repaint it): choose
    a new line's ink by contrast on its own plate, not by copying a field.
  - Two of the studio's passes disagreed with the gate about the number's
    middle (numberFill: inside the guides; the gate: the band as seen), and
    25 cards were out of Easy Mode for it. numberCentreY already said what
    both meant; it was used for restaged records only. Rule 121: 23 cards
    back in Easy Mode, and the measure of which renders it changes (22, all
    on the two layouts) is what kept its every-choice re-run to 26 cards.
  - `pkill -f <pattern>` from a shell whose own command line holds the
    pattern kills that shell (twice). Find processes by /proc cmdline under
    `pgrep -x node`.

RESUME HERE:
  0. Deploy `main` (OPEN-ITEMS §Z 0).
  1. The owner's photographs: sports (8 held), and one or two each for coins,
     gold, silver (§AJ 1).
  2. slabPoster's panel (§AJ 2) and the 2 trustSeal cards whose band cannot
     grow under their copy (§AJ 3).
  3. A thumbnail redraw re-encodes every webp; compare pixels and keep only
     the ones that changed (10 of 971 here) rather than committing 971.
  4. The owner's review view (§AI), if wanted.

## 2026-10-04 — photographs from Wikimedia Commons; 17 more cards back

(claude/beautiful-wozniak-xmvvuk.)

The owner: "get imagery using the session with allowed cloud environments".

Found:
  - The one environment's network reaches Wikimedia Commons and nothing
    else that serves photographs (Openverse, Pexels, Unsplash, Pixabay and
    Flickr: 403 at the proxy). Probe the hosts before planning around them.
  - Commons search answers a query about objects with museum pieces on
    white: a flat card again. Scenes (a glove, a ball in grass, a stadium at
    night) made better grounds than the objects themselves.
  - A photograph over 2048 x 2048 pixels of area comes out black on a
    showcase card, and the gate passes it (white words on black read well).
    Measure a card's brightness after changing its ground, not only its
    gate.

RESUME HERE:
  0. Deploy `main` (OPEN-ITEMS §Z 0) once this branch is merged into it.
  1. The slabPoster panel (§AJ 2) and stepsFlow-du09-35's photograph (§AK 1).
  2. The 28 holds for layout (§AK 2).
  3. The owner's review view (§AI), if wanted.

## 2026-10-05 — five sessions stopped at the weekly limit, landed

(claude/zen-dijkstra-bmaw67, from `main` 9040dcb9, then `main`.)

The owner, over screenshots of five sessions that had all stopped at the
weekly limit mid-task: "read all of these conversations see where we left
off and push and commit all of the rest of the changes make sure everything
lands", then "push and commit all new design changes".

Studied: where each session stopped, from its screenshot and its branch (the
transcripts were not reachable from here), and every branch `main` did not
have (OPEN-ITEMS §AM).

Learned:
  - A session that stops at its limit loses what it had not pushed. Three of
    the five had finished edits uncommitted (the held-base fix, the dark
    band, the classifier) and one had a day of photograph picks (80 cars, 15
    sports cards) on its disk only. Commit at each step, not at the end.
  - A base's flag leaks into its cards. scRegister builds a card as
    Object.assign(base, record), so `gated` on a base held every card built
    on it: 102 live cards stood on a held base, and each opened the first
    card on offer instead. A card is gated:false now; it is held by its own
    stamps.
  - A measurement taken on a branch is that branch's. trusting-ride re-
    grounded 89 cards and kept their old colour stamps: drawn on the merged
    code, one (ticketStub-du07-15) measured 0.038 and left the site. Every
    stamp is measured again after a merge, never merged as data.
  - Two branches can add one file name with two photographs in it
    (silver-silver-tea-set-2.jpg). Git calls it a conflict only because the
    bytes differ; look at both before keeping either.
  - Rule numbers collide every time two sessions add a rule the same day:
    112 was written by four branches. The number is decided when it lands.

Changed: the merges, the four finished edits, ticketStub-du07-15 and two
held cards on real photographs, `.modal-actions` wraps, the library drawn
again (366 cards, their full-size ads), the classics gate, the every-choice
holds, ASSET_REV 20261005a; OPEN-ITEMS §AM; AGENT-BRIEF landmine 6.

Measured, on the merged build in a cloud container (fabric 5.3.0 served
locally, Chromium 1194):
  - verify_showcase: 364 of 364 live cards pass the gate, 0 errors, 0 page
    errors; then 366 with the cards re-grounded. The classics gate: 53 held,
    the same 53 as trusting-ride's.
  - The library drawn again: 364 thumbnails, colour measured, 366 full-size
    ads (6 pruned), library_api_check passes through the real function;
    ASSET_REV 20261005a.
  - every_card_audit --dims base over 660 cards: 14 held as offered (one
    newly), 32 released by beautiful-wozniak confirmed.
  - composition_audit: 81 of 362 fail after the repairs (main 45 of 291 on
    the same machine); steps_rhythm_audit 83 cards, 0 failing.
  - designer_audit: the four measured cards pass but cars_kbb's blocking
    after the editor opens (2.9 to 3.7s; main 2.4 to 2.8s, same machine).
  - ez_theme_audit, in full: no problems over 19 cards x 21 themes.
  - colour_builder_audit --sets-only, every set and 1,803 tweaks: all pass.
    cvd_audit.py: the same output as main (two themes fail under simulation,
    one before it, as on main).
  - video_photo_check (studio and maker), motion_phone_check (every phone,
    the last 2 degrees in 0.05 degree steps): all pass. The music port:
    motion_sound_check, motion_music_check, motion_export_check pass.
  - landing_check at 390 and 1440: no errors, no failed requests, no
    overflow; every pop-up's buttons inside a 390px screen; the motion,
    Look Book, pick and admin pages open without an error.

Rejected: merging claude/sharp-maxwell-q2aq4o's c228696d whole (a second
phone renderer the owner's later notes went against; its iPhone 17 refit is
ported); merging claude/vigilant-wozniak-kyyy7b without the owner (52 themes
against the colour builder: their call, §AM 2); a full every-choice sweep
without --ids (it starts from an empty table, so a run of one dimension
empties the others, and a classic the table holds is left out of its
population, so its hold would be dropped unmeasured).

RESUME HERE:
  0. Deploy `main` from the Mac to both Netlify projects (AGENT-BRIEF,
     Deploying); this session cannot reach Netlify.
  1. The owner's call on claude/vigilant-wozniak-kyyy7b (§AM 2).
  2. The car and sports picks, from a session that can reach Commons (§AM 1).

## 2026-10-05 — saved ads, one public link, auto-post and repost (claude/wonderful-galileo-lu5pmv)

The owner: "now make sure we finish all our design prompts and graphic
changes from video to photos so we have the latest final versions.. allow us
to see in the library / master library", then: "and when we save the ads on
the site we can make a public library for iphones LA to access and auto post
the we buy ads and auto repost them too".

Found:
  - Another session (`claude/zen-dijkstra-bmaw67`, "push and commit all of
    the rest of the changes") was already merging every outstanding design
    branch (PR #9's phone sets and Look Book, the video maker's phones, the
    real-photograph backdrops and library cards, the headline work). It
    planned to re-draw the thumbnails and the library's full-size renders,
    then move `main`. Doing the same merges here would have made two
    integrations that conflict. So this branch builds what was new and
    leaves the merge to that session.
  - "Save" in the studio meant the export history: this browser's last 12
    downloads, in IndexedDB. Nothing about a download reached the server.
  - The studio already sends exports to iPhones LA (`iphonesla-link.js`, a
    connect code from its Auto-post page), but they land unselected there and
    a person picks. Auto-posting needs the other way round: a library
    iPhones LA reads, which says what is due.
  - The studio loads the account only when Easy Mode opens (`bindEasyUI` →
    `bindSaasUI` → `loadAccount`). A dialog opened before that has to load it
    itself, or it says "sign in" to someone who is signed in.
  - A check that runs a child process synchronously blocks its own
    in-process HTTP server: the Python worker timed out and posted nothing.
    Spawn it asynchronously.
  - `tests-iphonesla-link.mjs` had one test failing on `main`: it wanted
    `iphonesla-link.js` right after `app.js`, and the colour builder sits
    between them now. It checks the order instead.

Did: `netlify/lib/adlibrary.mjs` (save, update, remove, settings, link
reset; the public feed as JSON, RSS and pictures; the slot rule), wired into
`api.mjs` before the JWT check; `ad-library.js` (the addHistory hook, "Save to
library" after a download, "Save every download here", the 📚 Library dialog:
the link, auto-post and repost per ad, recent downloads); the buttons in
`index.html` (Easy Mode, the editor, the account menu); `master-library.html`
and `.js` (a shared link's page; the owner's saved ads and every finished
design, read from the deploy); `iplaLink.refusal` exposed so a held picture is
held for the same reasons; iPhones LA's `BuybackadFeed`,
`autopost_worker.py`, `test_autopost.py`, the README section and prompt, the
zip; `scripts/ad_library_check.mjs`; `library_api_check.mjs` copies every
backend module now; README, OPEN-ITEMS "Ad library".

The slot rule is the design. An ad is due when saved (or switched on) and
again every N days; its slot id is `<ad>@<due time>`. A poster that keeps the
ids it posted posts once per slot and needs nothing else. The RSS guid is the
slot, so any RSS auto-poster reposts on schedule too.

Checked:
  - ad_library_check.mjs: no failures. That covers the routes and schedule;
    the real api.mjs with a stand-in Blobs; the Python worker over HTTP
    (posts once, not twice); test_autopost.py; and Chromium under the
    production CSP (a free account's watermarked ad held, an operator's set
    to post, the public page, the finished designs = every offered card, no
    sideways scroll at 390). Broken on purpose (no slot rounds, a held ad
    allowed, the old link kept on reset, no "Save" card, no watermark hold),
    it fails each time.
  - library_api_check.mjs and library_handoff_check.mjs (with Pillow): no
    failures. tests-iphonesla-link.mjs: 64 of 64.

RESUME HERE:
  0. After `claude/zen-dijkstra-bmaw67` lands on `main`, merge `main` into
     this branch (or this branch into `main`) and run ad_library_check.mjs
     again. The finished designs then show the re-drawn library on their own.
  1. Deploy `main` from the Mac with `JWT_SECRET` set. Then sign in on the
     live site, save one ad, open 📚 Library → Copy link, and hand the link
     plus the README prompt to the iPhones LA session.

## 2026-10-05 — the SaaS side, measured against the offer, the model and the market

(claude/elegant-bohr-ee3nwp.)

The owner: "make sure the saas side of things make sense with current model
and offerings, and is worth the cost and make us enough, use market
research."

Did: read every plan number out of the function, the browser, the landing,
about, terms and the category pages, and counted the offered cards (311
live; 85 free, 27%). The two PLANS tables agree with every surface. Fixed
what did not: the FAQ's "Video ads don't count" (the studio's video export
goes through gateExport and recordExport, so it is one download; only the
video maker's are free), the README's Cloudflare Worker backend (retired;
the Netlify function is documented now with every env var), the checkout
return racing the webhook ("You are now on the Free plan" after paying;
it now waits up to twelve seconds, then says Pro is switching on), and
promotion codes on Stripe Checkout for the discounts the landing promises.
Wrote `docs/SAAS-AUDIT-2026-10-05.md` and OPEN-ITEMS §AN.

Learned:
  - The one variable cost is the AI background: about $0.034 an image on
    Gemini 3.1 Flash Lite Image (not in the free tier), $0.03 on fal. At
    the function's default caps a Pro account can spend $40.80 a month
    against $14.16 net of Stripe, a free account $10.20, the site $408.
    Three env vars bound it (2 / 8 / 120 a day); a monthly allowance is
    the better product shape.
  - $15 a month is the top of the 2026 range for a single-niche tool (Canva
    Pro about $15 annual / $18 monthly, Kittl $15, Placeit $14.95,
    PosterMyWall $13, VistaCreate $10, Adobe Express $9.99) and the only
    one without an annual price; every comparable sells annual at about a
    third off.
  - Freemium converts at a median 8% across 200 products (2026 survey), a
    quarter under 2.5%; niche self-serve sits at 3 to 6%. At that rate and
    $15 the product is hundreds to low thousands a month until the free
    base is in the tens of thousands; the levers are Stripe on, annual,
    the partner channel, the BUSINESSES tier.
  - Google's, Netlify's and Canva's own pages were unreachable from this
    container's proxy; the prices are from third-party write-ups and the
    audit says which. Confirm the model price on ai.google.dev before
    quoting it to anyone.

Checked: `node --check` on app.js and api.mjs; `scripts/build_seo_pages.mjs`
rebuilt the ld-faq JSON-LD from the visible FAQ and the eight category
pages (no other change to them).

Not done: nothing deployed (this session cannot reach Netlify); the work is
on `claude/elegant-bohr-ee3nwp`, not `main`.

**2026-10-06, continued.** The owner: "push and commit all changes and make
sure the secondary color engine / color configurator is finally live."
Merged `main` (86d08619: the five landed sessions, the real photographs,
the music) into this branch; the two logs conflicted as appends and keep
both sides, the SaaS section renumbered §AN (main had taken AF to AM). The
colour builder (rule 112) is on `main` with its tabs on the landing, and
§AM's audit passed every set and 1,803 tweaks; what it is not is deployed:
api.netlify.com and every *.netlify.app answer 403 at this container's
proxy, so nothing here can deploy or even read the live site. Added
`.github/workflows/deploy.yml`, which deploys every push to `main` once
`NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` are repository secrets; it does
nothing until then. The branch is pushed and holds all of `main`; it is not
on `main` (that push needs the owner's word).

RESUME HERE:
  0. Deploy `main` to both Netlify projects: from the Mac (AGENT-BRIEF,
     Deploying), or add the two GitHub secrets and let
     `.github/workflows/deploy.yml` do it on every push to `main`. This
     session cannot reach Netlify.
  1. The owner's decisions in OPEN-ITEMS §AN, 1 to 4: the AI caps (one
     command), the annual price, Stripe on with test keys, the video maker.
  2. The entry above's list: the owner's call on
     claude/vigilant-wozniak-kyyy7b (§AM 2), the car and sports picks (§AM 1).


## 2026-10-05 — one colour vocabulary: the themes are the library's twelve (rule 123)

(claude/busy-keller-i7qfrf, from `main` at 9040dcb9.)

The owner: "Audit all themes after we make our master library make sure they
follow all rules, don't contradict overlap or use wrong design language.
make it cohesive and complete so they feel like ads we made from
professional gfx designers."

Found (a new check, scripts/theme_cohesion_audit.mjs, run first on the tree
as it stood): the product spoke four colour vocabularies. The library's 311
cards, the landing's Ready-made tab and the colour builder used rule 103's
twelve pairings; Easy Mode and the designer offered 21 themes of their own
under the names rule 103 retired ("Blue Market", "Gold Offer", "Hot
Sale"): 17 of them with no small-print colour, three with a brown or olive
colour under the muddy floor, six with an accent outside its named band (a
lavender, three salmons), three named for a plant or a food, and internal
words in the chip's title ("GFX Grammar", "iOS Flat"); cvd_audit.py graded
ten themes that existed nowhere ("Teal x Coral") and failed on them; the
choice holds were keyed by the 21 names. 93 problems on the tree as it
stood.

Did:
  - COLOR_THEMES is the twelve, each solved by the colour builder's own
    solver in its ready-made look (scripts/house_themes.mjs --write; the
    small print a shade of the bright colour's family, so a card comes out
    navy and gold under Navy & Gold, not navy and pale blue), with `aka`
    carrying the 21 retired names (ezThemeByName reads them: drafts and
    projects reopen in the nearest theme). Chip titles show the name and
    the look (Dark, Light), nothing internal.
  - cvd_audit.py reads the live set and holds text, bright colour and small
    print on both stops under four kinds of sight; audit_theme_grammar.mjs
    holds every theme to its four roles; the browser audits that name a
    light and a dark theme take Silver & Blue and Black & Green.
  - every_card_audit.mjs --dims or --ids updates only what it measured (a
    themes-only sweep used to write an empty looks and voices table).
  - The offer family's sand look: its rust accent is navy at the same
    luminance (sand and navy, not sand and brown); its eight cards pass
    audit_templates.mjs before and after, the same warnings.
  - The FAQ's colour answer names the twelve and the builder, in the visible
    answer and the JSON-LD; CSP hashes recomputed.
  - Rule 123, the brief, the README, OPEN-ITEMS §AO.

Checked: theme_cohesion_audit 0 problems once the holds were swept (631
cards, 7,572 theme renders, 1.9% held: 143 pairs on 21 cards; 29 cards held
as offered; the sweep lost its last four cards to a container restart and
finished them with --resume);
cvd_audit.py 12/12; theme_law.mjs 12/12; audit_theme_grammar.mjs 12/12;
colour_builder_audit --sets-only all pass (12 of 12 ready-made pairs from
both colours, 1,804 tweaks); landing_check clean at 390 and 1440;
ez_theme_audit --quick no problems, no page errors; three cards looked at
under four themes each (the pale-blue small print that made Navy & Gold
read as navy and white was seen here, and is why the small print takes the
bright colour's family).

Not done: the video maker's 165 palettes keep their own names (34 food,
drink or flower names; OPEN-ITEMS §AO 1). Not deployed: this session's
network cannot reach Netlify.

RESUME HERE:
  0. Merge `main` in (another session may have moved it), run the checks,
     put this on `main`; deploy from the Mac (AGENT-BRIEF, Deploying).
  1. The video maker's palettes (OPEN-ITEMS §AO 1): rule 103's language for
     motion/catalog.js and motion/themes.js, with its own measured audit.
  2. Light ready-made sets in the colour row, if the owner wants them
     (§AO 3): solved the same way in the builder's Light look.
  3. A full re-sweep of the holds (looks and voices too) on the merged
     build: `every_card_audit.mjs --write-holds` (hours; `--resume`).

## 2026-10-06 — the library's media carries its dates (rule 111, continued)

(claude/busy-keller-i7qfrf.)

The owner: "make sure our library is clean and cohesive when it ships off to
iPhones LA to identify the media by creation / upload dates."

Found: no date reached iPhones LA. The render index had a day the API never
passed on; the JPEGs had no EXIF (a browser canvas writes none). The records
themselves were cohesive (every ad a "Palette · Layout" title, a category, a
theme of the twelve, a layout, a subject).

Did: three dates out of git on every render (created: the record's first
commit; updated: the record's or thumbnail's last; rendered: when the
picture was drawn), in the index and inside each JPEG as EXIF
(scripts/_jpeg_exif.mjs, read back by the check, ImageMagick and Pillow);
the API carries them with ?since= and ?sort=, Last-Modified and `latest`;
the client, picker, tests and README on the iPhones LA side carry them
(tiles dated, newest first, a File named for the ad and its upload day);
the zip repacked; the two checks extended. The clone was shallow and would
have dated every old card at its first commit: git fetch --unshallow first,
and the render script now refuses a shallow clone.

Checked: library_api_check.mjs no failures (unit and through the real
function); library_handoff_check.mjs no failures (13 Python tests, the
listing page in Chromium); the listing page looked at with its dated tiles.

RESUME HERE:
  0. Merge `main` in, run the checks, put this on `main`; deploy from the Mac
     (the API's ?v= links all changed once, with the EXIF).
  1. The video maker's palettes (OPEN-ITEMS §AO 1) are still a vocabulary of
     their own.
  2. A full re-sweep of the holds (looks and voices too): every_card_audit
     --write-holds (hours; --resume).
## 2026-10-06 — the library link reaches iPhones LA by itself

The owner, over "give that link to the iPhones LA session": "why can't it
automatically forwarded? the link". It can. The studio and the shop already
share a connection (the Auto-post page's connect code, iphonesla-link.js),
and the link now goes over it: `iplaLink.shareLibrary` POSTs it to
`https://iphones.la/api/buy-ads/studio/library` with the studio token. It
sends only a library link of this very site, and only to the shop.
`ad-library.js` sends it as the studio starts (loading the account itself
when the browser is connected), after the first save, after a reset, and on
a new connection. A 404 means "not there yet" and is asked again a day later.
The dialog says which state it is in.

Learned: Netlify Blobs are per site, so the two Netlify projects keep two
separate ad libraries. The link names its site, so the shop reads the right
one, but the owner should save on one site.

Checked: tests-iphonesla-link.mjs 68 of 68. Four new tests: the route and
token, refused links, the answers read, connectedAt without the token.
ad_library_check.mjs, no failures. In Chromium the link is sent at start with
the token, once only, and again after a reset; a 404 shop shows "cannot take
the link yet". With the forward removed, six checks fail.

RESUME HERE:
  0. iPhones LA adds the receiving route (docs/iphonesla-library/README.md,
     "The link arrives by itself"); sent to its session on the owner's Mac.
  1. Deploy main (the session on the owner's Mac is doing it).

## 2026-10-06 — a star on every ad, video ads in the library, accounts from the front door (claude/laughing-bardeen-uyh2xt)

The owner: "allow account creation so I can download content, upload to
library properly", "make sure every ad has an option to add to library",
"video ads photo ads all need a star button which will send to library".

Found:
  - The ad library of 2026-10-05 (`ad-library.js`, `/api/ads/*`) offered a
    save only after a download, and took pictures only.
  - `bindSaasUI()` (the landing's Sign up free and Log in, the auth dialog's
    tabs and its Create account button, `loadAccount`) ran only from
    `bindEasyUI()`, so from the landing page a visitor could not create an
    account at all: the buttons were dead until the studio had been opened.
    The dialog also always opened on Sign in.
  - The video maker and the master library have no app.js, so no account:
    nothing there could save to a library.
  - The site's CSP (`default-src 'self'`, no `media-src`) keeps a <video>
    from playing a blob: URL. A clip's size is read off its file (the MP4's
    tkhd box, a WebM's PixelWidth and PixelHeight) instead.
  - The video helper's pop-up ("Video saved, with a catch") sits over the
    page after a video download; a "save it" card under it cannot be
    pressed, so the card waits until the pop-up closes.
  - Easy Mode draws its strip again as photographs land, so an element held
    across a save is stale: read a star back by its ref.
  - fabric 5.3.1 is not on npm (5.3.0 is); `npm install --no-save` of one
    package removes the others, so install them together.

Did: the video on a library item (begin/part/done/remove, the public clip by
range, kind/source/video on the feed, media:content in the RSS); account.js;
bindSaasUI at boot and Create account first; ad-library.js rewritten on the
same bones (stars on every card through wraps of scCard, scClassicCard,
buildEzStrip, buildPickerGrid, refreshMyTemplates, edBuildLibrary,
openHistory; Save to library and Save as video under the preview and in the
export; deliverVideo wrapped for the capture and the after-download offer;
videos in parts; the dialog's video badge and links; styles for the pages
without styles.css); the video maker's makeVideo, saveLook and stars; the
master library's video playback and stars; BuybackadFeed.video and the
worker's post(..., video=); README, OPEN-ITEMS, the handoff zip.

Checked:
  - ad_library_check.mjs (routes, videos in parts, the real function, the
    worker with the clip, Chromium under the production CSP: an account from
    the landing, every star, the saves, Save as video, the after-download
    offer, the video maker signed out and in, the master library): no
    failures. tests-iphonesla-link.mjs 64 of 64; test_autopost.py 8 of 8.
  - library_api_check.mjs, library_handoff_check.mjs, landing_check.mjs
    (390 and 1440: no errors, no overflow), motion_export_check.mjs (the
    refactored download: 300 frames at 30 fps, sound, no CSP violation),
    video_photo_check.mjs (the studio and the maker, every format): no
    failures.

RESUME HERE:
  0. Merge this branch to `main` and deploy `main` from the Mac (AGENT-BRIEF,
     Deploying); this session cannot reach Netlify. On the live site: create
     an account from the landing page, press a star, open 📚 Library, save a
     video from the video maker.
  1. Hand iPhones LA the updated handoff zip (docs/iphonesla-library.zip):
     post(ad, jpeg, repost, video=None) takes the clip.
## 2026-10-06 — the photo-real phone finish, by hand, inside rule 114 (claude/photo-real-phone-finish)

The owner, of the photo-real phones left out of `main` the day before: "this
too if possible". Asked for it as an opt-in finish on today's slab, the
default untouched, rule 114 held on the pixels, the extra angles only if they
pass the phone audits, and no slower.

Found:
  - A finish that only takes light away cannot break "no lighter than the
    body". The softbox streak is drawn as black over the standard side, so
    every pixel is at most the standard's. But black at alpha a darkens sRGB,
    and linear light goes as about (1 - a)^2.2: a streak meant to keep 84%
    kept about 68%, and the measured-aluminium sides fell to 0.75 of their
    colour. Define the light in linear terms and convert.
  - A side-on measure finds what a turned one hides. Edge on, the glass is a
    line on the silhouette's edge: a white sheen there, and a catch-light that
    made the photograph's own pale rim opaque, read up to 1.58 times the
    body. Both now go as the glass turns edge on.
  - A canvas strokes a perfectly level edge by another rule than a tilted
    one: the catch-light stroked round the rim changed a row of 140 pixels
    the moment a phone came exactly flat. A filled ring does not.
  - A bisect by global flags (`globalThis.NOGLASS` and the like, set before
    the page loads) found each cost and each jump in minutes. Remove them
    before committing.
  - Speed came from what the finish lets the drawing drop, not from making the
    additions cheap: the contact shadow as the resting shadow made darker
    (no draw of its own), the band sliced coarser where its own light covers
    it, the face's strips widened through the long lens. A microbenchmark
    held phones on the ground at every angle; whole exported videos were the
    honest measure, and found the wide spin (wide lens, no wide strips) a few
    percent slower until the light was laid on every other moment of the
    shutter at double strength: an export averages its moments and paint over
    a pixel is linear in its strength, so the average holds for half the cost.
    The same machine's timings moved by ±4% from run to run: measure a close
    case several times before calling it either way.
  - Coarser slicing changed the measured-aluminium sides again (the narrow
    glint, sliced coarser, read 1.13 times lighter): run motion_finish_check
    after any change to how the side is drawn, not only after a colour change.
  - `pkill -f <pattern>` from a shell whose own command holds the pattern kills
    that shell (the log said so on 2026-10-03; it happened again).

Changed: motion/engine.js (`softboxes`, `slabOf`, `glassAndRim`,
`offsetPoly`, the contact shadow, the side poses), motion/catalog.js and
motion/app.js (Phone finish; side on), scripts/motion_finish_check.mjs (new),
scripts/motion_phone_check.mjs (`--finish`, `--poses`); DESIGN-LAW 124;
OPEN-ITEMS §AR.

Rejected: merging c228696d (its light went lighter than the body: +0.22 and
+0.16 shades down the band, a white catch-light at 0.6); its leaned angles
(they fail the coming-flat test in both finishes, 63 to 149 px against 60);
a random weight for photo-real (the owner's rule: by hand).

RESUME HERE:
  0. `main` has this branch to 886e507e (merged by another session as rule
     124, §AR). Merge the rest (3c5e6032 on: the shutter-moment saving and
     the final numbers), after the owner's look at the screenshots; run
     motion_phone_check with and without `--finish photo`,
     motion_finish_check and the seed pixel diff.
  1. video_photo_check's motion 1:1 case on a quiet machine (§AR 2).
  2. A leaned face that passes the coming-flat test, if the owner wants hero
     three-quarter or leaning back (§AR 1).
  3. Deploy `main` from the Mac (AGENT-BRIEF, Deploying).

## 2026-10-02 — 52 colour themes; the effects wear them

Asked: more proven palettes, some of two or three colours, with the
gradients, 3-D and outlines in mind, "as much capability as possible".

Did (DESIGN-LAW rule 125, OPEN-ITEMS §AT): two-colour and three-colour sets
and the library's pairs in the studio, measured by theme_law; effects drawn
from the palette (`thFx`); the one-colour pass keeps a theme's colours and a
look the visitor picked; the accent shows on every card; the plate-matching
guard reads the words on the plate itself.

Learned:
  - The quickest finding came from rendering, not reading: the panel offered
    sixteen gradients, red and blue 3-D and multicolour letters, and rule
    95's pass drew every one of them as one colour. No audit had counted the
    colours a look leaves on the card.
  - A heuristic that changes a theme (giving the accent a plate) has to be
    run against the card's own look too: the first version gave the accent
    to a bar that another plate stood on, and a look then sank it to black.
  - Pixel comparisons need their own noise floor: the grain differs between
    two renders of one card on one build by up to 0.63%.

## 2026-10-03 — the 52 themes audited on every card

Asked: "keep going to make it fully audited and validated".

Did: every audit the repo has, on the final build. every_card_audit over all
649 offered cards, themes and looks (42,000 renders), holds written; the
library and classics gates; ez_theme_audit; tagline_audit; designer_audit;
theme_law. Five problems it found are fixed (DESIGN-LAW 125, "What the full
audit found"); OPEN-ITEMS §AT lists the per-card holds left.

Learned:
  - Every hang of the full audit at fifteen minutes was the kernel killing a
    renderer for memory: a studio page peaks near 4 GB and four of them do
    not fit in 14 GB. The page died silently and its evaluate waited
    forever. `--lean`, three workers and treating a crashed page as an error
    to open again made the run finish; a lean run was checked against a
    normal one first (same results on the same cards).
  - An audit that writes a table must rewrite only what it measured: a
    themes-and-looks run had been about to drop every voice hold.
  - A "left over" colour can be the card's own: on a card whose own palette
    is the theme, the old colour and the theme's are the same colour.
    Measure a regression against `main`'s holds, never against zero.
  - A record of "what the last pass left" has to be taken after every pass
    that paints, the look and its own passes included, or the next pass
    reads the passes' colours as the visitor's. The designer's ORIG drift on
    bandKnockout-pp04-15 was on `main` too; only the designer audit saw it.
  - pkill -f matches the shell that runs it: stop audit processes by
    skipping bash in the match, or the tool call dies with its children.

## 2026-10-08 — the colour themes into `main`: two colours, three colours, the twelve pairs

Asked: the owner found their live site showing September's generated
palettes ("Blue Market", "Gold Trade") and these previews nowhere: "what is
this and why don't I see this?", "What you showed me seem to be more
cohesive and less random", then "Properly integrate into the main, I don't
know what these are".

Found:
  - Three versions at once. The live site was deployed before 2026-10-01
    (it still had the Template Lab button and the generated palettes);
    `main` had moved to the twelve pairings (rule 123) and a colour builder
    (rule 112); this branch had 52 themes, 169 commits behind `main`.
  - Rule 123 and this branch had answered the same complaint ("random")
    from two ends: `main` cut the themes to the twelve, the branch added
    the sign sets of two and three colours. They fit: the twelve stay the
    builder's records, the sign sets join them, the 21 retired stay retired.
  - `main`'s law is stricter than the branch's theme_law: text 4.5:1 for a
    colour-blind reader, not 3:1. White on Red (3.92:1, deutan) and Red on
    White (4.02:1) failed it; their reds went a step deeper in their own hue.
  - `main`'s audits assumed every theme has a small-print colour of its
    own and a coloured accent; `house_themes.mjs --write` replaced the whole
    array, so the next regeneration of the pairs would have deleted the 19
    sign sets. All four checks and the writer now read `group`.
  - The FAQ's colours answer is inside the JSON-LD block the CSP hashes;
    changing the words without `csp_hashes.mjs` would have blocked it on
    the live site with nothing visible on localhost.
  - The first as-designed comparison showed seven library cards 0.8 to
    1.3% off `main`; run again, 0.02 to 0.19%, the same as `main` against
    itself. Images still decoding while another audit loaded the machine.
    A comparison taken while anything else renders is not a measurement.

RESUME HERE:
  0. The deploy (OPEN-ITEMS §AT 1): the workflow's secrets, or the Mac.
  1. The per-card holds (§AT 2), if a chip is worth giving back.
  2. The salmon red (§AT 3).

## 2026-10-11 — the video maker's phones move once landed: spin, pulse, float

Asked: over a "We Buy Phones" video, "at the end when they stay still can
we make them pulse", then "or can we make them spin 360 degrees in place
like an item in minecraft ... floating?", then "not for this specific ad but
in general".

Done: `phone_idle` in motion/catalog.js ("Phones once landed": spin, pulse,
float, still), drawn by `phoneIdle` in motion/engine.js after `tl.still`.
Shuffles draw it from a seed stream of its own; the default spins.

Found:
  - The layout stands the phones exactly at the edge of the number's gap
    (`_roomUnder` bisects to it), so any move that may not cross that edge
    gets no room: a pulse had none in 15 looks of 120. `_idleRoom` lets the
    move take the outer half of the gap; one look of 120 left without.
  - A floor reflection was cut whenever z passed 0.05, so a floating phone's
    reflection would have blinked once per bob. The rise is carried on the
    state (`.rise`) and the reflection and shadow stay on the floor.
  - The video's photo must be a moment of the video (video_photo_check, PSNR
    24): drawing it with the phones at rest would have failed for a spin.
    `Ad.photoWindows` takes a spinning look's photo only where the phones
    face as they landed. The "Other photo" (rule 110) now often shows the
    screens, the moment that looks most different.

Owner, over the side-by-side clip of the three: "that is much better. I
like all of it." All three stay in the shuffle; put on `main` the same day.
Then: "Maybe we do one that's a slower [pulse] that's more of a breathing
effect": `breathe`, first a 6% swell every 3 s, off the beat, from rest;
then "Breathing are much more subtle and slow movement not a pulse": 3%
every 4.5 s, as at rest a body breathes, with half the shadow's change.
Then, of a clip of breathe beside pulse: "a pulse that's identical from the
left or right". It was. Three faults, all mine:
  - The clip's look had "Pump on the beat" (urgency beat_pump: the whole
    picture zooms on every beat), the same on both sides and far louder
    than either phone move. harmonise now drops it where the phones swell
    (or, in a shuffle, the phones spin or float instead).
  - The phones stood on the line over the number, so a swell about their
    middles had room for 1.7% (k 0.24). A swell now keeps the edge nearest
    trouble still and grows away from it (`idleAnchor`); pulse at full size
    went from 96 looks of 120 to 115.
  - On phones under a third of the frame, 3% is two or three pixels. A
    breath now adds at least 1.2% of the frame's short side (up to 6%).
  - And the video's photo, taken at a spin's whole turn, failed the photo
    check once at 1:1: a real-time recording's clock drifts, and there the
    phones turn 20 degrees in 0.2 s. The moves now wait till the number has
    landed and stood (IDLE.hold, 0.9 s from its arrival), and a spinning
    look's photo is that held moment: twice in a row, every size passed.
  Lesson: a demo clip is a measurement. Hold everything but the thing
  compared still, and look at it before sending it.
Then: "we wanna make sure there's no overlapping effects that may
contradict the breathing in case we were to manually configure the effects
... it says breathing, but doesn't breathe it appears broken".
  - Measured, not listed from memory: scripts/motion_idle_audit.mjs sets
    every value of every axis that moves anything by hand beside each move
    and compares the move's change of the phones' box with everything
    else's in half a second. Its first measure was raw luma, and film grain
    and a light sweep failed as loudly as the pump; on shapes at a quarter
    size (luma less its local mean) only things that move count.
  - Three settings move the phones themselves: the beat pump, the hand-held
    camera, a turntable's sway. IDLE_CLASHES; settleIdleClashes keeps what
    was just picked by hand and says in a toast what gave way. Driven
    through the real panel in both orders.
  - First version: a shuffle that drew the sway left the phones still in 20
    looks of 60. The sway now gives way in a shuffle; only a sway picked by
    hand stills them.
  - A float with no room to rise did nothing; it bobs down instead.

RESUME HERE:
  0. The amplitudes are IDLE in motion/engine.js (turn 3.2 s, rise 4.5% of
     a phone, pulse 7%, breathe 3% over 4.5 s), should the owner want any
     move bigger or calmer.
  1. A new effect that moves the phones or the whole picture: run
     `node scripts/motion_idle_audit.mjs` (about 8 minutes) and add a row
     to IDLE_CLASHES if it drowns a move.

## 2026-10-11 — the colour builder's fades, made to be seen (claude/compassionate-babbage-nv318r)

Asked: the owner, of Soft fade on a yellow background: "I don't think the
fade effect works it just darkens the entire background no fade or
gradient".

Found:
  - The fade stepped darker by the solver's own step, 0.04 in OKLCH
    lightness (#ffd72d to #f1c904). Across a card that reads as the whole
    colour a little darker, not a fade.
  - On Light the words are dark, so darker is the way that costs them
    contrast: a coloured light set had 0.03 to 0.07 of room that way, and
    Deep fade was refused on every one of them. Lighter had room on every
    light set, darker on every dark one (0.29 and more).
  - So a fade goes the way that adds contrast: darker on Dark, lighter on
    Light with the angle turned so the light end is at the top. Soft is
    0.08, Deep 0.16; a near-white keeps its own step. The builder shows and
    saves its sets in the Soft fade (`cbOffer`); `cbTheme` is unchanged, so
    the house themes `house_themes.mjs` writes do not move.
  - Drawing a near-white's second stop again from its first rounded one hex
    step darker than the solver checked, and Navy & Pink on White fell to
    4.499:1. The set's own stop is kept as drawn.
  - Editing a saved Flat set showed Soft as chosen and drew Soft when the
    background moved; the style a set was saved in is now its default.

Measured (`colour_builder_audit.mjs --sets-only`): all checks pass; Soft
steps 0.061 at the least off near-white; Deep is offered on 283 of 283
coloured backgrounds (it was refused on every coloured light one).


## 2026-10-11 — the Library button is the owner's (claude/compassionate-babbage-nv318r)

Asked: the owner, of the 📚 Library button: "only accessible to my account";
asked how far, "Only hide the Library button", for the admin emails.

Done: the four Library buttons (the studio's nav and toolbar, the account
menu, the video maker's link) start hidden and show for an operator account
(ADMIN_EMAILS, role 'admin' from /api/me), as the AI Studio button does.
`ad-library.js` does it, wrapping `syncAcctUI` on the studio and on the
account's `onChange` elsewhere, so app.js is not edited for the library.
The stars, Save to library and the plans' library are unchanged: another
account can still save, and the server still serves its library.

## 2026-10-11 — the ad library is an outbox: the studio makes imagery, iPhones LA does the rest (claude/compassionate-babbage-nv318r)

Asked: the owner, of the 📚 Library: first "it needs to go to a place where we
then configure the titles and descriptions or suggested ones show and we
approve or deny or edit"; then "we're supposed to do the approval or denial of
the title description on the listings iPhone LA site and that was the purpose
of connecting Cloudflare so we can send the imagery and video over
automatically without need to download it ourselves", "we should just build
imagery that we can pass off the rest can be handled on the site", "we could
use the same imagery for seven days per unique ad that is our maximum",
"reposted daily of course".

Done:
  - A review screen with its own suggestions was built in the studio first
    and reached `main` with #11's first commit; this replaces it: the titles
    have to come from iPhones LA's own title and description maker, and
    approval is done on its listings site. What stays is the outbox.
  - Every ad saved is on the link at once, picture and video, with its
    words, category and products. No Auto-post switch and no schedule in
    the studio; an old studio's autopost and repost_days are ignored.
  - Offered every day for seven days from the save (`fresh_until`, one slot
    a day, round 1 to 7), then retired: listed with `fresh: false` and no
    slot. The feed keeps its old shape (`post.slot_id`, `autopost`,
    `repost_days: 1`), so a reader of it needs no change to take each day's
    slot once; the daily limits (buying ads' safe share, more in aggressive
    mode) are the site's.
  - The hand-off README and its paste-ready prompt now ask iPhones LA to
    bring each ad into its review and post only approved ones within its
    limits; the zip is repacked.

Found:
  - The browser check clicked the Library button as a free account; that
    button has been the owner's since the morning, so the check opens the
    dialog from code there and checks the button shows for the owner only.
  - The iPhones LA repository (loganipad/iphoneslainv) is not reachable from
    this account, so its side is the hand-off prompt.

Checked: `scripts/ad_library_check.mjs` (router, the real function, iPhones
LA's worker, its tests, Chromium under the production CSP) and
`scripts/library_handoff_check.mjs`: no failures.

  Later the same day: the reference worker (docs/iphonesla-library/
  autopost_worker.py) posted whatever the feed offered, so run as it was it
  would have posted every saved ad daily with nobody approving. It is review
  first now: `intake` takes each ad into the site's review once, `approved`
  is the site's answer (approval and the day's buying-ad share), and nothing
  is posted without it; `--post` without `--approved` is refused.
  test_autopost.py has eleven checks; the zip is repacked.

## 2026-10-11 — the gaming cards leave the drawn rooms (OPEN-ITEMS §AU)

Asked: a screenshot of the Gaming category, "too similar of backgrounds and
themes way too similar", "assimilate with the other categories", then "We
need more relatable gamer style background bedroom photos, so they look
clean".

Found:
  - The sameness was one cause: every gaming, gaming headset and monitor
    card stood on the same three drawn rooms, all purple neon. The looks
    (bands, panels) already varied; the ground is most of the card.
  - The first answer (photographs of the goods, as iPhones and gold have)
    was the house pattern but not what the owner wanted for gaming: a
    controller over a photograph of a controller is clutter, and "gamer
    style" means the room.
  - Commons is the only photo source a cloud session reaches, and it has
    almost no clean gamer bedrooms: 957 licensed candidates from 71
    searches gave four usable rooms. Say so rather than stretch the set with near misses.
  - A room photograph has highlights the p90 shade does not see: a window, a
    lamp, a lit screen. The small type over them fell to 2.7:1 on one room.
    The template audit found it; the eye did not.
  - Which card gets which room is the pool's order. Measuring every card on
    every room once (four audits) and comparing the 24 orders offline beat
    trying orders one audit at a time.
  - The credits file mixes escaped and raw non-ASCII; append to it as text,
    or a rewrite changes unrelated entries.

RESUME HERE:
  0. Merge to `main` (this branch: `claude/wizardly-bardeen-62280m`).
  1. A clean gamer bedroom photograph (§AU 1), then the held gaming cut-outs
     (§AU 2).

## 2026-10-11 — Mac wallpapers and a lit laptop screen (claude/nifty-pasteur-xlv4nu)

Asked: "stock apple backgrounds for tahoe or golden gate or the stock
background on front facing off screen", over the MacBook offer card.

Done: `mac-wallpapers.js` (OPEN-ITEMS §AW). Ten drawn wallpapers as a
Wallpapers background group; an "On the laptop screen" row that lights the
front-facing and angled MacBook pictures with a wallpaper or the visitor's
own picture.

Found:
  - The screen's corners were measured off the cut-outs, then checked by
    warping a grid into them and looking, before any wallpaper went in. The
    front picture is a 2021 MacBook Pro (camera at 940, 38: the notch goes
    round it); the angled one a Touch Bar 13-inch, whose chin carries the
    name, so the display ends at the faint line above it, not at the hinge.
  - `syncEzSwatches` clears `.sel` from every `.ez-sw` in the page and lights
    the first `.ez-sw.orig`; a new swatch row needs its own sync after it,
    and must not use `.orig`.
  - `.ez-swatches` sets `display`, so the `hidden` attribute does nothing on
    it; show and hide such a row with `style.display`.
  - A canvas element on a designer object is saved by fabric as a full PNG
    in every undo step; the lit picture overrides `toObject` to save the
    cut-out's address and is lit again in `fabric.Image.fromObject`.

Later the same day: twelve Commons photographs of Lake Tahoe and the Golden
Gate (Apple's own wallpapers are not on Commons; apple.com and Google are not
reachable from here), and a seventh offer layout, Floating, from the owner's
"floating rounded rectangles, three of them".

Found:
  - Commons answers 429 to a request with no User-Agent, and serves the
    3840px original when asked for a 2048px thumbnail; `fetch_backdrops.mjs`
    sends one, and the picks were brought down to 2048 by hand.
  - A new layout must go last in a line's `lays`: the look, face, headline
    and photograph rotate by its position, so inserting it earlier would have
    repainted every card after it.
  - `template-holds.js` (2026-09-30) is older than the flags on the offer
    family's product pictures (2026-10-04); the template audit would hold
    most offer cards today, the owner's MacBook card included.

Then the eighth layout, Detailed, a lit finish on the floating boxes, and
the laptop screens lit by default on every studio card (the owner: "start
putting the backgrounds in the computer"), one drawn wallpaper per card.

And the screens in the MacBook photographs lit as well, after the owner
caught an 11-inch Air behind an "M1 and newer" headline: a picture can
misstate what is bought as surely as the words can. Two photographs replaced
with an M4 Pro and an M2 Air; a keyboard close-up that cannot be dated is
treated as wrong.

RESUME HERE:
  0. Apple's own wallpaper files: the owner's licensing call (§AW 1).
  1. Whether cards on flagged pictures leave the studio (§AW 5).
  2. The iPad and the phones' dark screens into `SCREENS` (§AW 2).

## 2026-10-11 — an admin account is every plan, and says so (claude/exciting-thompson-xtdq5g)

Asked: the owner, with a screenshot of the plans page on their admin
account (Free "your current plan", 5 AI credits, "Checkout is not open
yet"): "my admin account that has not been validated for premium so I'm not
able to test all the features I've been creating", and to put every change
live.

Found:
  - The function already let operators (ADMIN_EMAILS) past every gate:
    downloads, video, watermark, AI credits, the library. The studio read
    `plan: "free"` and showed it: a FREE badge, an Upgrade button, "3 of 3
    downloads left · 5 AI credits · standard size with watermark", the
    1080 hint, and Free as the current plan.
  - The operators' library cap (2000) sat under Business's (3000).
  - `?plans=1` (the video maker's See plans) builds the plans page before
    the account has loaded, and nothing built it again: a signed-in
    customer saw "Start free".
  - Ten of the day's session branches had pushed and stopped short of
    `main`; merged here (OPEN-ITEMS letters: the gaming cards keep §AU, the
    Mac wallpapers are §AW).

Done: `planOf()` is the biggest plan's for an operator, the badge and the
account menu say Admin, credits say unlimited (the function's `/me` too),
the plans page says every feature is on and which plan is billed, and the
checkout buttons stay (they are how billing is tried). The operators' cap
is the biggest plan's. `syncAcctUI` builds the plans page again when it is
open. `billing_check.mjs` checks an operator on Free in the function and in
Chromium.

Checked: billing_check 125 of 125, bggen_check 89 of 89, ad_library_check
no failures, plan_economics, CSS_FALLBACK in sync. The browser checks need
`FABRIC_JS` here: cdnjs is out of reach, and without fabric the page stops
before `TYPE_VOICES` and reads as a page error.

## 2026-10-11 — no sad music, and confetti you can hear (claude/funny-lamport-1o2xbq)

Asked: the owner, of a confetti ad that played a sad piano piece with "a
iPhone voice memo recording sound randomly in the middle of it": a more
upbeat song, and a sound for the falling confetti.

Found:
  - The confetti overlay starts falling at `tl.number`, the moment the
    number's sound plays. The default number sound, "pop", was `blip`: two
    sine notes a fourth apart, each gliding up into its pitch, "the kind a
    phone makes". Over the quiet Moonlight recording (the bed fell to -24 dB
    RMS there) it is the start-recording chirp.
  - The shuffle drew the Moonlight, Gymnopedie and Fur Elise recordings
    (weights 1, 1 and 0.4 of about 29), Fur Elise and Greensleeves as tunes,
    and an ordinary ad that drew a holiday tune played one of thirteen
    classics, Moonlight and Gymnopedie among them.

Done (rule 129): the sad pieces retired through `SOUND_ALIASES` (kept in
`OPTIONS` so other looks draw as they did, hidden in the panel); `pop`
re-voiced as a cork pop; a party popper ("confetti", the last number sound,
weight 0) that harmonise sets wherever confetti falls; the message ding and
phone buzz by hand only. Before and after clips of the same look were made
from frames and the mix (scratch only, not committed).

Measured: `motion_music_check.mjs` (with its new part 6) and
`motion_sound_check.mjs` all clear.

RESUME HERE:
  0. If the owner wants confetti looks to draw only the brightest music too,
     the place is harmonise in motion/engine.js, beside the popper rule.

## 2026-10-10 — a line the push buried; an Android on an iPhone card

Studied:            Easy Mode's render of top_buyer with four selling points,
                    pass by pass (alignPass step 3, fitInsideGuides, the
                    tagline look), and where "Price Point"'s photograph came
                    from.
Measured:           Buried lines (a text 25%+ under an opaque rect drawn
                    after it) over the 322 templates: 29 with four selling
                    points, 0 without; after DESIGN-LAW 126, 0 and 0. Layout
                    diff, every object's box, old app.js against new: 1 of 322
                    without points (top_buyer), 69 with (all looked at), 0 of
                    366 live library cards. top_buyer under all 32 colour
                    choices: clear. Deploy workflow run 7: deploy step skipped.
Changed:            app.js alignPass step 3 / 3b, applyBrandVocab;
                    assets/showcase three records and thumbnails; DESIGN-LAW
                    126; OPEN-ITEMS AX.
Rejected:           Shrinking the column's textboxes as objects (scaleX/Y):
                    the column grew narrower than the corner ticks and
                    fitInsideGuides slid the card 35px off centre. A plate
                    found by full containment of the line's box: a textbox's
                    box (1000px) is wider than its own panel (941px), so the
                    panel was never found. Writing all 31 dry-run re-grounds:
                    coin faces with their lettering behind the copy.
                    The script's first photograph for stepsFlow-du08-15 (the
                    iPhone 15 lineup: the screens' "iPhone 15" beside the
                    steps) and for stepsFlow-pa05-15 (a 13 Pro under red and
                    blue light: saturation).
Found:
  - The live site is not deployed from main: deploy.yml skips without its
    secrets, so the owner is looking at a build from before rule 117.
  - A harness that renders two app.js builds side by side can show a
    "missing photograph" that is only a photograph still decoding; render
    again before believing it.
RESUME HERE:
  0. The deploy (OPEN-ITEMS §AX 1 / §AT 1).
  1. NOT_A_GROUND for the lettered coin faces, then the 31 re-grounds (§AX 2).
  2. Easy Mode's selling points inside the guides (§AX 3).

## 2026-10-10 (later): what phone that was, and how it got onto an iPhone ad

Studied:            dl_phones_priceAnchor_volt.jpg at full size; where the
                    153 assets/bg photographs came from (SETUP.md's ORCHARD,
                    MANIFEST.md, library.json, git history); the device
                    catalogs as reference sets.
Measured:           The phone: a Google Pixel 7 Pro / 8 Pro silhouette (visor
                    camera bar, three lenses, the G), in the card's palette.
                    Its record: prompt "", sha1 "", 0x0. In git since
                    2026-09-27 with 152 others in one commit. Live cards on a
                    retired ground: 61 (30 sports, 31 known, 0 new). Device
                    entities: 125 with 281 real photographs; 39 of 60 video
                    backs are repaints.
Changed:            DESIGN-LAW 127; scripts/device_entities.mjs and
                    assets/entities.json; scripts/retired_grounds_check.mjs;
                    OPEN-ITEMS AX 5-7.
Rejected:           (not tried) Putting an iPhone on the table by hand, a
                    factory back warped flat onto it: a flat camera bump and
                    the wrong light would make the picture worse. The edit
                    wants a model given the reference photographs.
                    The quote site's foldable "iPhone Duo" as a reference
                    until the owner confirms it is the shipping product.
Found:
  - fal is refused by the cloud environment's network policy as well as
    missing its key; Gemini's host is reachable but its key is absent too.
  - A rule that retires an asset is only finished when a script fails on the
    asset's use and the change is deployed.
RESUME HERE:
  0. The cloud environment: FAL_KEY and the fal hosts (OPEN-ITEMS AX 5).
  1. Then upload assets/entities.json and replace the Pixel (AX 5, 6).
  2. The deploy (AX 1).

## 2026-10-07 — Photo | Video on the Download step (claude/funny-ride-kyis07)

The owner, over a screenshot of Easy Mode's step 3: "maybe the top line has
a photo or video toggle.. and download as video if photo will be changed to
configure as video".

Found:
  - `pgfx_video_sound` had been read by the video export (`motionSoundOn`)
    since the sound was made, and nothing had ever set it: there was no
    sound control anywhere.
  - Three things hung off `#ez-video` as the video button: the export's
    progress label and the helper's Try again (`ezDownloadVideo`), the
    library's Save as video (`saveVideoNow('ez')` showed its progress there)
    and the photo-after-video button (`VideoHelp.keepPhoto` lands after the
    button and copies its class, so after the Download button it must be
    given the dashed class or it comes out as a second blue button).
  - `showEasy` is hoisted, so `typeof window.showEasy === 'function'` is true
    while app.js is still running and a call then dies in the TDZ of a later
    const (`TYPE_VOICES`). Wait for `window.adLibrary` (loaded after app.js).
  - Playwright tries the last route registered first: an abort for every CDN
    registered after the fabric fulfil swallowed fabric. fabric 5.3.1 is not
    on npm (logged 2026-10-06); 5.3.0 served the check.

Did: one switch on the Download line (index.html `#ez-kind`, Photo | Video,
kept in `pgfx_ez_kind`); the Download button makes what it says (ezDownload
wrapped; ezDownloadVideo takes its button, default `ez-download`); the dashed
button under it is the way across (Configure as video / Configure as photo);
the video kind plays the clip itself where the still was (`#ez-preview-video`,
the still's scene kept and baked by the export's own motionBake, drawn by its
motionDraw at MOTION.fps, phase kept across re-bakes, nothing drawn off
screen), a Sound On | Silent row writing `pgfx_video_sound`, its own hint,
Save as video in place of Save to library (CSS by the card's `is-video`
class, so no script fights the plan and partner inline displays); the
library's star shows its own progress; README; the two check scripts that
pressed `#ez-video`.

Checked (Chromium, fabric 5.3.0 from npm, fonts aborted, app.js appended
code ran with no page error): photo kind labels and rows; the way across;
video kind labels, rows, 560×560 bake playing, frames 1.3 s apart differ,
t = 7.2 s draws the call to action; Silent and On write the key; Download in
the video kind calls ezDownloadVideo('ez-download') and in the photo kind
does not; Story re-bakes 560×996; typing re-bakes without restarting the
clip; back to photo stops the loop; arrow keys cross; the kind survives a
reload and plays once Easy Mode opens; 390 px: the switch sits on the
Download line, no sideways scroll. tests-iphonesla-link.mjs 68 of 68.
Not run here: motion_export_check, video_photo_check, ad_library_check
(puppeteer-core is not installed and no CDN reaches this container);
verify_csp.mjs cannot reach the live site from here.

Rejected: a third kind or a music row (nothing in app.js's export takes
music; the motion maker's tracks are its own); sound on the preview (a feed
starts every clip muted, so the preview does).

RESUME HERE:
  0. Merge this branch to `main` and deploy `main` from the Mac. On the live
     site: Photo | Video, Download my video, Save as video from the star, the
     photo button under Download after a video.
  1. Run ad_library_check.mjs and video_photo_check.mjs (its selector moved
     to `#ez-download + .vh-photo`) and motion_export_check.mjs on a Mac.

## 2026-10-07 — the logins: a chip on the landing, the three-step page after sign-up, a dialog that names a dead backend (claude/funny-ride-kyis07, continued)

The owner, after the Photo | Video switch: "fix them and the logins".
"Them": the three checks that session could not run. "The logins": the
account flow, which this container cannot try on the live site (every
Netlify host is denied here), so it was driven in Chromium against the real
function with the stand-in store, the way ad_library_check does.

Found:
  - The GitHub deploy (deploy.yml) has run three times and deployed nothing:
    its "Nothing to do without the secrets" step ran and "Deploy to
    production" was skipped on every run, so NETLIFY_AUTH_TOKEN and
    NETLIFY_SITE_ID are not set on the repository. The live site is still
    whatever the Mac last pushed; what the owner sees when they log in there
    cannot be read from here.
  - A signed-in visitor on the landing page had no account control at all:
    syncAcctUI hid Log in and Sign up free, and the only chip (#acct-chip)
    is in the studio's nav. No name, no plan, no sign-out, until the studio
    opened. The footer kept offering Create free account and Log in to a
    visitor already in.
  - Create account → Free sent a new account into the advanced editor
    (showEditor + loadTemplate), not the three-step page every other door
    opens.
  - When the account server itself is the problem, the dialog said "HTTP
    502" or "HTTP 404": the two deploy mistakes AGENT-BRIEF already names (a
    function shipped without npm ci; a site shipped without its function)
    and a project without JWT_SECRET were indistinguishable from a typo to
    anyone but the person who had read the brief.
  - The checks themselves all passed, once they could run: puppeteer-core
    from npm, fabric 5.3.0 served in place of the CDN, Chromium from
    /opt/pw-browsers. library_api_check, ad_library_check (an account from
    the landing, every star, Save as video), motion_export_check (300
    frames, sound, no CSP violation), video_photo_check --only studio.
  - On sign-out the token is stored as the JSON string "null", so a harness
    that reads localStorage raw sees a token that is not there.

Did: the landing's own account chip (#lp-acct: name, plan badge, a menu
with Plan & billing, My downloads, Ad library, Sign out) in place of Log in
/ Sign up free, the footer's Sign out, both driven by syncAcctUI; a new
account lands on the three-step page unless it signed up from inside the
studio (a download's gate keeps it where it was); api() carries the status
on its error and authErrorText (app.js) and explain (account.js) turn 502,
a 404 HTML page and "JWT_SECRET missing" into sentences that name the cause
and the fix; GET /api/health (accounts, store, ai, google, billing: booleans
and a store verdict only), probed by the workflow's "What went live" and the
SETUP checklist; README's JWT_SECRET row; main merged in (0a92edc8).

Checked (Chromium, the real function, stand-in Blobs): 23 of 23 in the
login harness: signed out and in on the landing at 1280 and 390 (no sideways
scroll, no badge on a phone), the chip's menu, Ad library from it, sign-out,
Log in on Sign in, a wrong password, Enter, the quota line, the dialog on a
phone, /api/health with and without JWT_SECRET, and the three dead-backend
messages in the studio's dialog and the master library's. ad_library_check
run again on the changed flow. tests-iphonesla-link 68 of 68.

Rejected: a proactive probe when the dialog opens (ensureGoogleAuth's
/auth/config result is cached once; the submit path says the same thing
without a second request); changing the network-error message in api()
(deliverVideo and the helper match "Failed to fetch" on it).

RESUME HERE:
  0. Set NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID on the repository (the
     comment at the top of .github/workflows/deploy.yml says where), or
     deploy `main` from the Mac with `npm ci` first. Then
     `curl https://buybackad-graphics-studio.netlify.app/api/health`: it must
     say accounts:true and store:"ok". If accounts:false, set JWT_SECRET on
     that Netlify project; if 502, the deploy skipped npm ci.
  1. On the live site: Sign up free from the landing, land on Make your ad,
     back to the landing and see the chip, Sign out from it.
  2. Merge this branch to `main`.

## 2026-10-11 — claude/funny-ride-kyis07 merged onto ec593ed3: the logins in, the Photo | Video switch not

The two 2026-10-07 entries above never reached `main`; this merge brings
them onto ec593ed3, where Easy Mode's step 3 had moved on.

Taken (8cab45d7, the logins): the landing's account chip and its menu, the
footer's Sign out, a new account landing on the three-step page,
`authErrorText` (app.js) and `explain` (account.js) for a dead backend,
`GET /api/health`, the workflow's probe of it (the `deploy` job's "What
went live"; `sync-finished-copy` as it was), README's and SETUP's lines.
Adapted: the chip's badge and menu read `planLabel()` and `isPro()`, so an
operator reads Admin as on the studio's chip; its 📚 Ad library is one of
ad-library.js's owner-only BUTTONS (`lpam-adlib`, hidden by default, bound
there, as `am-adlib` is); /api/health's billing is `billingOn(env)`, the
test the plans page and checkout use, not the four variables billing needed
on 2026-10-07.

Not taken (eb1f5ed0, Photo | Video): the owner's later word on the same
button, 2026-10-11, was "photo ads don't need a download video option. They
need a create video option", and "make it, then preview" (rule 130). The
switch made the Download button a direct video download and turned
`#ez-video` (now 🎬 Create video) into Configure as video, rebinding it: two
competing video controls on one step. Create video already plays the real
file before anything is kept, so the switch's clip-in-place-of-the-still
preview, its Sound row, its hint, its CSS (whose `@media (max-width:920px){{`
would have swallowed the rules after it) and the `ezDownload` /
`schedEzPreview` wraps stay out. The ⭐🎬 star's own progress went with them:
it was there because the switch removed the video button, and on
ec593ed3 Create video showing ⭐🎬's progress is what keeps the two from
recording at once (both go by `#ez-video`'s disabled state).
video_photo_check and ad_library_check stay ec593ed3's, and so do
`ezDownloadVideo(opts)` and ad-library.js but for `lpam-adlib`.

RESUME HERE:
  0. `pgfx_video_sound` still has no control anywhere (the 2026-10-07 entry
     found it); if the owner wants one, the place is Create video's pop-up
     (`previewVideo`), not a row on step 3.

## 2026-10-11 — upload to the library, ported onto the outbox; the About table on a phone (claude/exciting-thompson-xtdq5g)

Asked: "fix", of what was left: the site not updating, the library upload
from 2026-10-07 left unmerged, and the About page scrolling sideways.

Done:
  - ⬆ Upload a photo or video, Add video and Remove video in the Library
    dialog, ported from `claude/laughing-bardeen-uyh2xt` ab9e1fc5 onto
    today's outbox (the dialog had changed too much to merge). An upload is
    offered like every save; a video needs Pro or Business, and a refused
    one takes its photo off again, so nothing is left half-saved.
  - about.html's plans table scrolls inside its own box on a phone, the row
    labels pinned; no page on pages.css scrolls sideways at 360 or 390.
  - The site: `main` reached `claude/fervent-pascal-w6mthe` twice and
    Netlify published neither (still 0bafc3be). The cloud session cannot
    reach any Netlify host, so the deploy list is the owner's to read.

Found:
  - A test that waits for words the page already shows passes early: the
    upload row says "(Pro and Business)", and the first refusal test matched
    it while the upload was at 20%. Wait for the refusal's own toast.
  - The outbox check counted every input on a card as a switch; Add video's
    hidden file picker is not one.

Checked: ad_library_check no failures (upload, Add video, Remove video, a
free account's refused video).

## 2026-10-13 — the video maker's rail and phones: real sizes, every 13 and 14, the Pros' right side (claude/blissful-euler-t5idkp)

Asked, on /motion: the settings rail ran on past the preview ("why not shrink
the side rail"); the 16 Ultramarine and Teal were missing; the 14 in red, then
the 13 and 14 series in every colour; Pro and Plus hidden behind a toggle so
one view shows the most colours; a Pro and its Pro Max the same size ("factually
incorrect"); the painted Pros' right side clipped.

Done:
  - The rail ends where the preview column does (contain:size; it scrolls
    inside), stacked as before under 920 px.
  - The picker opens on the regular, e and Pro Max models (52 of 89); "Show
    Pro, Plus and mini models too" brings the rest. engine.js BODY carries
    Apple's height; a set draws its tallest phone at the stage's height and
    each other at its share, feet level. The picker's tiles do the same.
  - The 22 painted Pros take the left's frame on the right (mirror_rim).
  - 30 new backs: the 13 and 13 Pro from Apple's renders, the 13 mini and 13
    Pro Max as those backs at their size (camera kept at its own), the 14 red
    from a photograph squared up, the rest of the 14s painted as before.

Found:
  - ok:false hid two good backs for a month; audit_phone_views passes them.
    A flag nothing re-checks outlives its reason.
  - A dark patch is not a lens: where light crosses the glass the dark part is
    the lens less a slice, and its width over height reads 0.87 to 1.73 on a
    round lens. The arc of its outline is the lens.
  - A side button standing proud of the rail tilts a fitted edge line; leave
    its rows out.
  - motion_phone_check's turn step is the phone's largest step over its own
    usual one. A back near black all over (13 Midnight) has a small usual step,
    so the hand-over past 180 degrees, the 16 Black's in pixels, reads 2.8
    against a bar of 2.5. Left failing and said so; a grey ground did not help.

Then, the same day: "audit all graphics", "unify styling for maximum
similarity and so they look recognizable", and of a turned 17 Pro Max: "we
still struggle to generate corners / shading on rounded edge object".
  - The sheet of all 89 at true size showed the 13 renders (gradient, gloss
    streak, black-and-white logo) and the 14 red photo standing apart. They
    now go the 14s' and 15s' way: one body, one light, one logo, each with
    its own finish's plateau from Apple's render. Recognisable by the camera,
    alike in everything else.
  - The turned side is one fill shaded across its depth (it was 30 slices,
    which ribbed the rounded ends), falls off darker round the bottom corners,
    and past 60 degrees the face is drawn with the best smoothing (its rim had
    aliased into a zigzag).

Found:
  - A recolour that steps a render up in lightness shifts its hue (Blue to
    red went coral); scaling a lighter render down in linear light keeps it.
    Pick the source render for the step, not only the nearest lightness.
  - imageSmoothingQuality "high" changes its mip level with the scale: on
    everywhere, a back coming flat jumped 235 px in 0.05 degrees.
  - motion_phone_check samples one colour a model, so a near-black finish
    fails or passes by which colour comes first (14 Midnight 2.75, unsampled).

RESUME HERE:
  0. The Midnight turn step (13 and 14 alike, 2.7): the owner's call whether
     the bar takes the set's usual step, or Midnight stays a known exception.
  1. device_entities.mjs: no new authentic backs (every 13 is painted now).

## 2026-10-20 — iPhones.LA's internal social workspace

Asked: customize Graphics Studio and Video Ads for the shop's own social
content, including items, selling instructions, information, seasonal posts
and updates. Keep it out of the consumer app for now.

Done:
  - `/social/` reuses the motion composition, audit, still selection, music
    and export modules with business copy, three looks and three formats.
    The deployed workspace requires the existing Studio admin role.
  - Separate browser drafts keep their own photos. Inventory exports need
    the real item photo; the adapter preserves the whole photograph rather
    than generating unseen views or removing its background.
  - JPG, video and caption downloads are manual. The page omits the library
    and iPhones.LA feed hooks, so a seasonal graphic cannot reach the
    marketplace. The shop's existing inventory autoposter is unchanged.

Found:
  - A completed photo decode or account request can arrive after the user
    changes drafts or signs out. Both now check the request's current
    identity before changing the page; browser checks hold and release the
    requests to exercise those races.
  - A radial ground scaled into a Story safe area leaves a visible rectangle.
    The business looks use flat grounds and leave space around the composition.

Checked: draft validation and Los Angeles dates; local-only preview flag;
browser admin gate, saved photos, late upload, JPG and MP4 downloads, and
390 px layout. The UI's MP4 is H.264, 1080 × 1920 with AAC audio. All nine
look/format combinations and 24 populated preset/format combinations pass
the renderer's blocking checks. Square bold/editorial retain minor shared
first-frame/motion advisories. Shared customer rendering and billing code
were not edited.

RESUME HERE:
  0. `/social/` is the internal creative tool. See `docs/social-studio.md`.
     Custom campaign scheduling and social autoposting are separate work;
     no posting integration or schedule was added in this session.

## 2026-11-03 — the video maker carries the photo ads' selling points (DESIGN-LAW 131)

Asked: the videos look better, the photos convert better; one rule set, the
same detail elements in both, and the video side never taking from the
photo ads' quality.

Done:
  - Selling points in the video maker: up to three chips in the CTA's colour,
    a stack or a one-row strip, placed clear of the words, the number and the
    phones, with the phones making room (smaller to 0.8, or a slide aside)
    where nothing is clear. A "Selling points" field; empty shows none. Off
    in the social studio. Photo ads untouched.
  - Neon headlines only on night grounds: the look that failed contrast on
    64 of 172 palettes fails on none.

Found:
  - The chip search first stopped three sizes in (about 28 px at plan size)
    and never reached the 3% floor, which is what fits beside the default
    look's headline. A coverage run without the faces loaded measured the
    chips in a fallback font twice as wide: load fonts before measuring.
  - Square looks put the words under the phones as often as above them; the
    room left is beside the phones, so the search looks there too.

Checked: palette audit 172 × 8 (44 under 3:1, from 95); attention sweep of 40
looks unchanged; coverage at plan size 70% square, 99% 4:5, 100% 9:16 and
16:9; the maker's page in Chromium (field, save, clear; no errors); the social
studio check with its browser part.

RESUME HERE:
  0. DESIGN-LAW 131's "Not done here": the 44 pale-palette looks under 3:1,
     and the square looks with no room for selling points.
  1. The photo side's turn: what makes the videos look better (one light,
     the themes' art direction, the grounds) brought to the photo ads under
     their gates. Ask the owner to point at the video looks they like best.

## 2026-11-03 (later) — letters that never touch, and the video in the owner's type pairs (DESIGN-LAW 132, 133)

Asked: "for videos we need better type faces", "selling points and general
information", "fully encompass all of the design language"; then, over
top_buyer in Easy Mode, "why is this so condensed and touching? multiple boxes
and the text? poor margins".

Done:
  - Photo ads: every line measured on its glyphs before the layout
    (keepLetterGaps in alignPass); tracking opens where letters touch or a
    word space falls under 0.2 of the size, the line keeping its width. A
    fitted plate is centred on its words and keeps 14px from a full-width band.
  - Video maker: the eighteen type pairs (TYPE_VOICES, `type_pair`), every
    line in its role's face; the same letter gaps in its own sprites.
  - scripts/type_gap_audit.mjs (the library, before and after) and
    scripts/type_voices_check.mjs (the two lists of pairs agree).

Found:
  - The owner's screenshot said "Download as video": the button has said
    "Create video" since 2026-10-11, so that site was an old deploy. Check
    which URL a screenshot is from before chasing what it shows.
  - `voice` was already the voiceover key; a new option by that name moved
    its place in the shuffle's draws and blanked the voiceover default.
    Compare a few seeds before and after any catalog change.
  - Box measures misread italics (overhang by design) and a textbox that
    re-wraps must widen, not narrow: the before/after sheet showed both.
  - fabric is not reachable on cdnjs from the cloud session; `npm pack
    fabric@5.3.0` gives a build for FABRIC_JS.

RESUME HERE:
  0. DESIGN-LAW 132/133's open ends (OPEN-ITEMS §AZ).
  1. Deploy: the hand-deployed project lags main; the GitHub secrets
     NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID make it follow.

## 2026-11-09 — the video maker's Quick ad: wholesale and local buyer angles, and iPhones LA's listing maker (claude/quirky-ride-gi02j6)

Asked: "Wholesale buyer and local buyer style / angle of ad... and also include
our iPhones LA esque Title and description generator to complete a full ad",
"with a quick ad generator function that makes a photo or video with the title
and description corresponding", "relevant to the photo image and the elements
in image", "so maximize title and description keywords and length".

Done:
  - motion/audiences.js: Wholesale buyer and Local buyer, each with its looks,
    words on screen (EN, ES), voices and scripts. Both by hand only (weight 0),
    so no saved look number draws differently.
  - motion/listing.js: the listings site's WE BUY maker (app/buy_ad_copy.py in
    myleskcb/iphoneslainv-1, read 2026-11-09) ported: angles x tones word for
    word, a new wholesale angle in its voice, and its lint and legitimacy
    checks. The ad decides the words (readAd): the phones on the picture and
    their finishes, the words printed on it, its audience, area and language.
    Titles take the pattern and tails that carry the most distinct search words
    and pictured models, up to 80 with the model inside the feed's 60.
    Descriptions grow paragraph by paragraph (pictured models with their
    storage sizes and colours, conditions, carrier, getting ready, the meet,
    Spanish for a Spanish ad) while under 2,900 and every check passes.
  - motion/index.html, app.js: ⚡ Quick ad under the preview. An angle chip,
    Photo or Video, a tone; Make quick ad gives the ad the angle's audience and
    the angle's own words (angleWords, inside the strong-look search, so the
    attention check measures the final words), then downloads through the same
    gates as the Download buttons. The title and description are rewritten
    whenever the ad changes, checked live (hand edits too), with ↻, Copy and
    Save as a text file.

Found:
  - The longest description is not the most keywords: "iPhone" said eight
    times is stuffing on the listings site's own check, and five Pro Maxes say
    "Pro Max" five times. The pictured paragraph has shorter forms, down to
    "the iPhone 18, 17, 16, 15 and 14 Pro Max", and the Spanish paragraph is
    chosen with it, not after it.
  - A vibe's own lines ride beside an audience's in the copy pool, so a Local
    buyer look on a freeway sign said "PRÓXIMA SALIDA". A quick ad for an angle
    draws only the angle's lines.
  - The title's feed-length note is the title's: counting it against each
    description paragraph kept every description at its base length.

Not done, on purpose: the "stealth" post (a WE BUY ad listed and titled as a
phone for sale, so buyers do not know it is an ad). It misleads the people who
answer it, the marketplaces remove it, and the listings site's own check
scores it hardest (bait_title, 40 points). The listing always says it buys.

Checked: scripts/listing_check.mjs (2,538 listings, all clear; titles 36 to
80, median 69; descriptions 1,336 to 2,875, median 2,124);
scripts/quick_ad_check.mjs in Chromium under the production CSP (wholesale
photo, local buyer MP4 and photo, a bad hand edit refused, ↻, Copy, Save as a
text file, 390 wide; all passed); scripts/audience_check.mjs all clear.
Not run: motion_sound_check (needs puppeteer-core). The new scripts have no
voice clips yet: `node scripts/voice_bank.mjs --only wholesale,local_buyer`
records them (ElevenLabs key); until then those ads play music and sound only.

RESUME HERE:
  0. Record the two audiences' voiceovers (above).
  1. The ad library's feed still carries the studio's plain title (the
     headline); sending the Quick ad listing with a saved ad is the owner's
     call, since iPhones LA's review writes its own.

## 2026-11-09 (later) — Quick ad audited for what was missing, and fixed (claude/quirky-ride-gi02j6)

Asked: "fix and audit extensively for missing incomplete or unfinished /
planned features". An independent read of the diff beside this session's own.

Fixed:
  - The listing checks had lost three of iPhones LA's: the price (missing
    blocks; $5 and under, all nines, round thousands, $1,500+ flagged), titles a
    marketplace cannot tell apart, and descriptions 80% the same as another.
    The page has a price field (kept per lead model) and remembers the
    listings this browser copied, saved or made (14 days, 30): a new one is
    written apart from them, and ↻ always gives another.
  - Wholesale had 5 descriptions to the others' 8; now 8.
  - What iPhones LA can say and a customer may not: "our shop", "usually the
    same day", "Hablamos español". Three switches (shop, same day, Spanish);
    off, the words say only what stays true. Spanish is said once, by its
    paragraph, first on a Spanish-only ad, and may end the title.
  - The description quotes the picture's headline (when the checks allow) and
    names up to six pictured models; US spelling (color, neighbor, inquiry).
  - The area as written (long beach → Long Beach), the one the ad prints, and
    the Spanish article in "MÁNDANOS LA LISTA" is no longer Los Angeles.
  - Make quick ad: one at a time (it stayed pressable during its download,
    and saved the old look under the new listing); From the ad keeps what is
    locked; Back restores the locks as well as the look; a hand edit is kept
    when the ad changes, with "Rewrite it for this ad"; an audience chosen by
    hand puts a picked angle back to From the ad; a Save to library choice.
  - The library carries the listing: lookMeta sends it, adlibrary.mjs keeps
    it (cleanListing: title 80, description 3,000 with its line breaks, price),
    and the feed shows it as `listing` (null otherwise). README updated, zip
    repacked. The review on iPhones LA still writes and approves its own.
  - Accessibility and phone: the tone menu at 16px (iOS zoom), the subtitle out
    of the heading, the check line (a live region) waits for typing to pause,
    the two Copy buttons named apart, Enter cannot break the title, the title
    box shows all three lines at 390, and the panel has its own try so a
    failure there cannot clear the saved look.

Checked: listing_check (2,700 listings and the new cases) all clear;
audience_check all clear; ad_library_check --no-browser no failures (with the
listing kept, cleaned, updated); quick_ad_check 47 checks all passed under the
production CSP. library_handoff_check needs puppeteer-core, which this
container lacks: the zip was checked by hand (same files, README byte for byte).

Not done:
  - Voiceovers: motion/voice/manifest.json has no clips for any audience, so
    every video plays music only. `node scripts/voice_bank.mjs` records them
    (an ElevenLabs key; the dry run plans 20 takes, 1,324 characters).
  - Quick ad's Save to library is not pressed in a browser here (it needs a
    signed-in account and the backend); the save path is the ⭐ button's.
  - The check reads the words, not the picture: a picture that says CASH is
    the studio's copy rules' to keep, not the listing's.

RESUME HERE:
  0. Record the voice bank (above).
  1. Merge to main when the owner has looked at /motion/'s Quick ad.

## 2026-11-10 — a wholesale ad shows a lot, Sell direct in place of Local buyer, and the buying list card (claude/quirky-ride-gi02j6)

Asked: "are there actual distinctions in wholesale buyer ads? or buyback ads
or direct buyer ads", "so it's more geared to b2b and existing businesses?",
then "all 3": wholesale pictures always show 3 or more phones grouped; replace
Local buyer with a Sell direct angle; a "This week we're buying" list card.

Measured first: the six listing angles share 5 to 13% of their wording (word
trigrams, closest description), which says only that each was written
separately. What each tells a seller is the real test: wholesale's words are
in no other angle (lot, list, box, mixed, IMEIs, resellers, repair shops,
businesses); Local buyer's own words were phrasing (inquiry, appointment,
suits), because the general ad already says local shop, meet nearby, paid on
the spot, no shipping. And a wholesale picture could show one phone: no
audience set how many phones stand on the ad.

Done:
  - The lot (engine.js lotInto, lotPhones; audiences.js wholesale `lot: 3` and
    `looks.arrangement`): the wholesale audience adds phones up to 3 (the
    picked models in their other finishes first, then the nearest models, the
    regular line before Pro, Plus, mini or e; never an upload) and stands them
    in one of six one-size layouts (lineup, rise, tilt_row, lean_in, wings,
    fan). Its own seed, so no other draw of any look moves; an audience with no
    `lot` draws nothing. The picker refuses to go under 3 on a wholesale ad and
    says why; a wholesale look saved with fewer phones is topped up on load.
    300 seeds of applyAudience and of randomize, and after harmonise: 0 looks
    without a lot.
  - Sell direct (audiences.js `direct`, listing.js `direct`, the chip): what
    selling straight to the buyer saves next to listing it yourself: no
    listing to write, no waiting for a buyer, one message to one buyer. It
    names no marketplace and promises no speed, price or "no lowballs". The
    business toggles learned its three shop lines (NO_SHOP). A look or quick ad
    saved as local_buyer opens as direct (ANGLE_ALIASES; restore()).
    "LOCAL IPHONE BUYER" now reads as the Local shop angle.
  - The buying list (motion/buylist.js, the block under Quick ad's listing): for
    a wholesale ad, the models from the picture newest first until the user
    types their own, one offer for the lot, mixed lots welcome, the area, text a
    list or a photo, the number. The ad's palette, faces and size; its phones in
    a row on a tall card, giving way before a model is left off. Measured before
    it is saved: each line's WCAG contrast against what is under it (engine.js
    contrastOf; swapped to near-black or white where short) and its width
    (shrunk, never cut); a failing card is not saved and the check says which
    line. Downloads through Download photo's plan gate (sign-in, the plan's
    downloads, its size, the watermark), 2160 on a paid plan.

Checked: scripts/buylist_check.mjs (new): the lot and the picker's floor, the
card for wholesale only, 1,376 cards (every palette x every size x English and
Spanish) passing their own checks, a typed list kept and a long line fitted,
Spanish words, no price, dash or claim, a 2160 JPG download, 390 wide, no page
errors, no CSP violations: all passed. quick_ad_check 47 all passed (Sell direct
in place of Local buyer). listing_check all clear (2,700 listings, the new
readings). audience_check all clear (the direct scripts fit the 5- and
8-second ads).

Found:
  - motion_phone_check (fly_spin, deal) fails two spin steps on 13-midnight and
    13-mini-midnight (2.7 and 2.6 against a bar of 2.5). The same two fail on
    the commit before this change, so they are older than it.
  - motion_sound_check needs puppeteer-core; the ESM checks need playwright
    beside the repo (a node_modules link to the global one, gitignored).

RESUME HERE:
  0. Record the voice bank (2026-11-09).
  1. Merge to main when the owner has looked at /motion/'s Quick ad, Sell
     direct and the buying list.

## 2026-11-10 (later) — the iPhones.LA connection written down; Quick ad and downloads need a number (claude/quirky-ride-gi02j6)

Asked: "write any information or connections necessary to make sure it's
fully in communication with the iPhones LA repo", and an audit of how easy the
studio is to use.

Done:
  - docs/IPHONESLA-CONNECTION.md: the seven connections both ways (connect
    code to `gfx_` token, brief, image import with the `graphic` tag file, the
    library link, the feed iPLA reads every 10 minutes, the link back, and the
    Designer Library iPLA never called), each side's settings, a "change X,
    change Y" list, the mismatches found, a prompt for a session on
    myleskcb/iphoneslainv-1, and an end-to-end test. Read against iPLA
    `30866d5`; its claims were spot-checked in both repos (the CORS default,
    STUDIO_SITES, the fields `read_ad` reads, the 4 MB cap, the stale links).
  - The studio's link back to the shop pointed at /repost#configurator, which
    shows only posting slots since 2026-09-22; it is /ads#studio now, every
    message names the Ad Generator, and a return on admin.iphones.la is kept
    (derived from the shop's own origin, so the source still names one host).
  - The old repo name is gone from the current docs; the hand-off README says
    iPLA built its own reader; the zip is repacked (README byte for byte).
  - The usability audit found the video maker downloading an ad that says YOUR
    NUMBER (the engine's stand-in for an empty number), and one with a 20-digit
    number. Download video, Download photo, Save to library and Quick ad now ask
    for a number someone can dial first (10 digits, 11 starting with 1, or + and
    a country code), Easy Mode's rule, and show the field. The buying list may
    go without a number (it says "message us") but never with a wrong one.

Checked: tests-iphonesla-link 68 of 68; buylist_check all passed (the number
cases included); quick_ad_check 47 all passed.

Owed (in the connection doc): GFX_STUDIO_ORIGINS on iPLA's Render service for
finished-copy; the owner's call on the number on WE BUY pictures; iPLA's side
(the listing field, ?due=1, the cutout slugs, its own stale links, a real feed
fixture in its tests).

## 2026-11-10 (evening) — the number's line has air, and the starburst finds the open room (claude/quirky-ride-gi02j6)

Asked, over a gallery of Theatre marquee thumbnails: "audit these cta all
touch the box"; then, over a yellow look with ¡EFECTIVO! beside the number:
"why is it in the corner versus above the phones in the right empty middle
space".

Measured first (scripts/motion_cta_audit.mjs, new: builds the Ad the page
builds, at export size and at the gallery's 320px thumbnails, and reads its
layout):
  - The call-to-action line ("CALL OR TEXT", "LLAMA O MANDA TEXTO") sat
    exactly .06 of the number's type size over the number box on every look
    that has one: 127 of 127 marquee looks, 498 of 498 across 600.
  - On 5 of 80 marquee thumbnails the line was on the sign. Two causes, both
    only at small sizes: the line's type stopped at 12px (two to three times
    its share on a thumbnail), and the number box's shadow and margin were
    fixed pixels (a 14px blur), so a thumbnail's box was half again its share
    taller and pushed the line up into the sign. The tag line inside the
    marquee stays on its cream panel (checked against the bulb border).
  - The starburst went to a corner on 16 of 22 looks that had one: freeSpot
    tried the four corners, two edge midpoints and the top centre, against the
    words' whole block as one rectangle, so the room beside a short line and
    above the phones was never tried.

Done:
  - LABEL_GAP .18 (engine.js): the line's air over the number box, in every
    place that lays it out; the audit fails a look under .14 (DESIGN-LAW 58).
  - The line's type and the number box's shadow and margin follow the type
    size, so a thumbnail is the export at a smaller size.
  - freeSpot (decor.js) looks across the whole picture: the spot that covers
    nothing with the most open room around it, nearer the stage on a tie; it
    keeps off each line and the tag on their own (not the block's rectangle),
    the number and the phones, and only where the camera, pushed in where it
    settles, shows all of it. The stamp uses it too.
  - ↻ Another title / description after a hand edit no longer hands back the
    text written before the edit (listingFor's avoid takes a list; a Quick ad
    check caught it once in four runs, since more phones on a wholesale ad
    meant longer titles and fewer of them).

Checked: motion_cta_audit, 600 looks: the line at .18 on all 498, none on a
sign, no starburst on copy, 3 starbursts in a corner (where the corner was the
open room); buylist_check all passed; quick_ad_check 47 all passed on 6 of 7
runs (one run printed nothing and did not come back when repeated); listing
check all clear with the new after-an-edit case; audience_check all clear.
motion_phone_check shows only the two spin steps older than today.

Found, not fixed: on some looks the headline's last letter is cut on a
straight line ("NO LO TIRES, VÉNDELO" as "VÉNDELC", pop_comic seed 31, es,
4:5). The commit before today does the same. Not the plate reveal's clip, not
the wipe's; the line sprite's width or a stroke past it is next to measure.

## 2026-11-11 — the flow walked end to end; five explainer videos (claude/vigilant-brown-sft14m)

Asked: audit the flow and the continuity between picture ads, video ads and
ads shown on a device's screen, with listing words that read as a single item;
show the plans and how they connect to reselling.us; then video ads that
explain the product, with the AI comparison and the price, "a no-brainer".

Found (docs/FLOW-AUDIT-2026-11-11.md has the evidence and the order):
  - buybackad-graphics-studio.netlify.app is a build from before 2026-10-08
    and still sells Pro at $15; every canonical link points at it.
    buybackad-finished-copy.netlify.app is `main`.
  - At 390 wide the preview is 3,087 px below the number field.
  - Two pop-ups before the first ad: the area, then "No background selected"
    on the default card, whose preview is not its download.
  - The library is sold on three plans and its door is admin-only.
  - The ad on a device's screen is parts, not a product: a lit laptop screen
    (own picture by hand), device walls, and a `screen` slot in the video
    engine's `drawFront` that nothing fills.
  - The studio writes no listing words; "single item" that works is one
    model to an ad, said as a buyer.
  - reselling.us and the studio share no plan, link or sign-in.

Learned:
  - A time printed by a walk script includes its own fixed waits. Two "load
    times" in the first draft of the audit were mostly `waitForTimeout`;
    they were taken out. Time a thing from the click to the element.
  - A check of the product's address is a check of one host. The docs' host
    answered 200 with last month's product; only its bytes against `main`'s
    showed it.

Built:
  - tools/explainers/ (engine.js, videos.js, render.mjs, shots.mjs,
    check.mjs): five square videos drawn frame by frame from the time alone,
    on the poster look, with the studio's own screens and library renders.
    assets/explainers/*.mp4 and posters; learn.html; a link from the
    landing's workflow section, its footer, About and the sitemap.
  - check.mjs holds the videos' numbers to netlify/lib/plans.mjs.

Not on `main`: this branch only. The session may push to its own branch and
nothing else; merge it to put learn.html and the videos on the site.

RESUME HERE: the audit's section 8 is the order. Nothing in it is built
except the videos. The end card prints no address until one resolves
(`render.mjs --url`).

## 2026-11-11 — picture ads in the video's style: the full ad (DESIGN-LAW 137; claude/friendly-heisenberg-868z63)

Asked: why no picture ad looks like the video ads, how many can be unified and
how much work is left; then to do that work in order; then "maximize
elements.. sizing.. spacing.. positioning..", "also eye catchy elements".

Done:
  - Counted first: 712 photo designs offered, none in the video look; 51
    house-style stills existed, iPhone only, on a branch never merged.
  - Merged six branches; the full ad in the video maker (photo and video),
    for 35 lines, in the twelve proven pairs; 90 old templates retired.

Found:
  - A merge git calls clean can still kill a page: two branches each declared
    `ANGLES` in one module. Load every page after a merge, before any check.
  - A check that waits a fixed time is a check of the machine: the listing
    line came 930 ms after the price, the check read at 700. The line is
    aria-busy until it is current; wait on the state, not the clock.
  - The stills were laid out by retrying seeds (up to 120). That is a batch
    tool. For a customer, write the layout: the square's first draw with the
    old class overlapped four blocks.
  - The engine spreads phones across the stage; packed shoulder to shoulder
    the same set stood a third larger and left room for a sticker.
  - A debounced field loses what was typed when another control refills the
    form inside its pause (the number, typed then the product changed).
  - A stale check blames the wrong thing: the library check's video-maker
    save failed because a later rule asks for a number first, not because of
    the merge. Run the check on untouched `main` before reading a failure.

Checked: full_ad_check (256 ads and the page), quick_ad_check, buylist_check,
listing_check, motion_cta_audit, social_studio_check, area_dialog_check,
type_voices_check, the iPhones LA link tests, CSP hashes, the CSS copy; every
page loaded with no errors; ad_library_check to the same three upload-a-video
failures as untouched `main`.

RESUME HERE:
  0. OPEN-ITEMS §BC: it is not on `main`. Ask the owner, then merge `main` in
     again, run the checks and put it there.
  1. §BC 2 to 4: which photo generation goes next, the full ad in Easy Mode's
     picker, and whether iPhones LA's weekly batch moves to FullAd.

## 2026-11-12 — live; every design looked at; an ad that checks itself (DESIGN-LAW 138)

Asked: go live; another layer of self-checking before an ad is made; "can we
have you yourself Claude on it every design"; competitor ads: what we miss,
what to leave out, what catches the eye.

Done: `main` moved; ten ads reviewed at full size, thirteen faults fixed at
their source; `fullPreflight` and `fullWords`; a business name on the ad; the
competitor pass written down.

Found:
  - Looking beats measuring for what nobody thought to measure: ticks under the
    number, brackets low in the pill, a handshake photograph beside flat type.
    Then turn what was seen into a measure so it cannot come back.
  - The first cut of a new measure is wrong in the old way. The contrast check
    counted letters' soft edges as ground and failed readable lines, the very
    error THEME-AUDIT recorded in September. Read the old corrections first.
  - A deploy that says success may have deployed nothing: the job passed with
    "Nothing to do without the secrets". Read the job's steps, not its tick.
  - A sheet of thumbnails hides what one picture at full size shows. Review at
    the size it is posted.
  - Research that could not open a page says so in its first line, or it reads
    as more than it is.

RESUME HERE:
  0. OPEN-ITEMS §BD 1: this round is not on `main`. Ask, then put it there.
  1. §BD 3: the owner's decisions from the research, one at a time.

## 2026-11-12 — the full ad's colours, tweaked (DESIGN-LAW 139; claude/admiring-hamilton-6bbehw)

Asked: "work diligently. while I sleep"; then "the theming is much better", "but
still needs tweaks". No tweak named, so the session took the last theming work
(the full ad in the twelve proven pairs, rule 137) and looked for what was off.

Started from `main` (9dddf354) and merged the three branches ahead of it first:
friendly-heisenberg (the full ad reviewed by eye, the pre-flight, pushed a
minute before this session started), festive-ramanujan (six step styles),
wizardly-keller (the approval page). One conflict (OPEN-ITEMS, both kept).
Every page loaded with no errors; full_ad_check all clear on the merge.

Method: the twelve pairs drawn on the same ad, everything else held (words,
seed, products, layout), one sheet per product: iPhone, MacBook, gold, silver,
coins, car, Pokémon, the owner's default phones. Holding everything but the
colour is what made the faults visible; on a shuffled sheet each one looked
like a one-off.

Found, and fixed where each starts (rule 139):
  - The chevrons faded by opacity: gold over navy is `#504b3a`, C .028. An
    opacity step on an accent is a new colour, mixed in sRGB, under rule 103's
    floor. Now stepped in size.
  - GOLD painted cyan, green, red or blue on 7 of 12 pairs; SILVER gold, orange
    or yellow on 7. The accent goes to the goods, so it paints the metal's name.
    accentWord passes over a colour word the accent is not; seeded gold, silver,
    strips and Pokémon ads use the library's own AFFINITY table.
  - The owner's default phones put an orange 17 Pro Max in the middle, and the
    seed drew any pair under it. A bold phone now counts toward the card's two
    colour families; colours measured from the pictures at load.

Learned:
  - **Measure the blend, not the paint** (rule 34, again). The palette was
    clean; what reached the screen was the accent at 32% over the ground.
  - **A field named for a colour may describe a different part.** The phone
    index's `metal` is the frame: Teal reads C .041 by its picture, and the
    Cosmic Orange back is C .155. Measure the picture.
  - **The library already had the answer** (AFFINITY in refresh_palettes.mjs,
    pgHuePlan's "gold on a card that says GOLD"). The full ad was built beside
    it and never read it. Before writing a rule, grep for the photo ads' one.
  - **A narrowing rule can funnel.** The first cut sent pink, ultramarine and
    teal phones to Silver & Blue on 300 of 300 seeds: New look would never
    change colour. Count the draws over many seeds, not one.
  - **Checks without a server.** This session could not start
    `python3 -m http.server` (the permission layer refused it) and cdnjs is
    blocked. `scripts/pw_local.cjs` is Playwright answering
    127.0.0.1:8931 from disk in-process, fabric from FABRIC_JS; pass it as
    PLAYWRIGHT_MODULE. A check that calls `route.fetch()` (the CSP injectors)
    goes to the network past other routes, so the module answers fetch() and
    continue() for the repo too.

Checked (on the final code): full_ad_check all clear (256 ads and the page),
quick_ad_check and buylist_check all passed under the production CSP,
social_studio_check, listing_check, audience_check and motion_cta_audit all
clear; theme_law, audit_theme_grammar, theme_cohesion_audit and cvd_audit pass
(31/31 themes under all three colour-vision simulations); every page loads with
no errors. New: scripts/full_colour_check.mjs, all clear, and failing on each of
the three faults when it is put back (a check that has only ever passed proves
little). The chevron geometry moved into chevronMarks() for it: 24 renders
pixel-identical before and after the move.

Not on `main`: this branch only (the session may push nowhere else).

RESUME HERE:
  0. Ask the owner to look at the before/after sheet, then merge this branch to
     `main` (it carries three other branches too), run the checks, deploy.
  1. OPEN-ITEMS §BE 2 (Navy & Gold with an orange phone, 4 degrees out),
     3 (the lit patches under rule 103's chroma: through house_themes.mjs),
     4 (the cash icon at 4:5), 5 (the light card's sticker).
## 2026-11-13 — the Type Lab: 182 new display faces for review (DESIGN-LAW 140; claude/youthful-cray-en1m2i)

Asked: unique faces that pop, in many design languages, not the usual shelf;
lookalikes where a face is licensed; then integrate them.

Done:
  - 271 candidates named, 262 taken (licence read from each family's record),
    182 kept after reading each as a claim, a price and a number.
  - A review page with picks that copy out as text. Nothing wired into the
    product: the owner picks first (rule 140).

Found:
  - The last review's verdicts lived in one browser and were lost. A review
    tool's record is the text that comes back, not what the page remembers.
  - A contact sheet that renders is not a contact sheet of the faces: the
    first one was all fallback serif (a page with no origin cannot load a
    local stylesheet). Ask `document.fonts.check` before looking.

## 2026-11-13 — a download with no picture on it; the house ad first in Easy Mode; the type pairs on it (DESIGN-LAW 141; claude/brave-mayer-8bv851)

Asked, of a Neon Vault ad from Easy Mode (a violet gradient, cream words, no
photograph, no product): how it came out of the engine, how to avoid it, where
the assets were, how to go above and beyond; then how to integrate the type
faces and the general design language; "the samples should look good too";
"make sure the unification from photos and videos is ready".

Done:
  - Reproduced it to the pixel before reading a line about it: the download
    drew the card's fallback gradient, the preview a grey copy of its
    photograph, the strip the photograph itself.
  - Merged the two branches the answer was scattered across (the full ad's
    review and pre-flight; the Type Lab's 27 picks), fixed the ground, gave the
    gate a reading for the picture, put the full ad first in Easy Mode, and the
    owner's type pairs on the full ad in both makers.

Found:
  - Every audit that could have caught it forced the good state first. Four
    scripts set `ez.bgPicked = true` before measuring, so each measured a card
    no first visitor ever saw. A check's set-up lines are where to look for
    what it cannot see.
  - A defect written down three times is not being tracked, it is being
    described. The pop-up was in the UX audit, the cohesion audit and the flow
    audit, each time as a finding among many. What moved it was the owner
    holding the picture.
  - The gate reads what is on a card. It had nothing to say about a card with
    nothing on it, and called a 2.66:1 headline a warning. Ask of a gate what
    it would say about an empty card.
  - Count before calling it an edge: it was all 96 designer layouts and the
    first card of 8 categories out of 13, the first ad of every new visitor.
  - A threshold of my own (a 97px headline) cut two type pairs the house's
    own measure (the pre-flight's feed reading) kept (Stadium, Tech), and kept
    five it cut (Serif, Rush, Ranch, Cherry, Neon). A face's size in pixels is
    its em, not its capitals. Use the measure the product already has before
    making one.
  - The measures passed two pairs the eye could not read (blackletter
    capitals under an outline, thin pixel strokes). Measured, then looked at:
    both steps, in that order, and the eye's holds written down with the
    reason so the owner can strike them.
  - The ruler was wrong three times before it was right. Comparing a preview
    with its file at 48px: drawImage in one jump read 5 a channel for one
    picture at two sizes (it skips pixels); createImageBitmap's "high" still
    read 4; halving each until it was small read 7 (the two ended on different
    last steps and differed in sharpness). Both to 768, then halved four times,
    read 0.8. Before believing a difference, measure a picture against itself
    at the two sizes.
  - And the better ruler found a real fault the noisy one hid: my check read
    the preview on a fixed wait, before the number typed had been drawn, and
    its noise had covered the difference. This log already says to wait on the
    state, not the clock. The preview is now aria-busy until it is current and
    says what it shows; the check waits on that.
  - Local checks run with no Content-Security-Policy, and this product has
    shipped a feature that was dead in production for that. The new check
    sends the site's own policy with every page, and was seen to fail (fonts
    forbidden) before it was trusted to pass.
  - The full ad loaded nine accent pictures (1.1 MB) to draw one icon. Fine
    for the maker, which may draw any; a megabyte on a new visitor's first run
    in the studio. Weigh what a module brings before making it the first run.
  - The full ad's preview at 720 and its file at 1440 were the same ad a few
    pixels apart (type is set to the pixel). The preview is now the file's own
    picture scaled down: the rule being written the same hour applied to the
    thing being built.
  - A fake account in demo mode broke the real Download (the export counter
    had no row to write to): the check stubs the counter, and says so.
  - The engine's depth, reflection and photo-real finishes are invisible on a
    square, where the product is 5 to 8% of the frame. Before adding an
    effect, measure how many pixels it has to show in.

Checked: ez_download_is_preview (every offered card; untouched `main` fails
its 8 first cards), full_ad_studio_check (the first run, 35 lines in six
sizes, the choices, the video and its photo, 390 wide, under the site's own
policy), full_type_check, full_ad_check, full_colour_check, type_voices_check,
quick_ad_check, buylist_check, listing_check, motion_cta_audit,
area_dialog_check, the inline scripts' hashes, and every page loaded with no
error after each merge. Could not run here: verify_csp.mjs (it fetches the
live site, which a cloud session cannot reach; it fails the same way on
untouched `main`).

Not on `main`: this branch only (OPEN-ITEMS §BG 1).

RESUME HERE:
  0. §BG 1 and 2: the owner's word to put it on `main`; merge `main` and
     claude/youthful-cray-en1m2i in again first (its every-card audit of the new
     voices may have pushed holds).
  1. §BG 3: the owner's eye on the 44 type pairs on the full ad
     (`SHEET=dir node scripts/full_type_check.mjs`).
  2. §BG 4: the owner's call on opening tall, a solid headline for the dark
     pairs, and a product-first square.

## 2026-11-17 — the mark: across the ad, on every preview, the server's word (DESIGN-LAW 142; claude/ads-improvement-roadmap-7632c8)

Asked: what is left; how to get rid of old design and wording; whether the
model can fix this; unify photos and videos; copy in the trade's words; a
business profile and a feed; then whether people can save, screenshot or crop
the ads, and "Yes, do it" to protecting them, kept light.

Done:
  - Moved this branch onto claude/brave-mayer-8bv851 (a fast-forward: the full
    ad first in Easy Mode, the review, the colours, the type picks).
  - `watermark.js`: one light lattice for every mark; every preview a
    download would mark is marked; the studio's video preview too; the
    server decides a download's size and marks; "small" watermark is "light".
  - `phonegfx-studio.html` 404'd at the edge.

Found:
  - The leak was the preview, not the download. The download was gated and
    counted; every preview beside it was the clean picture, and the studio's
    video player offered the clean full-size MP4 from its own menu, signed
    out.
  - A mark in the corners is a mark over the plainest pixels: a crop or a
    phone's clean-up tool takes it. Across the whole picture it has to be
    painted out of the product and the number.
  - A check of a mark must compare like with like. The first version compared
    a Free preview with a Pro one; the plans lay the ad out at different sizes,
    so it "found the mark" with the mark switched off. Hold everything but the
    mark, then switch the mark off and see the check fail.
  - The first lattice (0.24 and 0.17) read loud on the dark pairs at full size,
    though it measured light (7 a channel). Look at the picture at 1:1 before
    trusting the number; 0.18 and 0.13 measure 2.
  - Older checks that fake an operator on a static server now need the
    server's answer too: the page's account is no longer the gate.
  - Three checks fail on this Mac on the branch without this work, the same to
    the decimal. Run the untouched branch before reading a failure (this log
    has said so before; it held again).

Checked: watermark_check (all clear; four failures with the mark off),
full_ad_studio_check, full_ad_check, buylist_check, full_colour_check, the
CSP hash rewrite (one hash changed), every page loaded in the browser with no
errors. ez_download_is_preview, billing_check, ad_library_check and
quick_ad_check fail exactly as on the untouched branch (§BH 8). Not run here (puppeteer-core):
video_photo_check, motion_export_check, device_picker_check,
tagline_panel_check, landing_check.

RESUME HERE:
  0. §BH 1: the owner's word to put this branch on `main` (it carries §BD to
     §BG too), and the two Netlify secrets so `main` deploys.
  1. The roadmap given the owner this session, in order: the ad census (every
     ad's engine, colours, type, elements and banned words, one sortable page
     and a gate); retire the old photo generations by default; one word bank
     in the trade's words; the business switches (shop or mobile, tone) on the
     picture; the suggested-ad feed (§BH 6).

## 2026-11-18 — words typed inside a field's pause, kept (claude/sad-pike-c4b427)

Asked, from the census session (OPEN-ITEMS §BI 10, on
claude/xenodochial-mccarthy-7bea6d): fix the video maker's race that loses the
visitor's phone number. The census typed the number and then the area within
half a second, and every Any look drew YOUR NUMBER. Look for the same fault
across the maker's fields, not only those two.

Found:
  - The cause was a read made late, not two handlers out of order. Each word
    field's handler reads its box when its pause ends (`e.target.value`, 280,
    400 or 500 ms after the last key), and syncWords fills every box from the
    saved look, so any refill inside a pause hands the waiting handler the old
    words. The area's own handler refills (so the city in the words follows
    the field): a number typed under 100 ms before the area was read back as
    the old, empty one. Browser autofill fills the area (address-level2), the
    business name and the number at once. What a person typing rarely does is
    the first thing a browser does.
  - It was the mechanism, not the pair. The new check, run on the code before
    the fix (a clean checkout of 4cb43f38): 18 failures in 9 of its 10 cases.
    The number went behind the area, behind autofill, behind ↻ Another
    headline and behind New look; a headline behind an area typed 200 ms
    before it; Download photo pressed inside the pause said "Type your phone
    number first" over a number in its box (and, read from the code, not
    measured: a corrected number would have gone out as the old one); a
    reload inside the pause kept nothing.
  - The maker already had one guard against this fault: What you buy copied
    the number and the full ad's boxes into the look before its refill (this
    log, 2026-11-11). It fixed the instance that was seen and left every other
    refill open. A fault met in one control is a fault of the mechanism: fix
    it there, and test the controls it was not seen in.
  - A rarer second path: New look and Quick ad put a whole new look in place
    after a search, and the search waits on any typeface it has to load. Words
    whose pause ran out meanwhile had landed on the look being replaced and
    went with it, the area and its city too.
  - Two cases passed on the broken code before they were right, and the check
    caught both only because it reads in the page how far apart its moves
    really were. Playwright's fill waited out New look's search (the page was
    busy), so the number came after the refill: that case types in the press's
    own task now. And the slow-typeface case slowed the network, which the
    browser never asked when a server sends no no-store (it had the faces
    cached): under python's http.server the search took 240 ms and the case
    said it had tested nothing. The wait is put on FontFace.load in the page
    instead. A race check that does not measure its own timing is a check of
    the machine.
  - With the page's typefaces let go, the full ad fails its pre-flight on all
    eight tries and strongSeed reads `best.st` with `best` null; the callers'
    catch draws a plain, unchecked look ("Strong-look search failed"). Nothing
    breaks, but "New looks must pass" is skipped without a word. Not fixed
    here.
  - quick_ad_check hung in one of its five runs here, at its third quick ad
    (no download in 60 s, the buttons still off), and in the one run of
    untouched 4cb43f38 at the same line: older than this change, and
    intermittent. Three more runs set to log the page when it hangs did not
    hang. The pre-flight's "Check this ad" pop-up waiting for a click would
    look exactly like this; that is a guess, not a finding.
  - The site's policy blocks the inline script of phonegfx-studio.html (the
    old internal page), the same on 4cb43f38. Not looked into.

Done (motion/app.js):
  - debounce() keeps each field's waiting handler, and landTyping() runs every
    waiting one at once, in the order typed: first thing in syncWords (the box
    being typed in keeps its letters), in pushHistory and Back (a step holds
    what was typed, so a quick visitor ends where one who paused would), in
    every download and save path (what goes out is what the boxes say at the
    press), and on pagehide and a hidden page.
  - putLook(next, from): New look and Quick ad put the found look in place and
    land again on it the words that landed during the search, in order; the
    area's again too, so the city follows into the new words.
  - What you buy's hand-written guard is now landTyping(). The area's handler
    is unchanged, and its city still follows the field (case 4, with the
    number typed just before the area).

Checked: scripts/typing_pause_check.mjs (new; 10 cases and the pages) passes
on this tree, under its own server and under python's, and on a trial merge
with claude/ads-improvement-roadmap-7632c8; its case 8 fails all four of its
lines with putLook taken out of shuffle. quick_ad_check 47 passed (see above);
buylist_check all passed; full_ad_check all clear; the site's 15 pages loaded
under its own policy with no page error, on this tree and on the trial merge
(the one violation above).

Not on `main`: this branch only, cut from claude/brave-mayer-8bv851
(4cb43f38), which is not on `main` either. git merge-tree found no conflict in
code with claude/ads-improvement-roadmap-7632c8,
claude/xenodochial-mccarthy-7bea6d or `main`. The first two append to this log
too, so their entries and this one meet at its end: keep all three.

RESUME HERE:
  0. The owner's word to merge it (with or after claude/brave-mayer-8bv851, its
     base). When it meets the census branch, mark OPEN-ITEMS §BI 10 fixed; the
     census's "one field at a time" wait can then go.
  1. strongSeed's null `best`, its own change.

## 2026-11-18 — the number fix folded into pull request 14 (claude/ads-improvement-roadmap-7632c8)

The owner's word: claude/sad-pike-c4b427 is merged into this branch, so
https://github.com/myleskcb/buybackad-graphics-studio/pull/14 carries it with
the watermark and the stack under it. Only this log clashed; motion/app.js
merged on its own. The entry above's RESUME HERE 0 is done up to the merge to
`main`; marking OPEN-ITEMS §BI 10 fixed still waits on the census branch
(claude/xenodochial-mccarthy-7bea6d), which is not in this one.

## 2026-11-18 — the ad census: what every offered ad is made of (DESIGN-LAW 143; claude/xenodochial-mccarthy-7bea6d)

Asked (by the session on claude/ads-improvement-roadmap-7632c8, for the
owner's "old design language and old wording keep coming back after being
fixed"): one script and one page that show, for every ad the site offers,
what it is made of, and a gate mode not yet wired in. Report only.

Studied: how each generation is offered and drawn (Easy Mode's strip and
`renderEzCanvas`, the wall's `scIsLive` and `scRegister`, `FullAdStudio`, the
video maker's gallery and `stillAt`, FeedAd's reports and its generator's
gate), and the research's 5.2 for the words.

Measured: 987 offered ads in 6.9 minutes: 35 full ads, 77
designer layouts, 216 offer family, 362 library cards, 246 Any looks, 51
FeedAd stills. The gate fails 986: every ad of the older generations, and
34 of the 35 full ads (seven lines with no picture, the rest their own default
words, which say TOP DOLLAR to a visitor who types no business name). The
tables are in OPEN-ITEMS §BI; the page is
https://claude.ai/artifact/XntKpJBBiJTX7bZQR8SLLL (private until shared).

Changed: scripts/ad_census.mjs and spec/banned-words.json (new); DESIGN-LAW
143; AGENT-BRIEF; OPEN-ITEMS §BI. No ad, template, table or default.

Rejected:
  - Redrawing each Any look at 1080 to measure it larger. An engine look is
    laid out by a plan made from the style it was given; an Ad made again
    from the style it drew (the plan merged into it) lays out afresh, and
    came out 5 to 65 a channel off the gallery's own picture. The look is read
    as the gallery drew it.
  - Reading FeedAd's `blockers()` on a 1080 layout: it reported a headline
    over the number on stills whose pictures show none. Its generator reads it
    on the 540 plan, with the maker's audit after; so does the census now.
  - A pair match within 11 (OKLab x100): it called FeedAd's orange on carbon
    Black & Red's red (8.5 apart). Calibrated on the full ads, which are in a
    pair by construction (ground within 3.3, accent exact), and held to 5.
  - Counting a website as a business name (the pre-flight accepts either for
    "who is buying"; the research asks for the name), requiring claims or the
    sticker (the research cuts both), and wiring the gate into a deploy.

Learned:
  - The first full run read every Any look with YOUR NUMBER on it. The census
    had typed the number and then the area, and the video maker's area field
    (400 ms) refills the form before the number's own handler (500 ms) reads
    it: the number is lost. Browser autofill does the same. It is the
    2026-11-11 entry's fault again ("a debounced field loses what was typed
    when another control refills the form inside its pause") in another pair
    of fields: the pattern is general, so the fix should be (§BI 10).
  - Count with the page's own predicate. The index file's stamps pass 366
    library cards; the page's `scIsLive`, wrapped by the choice holds, offers
    362. A script that re-implements a predicate counts another product.
  - A visitor profile is a choice, and one is not enough. With a business
    name typed the full ad looked clean; with none (the field is optional,
    so most visitors) its badge says TOP DOLLAR PAID. The census reads both.
  - Old words come back from a second list. TOP DOLLAR and ANY CONDITION were
    left out of the pre-flight's proof list and the research on the same day
    and stayed in FULL_WORDS, which draws the house ad's defaults. One list,
    read by everything, or a fix lands in one place only.
  - Before believing a check, run the check that already exists on the same
    cards. The census's two failing gold layouts fail
    `ez_download_is_preview.mjs` here too, at the very commit that recorded
    them passing: the disagreement is between machines, not between checks.

Checked: the census itself (every generation on small runs, then twice in
full; the page at 1440 and 390, light and dark, no sideways scroll, its
script parsed); `--gate` exits 1 with failures and 0 without the flag;
`--rescan` re-scores in under a second; `ez_download_is_preview.mjs` on the
cards the census saw fail, on this branch and at 26fb5dd0. No product file
was changed, so the product's own checks were not re-run.

RESUME HERE: §BI. The owner's word on the retirements and the words (§BI
open 2 and 3), then run `node scripts/ad_census.mjs` again and compare its
counts with the table in §BI; wire `--gate` into the deploy only when the full
ad passes it.

## 2026-11-18 — the census's findings fixed, the owner's notes, and the review loop (DESIGN-LAW 144; claude/xenodochial-mccarthy-7bea6d)

Asked: the owner, of the census's findings (§BI): "FIX IT". Then, from the live landing page, a
run of notes (OPEN-ITEMS §BJ keeps every one in the owner's words): a ranked review page with
thumbs and a pop-up note; endless product variety led by the in-demand models; brand-named
captions; centred 70–80% of the time; dated gold fonts; the MacBook and trucks cards; bright car
grounds; an @handle and several calls to action; every photo ad as a varied video; the checkout,
the tiers and the feature breakdown; and "how do we break down this process so it goes smoothly
every time".

Studied: where each old word is written (FULL_WORDS, app.js DECKS and the layouts' fallbacks,
the library's baked records and the rewriter that refreshes them, FeedAd's generator), what the
site can read (netlify.toml 404s spec/), how a library card's line is measured (pgCheck on the
card as opened, after its look recolours it), and how the maker's Quick ad locks its phones.

Changed (this session and four helper forks in the same worktree, each owning its files):
the one list on the site (motion/banned-words.js), FULL_WORDS, DECKS, the rewriter's rule 7
(54 library cards re-worded and re-rendered), scripts/words_check.mjs; two product photographs
(the Steam Deck's screen darkened), lineTurn, four headlines made legible; FeedAd's 51 stills
(helper); Any look's call to action and pre-flight (helper); the full ad's product drawn from
weighted pools with every view (helper); the hero wall's seven notes (helper); pricing: Pro's
30 videos a month on their own meter, Business unlimited, the breakdown built from one table
(helper; the video maker's plan wording followed);
the review page and its applier; DESIGN-LAW 144, OPEN-ITEMS §BJ.

Rejected:
  - Holding the 253 cards with no product picture in one pass: whether an older card goes is the
    owner's thumb on the review page, card by card.
  - Fetching photographs for gaming PCs, headsets, SSDs, mini PCs and Chromebooks unasked: a
    download is the owner's word.
  - The Mac mini front for mini PCs: the owner's own asset review rejected it as featureless.
  - Overwriting photo-gaming-steam-deck.webp: the darkened screen is a new file beside it.

Learned:
  - A fix comes back from the generator, not the list. TEXT A PIC and ANY CONDITION were
    re-written by refresh_copy.mjs's own PAIRS, swapWord and hours line every refresh; fixing the
    cards alone would have lasted until the next one. Fix where the words are written, then add
    the check that reads every such place (words_check.mjs: a second, not seven minutes).
  - A rule that rewrites a phrase by pattern must be read back change by change before anything
    is re-rendered: "Text us a photo of the phone." became "Text us now of the phone." on four
    cards in the first pass. Sentences get their own rewrite; a tile's small line moves with its
    big word; a limit already on the card is not said twice (RUNNING OR NOT beside "Running or
    not").
  - A library card's line is drawn in its look's colours when it opens, so editing the record's
    fill changed nothing the gate measured; the photograph's scrim did.
  - Product variety met the Quick ad's promise: Quick ad locked "phones" in a local set the full
    ad never saw, so each quick ad drew new phones and its listing a new model and price. The
    phones on screen are now pinned for quick ads (pin_phones) and New look clears the pin.
  - quick_ad_check failed for two reasons at once: helpers running browsers in parallel slowed it
    into timeouts, and the lead model changed. Re-run alone after the pin, it passes.
  - A new ground photograph can carry a real licence plate: the Challenger's stood legible behind
    a card's words. Look at every new ground at full size.
  - Several forks in one worktree worked with one rule: each owns named files, none commits, and
    one long-lived static server (preview_start, port 8931) serves every check.

Checked: words_check (4,345 lines, clean; it fails the old FULL_WORDS with 7 hits),
full_ad_check, full_colour_check (with the new first-ad spread test), quick_ad_check,
buylist_check, look_preflight_check, the generated files' --check, the library legibility audit on
every changed card, the studio pre-flight on the changed layouts and cards.

RESUME HERE: the census again after the last helper; the review page published; then the
contact block, the picture picker in the makers, the video's variety (§BJ Open 3), the five
pictureless lines (a download, the owner's word), and the owner's thumbs (apply_review.mjs).

## 2026-11-18 (later) — the rebuild: every ad a recipe, photo grounds in the video (DESIGN-LAW 145)

Asked: "rebuild how we arrived to these ads so every single one can be made a video or at least
audited.. how come none of the videos use a BG?", after the review page showed the older ads
generic, near-copies in a row, one background style a category, and cars of the wrong make.

Changed (four helper forks, each owning its files, this session integrating): photo grounds in
FullAd with motion in the video; 679 recipes from the older ads; the offer family restyled; six
free-licence product photographs; four licence plates blurred; the billing check's stale video
maker steps; the maker's example claim; form hints in words_check.

Learned:
  - Two renderers made two kinds of ad: fabric templates (photos, never videos) and the engine
    (videos, never photographs behind them). Every complaint of the afternoon (no video of a
    photo ad, no photo in a video, no cohesive direction) came from that split; a recipe the one
    engine draws closes it.
  - A background photograph carries things a template never checked: licence plates (four),
    another dealer's sign and number, people on a screen, cash. Every ground in a pool is looked
    at full size before it is used.
  - A check that fails for a reason nobody reads becomes noise: billing_check's video maker steps
    had failed since a number became required (b7c74a1e); the screenshot named it in one look.
  - An example in a form is a suggestion: the maker's empty claim field suggested TOP DOLLAR.

RESUME HERE: the census of every generation is at .render/ad-census (the review page from it);
the owner audits recipes there, then says whether the older renderings retire; the hero picks;
then the contact block and the picture picker in the makers.

## 2026-11-18 (later) — the look system: different ads, not the same ad 5% off (DESIGN-LAW 154)

Asked: "still not enough colors, gradients, pattern fill, or other ways instead of colors", "a lot
of these are the same thing with 5% variety or difference". A helper fork of the session did it,
on its own worktree branch.

Changed:
  - 54 colour pairs: every COLOR_THEMES group, plus new light and neon pairs; the vivid
    grounds are two-colour themes.
  - A seed picks the look first, then the pair.
  - A face is drawn by the seed.
  - Five more of the pair's own gradients, and fifteen tone-on-tone patterns and textures.
  - Stripe, dot, foil, glass and outline fills on the sticker and the plates.
  - Nine more of the engine's headline treatments.
  - scripts/full_look_sheet.mjs: a contact sheet of seeded ads, with their spread measured.

Learned:
  - The sameness was two numbers: 11 of the 12 pairs are a dark ground under a warm accent, and
    every seeded ad had one face. Stickers, treatments and plates had been varied already, and
    the sheet still read as one ad. What tells two ads apart in a feed is the ground's
    lightness, its kind, and the face. Measure that, not pixel distance: no two ads were near
    twins by pixels before or after, while 249 pairs of the 1,128 matched on look, ground and
    face before, and 9 after.
  - Several checks were built for dark pairs. The engine's loud colour (`hotColour`) took a stock
    yellow for any dark accent. The house grounds and their vignette mixed black into cream. The
    drawn scenes went grey under dark words. The claim glowed in its own colour once its plate
    was glass or an outline. Each showed only when a light or vivid pair reached them, and each
    is fixed where it starts.
  - A face changes the layout. A narrow face sets the number taller, and its chevrons no longer
    fit. A wide face sets a long number under its floor. full_ad_check found both on lines the
    face check never drew (tablet, drone, metaglasses), and the layout now absorbs them.
  - A gradient toward a warm accent at a depth white words can read on is brown or olive (rule
    103's muddy floor). The far end takes a tone of the ground there instead.

RESUME HERE: recipes rebuilt on the 54 pairs (`build_recipes.mjs`; recipes.json is stale until
then), with each card family's look handed to these keys.

## 2026-11-18 — the census folded into pull request 14 (claude/ads-improvement-roadmap-7632c8)

The owner's word: claude/xenodochial-mccarthy-7bea6d (rules 143 to 145, OPEN-ITEMS §BI
and §BJ: the census, its findings fixed, every ad a recipe the house engine draws on
photo grounds, and the plans with a video meter of their own) is merged into this
branch, so https://github.com/myleskcb/buybackad-graphics-studio/pull/14 carries it
with the watermark and the number fix. It was cut before the watermark, so the two
met in code, not only in the notes:

- The notes (DESIGN-LAW, OPEN-ITEMS, AGENT-BRIEF, this log): both kept, 142 before 143.
  §BI 10, the lost number, is marked fixed: the fix came in with this branch.
- `gateExport`, put together by hand. The server still decides a download's size and
  marks (rule 142); the census's video meter rides on it. `gateExport(px, 'video')`
  asks `/api/export/check` with `kind: 'video'`, which the census's server already
  keeps apart; a 402 says which meter ran out; a 403 for a plan without video gives
  `video: false`, so the caller offers Pro as it did. The demo keeps the census's
  meters in the page. Taking the census's side as it stood would have handed the
  decision back to the page (a Free account made to say Pro, clean at 2160).
- The studio's two video downloads (`ezDownloadVideo`, `editorDownloadVideo`) asked
  without a kind, so they were gated on the photo meter and counted on the video one
  (`deliverVideo`). They ask as a video now.
- The plan cards and the FAQ are the census's (PLAN_BULLETS from `netlify/lib/plans.mjs`
  by `scripts/build_pricing.mjs`; photos and videos counted apart), with the light
  watermark: plans.mjs said "a small BUYBACK.AD mark", so the table did too. The FAQ
  block's CSP hash is rewritten. `watermark_check.mjs` now reads plans.mjs for the
  word, and its stand-in server keeps both meters: Free asking for a video, Pro out of
  videos, Pro out of photos still downloading a video. Without the kind, two of those
  fail.

Checked on the merged tree: watermark (extended), typing_pause, full_ad,
full_ad_studio, full_colour, buylist, words, look_preflight, quick_ad,
ez_download_is_preview, retired_grounds, type_voices and approve all pass; the last
two failures of the list in §BH 8 are gone (quick_ad, ez_download_is_preview's gold
pair). billing_check passes 155 of 156: the one left is "fabric is not defined",
because the check refuses every request off the page's own server unless FABRIC_JS
names a local fabric.min.js; ad_library_check stops on the same missing fabric
(TYPE_VOICES). landing_check and library_handoff_check need puppeteer-core, not
installed here.

RESUME HERE:
  0. The owner's word to merge pull request 14 into `main`, and the two Netlify secrets
     for the deploy to run.
  1. The SEO session (claude/zen-dijkstra-7b5a2e) builds on this branch: it should
     merge it again before it builds, as it now holds the census's FAQ and plans.
  2. billing_check and ad_library_check with FABRIC_JS set, on a machine that has a
     local fabric.min.js (npm has fabric 5.3.0; cdnjs serves 5.3.1).

## 2026-11-18 (later) — the census's variety work folded into pull request 14 (claude/ads-improvement-roadmap-7632c8)

The owner's word again: claude/xenodochial-mccarthy-7bea6d as pushed (27487bfb) is
merged here. It had merged this branch first, so nothing clashed and the tree is the
census's own: the hero wall's recipe and full-ad picks, cars as ten identified lines,
grounds matched to the product, stickers, headlines, entrances and numbers that vary
by the seed, pair gradients, and pools that load only the picture a seed draws.
Not in it: 5f0e6ba8 (the pickup cards on the Trucks line, no unidentified car, no
open laptop on the sealed Chromebook line), committed in the census session but not
pushed; fold it in once it is. Pull request 15 (the site's look and SEO) is cut from
cb6d8321, so it meets this in OPEN-ITEMS.md, where both added to the end.

## 2026-11-18 — Quick ad's hang, and New look's search that could come back empty (claude/strongseed-preflight)

Asked, from the session that fixed the typing race (claude/sad-pike-c4b427, this branch's base):
find what quick_ad_check's hang at a quick ad really is (loop it until it hangs, log the open
pop-up, the note and the console when it does); decide what strongSeed returns when nothing
passes. New look and Quick ad must never hand the customer an unchecked ad without saying so.

Found:
  - The hang was the pre-flight disagreeing with itself, not the empty search. Looped two at a
    time, quick_ad_check hung in 2 runs of 2 (one at its first quick ad, one at its third). Both
    times all eight tries had passed the search's pre-flight, read at 360 wide; strongSeed
    returned the best scorer and threw nothing; the download's gate read the same ad at 1080,
    found "The towns and website is hard to read against what is behind it", and its "Check
    this ad before it goes out" pop-up waited for a click the check never gives. The panel under
    the preview, read at 720, said 5 of 7 with nothing to fix. One ad, three sizes, two answers.
  - And the 1080 answer was the wrong one. Looked at, every failing footer was white letters on
    a dark ground, plain to read. The footer is one sprite: a map pin in the accent, then the
    towns. The pre-flight's "reads" takes the letters by their ink's colour and calls the rest of
    the box, past a ring round the letters, what stands behind them; the orange pin was about two
    fifths of that "behind", and its brightest tenth. Of 60 New looks with a town, at 1080: 13
    stopped (3.3 to 3.5:1, every one teal or navy with orange) and 21 noted; at 360 and 720, none:
    the ring round the pin's white dot covered most of the pin there. With the footer's own
    pixels set aside, the footer read 7.5 to 15:1 on all 60, the same at all three sizes. So the
    gate was stopping readable ads, and the search, asking at another size, could not see it
    coming. Easy Mode's full ad reads at the file's size, and with one town in the visitor's area
    12 of its 36 downloads tried (four of the twelve pairs, three looks each: navy and orange,
    midnight and cyan, blue and green, teal and orange) were stopped for it, and 9 more noted.
    With three towns, none: the pin is a smaller share of a longer line. Its check sets no area,
    so it never drew the pin. After the change: none either way.
  - The empty search is real and common, and its cause was not the typefaces (this log's last
    entry): it is the empty phone number. "There is no phone number on the ad" is a fix, every
    try shares it, all eight were skipped, best was null and it threw: every New look and Quick
    ad by a visitor who had not typed a number yet drew a plain, unchecked look, and only the
    console said so. typing_pause_check's case 8 types the number during the search, so its
    tries had none; with the faces let go and a number in place, all eight passed.
  - No full ad can be strong: the attention check's "First frame shows something" (15% of the
    frame) failed on every full-ad try logged here (72 of 72): the full ad opens on its bare
    ground and builds. So in full mode the search always runs all eight and returns the best
    scorer; "New looks must pass" means "the best of eight" there. Not changed: the owner's
    call (RESUME HERE 1).
  - The 1080 reading costs 41 to 77 ms a look on this Mac (360: 5 to 12 ms). Read in score
    order after the attention audit, it is read about once a search.

Done:
  - motion/fullad.js fullPreflight: the footer's sprite's own pixels are the footer's, never
    what stands behind its letters (reads takes an own(x, y)). 80 New looks after: no fix at
    360, 720 or 1080, and each look's worst line the same at all three.
    (At the merge with pull request 14 the census's rule for the same pin, by its colour, was kept
    in its place: the next entry.)
  - motion/app.js: deliveredPreflight(st), the full ad at 1080 read by its pre-flight, is what
    the gate reads and what the search reads. strongSeed returns { st, fixes }: the first strong
    try that passes, else the best scorer that passes, else the closest with what it needs. What
    only the words can fix (fullWords: no number yet) is not held against a look; the panel and
    Download say it. New look puts the closest in place and says "No new look passed its checks,
    so this is the closest" and what it needs; Quick ad goes on to the download's gate, which
    reads it again, says what it needs and asks, as for the Download buttons. When the search
    cannot run at all, both say the look was not checked (UNCHECKED).
  - scripts/quick_ad_check.mjs: the pre-flight's pop-up in the way of a download fails that
    quick ad, is said and is answered (Go back), never waited on; a wait that runs out prints the
    open pop-up, the note, the buttons that are off, the pre-flight's reading and the last of the
    console. typing_pause_check case 8's comment is corrected.
  - AGENT-BRIEF, rule 137's paragraph: what a full ad needs is read by deliveredPreflight.

Rejected:
  - The search reading at 1080 and nothing else. It would have agreed with the gate by refusing
    every teal or navy and orange look with a town: two of the twelve pairs gone from New look
    without a word, and the gate still stopping readable ads.
  - Holding the missing number against every try, and saying so: New look would have said "no
    new look passed" on every press by a visitor exploring looks before typing a number.
  - Stopping Quick ad before its download when nothing passes. The gate already says what is
    needed and offers "Download it anyway"; a second message would say it twice.
  - The guess that the look drawn after the catch failed the gate: the search never threw in
    the hangs. And this log's "with the page's typefaces let go" as why all eight failed.

Checked: quick_ad_check 10 runs of 10, two at a time, 47 ok each, about 20 s a run (the hung
runs took 124 and 130 s; before the change 2 of 2 hung); full_ad_check all clear; buylist_check
all passed; typing_pause_check all passed (case 8's search 1730 ms, both pauses ran out in it);
full_colour_check all clear; full_ad_studio_check all clear. Probes, not in the repo: 80 New looks
read at 360, 720 and 1080 after the change, no fix at any size; Easy Mode's full ad in every pair,
three looks each, one town, before and after (12 stopped, then none); the two new messages made to
happen in the page (words no look can hold; a search that cannot run); Quick ad with such words
(the gate asks; Go back leaves "Not saved: the ad is waiting for its fix").
Two checks fail here exactly as they do with the base branch's fullad.js served in this one's
place, so not from this change: full_type_check (on this Mac it cuts Flyer, Stick No Bills, its
headline set at 107px reading small in a feed's preview, where full-voices.js keeps it; the kept
and cut lists are identical either way) and ez_download_is_preview (dl_gold_voltStack_gold and
dl_gold_gradientWave_gold, legib:Headline, as the ad census found on this Mac at 26fb5dd0).
The site's 15 pages (the landing twice, with ?demo=1) under its own policy: no page error. Three
CSP violations, each a page's own inline script, in files and a policy this branch leaves alone:
phonegfx-studio.html (seen before), motion/audit-sweep.html and motion/views-sheet.html.

Not on `main`: this branch only, cut from claude/sad-pike-c4b427, itself cut from
claude/brave-mayer-8bv851; neither is on `main`. git merge-tree finds no conflict in code with
`main`, claude/ads-improvement-roadmap-7632c8 or claude/xenodochial-mccarthy-7bea6d; where they
append to this log too, the entries meet at its end: keep all.

RESUME HERE:
  0. The owner's word to merge it, with or after claude/sad-pike-c4b427 and
     claude/brave-mayer-8bv851 (its base).
  1. The owner's call on the full ad's first frame: no full ad passes the attention check's "First
     frame shows something", so New look and Quick ad in full mode take the best of eight by score.
     Either the full ad's first frame shows something, or its search asks a question of its own.
  2. The panel under the preview still reads the pre-flight at the preview's size (720), the gate
     and the search at 1080. After this change none of 80 looks had a fix at either; reading the
     panel at 1080 too would draw the ad at 1080 on every change.
  3. On this Mac full_type_check cuts Flyer and ez_download_is_preview fails the two gold designer
     layouts, as on the base; neither looked into here.

## 2026-11-18 (later) — the quick-ad fix merged with pull request 14 (claude/strongseed-preflight)

Asked, by the session that holds pull request 14, for the owner: merge its branch
(claude/ads-improvement-roadmap-7632c8 at 9d895833: the watermark, the number fix, the census and the
rebuild of every ad) into this one, keep both sides, and run its checks.

Found:
  - The census session met the same pin the same day (a cyan pin under white towns, 2.8:1) and set
    it aside by its colour: fullPreflight's markHex takes a pixel within 90 of the pin's colour, over
    R+G+B, as the footer's own, and does the same for the bar under an underline number. This branch
    had set it aside by the footer sprite's own pixels. Read both ways on 150 looks of the merged
    maker (49 on photographs, the rest on eleven other grounds): with neither, 41 footers would be
    stopped; with either, none; the two differ by more than half a point on 2, neither near the bar;
    and the colour rule took no pixel of the ground behind the letters on any of the 150. Kept the
    census's rule, one rule for the pin and the bar; the sprite rule is gone, and fullad.js is pull
    request 14's. (The sprite would not do for the bar anyway: an underline number's sprite holds its
    figures' outline too, and setting that aside would read the figures without what helps them.)
  - The census had given Any look its own pre-flight (look-preflight.js, read at 540) and made the
    gate, the gallery and New look read it at that one size: the rule this branch had made for the
    full ad, met from the other side. Its New look still read a full ad at 360, where the gate reads
    1080, and skipped a plain look on lookOk before the attention audit.
  - Merged: deliveredPreflight reads a full ad at 1080 and a plain look at 540, each after its fonts
    and photo ground are in (readyToDraw, as the gate's callers wait for them), and it is what the
    gate and strongSeed read. strongSeed sets aside what only the words can fix: fullWords for a full
    ad, and for a plain look what lookOk leaves out (look-preflight.js now exports LOOK_CODES). Kept
    from the branch: the watermark (state.marks, syncMarks, PgfxMark drawn after ad.frame in the
    player), landTyping, ensureSubject before a seed is judged, pin_phones.

Checked on the merge, against a server of this tree (8899 serves the roadmap's worktree here, so
these ran on a port of their own): words_check, look_preflight_check, full_ad_check,
full_ad_studio_check, watermark_check, typing_pause_check, quick_ad_check, buylist_check and
ez_download_is_preview all pass (the last now passes the two gold layouts it failed on this Mac
before the rebuild); quick_ad_check again ten times, two at a time: 10 of 10, 47 ok each; the
site's 15 pages under its own policy: no page error (the three inline-script lines of the entry
before, in files this merge leaves alone). Probes on the merged maker: New look with no number (no throw, the panel says
the number); three quick ads (no pop-up); words no look can hold (New look says so, Quick ad's gate
asks); a search that cannot run (said); Any look's New look with and without a number (5 of 5, and
4 of 5 with the number said on the panel, no toast).

RESUME HERE:
  0. The roadmap session folds this into pull request 14 and checks it again.
  1. The owner's call on the full ad's first frame (the entry before this one, RESUME HERE 1).
  2. The full ad's panel still reads at the preview's size (720), the gate and the search at 1080.

## 2026-11-18 (later) — the strongSeed fix folded into pull request 14 (claude/ads-improvement-roadmap-7632c8)

The owner's word: claude/strongseed-preflight (d45b252f, 846ad194, and d6c04ff6, its
merge of this branch at 9d895833) is merged here. Its session merged this branch
first and resolved the clashes itself, so nothing clashed and the tree is its own:
the gate and the search for a new look read the same pre-flight
(`deliveredPreflight`: a full ad at 1080, a plain look at 540), a New look none of
whose tries pass comes back the closest with what it needs, and the census's pin
rule (by colour) now covers the footer's pin and the underline number's bar.
Still the owner's, from that session: no full ad passes the attention check's
"first frame shows something" (0 of 72), so in full mode New look and Quick ad take
the best of eight by score; and the full ad's panel still reads at the preview's
720 where the gate and the search read 1080.

## 2026-11-18 — webuy.ad, the site's new address (claude/webuy-ad-new-site-url-f0be40)

Asked: "webuy.ad launch new site URL".

Done:
  - Every page's own address, the sitemap, robots, the category page
    generator and the CSP hash for index.html's JSON-LD now say webuy.ad.
  - The Stripe webhook moves with the site's address; the deploy workflow's
    live check reads webuy.ad, falling back to the netlify.app address with a
    warning until the domain answers.
  - OPEN-ITEMS §BL: the seven owner steps, in order (Netlify, Namecheap, the
    certificate, SITE_URL, the merge, the webhook, iPhones LA).

Found:
  - The domain was registered a few hours before the ask and still answered
    Namecheap's parking page. A Host-header probe against Netlify's load
    balancer (`curl --resolve webuy.ad:80:75.2.60.5`) tells whether any
    project has claimed a name before its DNS is in.
  - A setting kept "once" goes stale when the thing it names moves: the
    webhook was stored once per mode with its URL and never compared again.
    Store what a value was made for, and compare it on read.
  - The category pages are generated. Proving the generator rebuilds the
    committed files byte for byte before changing it makes the rebuild after
    the change safe to trust.
  - Changing an address inside an inline JSON-LD block changes a CSP hash;
    `csp_hashes.mjs` has to run after it.
  - The legal pages' contact address is on a domain with no DNS.

  - Netlify asks Let's Encrypt for a certificate the moment a domain is
    added. Added before the DNS moved, it asked while the parking records
    still answered and failed; its own retry got it a few minutes later.
    DNS first, then the domain.
  - A primary domain does not make the netlify.app address redirect: it
    still answers 200.
  - Two Netlify logins: myleskcb@gmail.com sees team KCB only;
    buybackad-finished-copy is under myleskcb2@gmail.com.

Checked: billing_check (108 passed; the two new checks fail on the old
billing.mjs), the live-check step run locally against today's sites, the SEO
generator rebuilt, CSP hashes rewritten.

RESUME HERE:
  0. webuy.ad is live (HTTPS, 2026-11-19 UTC). OPEN-ITEMS §BL: merge this
     branch (step 5), then steps 6 and 7.
  1. §BL open 1: the wordmark, BUYBACK.AD or WEBUY.AD, is the owner's call.

## 2026-11-19 — WeBuy.AD in reselling.us's look (DESIGN-LAW 152, 153)

Asked: "logos branding webkit", "all aspects need to finish and it needs to
have similar or matching styling to reselling.us", "or color scheming at
first?", then the wordmark "WeBuy.AD".

Done: the family skin (reselling.us's colours, live first), then the system
type, the WeBuy.AD wordmark in Inter Tight, the W. icon and the share card
drawn from HTML, the name across the site with BUYBACK.AD kept as the business.

Found:
  - reselling.us's live look is not its design-system repo: the repo says
    violet (resale. tokens), the site serves navy and blue. Read the colours
    off the live sheet, not the repo.
  - reselling.us keeps a brand kit as HTML drawn by headless Chrome
    (resale-app docs/brand/source). Copying its recipe, not its pictures,
    makes a sibling that matches by construction.
  - A local static server's caches hide a CSS change: the page at / kept the
    old theme stamp after /index.html was refreshed. Fetch every changed
    file with cache: 'reload' before believing a screenshot.
  - The pane's screenshots draw #3d8bff as violet; computed values are the
    truth. reselling.us's own button showed the same.
  - A brand rename has a legal edge: the terms are an agreement with a named
    party and a recorded version. Rename the product, not the party, without
    the owner.

  - The explainer videos had been silent after 8 seconds since they were
    made: the tracks are 12-second clips and the render started 4 s in. A
    probe of each file's audio stream length against its picture would have
    caught it the day it shipped; run one after any render.
  - DESIGN-LAW numbers are claimed on branches long before they reach main:
    138 and 139 were taken on eight branches. Grep every branch and worktree
    (`git show <branch>:DESIGN-LAW.md`) before numbering a rule.

RESUME HERE:
  0. OPEN-ITEMS §BM "Open": the terms' party and version, the Stripe
     portal's line. The explainers are done.
  1. §BL: the webhook move after the first checkout, iPhones LA's allowlist,
     the contact address, live Stripe keys.


## 2026-11-19 — main (webuy.ad, the reselling.us look, WeBuy.AD) merged into pull request 14 (claude/ads-improvement-roadmap-7632c8)

Auto-fix: GitHub said pull request 14 conflicted with `main`, which had taken three commits
(webuy.ad as the site's address; the reselling.us look; the name WeBuy.AD). Merged here:

- **The numbers.** `main` had numbered its two rules 138 and 139 and its open items BD and BE,
  which this branch already held (138 to 145, BD to BJ). Main then renumbered its own rules
  152 and 153 (5dfd1b7b, the same day), and this branch follows it; its open items keep the
  letters BL and BM here, since BD and BE are this branch's, and the lines main added that
  cite them say so.
- **The name** (rule 153): "WeBuy.AD wherever the product or the site is named, the watermark
  on free exports included". So the lattice keeps this branch's drawing (rule 142) and draws
  the new name (`watermark.js` WORD), and this branch's own words for it follow: the plan
  cards and table (`netlify/lib/plans.mjs`, rebuilt by `build_pricing.mjs`), the FAQ, the
  approval page's title and the code's comments. BUYBACK.AD stays where rule 153 keeps it:
  the copyright line, and the terms and privacy policy.
- **The rest** of each side merged on its own: main's look, wordmark, icon, share card and
  address; this branch's engine, census, watermark and fixes. The CSP's inline hashes are
  rewritten for the merged index.html; `watermark_check.mjs` now reads "small" next to either
  name.

Not this branch's to settle: pull request 15 (the site's own look) meets main's reselling.us
look, and its session has asked the owner which way it goes.

## 2026-11-18 — the owner's lines: Phones and Apple, and Gaming (claude/xenodochial-mccarthy-7bea6d, a helper)

Asked: "and technically categories would be iPhones, iPads, Macbooks, Macs, Androids (all), Pixel,
Samsung, or foldables", "Gaming would be Consoles, Computers, and Handhelds".

Changed: offer-library.js LINES is still the one source. Two lines added last (Macs, Androids,
cards:false: the house engine draws them, no fabric card), five folded into others (alias), Apple
Watch moved to Wearables (lookCat keeps its cards' looks), labels and models lines in the owner's
words; scripts/build_full_subjects.mjs writes the menus in the owner's order (MENU) and the aliases;
the studio, the video maker and the hero stills read a folded key as its new line; the recipes
follow; the review page lists a category's lines.

Learned:
  - An offer card's id and look turn with its line's place in LINES (li) and the faces of its
    category: a line added anywhere but last, or a category moved, re-rolls the cards after it.
    Compared the 300 offer cards before and after (ids, faces, colours, layers): only the names,
    Apple Watch's category and three models lines changed.
  - The models line is the full ad's tag: "PS5, XBOX SERIES X AND S, SWITCH ..." broke after
    "X AND", so the line names fewer things.

## 2026-11-18 — the library cards and the offer family, rebuilt from their cards (claude/xenodochial-mccarthy-7bea6d)

Asked: "Library card ones are not great.. I would take them as inspiration but rebuild them all",
"Offer family needs a rebuild also", "they're alright at best and seem to follow their own set of
rules ? things like the heros all look so simialr"; and with them "still not enough colors,
gradients, pattern fill, or other ways instead of colors", "a lot of these are the same thing with
5% variety or difference" (the look system, rule 154, a helper), and the owner's lines (a helper).

Changed:
  - Recipes carry a seed of their own and a hint (spec/recipe-looks.json, rule 155).
  - fullStyle, pickFullStyles and groundFor lean toward the hint on a stream of their own
    (motion/recipe-lean.js).
  - The cards' photographs are measured, so a dim one is passed over.
  - The product is the line's pool unless the words name it. A kind of goods inside a broader line
    shows that kind, or the words stand alone.
  - scripts/full_look_sheet.mjs --recipes draws the rebuilt recipes beside their last census
    drawing.

Learned:
  - The sameness was three locks, not too few options. Every recipe was on seed 1, so every style
    draw was one per line. Every recipe was on its card's pair, and the nearest of twelve dark
    pairs turned a yellow card into Black & Red. Every recipe was on its card's picture.
  - Folding lines (controllers into Consoles, gaming laptops into Computers) moves a card's
    product with it. A card's words must keep choosing its picture after a regrouping.
  - A lean from a generation's own rule re-imports its sameness. Every gaming offer card wore one
    face because its family set faces by line, so the offer cards no longer lean to their face.
  - A card background with an overlay (`overlay:dots/dark|photo.jpg`) was never a loadable file.
    Those 19 recipes had been falling back to the house gradient silently.
  - A headline treatment that reaches past its letters needs its own room when the headline is
    fitted. A long shadow falls a third of the type size to one side, so a full-width headline put
    it 13px from the frame. The fit allowed only an outline's 0.17 a side. The fix gives each
    treatment its reach (`fullad.js` `FX_REACH`).
  - A check's own inputs need checking. `full_type_check` asked for `navy-gold` and
    `silver-blue` (the keys are underscored), so it measured two dark pairs. Once treatments
    were seeded, its list also turned with the seeds. Measured as written, one face, Flyer, sets a
    pixel under the feed's floor on a light pair and left the list (28).
  - The census reads a pair by finding its accent. A two-colour pair's accent is its ink, and a
    glass or outline fill shows little accent, so 13 rebuilt recipes read "off pair" on scenes and
    photographs. By eye they were on their pairs.

RESUME HERE:
  0. The owner's OK to push; the owner's call on retiring the older renderings and on re-picking
     the hero wall from the rebuilt recipes (the review page, republished with their census).
  1. Photographs that need the owner's OK to download: a VR headset, a gaming laptop, a Mac mini,
     a ROG Ally, a Legion Go, a sealed Chromebook box, a Sprinter, a Kenworth, a gaming headset,
     a monitor.

## 2026-11-18 — iOS lock screens, the call to action's marks, MacBooks and Macs (claude/xenodochial-mccarthy-7bea6d)

Asked:
  - "audit the iPhone backgrounds to look clean good... and actual iOS"; "readjust the status bar
    size and positioning slightly"; "What are the other iOS lock screen layouts?"
  - "every single one has the same arrows pointing to the CTA"
  - "a really old MacBook that we don't even buy"; "don't see any of these ads talk about the MacBook
    Neo"; "macs ... need more in the category"

Changed:
  - lockScreen (rule 156): the status bar in iOS's own points, four layouts, four wallpapers in
    one colour family, and the clock's ink from the wallpaper.
  - cta_mark (rule 157): eight marks with their own motion; the checks count any mark.
  - Six pre-M1 MacBook pictures flagged "old model"; the Neo at about 5% with its own words; Macs
    gain sets of several products (the subjects builder takes a `sets` field).

Learned:
  - A lock screen reads as iOS by its measures more than by its art. The status bar's place beside
    the island, the clock's size and the glass buttons carried it.
  - The wallpaper can be any clean tone of one colour: darkening a warm hue is where it went
    wrong.
  - An Intel-era picture flagged in October still showed on a static library card. Flags keep a
    picture out of what is generated, not out of the old static cards: those go only when the owner
    retires them.
  - A check can depend on a hard-coded server (motion_phone_check on port 8765): give it its
    server, never skip it quietly.

RESUME HERE:
  0. The owner's call: retire the old static library cards and offer cards.
  1. Merge the audit basket (a helper's branch), re-run the census, republish the review page.
  2. Downloads waiting on an OK: M4 Mac mini, Mac Pro, Studio Display, VR headset, gaming laptop,
     ROG Ally, Legion Go, a sealed Chromebook box, Sprinter, Kenworth, gaming headset, monitor.
## 2026-11-18 — the audit basket: the census sees composition (claude/xenodochial-mccarthy-7bea6d, a helper)

Asked: "Can you detect this? Do you see what I see without hearing my opinion would you have found this
amongst all of the ads can we audit for the worst ones and anything similar to this in confusion? We can
put them in an audit basket and if I think it's good enough, we'll keep it otherwise we will audit and
rebuild or try to fix". It was said of three MacBook library cards the census ranked mid-table.

Changed:
  - scripts/ad_census.mjs records each ad's layout and turns it into findings (`confusionOf`, `CONFUSE`):
    a product off its axis, a box with little in it, a colour outside its pair, words in unrelated
    colours, a model the line does not buy.
  - The findings sink a row's score.
  - The review page has an Audit basket filter, worst first, with each finding on the card and in full
    in the dialog.
  - Basket: 89 of 2,019 ads, all older static cards (86 library cards, 2 designer layouts, 1 offer card).
    Precision on the worst 40 by eye: 33 clearly real, 7 borderline, none plainly wrong.

Learned:
  - The first cut put 543 ads in the basket. Most were a deliberate design read as a fault: a
    two-column offer card read as an off-centre product, an offer card's navy panel as a third colour,
    a sunset scene as random colours, a full ad's product beside its sticker as off-axis, and a
    three-colour pair's navy ink as outside the pair. Each was fixed by reading the layout as a
    designer would: the block beside the product, a card's own two colours, the pair's ink.
  - A fabric text's `textAlign` is its alignment inside its own box. A one-line headline says "left"
    wherever it stands, so the words' axis is read from where the lines sit. A box as wide as the
    column is the exception: there the property says where the words are.
  - What the owner calls "a box with little in it" can hold a picture: a tiny laptop inside a dark
    band made it look full to a coverage count. A picture under a quarter of the plate is a small one.
  - A teal-blue and a navy-teal are one "blue" to the eye, and a very dark colour reads as near black.
    Families are 30 degrees or one name, and a deep colour needs chroma .08 to count.
  - The pale pink call-to-action card was #fff0f9, chroma .02, under any plate threshold. A tint that
    nothing else wears is still the colour the owner sees, so the call to action's plate counts from
    .018.

## 2026-11-18 — the old library and offer cards retired, the rebuilt ads in their place (claude/xenodochial-mccarthy-7bea6d)

Asked: "Retire them" (the old static library cards and offer cards, now that each has a rebuilt
version).

Changed:
  - `retire_older_ads.mjs --rebuilt` held 366 library cards and retired 299 offer templates, each
    "rebuilt as r-...".
  - `build_recipe_stills.mjs` drew the 665 rebuilt ads.
  - `app.js` `scLoadShelf` puts them where the cards were: the library grid, the wall, the editor's
    library, a card's link.
  - The hero picks point at their recipes.
  - `build_recipes.mjs` reads the retired-by-rebuild cards and templates from their source, so the
    recipes hold still.

Learned:
  - Retiring a source must not retire what was built from it. The recipe builder read its cards
    through the landing's loader, so a rebuild after the retirement would have dropped 661 recipes.
  - The landing falls back to its first layout when no library card is live. The shelf keeps it on
    the library, now made of rebuilt ads.
  - 4 live library cards (two Review Proof, two Trust Seal) had never been read into recipes. Reading
    the cards from the index instead of the page found them.

## 2026-11-19 — the partner library serves the rebuilt ads (claude/xenodochial-mccarthy-7bea6d)

Asked: render the rebuilt ads at full size so the partner library feed serves them ("Do it here").

Changed:
  - `scripts/render_rebuilt_ads.mjs` renders the 366 rebuilt library ads as iPhones LA's copy
    (77 MB, `assets/rebuilt-ads/`).
  - `netlify/lib/library.mjs` serves them as `r-<card id>` with `rebuilt_from`.
  - The retired cards' renders were pruned.
  - `library_api_check` and `library_handoff_check` know the rebuilt ads.
  - The partner README says what changed.
  - The recipe builder cuts a models line where its list breaks.

Learned:
  - The library's IMEI swap ran on every card, so a gold ad said "TEXT IMEI". A seller's number
    belongs to the goods: the IMEI for a phone, the serial for a Mac or a watch, nothing for gold.
  - A sixty-letter cut made "CARTIER" read "CAR" on 31 recipes. Cut where the list breaks.
  - The local puppeteer stand-in lacked `$$eval`, `select` and `type`. They were added to it
    (ignored `node_modules`), so library_handoff_check runs here now. Its one skip is a Python test
    that needs Pillow.


## 2026-11-19 — the census's rebuild folded into pull request 14 (claude/ads-improvement-roadmap-7632c8)

The owner, looking at webuy.ad's hero wall, offer cards and library: "Fix...the designs.. we're back
to the old bs still", then "abysmal". webuy.ad serves `main`, and none of the rebuild was on it; its
newest part (claude/xenodochial-mccarthy-7bea6d at a89b25e2: the owner's lines, the library cards,
offer family and layouts rebuilt on the new looks, iOS lock screens, the audit basket, and the old
library and offer cards retired with their rebuilt ads in their place) was not even in this pull
request.

Merged here, after main's newest commit (152 and 153 for main's rules). The code merged on its own;
the notes clashed where each side had added to the end. The census's rules 146 to 149 became 154 to
157 (146 is pull request 15's; main took 152 and 153 after finding 138 to 151 in use), and the
lines the census added that cite them followed. Its open items continue BJ, so they stand before
main's BL and BM. `render_rebuilt_ads.mjs` names the software WeBuy.AD, as main's naming rule (153)
asks; the renders already made keep their old tag until drawn again.

Still the owner's, from the critique sent to the census session the same hour: the hero wall's
choice (best of the best, no theme twice, bright looks like the video ads, few dark grounds), the
colour system (vibrant and neon pairs and trios, no pattern fills, one multi-colour gradient at
most), the VR headset recipe, and the library's chips (main categories, a dropdown arrow where a
category has subcategories). None of this is live until the owner merges into `main`.

## 2026-11-19 — the landing built to a brief (claude/xenodochial-mccarthy-7bea6d)

- **"Vibe coded" was the repetition, not the colours.** Every section was one template (a
  dotted pill, a big left headline, a paragraph, a grid of identical dark cards) on one navy.
  The colours the owner had just chosen stayed; the variety went into layout, grounds and type.
- **A band that keeps its ground in both themes re-declares the tokens inside itself** (`--text`,
  `--hairline`, `--accent`, ...). Everything already written against those tokens, chips,
  buttons, captions, takes the band's colours without one more rule.
- **Fail visible, again.** An entrance that starts at opacity 0 leaves the hero blank wherever
  timers do not run (a background tab, a headless capture), as the old hero's comment warned.
  The hero now moves without fading; only scroll-tied reveals fade, and only small blocks.
- **A swatch that reads fields off a card breaks when the cards change shape.** The colour sets
  read `c1`, `ink`, `support` off every card; the rebuilt ads carry a pair key instead, so 54
  sets drew `background:undefined`. The colours now come from the engine that draws the ads.
- **A caption over an ad hides its number; under it, it never does.** styles.css had hidden the
  library captions for that reason; under the picture they can stay.
- **Two sessions on one page.** Pull request 15 restructured the same landing on the same day.
  The sheet was made to style both markups, and the overlap is written down for the merge.

## 2026-11-19 — the library holds every new look, and its categories open into lines (claude/xenodochial-mccarthy-7bea6d)

- **"The new 2000" was the review page's count, not the library's.** The census read 2,019 to 2,045
  ads: the old cards, the rebuilt recipes, the full ads and the video looks together. The library had
  one rebuilt ad per retired card, the same 665 as the live site. Asked, the owner chose both more
  looks of each design and the video maker's ads.
- **A second look should be one a visitor can reach.** The library's extra looks are the seeds New
  look walks to, kept only when they pass the download's own pre-flight in a pair the design does not
  wear yet, so a card opens to exactly the ad it shows.
- **A gallery look is its shelf plus its seed, on the visitor's words.** A seed alone redraws the words
  too, so the video maker learned a shelf link (`?shelf=&look=`).
- **A gallery's width sets its size.** The video maker's "All" gallery fills one row a shelf; at its
  720px column that is four, so 164 looks, where the census, before the restyle, read six a shelf.
- **New items beside an old list, not inside it.** The wall and the editor read the shelf; adding
  1,740 looks to it would have changed the wall the hero session is curating. A second list (scLib)
  kept the change to the library.


## 2026-11-19 — the hero wall chosen, brighter colours, no twins, gradients that turn hue (claude/zealous-dewdney-386bf8)

Asked (the owner, of webuy.ad's wall, through the roadmap session): "this hero is majorly lacking
still and the VR headset ad clearly wasn't audited or ever rebuilt", "too many similar or matching
color schemes", "no pattern fills and only 1 gradient multi color" (asked, "Show more of them"),
"these are all so dark and unoptimized colors", "not the same theme twice in 1 hero .. with
different taglines". Show the new wall as one image before it ships.

Changed:
  - Five twin pairs are never drawn by a seed (`build_house_colours.mjs` marks them).
  - The looks' shares are vivid 44%, light 36%, dark 20%; each had a third.
  - Gradients turn hue the shorter way round, and a pair with a hueless accent turns to a
    neighbour of its own hue. Patterns' marks stand nearly twice as far off the ground.
  - Photographs .24 of the grounds, gradients and patterns .27 each.
  - A dark colourway leans to its hue, not its darkness (109 recipes).
  - An ad with no product never stands on a photograph: the VR and gaming headset ads.
  - The wall: 18 hand picks, 9 full ads and 9 rebuilt designs, held by `hero_wall_check.mjs`.
  - Every recipe still, every hero still and every full-size rebuilt ad drawn again on the new
    engine. The rebuilt ads' EXIF names the software WeBuy.AD (rule 148).
  - `docs/iphonesla-library.zip` repacked (`scripts/pack_iphonesla_library.sh`). The folder had
    main's webuy.ad addresses and the rebuilt-ads section, which the zip lacked, so
    `library_handoff_check` failed on five files.

Learned:
  - The owner saw main, which has none of this branch's work: its wall draws the old cards.
  - A recipe's `pair` in motion/recipes.json is its card's, for the record. The pair it draws is
    in the stills index.
  - The stills were 40% dark, and 109 recipes leaned dark only because their card's colourway was
    dark. The stills now: 183 dark, 240 light, 242 vivid.
  - A tone-on-tone pattern at a step of .055 reads as a flat ground at the wall's size.
  - A hard-edged gradient painted along the way puts its block on an in-between hue: the far block
    takes the far end's own hue.
  - A dark gradient that turns through the yellows goes olive. Teal & Orange takes the quiet middle
    instead; it is the only pair whose way crosses them.
  - A wall check has to read the page: the mix lays out the picks, and only the landing knows
    which tile lands beside which.

## 2026-11-19 — the hero-wall branch merged, the library drawn again in its colours (claude/xenodochial-mccarthy-7bea6d)

- **A still's stamp names its recipe, not the engine.** The hero branch changed how every pair is
  drawn (twins retired, more vivid, gradients that turn hue). The library's other looks were all
  current by their stamps and all wrong by their colours, so they were drawn again with `--all`.
  A change to `motion/fullad.js`, `motion/house-colours.js` or `motion/decor.js` means the same.
- **Three numbering schemes met in one merge.** The hero branch was cut before pull request 14
  renumbered the rules, so its new lines cited 146 and 149 for what is now 154 and 155. Only the
  lines it added were moved; the notes that tell the history keep their old numbers on purpose.

## 2026-11-19 — an ad shows what its words name (claude/xenodochial-mccarthy-7bea6d)

- **A models line names a make without saying it.** "3 SERIES • 5 SERIES • X3 • X5" is BMW, "RX • ES • IS
  • GX • NX" is Lexus; the builder only knew the makes' names, so both stayed on the general car line
  and drew whatever its pool held. Two-letter models are read only as a run, never one "IS" alone.
- **A make in a list of motorcycle makes is not a car.** "HARLEY HONDA · YAMAHA" sent two motorcycle
  cards to the Honda line and gave them a Honda car in place of their motorcycle. Kinds come before
  makes.
- **The right make can still be the wrong car.** Once BMW was read, the first BMW in the catalogue
  was a 1970s 3.0 CSL, and the first Silverado a 1981 one. A make's picture is now a model the words
  name, built since 2010; a year range with no end that began in 1991 is not "since 2010".
- **A check reads what an ad can draw, not one draw.** A look is the same recipe on another seed, and
  a pool hands out its pictures by seed, so the check holds the whole pool to the words, unless the
  words leave the list open ("and more").
- **Fixing one card renames its neighbours.** Library names are numbered within a line, so the BMW
  ad leaving the car line renumbered two Glass Cards; their stills were drawn again for the name.

## 2026-11-19 (later) — the car fix, the hero wall and the library redraw folded into pull request 14 (claude/ads-improvement-roadmap-7632c8)

The owner's word ("Yes, send them", then "Push it" in the census session): claude/xenodochial-
mccarthy-7bea6d at c5213e62 is merged here. It had merged this branch at 815ebea2 first, so the
code met no clash. It brings the car fix (every ad shows the make its words name;
`scripts/make_match_check.mjs` holds it, for phones, consoles and computers too), the hero wall
branch (claude/zealous-dewdney-386bf8 at 98eeb651: 18 picks, the twin pairs out of the draw, a
brighter share, gradients that turn hue, the VR ads off photographs), the library redrawn in
those colours, and the census's landing redesign.

One number moved: the census called its landing rule 158, which is pull request 15's landing
rule, claimed first (2908f8e7); 159 to 161 are taken on other branches. Here it is 162, and the
census's own citations follow.

Open, and the owner's: two sessions have redesigned the landing, the census (162, here) and the
SEO session (158, pull request 15). Pull request 15 now meets this branch in `index.html`,
`assets/hero/index.json` and the notes, and which landing leads is the owner's call.

## 2026-11-19 — the WeBuy.AD iPhone app (claude/webuy-ad-new-site-url-f0be40)

Asked: the WeBuy.AD app, like the iPhones LA app, ASAP, a usable SaaS; how the
plans and checkout work; whether anything sends ads to reselling.us.

Done: the iPhones LA shell around webuy.ad (`ios/`), Delete account, Safari
payments in the app, the landing's pricing buttons (dead on a fresh visit).

Found:
  - A deferred binder takes its passengers with it: moving bindEasyUI() out of
    boot for speed (2026-09-04) unbound four pricing buttons for ten weeks.
    Click the buttons on a fresh load after any change to boot.
  - In WKWebView, `<a download>` on a blob does nothing until the shell turns
    it into a WKDownload; the share sheet then gives Save Image for free.
  - window.open after an await is a popup without a user's tap and is
    dropped; navigate the main frame instead and let the shell route it.
  - Typing into the simulator is unreliable while a keyboard moves the page;
    a Debug-only "run this script on the first page" hook (stripped from
    Release, and release.sh checks) makes a flow testable without a real
    account.

RESUME HERE:
  0. OPEN-ITEMS §BQ: the web part live, then App Store Connect and the upload.

## 2026-11-19 (night) — main (the iPhone app, the pricing buttons) merged into pull request 14 (claude/ads-improvement-roadmap-7632c8)

Auto-fix: main took two commits (the landing's pricing buttons on a fresh visit; WeBuy.AD for
iPhone, Delete account, payment in Safari). The code merged on its own; only the notes met. Main
named its open items BF, which this branch gave the Type Lab, and BK to BP are taken on other
branches, so they are BQ here, with a line saying so.

## 2026-11-18 — the full ad's layout and the video looks, on rule 154's branch (DESIGN-LAW 158; claude/full-ad-looks-layout)

Asked: compare PR #16 with the xenodochial branch on the same ads, then "rebuild it" on top.

Done:
  - Drew the same 24 seeds on `main`, PR #16 and xenodochial, each by its own code and still, and
    measured the pictures (nearest neighbour in colour and in where the picture is busy). The two
    branches had solved different halves: colour and fill there, look and layout here.
  - Ported the layout into their `_layoutType` and the video looks into their `fullStyle`, keeping
    their sticker, fills, marks, grounds, pre-flight and recipes.

Found:
  - The pre-flight reads every small line in one ink: lines on a sign, a bubble or a band need their own.
  - A video palette's white words on a mid ground made the engine lay a heavy shade over the headline;
    the pre-flight saw it reach the edges and the dark small lines sink in it. Fix the ink at the
    source (near-black or white) and the shade is not needed.
  - The engine's automatic scrim is wider than the house's table: pass the table's value.
  - Rays and a sunburst are drawn every frame: lay them into the ground once, at rest.
  - What a style table keeps to "plain" grounds must be kept off a video look's grounds too.
  - A left-aligned headline's treatment reaches past its letters: stand the letters in by half the reach.
  - A costly shape (bubble, band) must give way before the points fall out or the headline fails the
    feed preview, not only when the product's band is short.
  - A helper hidden in a pane cannot see scroll: drive galleries that start on view in a headless page.

RESUME HERE: OPEN-ITEMS §BR. Then the owner's new styles: four LA, four beach and island, four of
hand-made, Apple-style, commercial studio and avant-garde grounds.

## 2026-11-18 — the house's own styles, and a ZIP code for Your area (DESIGN-LAW 159, 160; claude/full-ad-looks-layout)

Asked: more of our own styles ("GTA or LA", "beach and island", "colorful", "hand generated / apple
style / commercial style / avant garde"); a ZIP code with the towns nearby to pick; "mix and both?"

Done:
  - Twelve themes painted in code (style-grounds.js), three signs; 72 full ads through the pre-flight.
  - geo.js reads the studio's own ZIP and place data; the towns chips; the language row renamed.

Found:
  - "GTA style" is a setting, not a property: draw LA's light and streets, never a game's logo,
    lettering, characters or screens (rule 159). The same for "Apple style".
  - A ground's colour can be read as a mark by the pre-flight's edge check: the engine's shade over a
    bright stripe at the frame's edge. Lay a video look's shade into its ground.
  - Leaves at the sides of a frame run behind its small lines: corners only.
  - Screen-blend colour fields on a dark ground, or they go muddy.
  - The studio's own town scoring puts the big city first (Long Beach got LOS ANGELES and ANAHEIM);
    for a buyer's towns line, the neighbours first.
  - A check that cycles through a list (vibes) samples other looks when the list grows: a failure it
    then shows may be older than the change. Run the same look on the untouched code before fixing.
  - A video look's small line may repeat its call to action: check the words against each other.

RESUME HERE: OPEN-ITEMS §BS. The owner's eye on the twelve; then PR #14, the xenodochial branch and
this branch land in that order.

## 2026-11-19 (night) — Sign in with Apple and Google (DESIGN-LAW 168; claude/sign-in-apple-google)

Asked: "apple and google sign in ?", on the video maker's dialog. Found: Google's sign-in was
already built (2026-10, `/auth/google` through Google's tokeninfo, the studio's button) but
switched off for want of `GOOGLE_CLIENT_ID`, and only on the studio's dialog; Apple's did not
exist; the video maker's dialog (`account.js`) had neither.

Done: Apple on the server (`netlify/lib/appleid.mjs`: Apple has no tokeninfo, so its JWT is
checked against its published keys, and its rotated keys are fetched again once); both buttons
in one place (`account.js`), used by both dialogs; the CSP; the privacy policy; the owner's steps
(`docs/SIGN-IN-SETUP.md`).

Found on the way: Apple's button must be Apple's own, so its script draws it into
`#appleid-signin` and the result comes back as a document event. Two dialogs never share a page
(on the studio `account.js` hands over to `app.js`), so one element and one listener do. Inside the
iPhone app neither shows: Google answers "disallowed_useragent" in an app's web view, and offering
Google there obliges Apple too.

Checked: `appleid_check` 16 of 16, `social_signin_check` 20 of 20; `watermark_check` and
`full_ad_studio_check` pass; `billing_check` 172 of 173, the same fabric.js failure as before.

RESUME HERE: the owner's two IDs (§BV 1), then Sign in with Apple in the iPhone app (§BV 3).

## 2026-11-21 — photographs under the words, the area's own city, the lines' own grounds (DESIGN-LAW 161; claude/full-ad-looks-layout)

Asked: "Where are the background images? None of these have background images", patterns, a photo
with a pattern, a supporting tint; city photographs by metro; "Gaming is lacking in image variety as
well as cards. Pokémon cards and sports cards are extremely lacking". Approved: downloads of free
licence only, the top 20 metros, cards painted.

Done:
  - Photo share .24 to .4 (.55 in a metro the library holds); five treatments (grade, tint, duotone,
    wash, pattern); twelve painted grounds for cards, gaming, coins and cars.
  - 116 public domain and CC0 photographs in assets/bg-free (105 of the metros), each read by eye;
    metros.js matches a ZIP or towns to a metro; the maker's Background panel.

Found:
  - The house grade (the pair's ground at .3 to .6 over the whole picture, plus a vignette) is what
    made the photographs disappear: on most pairs a photo read as a flat colour. The shade the engine
    lays behind each block of words already keeps them reading, so the other treatments keep a
    fraction of the grade (tint .5, duotone .22, wash .3, pattern .72) and the pre-flight still passes.
  - Tone-on-tone marks at the general patterns' step (.095) vanish when the marks are thin outlines
    of things (slabs, cards): the lines' own grounds need a wider step (.12 to .15).
  - Commons search terms bring people more than places: about half of what came back was turned down
    (podiums, crowds, cosplay, sculptures, postcards, the twin towers, a crash site). Read every
    candidate; filters on the title and the licence's restrictions catch only some.
  - Landmarks can be trademarks (the Hollywood Sign, the Space Needle, the Empire State Building, the
    Transamerica Pyramid): keep them out where the photograph is about the building.
  - Free photographs of trading cards are old tobacco cards, or people playing; the shop's own
    photographs are the way to real card backgrounds.
  - Most night skylines fall under the house's dark-ground limits (L .14, 35% near black): 31 of them.
  - A town's name alone is ambiguous (Pasadena is in Texas too, and bigger): vote over all the towns
    in the area, each by where its namesakes' people live.

RESUME HERE: OPEN-ITEMS §BT. The owner's eye on the gallery; card photographs from the shop.

## 2026-11-22 — four more kinds of ground, and the card lines' own pictures (DESIGN-LAW 163; claude/full-ad-looks-layout)

Asked: device or brand imagery, abstract backgrounds, space, "what else would we use?", a list of
what gives variety and makes good design; then "Yes, build them" (device, abstract, brand in type,
colour and shape); and "why arent there new card assets like we talked about".

Done:
  - Twenty painted grounds in four families (motion/full-families.js); the shares now spread the
    draw over nine kinds, a photograph still the commonest at .3.
  - Twenty card pictures painted in a headless browser with the studio's fonts; Pokémon 2 to 11
    pictures, sports 8 to 19.

Found:
  - "Paint generic cards" was heard as card grounds on 2026-11-21, and only grounds were made; the
    owner meant the pictures in front. A request about a line's variety means its product pictures
    first, its grounds second.
  - "Device imagery" as library photographs of devices would break rule 160 (a photograph of goods
    must be the ad's own make and model). Painting the ad's own product picture as the ground
    always matches.
  - A square ad leaves little ground showing: a trail of small product echoes lay under the
    product and its sticker and showed nothing. A ground's feature has to live where words are
    not: the frame's edges, or larger than the frame.
  - A sample sheet at 4:5 read as "the ads changed shape": the owner's ads are mainly 1:1, so
    sheets lead with square.
  - A ground feature much darker than a light ground (a grey laptop close-up on white) turns the
    shade behind each block of words into visible boxes, and where a box meets the frame the
    pre-flight stops it (full_style_check, laptop 2241). Keep painted features within a step of the
    ground's own tone, and fade them out before the edges.
  - Word tapes drawn across the whole frame ran under the headline; a corner tape runs at 45 degrees
    across the corner, not along the diagonal.

Later the same day (DESIGN-LAW 164; OPEN-ITEMS BW 5 to 9):
  - Selling points drawn by the seed: two to four, from each line's own promises and any buyer's,
    each said several ways, the money or the quote always in the first two.
  - The iPhone mix by the owner's word, not by release date alone: the 17 Pro Max pushed, the 16
    Pro Max (the shop's best seller) close behind, the colourful base and Plus models a third.
  - Watch Ultra 4 and Series 12 from the owner's site; no ad-ready free picture of 2026 Samsung or
    Pixel phones exists on Commons.

Found:
  - "2026 / 2027 adjacent" read alone pushed the older phones nearly out; the owner then said the
    16 Pro Max is the best seller and the colourful base models are wanted too. Weights are a
    marketing decision: ask which models sell, not only which are new.
  - The sample sheet's renderer pinned two iPhone 16 Pros on every iPhone ad, and the owner read
    it as the engine's choice. A sheet must draw what the engine draws.
  - A layout that keeps "the first n" where items do not fit drops the wrong ones; drop the longest.
  - The owner's site serves its device art at 640 x 640, the same renders the studio already
    holds; the larger files came as the owner's own upload.

RESUME HERE: OPEN-ITEMS §BW 5 to 9. Device pictures for 2026 Samsung and Pixel; a Spanish points pool.

## 2026-11-22 — the vibrant pairs adopted, the approved wall pinned (claude/zealous-dewdney-386bf8)

Asked: the owner approved the hero wall ("Approve the wall") and adopted the thirteen proposed
colour schemes ("Adopt all 13").

Changed:
  - Ten new schemes are rows of app.js `COLOR_THEMES`. Black & Pink, Black & Lime and Black &
    Cyan are brighter, under the same names.
  - `build_house_colours.mjs` gives a plate black words where neither the ground's colour nor white
    reads.
  - The wall's eighteen picks are pinned to their approved pairs (`assets/hero-picks.json` `pins`).
    `build_hero_stills.mjs` keeps their approved stills, `app.js` opens them in their pins, and
    `hero_wall_check.mjs` holds them to it.
  - Every recipe still and full-size rebuilt ad drawn again: the stills are now 133 dark (was 183),
    309 vivid (was 242); 175 of 665 draw a new scheme.

Learned:
  - New pairs move every seed's draw, so an approved wall recolours unless its picks are pinned.
  - The full ad's floors are not the photo ads' law. `theme_law` asks a money word to stand 1.7:1 off
    the words and 4.5:1 on the ground, and to read for colour-blind readers. White words with a
    yellow or lime money word cannot do both, and red on mint fails a red-green reader. Six of the
    thirteen moved the least that passes. Solve against the law's own formulas, holding the vivid
    colour and moving the ground, or the yellow fades to cream.
  - The business cards read `black_pink`, `black_lime` and `black_cyan` by key: brighten a pair,
    never rename it.

## 2026-11-23 — a ZIP code in Your area lands at once (claude/area-zip-lands-now, off pull request 18)

Asked: audit the typing-pause fix of 2026-11-18 (on `main` since pull request 14) and validate it
again; then, for what the audit found, a fix on a branch off pull request 18.

Found:
  - On `main` the fix is whole. Every word field still goes through `debounce`; nothing newer fills
    the boxes outside `syncWords`; every whole new look comes after a step or through `putLook`.
    typing_pause_check 39 of 39, quick_ad_check 47, buylist_check 20, full_ad_check all clear, and
    every page loads with no page error (the one violation is phonegfx-studio.html's old inline
    script, as on 2026-11-18).
  - Pull request 18 (a ZIP code for Your area, rule 160) made the area's handler wait for the
    town's lookup before anything landed, and the first lookup loads 1.6 MB (assets/geo/). Inside
    that wait the 2026-11-18 fault was back, for the area: ↻ Another headline or New look put the
    old area in the box, the lookup took that for typing on, and the ZIP was dropped without a
    word; Download photo began at once and went out with the old area. With the lookup slowed to a
    phone's pace, the new cases 11 to 13 failed 8 lines on the pull request's head (edf48084).
  - typing_pause_check passed on pull request 18: its cases typed a city. A check covers the
    inputs it types; a new kind of input (a ZIP) needs its own case, written with it.
  - Autofill makes it the likely path, not a rare one: the field asks for `postal-code`, so a
    browser fills a ZIP there with the number, the cursor in another box, on the first (slow) lookup.
  - quick_ad_check failed 2 of 47 in one of four runs here. With Math.random seeded alike in both
    trees, pull request 18's head and this branch gave the same lead models and the same results
    for six seeds, two failing on both: the second wholesale quick ad leads with another model, so
    the price kept for the first does not follow it. Pull request 18's own, not this change's; an
    A/B with the randomness pinned answers "is it mine?" where reruns only make it likelier.

Done (motion/app.js):
  - The area lands as typed when its pause ends, a ZIP too (`setArea`), and the city in the words
    follows it, as before. A ZIP is then looked up: once its town is found it is the area and what
    the box says, unless the area has moved on meanwhile. While the first lookup runs, the words
    and the ad name the ZIP (metroOf already reads one for the background).
  - The lookup's "typed on since" reads the saved area as well as the box, so a refill no longer
    cancels it.
  - Every download and save (`download`, `downloadJpg`, `saveLook` and a gallery look's star,
    `quickAd`, `downloadBuyList`) waits for a ZIP still being looked up (`areaPlaced`): the file
    names the town the ad shows.
  - A ZIP the data does not know now stays the area, so the box and the ad agree and the toast
    still asks for the city; before, the ad kept the old area under a box that said the ZIP. The
    owner's call if that should go back.

Checked: typing_pause_check (15 cases, 59 lines) all passed; cases 11 to 13 failed 8 lines on
edf48084 before the fix. The browser pane: 92101 autofilled, ↻ pressed at once, ended San Diego,
92101, the number kept, the towns nearby shown. quick_ad_check as above; buylist_check all passed;
full_ad_check all clear; every page loaded with no page error.

Not on `main` and not on pull request 18's branch: this branch is cut from its head (edf48084) and
goes onto it as a fast-forward while it has not moved. Merging is the owner's call.

RESUME HERE: the owner's word to fold this into pull request 18 (or the session that owns it), and
pull request 18's quick_ad_check seeds 23 and 37 (the wholesale lot's lead model) for that session.

## 2026-11-23 (later) — `main` takes pull requests 20, 21 and 18, with the ZIP fix (claude/merge-20-21-18)

Asked: "aren't we on pr 21? what happens when we're pushing old stuff and new stuff at the same
time?", "merge??", then "Clean ones to main".

Found, by merging every open pull request onto `main` in a scratch checkout before touching it:
  - Six pull requests were open at once, from six sessions, and four aimed at branches that are
    no longer the product: 15 and 18 at pull request 14's branch (merged 2026-11-21), 17 and 19
    at 15's. Merged on GitHub as they stood, they would have landed there and never reached the site.
  - 20 merged clean; 21 and 18 collided only where each appends (the log, the rules, the open
    items). 15, and 17 and 19 on top of it, conflict with today's `main` in ten files (app.js,
    index.html, _headers, netlify.toml, privacy.html, terms.html, sitemap.xml and three docs): old
    lines against newer ones, where taking the old side would quietly undo `main`'s newer work.
  - Rule numbers 158, 159, 161 and 163 each name two different rules, one on 15, 17 and 19's line
    and one on 18. 18 lands first, so its numbers stand; 15's line renumbers when it lands.
  - Open item BU was `main`'s business cards and also 18's "four more kinds of ground": 18's is BW
    here, with a line saying so, and its log's two references to it follow.
  - A resolve script refused a log hunk (its first side opened mid-entry), a chained commit ran
    anyway, and a conflict marker was committed. A scan of the tree for markers caught it before
    anything was pushed, and the merge commit was amended. Scan for markers after every hand
    resolution, and never chain a commit after a step that can fail.

Done: `main` + 20 + 21 + 18 + the ZIP fix (claude/area-zip-lands-now), one merge commit each, in
that order; the appended logs, rules and open items kept from both sides, in date, number and
letter order.

Checked on the merged tree: typing_pause_check 15 cases (59 lines) passed; quick_ad_check 47 of 47
twice; buylist_check 20 passed; full_ad_check all clear; appleid_check 16, social_signin_check 20,
watermark_check 48, all clear; hero_wall_check holds; every page loaded with no page error (the one
violation, phonegfx-studio.html's old inline script, as on `main` before).

Not done: pull requests 15, 17 and 19. They need 15's conflict resolved against this `main` (ten
files), their rules 158, 159, 161 and 163 renumbered (165 is theirs; 169 on are free), and 17 and
19 aimed at `main`.

RESUME HERE: pull request 15 against this `main`, then 17 and 19.
## 2026-11-23 — WeBuy.AD everywhere; the old domains dropped (claude/domain-saas-f5840a)

Asked: connect the domains through Namecheap and set up every SaaS part, with the owner present;
then "drop old branding" and "Anything that was previously referred to as the old name needs to
be switched over to the new name".

Done: OPEN-ITEMS §BX. buyback.ad was never registered (skipped); three dead domains off the old
project; support@ and hello@webuy.ad forward; the name is WeBuy.AD in every current file.

Found:
  - A brief can describe a domain as "attached, no DNS" for months when it was never bought. Ask
    the registry (`dig +norecurse <name> NS @<the TLD's server>`, `whois -h whois.nic.ad`) before
    planning DNS for it.
  - Four days passed between the task and the owner's sign-in; another session had launched
    webuy.ad meanwhile, and a third made the same contact change an hour before the merge. Fetch
    `main` before every step that writes, not only at the start.
  - The built-in browser lost both sign-ins whenever the app closed its pane; the owner's Chrome
    kept them. A Netlify session in one browser is one login: the second team meant signing out of
    the first.
  - Generic "buyback ad" is the product's category, not the old name: a rename must match
    BUYBACK.AD and Graphics Studio, never the phrase.
  - CSS_FALLBACK was stale on `main`; any styles.css edit (comments too) means
    `node scripts/sync_css_fallback.mjs`, and again after merging `main`.

Later the same day: Search Console verified, Google sign-in live, billing live on the shared
iPhones.LA Stripe account, Cloudflare Web Analytics live (§BX's table).
  - A shared Stripe account sends its other sales to this webhook. An iPhones.LA subscription
    bought with a WeBuy.AD customer's email read as Free and would have ended a paid plan: the
    handler now acts only on the site's own plans and packs.
  - Screen reads carry secrets: `find` returned a copy button's label holding Google's client
    secret, and a screenshot showed Stripe's one-time key. On a page that shows a secret, read with
    a filtered script or not at all, and let the owner copy it.
  - Stripe can make a second standard secret key per account, named, so a site gets its own key
    and the account's main key is never rolled under another business.

RESUME HERE:
  0. OPEN-ITEMS §BX, Open 2 and 6: iPhones LA to accept webuy.ad, then the old project's
     redirect; the two secrets the session saw, rolled.

## 2026-11-23 (night) — the sign-in buttons in the window's own look (DESIGN-LAW 168; claude/google-button-blend)

Asked: "Yes, ship it", to a fix for the white box around Google's button on webuy.ad, then "blend
with app ui". Found: Google sign-in is on live (`GOOGLE_CLIENT_ID` set; Apple still off), and pull
request 20 had already merged. Google's button is Google's page in a frame. The page is
`color-scheme: dark` and the frame's page is light, so Chrome paints an opaque backdrop behind the
frame: the white box. `color-scheme: light` on the frame's holder removes it (tried on the live
page), but what is left is still Google's black pill, 300px on a 367px form, in Google's type, and
nothing outside the frame restyles it. Blending meant the site's own buttons.

Done: both buttons drawn by `account.js`, dressed as each window (the studio's fields' surface, edge,
type and focus ring; `account.js`'s own buttons' edge and type), the form's full width, with each
company's logo and words. Google's popup through its token client, Apple's through
`AppleID.auth.signIn()`. The token client hands back an access token, not an ID token, so
`netlify/lib/googleid.mjs` asks tokeninfo whom it was issued to: only this site's client ID, or a
token another site got for the same person would sign them in here. It still takes an ID token
from a page opened before. The account dialog's Create / Sign in switch had no visible track or
chosen side on a dark page (a light-theme tint on a navy window); it uses the window's own colours now.

Checked: `googleid_check` 17 of 17, `appleid_check` 16 of 16, `social_signin_check` 34 of 34 (new:
each button against its window's field and button, Google's failures and blocked popup, the switch on
a dark page); `billing_check` 176 of 177, the same fabric.js failure as before.

RESUME HERE: the owner presses "Continue with Google" once on webuy.ad (§BV 4; automation can't open
the popup), then Apple's Services ID (§BV 1).

## 2026-11-23 — the four left open (DESIGN-LAW 170; OPEN-ITEMS BZ)

The owner: "CAN WE FIX ALL 4" (2026 Samsung and Pixel pictures, Spanish points, the first-guess
weights, the credited Charizard).
  - The real Charizard retired everywhere: the cut-out, and the two ground photographs it came from,
    which 66 site designs stood on. Painted display scenes took the photographs' place under new
    names; 94 site designs re-rendered.
  - Seventeen 2026 Galaxy and Pixel pictures painted in code and weighed first in their pools.
  - Spanish selling points, badges and small lines in Spanish.
  - The gallery's Tune the mix panel keeps the owner's More / Less / Same / Never for every share.

Found:
  - A licence problem is never one picture: the Charizard cut-out was cut from a photograph that two
    grounds, 66 site designs, the offer cards and the AI picker all used. Grep for the source too.
  - Port 8899 belonged to another session's server, serving another worktree: a re-render through it
    drew the old code. Check which folder a port serves (lsof on its cwd) before trusting it.
  - puppeteer-core is not installed in worktrees; a small stand-in over Playwright (scratchpad, linked
    into the ignored node_modules) ran rethumb_showcase.mjs unchanged.
  - Almost 400 other cut-outs (nearly every car) are CC BY or CC BY-SA: the same credit question, open.

RESUME HERE: OPEN-ITEMS §BZ 1 (read the owner's choices from the gallery and set the shares), then 2.

## 2026-11-23 — card copy, Spanish headlines, the goods, the grounds (DESIGN-LAW 171; OPEN-ITEMS CA)

Asked: push to PR 18 (already merged: `main` merged in here instead, 24 commits, three documents by hand); then the
owner's review of the gallery: card ads "screaming scalper", the painted cards, road and tread, the product looks, the
turned phones; "audit extensively".
  - Five read-only audits in parallel (collectible pictures, other pictures, grounds and looks, words, image rights)
    before changing anything; each found something the eye on one ad would not.

Found:
  - The bar on pictures had a side door: pools were filtered, the offer family's sets were not, and an empty pool falls
    back to the first set. Filter every path a picture takes, not the one you are looking at.
  - The word-overlap filter (first five letters) hid the good card points under a CARDS headline and left the worst.
    Run the real draw over thousands of seeds before judging a list by reading it.
  - A tone-on-tone ground of thin lines disappears once thinned behind the product and shaded behind the words; solid
    shapes with cut details survive. A wider tone step does little: the tone helper clamps it for contrast.
  - A new ban on the one list catches every list it reads, the owner's own shop's included: scope it, ask, do not
    rewrite someone's live ads to pass a check.
  - A sticker breaks on spaces: its longest word, not its length, sets its size.

RESUME HERE: OPEN-ITEMS §CA 1 (the owner's decision on real card pictures), 5 (motion), then §BZ 1.
## 2026-11-23 (late night) — a picture that does not arrive is never shown broken (DESIGN-LAW 169; claude/wall-tiles-never-broken)

Asked, with a screenshot of the wall: "Can you fix this so our final product doesn't have this
issue". Six tiles showed the browser's broken-picture mark and their alt text.

Found: the screenshot was this session's own preview tab, left open in the browser pane after its
server was stopped. The wall asks for its late pictures only once it is in, and it comes in on an
animation frame; a hidden tab gets none, so the asking waited until the owner looked, by which
time the server was gone. The live site was whole (36 of 36, two widths). So the fault he saw was
mine to cause, and the product's to survive: nothing stood between a failed picture and the
browser's mark.

Done: `pictureWatch` and `scWallWatch` in `app.js`, the watch on the library's cards, a fade in
`landing.css`, and `scripts/wall_pictures_check.mjs`.

Found on the way: the first draft hid wall pictures with a stylesheet rule and showed them with a
class from the script. A visitor with a cached `app.js` and a fresh `landing.css` would have had an
invisible wall. Hiding and showing moved onto the picture itself. And two library cards can share a
name in different colours, so the check finds a card by its picture.

Checked: `wall_pictures_check` 22 of 22, three runs (12 of the 22 fail on the code before);
`hero_wall_check` passes; `social_signin_check` 33 of 33 (the entry above says 34: a miscount, it
has 33 cases); `billing_check` 179 of 180, the same fabric.js failure as before. `landing_check` not
run (no `puppeteer-core` here). `full_ad_studio_check` 29 of 30: "earbuds landscape" runs to the
edge, on `main` too with this change taken out, so it came with the full ad's own work.

The check's own first draft dropped pictures "for six seconds" by the clock; on a busy machine the
page took longer than that to come in and the pictures were let through before it looked. It now
drops them until it says otherwise.

RESUME HERE: the owner's OK to merge; then §BY 1 and 2 if he wants the rest of the site watched too.

  0. OPEN-ITEMS §BX, Open 1 and 2: this branch onto `main` with the owner's OK; iPhones LA to
     accept webuy.ad, then the old project's redirect.

## 2026-11-24 — the newest designs on the site; the text banner as iOS 27 draws it; the video maker as a design tool (claude/site-newest-designs, local)

Asked (the owner, after pull request 15's landing was turned down): "audit and push the newest designs",
"still don't see the latest design ads... we make site changes and then ad changes but only the newest
site changes ever reflect", sample numbers on the ads ("Why do we have to put the 999?"), the hero's text
"1:1 to ios notification and app icon/ styling" ("a little too opaque or dark?"). Then, of the video
maker: "Panning across a video and zooming in and losing quality is not how we're gonna gain clients",
"this giant watermark... could be a little less frequent", "a button that says view in marketplace feed",
"generate title generate description should be a feature for pro users for the higher Tier", "It's a
graphic design tool. We need to make it resemble that", "where is the asset library?", "it doesn't help
you make the ads generated in the hero".

Done (nothing pushed; the owner approves before `main`):
  - Stills follow the engine (scripts/engine_stamp.mjs): the library's 665 and the wall's 18 drawn again,
    each on a 555-01xx sample number; the builders name the four ground families of 2026-11-22.
  - Easy Mode's full ad passes the area to the engine (full-ad-studio.js areaNow): city photographs, and
    no Golden Gate behind a Long Beach ad.
  - The landing: the banner measured off the iOS 27 simulator (386 x 79 pt, 15 pt semibold over 15 pt,
    the Messages icon drawn from its measured geometry, light glass fitted to 8 of 255 over the same
    frame of the wall, the arrival out of the island at 60 fps); format-detection off (Safari made the
    555s call links); the library leads with photograph, gradient and pattern grounds; a wall proposal
    (four swaps, hero_wall_check holds).
  - The video maker: templates first (the home page's 18 ads), a toolbar, six numbered steps beside the
    ad (Look, Words, Style, Media, Listing, Check), its sizes under it, one Download menu, the attention
    check off the page, Quick ad as Listing (written for you on Pro and Business), View in Marketplace
    feed, every camera still (no pan or zoom), the watermark about 2.4 times sparser.

Found:
  - A still goes stale when the engine that draws it moves, not only its recipe: stamp the engine.
  - The engine's camera moves (and four openings) drew the finished frame as one picture and scaled it
    up, 2% to 110%: soft words and phones. Lay out and draw at 1:1.
  - pages.css caps every `main` without `.wide` at 760 px: a workspace page needs the class.
  - `xcrun simctl push <udid> com.apple.MobileSMS msg.apns` draws a real Messages banner about 7 s
    later, and `simctl io recordVideo` catches it at 60 fps: the reference for anything that imitates
    iOS, measured, not remembered. A Playwright harness over the same frame fits a CSS glass to it.
  - The disk filled twice (ENOSPC) while simulators were up: they and swap take gigabytes; the stills
    take 15 MB.
  - Checks: quick_ad_check and buylist_check pass; watermark_check all clear; full_ad_studio_check fails only the
    earbuds-landscape edge it failed before this branch; build_recipe_stills and build_hero_stills --check pass, the
    still-camera redraw byte for byte the same. typing_pause_check passes at a load average of 15; at 100 to 650
    (other sessions' browsers and simulators) its timed presses could not be staged. Two things of this branch it
    caught: the checks' layout had the looks first and in view, drawing two dozen while it typed (last now), and
    Back's label split off for the phones took the press from the button (pointer-events: none on it).
  - The earbuds full ad at 16:9 "ran to the edge" in full_ad_studio_check since the ground families of 2026-11-23:
    nothing did. The headline's shade (scrimC) is drawn over the ground every frame, and the pre-flight read what
    is drawn against the bare ground, so the shade's soft edge over a frosted-glass outline read as a mark. A shade
    is the ground's: measure against the ground under it, as engine.js's guards do (fixed in fullPreflight). Not the
    small lines' layers (groundEven) too: on a photograph they are not drawn as kept, and adding them made 18
    full_ad_check cases read the ground lighter than the picture. A baseline is checked against the frame, pixel
    by pixel, before it is trusted.
  - "Self condensing but legible at all level": three pages at eleven widths, 320 to 1920 (no sideways scroll,
    nothing off the screen, no words under 12 px). The landing's bar ran its buttons off the edge from 1010 to
    1440; its gaps close with the window now and its links give way least needed first.

RESUME HERE:
  1. The owner's look at the landing preview and the maker, then this branch onto `main` (a push deploys).
  2. The logo: the owner liked D (the tag, lowercase "webuy.ad"); tools/brand/logo-d-2026-11-23.html shows it in
     three cases with the app icon carrying the word under the tag. Waiting on the pick.
  3. Open: the engine's photo pools still draw assets/bg-web (CC BY/BY-SA, ruled out 2026-11-21) and
     Golden Gate wallpapers wherever no metro is known; two LA photographs are of Griffith Observatory and
     one of the Santa Monica pier sign; "Pasadena" alone resolves to Houston (metros.js); the studio's
     template default number is still (562) 999-4994.

## 2026-11-24 — the library's pictures, clear until loaded (DESIGN-LAW 169; claude/library-pictures-clear)

Pull request 23 went live, and `wall_pictures_check` was run against webuy.ad itself. The wall
passed every case. The library failed one: a picture made to fail was caught in sight, for the
moment between the request failing and the error event reaching `pictureWatch`. Locally the gap
never showed; the live page is busier, and the sampler's timer ran inside it. The wall had no such
gap because its pictures are clear until they load. The library's now are too (`scCard`), which
also keeps Firefox from writing alt text into a card still loading.

Checked: 23 of 23, five runs, on webuy.ad with the new `app.js` served in its place (page.route),
so the test met the live site's own timing. The new case: every library picture that has loaded is
seen (16 of 16).

Lesson: run a new check against the live site after it ships, not only the local server. The race
it found exists only at the live site's pace.

## 2026-11-18 and -19 — the video ads sound like a trailer, not a game (DESIGN-LAW 174; claude/video-music-sfx-audit-3691d1)

Asked: audit the music and sound effects ("like I'm playing mario kart ...
I need like trailer commercial professional"); then the shuffle's odds; then
"1-3 best suggestion works" (a trailer's sounds, the jazz out, the number
sound evened); heard: "Sounds right"; then the weirder instruments and
openers out, the most popular kept, more tunes and chimes, other genres than
lo-fi, layers that play over each other (asked: in one key; original hooks);
heard again: "Sounds right".

Done: stand-ins for every game sound, the jazz and most lo-fi; the menus
trimmed; the braam, two number sounds on a low hit, a trailer's bed; four
chimes and an End chime menu; eight original hooks matched to their bed's
mode; 23 genres in the shuffle; over a recording, its key. 98.8% of shuffles
played a game-like sound; 4.9% do now, all confetti looks (rule 129).

Found:
  - Zeroing an option's weight reshuffles its whole axis: the hit moved on
    71% of looks though 36% had a cartoon hit. Handing a removed option's
    share to its neighbours keeps the draw but skews the balance (the bill
    counter rose to 40%). A stand-in drawn on a stream of its own keeps both.
  - The game feel was mostly the effects, not the music: rising bells (the
    shine, the end card, the number) on most looks, before any tune.
  - A trailer bed balanced on studio terms is a sub bed on a phone: the
    first cut had 3.5 dB more under 120 Hz and 3.7 dB less in the mids than
    the house groove. Measure the bands against a bed already approved.
  - A second low hit on the number at the headline's level reads as two
    headlines: measured -11.5 against -9.5, set 4 to 6 dB under.
  - Two of eight first-draft hooks began as famous tunes ("Happy Birthday",
    "Mary Had a Little Lamb"): check every new melody's opening contour
    against the famous ones before it ships.
  - A key reader that is right on real recordings (six of six known) is
    wrong on the maker's own beds over short windows (9 of 24): its job is
    the recordings; the maker's own key is known, never read.
  - Drums locked to a recording's measured tempo drift within seconds: a
    tempo is an estimate, a live performance moves. Layer what cannot drift.
  - Rule numbers and open-item letters are claimed on other branches before
    they reach `main`: grep every branch and worktree, then again before the
    commit (138 to 153 were taken while this was written, and open items to BN; so was port 8899,
    by another session's server, and 8901, by CapCut).

Checked: in the browser pane, 1000 shuffles and 300 full ads with no game
or retired sound and no jazz; 23 genres; the shine adding 1.8e-7; 30
shuffled soundtracks, eight trailer beds, six trailer looks with every chime
and hook, hooks over six genres, four recordings with chimes in their key,
six full ads and every sound by hand at -16 LUFS (within 0.27) with peaks at
or under -1 dBFS; the levels and bands above; the maker loading with no
error and showing only the kept sounds; audience_check. Not run:
motion_music_check and motion_sound_check (no puppeteer-core here),
full_ad_check (no playwright).

## 2026-11-24 — a moving scene under the full ad's words (DESIGN-LAW 175; claude/video-music-sfx-audit-3691d1)

The owner wanted backgrounds that move, cheaply, as a library. A test batch on fal
chose the model (Hailuo 02 Standard, on a scene drawn first); "Yes, build it" built
six clips into the full ad as photographs that play, read at every moment, played in
the preview and sought frame by frame in the export. `main` was merged in first (149
commits behind), and this branch's sound rule renumbered twice (154, then 174).

Learned:
  - A browser seek is exact and cheap on a clip encoded for it (a key frame every
    half second, no B-frames): 5 ms a frame, the same pixels in any order. No
    demuxer and no decoder of our own were needed for a frame-accurate export.
  - A small sheet of a clip reads kinder than its frames: a bright speck under a
    line is softened (5.50:1 on the sheet, 4.40:1 on the frame), and larger tiles
    barely helped (5.33:1). Measure the gap and hold the sheet to it; do not assume
    a bigger sample fixes it.
  - A share of the seeds that fit is not a share of ads. 12% of fitting seeds was
    1.7% of ads once light words and rule 139 had their say. Count the ads.
  - A template's colours count as picked. A choice that overrides them (a scene made
    for light words over dark-word colours) says so in a toast.
  - Judging a moving ground on its first frame is not judging it: the gold bars'
    headline read 2.1:1 when the flare passed, 10.5:1 once every moment was read.
  - On this Mac: no `timeout` command; ffmpeg in a `while read` loop eats the loop's
    input (`-nostdin`); `read` at a last line without a newline fails under `set -e`.
    Four browser checks at once made `full_ad_check` fail once on timing (its note
    read at 1.5 s); alone it passed, as on `main`.
  - Rule numbers: 170 to 173 were taken on three unmerged branches while this was
    written. Grep every branch and worktree right before writing one.

Checked: `clip_grounds_check` (all clear), `full_ad_check`, `quick_ad_check`,
`buylist_check`, `motion_music_check` (seven of seven); in the browser pane, the
preview on the neon street under a template's ad, and a frame of the exported MP4.

Then, at the owner's word ("Yes, put it live"), `main` merged in again and put on
`main`. The merge's pre-flight change showed a gap: the maker's pre-flight panel reads
the preview's own ad, whose clip is playing by then, against its first frame. Lesson:
a check that reads "the still" must draw the still, not whatever a live source shows.

RESUME HERE: the owner looks at a moving scene in the maker (§CB 1); then more clips
(§CB 4), Any look (§CB 2), stories and wide frames (§CB 3).

## 2026-11-24 — the ads sell (DESIGN-LAW 181; OPEN-ITEMS CI; claude/bold-sales-pitches)

Asked: the owner, of the ads: "all I see is honest or local buyer not top buyer or highest paying. We need more sales
ways to pitch yourself."
  - One question before changing lists a rule had set: how hard to sell (bold with no proof; bold with HIGHEST and #1
    by default; bold with no proof claims even as picks) and when (in PR 26, or right after it). The owner: bold with
    no proof, right after.

Found:
  - The HONEST the owner saw was `main`'s own default badge (LOCAL & HONEST, HONEST BUYER • PAID TODAY): the HONEST
    ban leaves the phone lines out, and most ads are phones. Pull request 26 had already dropped both.
  - The landing's library is stills, not the engine: any change to the full ad dates all 665, and the deploy does not
    say so. A change of words is not on the site until the stills are drawn again.
  - A ban narrowed to some lines keeps one list for every generation: scope the row (`only`), never fork the list.

RESUME HERE: OPEN-ITEMS §CI 1.

## 2026-11-25 — the maker's toolbar trimmed to three (DESIGN-LAW 178; claude/video-music-sfx-audit-3691d1)

The owner found the bar busy and its colours mixed. Seven controls became three; the
kind of ad and the templates moved into step 1, and the feed view stayed only in Check.

Learned:
  - Read a toolbar by what each button is: an action on the ad, a place you are, or a
    setting. Only the first belongs in the bar; the steps already say where you are.
  - One colour, two meanings reads as noise: filled now means "do this", an outline
    "you are here".
  - A button that repeats one in a step (the feed view) is the cheapest to cut: grep
    for a second way in before keeping one.

Put on `main` at the owner's word, after pull request 26 was merged in.

RESUME HERE: the moving-scenes session reports on its own (§CB); merge it with care,
as it edits motion/app.js too.

## 2026-11-25 — a moving scene is one ad (DESIGN-LAW 179; claude/modest-maxwell-ce019b)

The owner, the day the moving grounds went live: a moving background "doesn't really mean it's a good ad"; it needs
moving elements, sound, "cohesive elements". Measured first, then each scene given a kit: its moment on a beat, its
light, its sound, its choices; the ad's arc built round it to the end card. A review page with sound went to the owner.

Learned:
  - Measure the ad without the ground to see what the ad itself does: the full ad's own layers stood still on 47 of
    52 late frames, under a clip that never stopped. The clip hid it.
  - A clip's best moment is rarely where the ad needs it: the gold flare peaked inside the headline's entrance. Start
    the clip at an offset so its moment lands on the ad's beat.
  - A hit under a new sound ducks the bed by about what the sound adds: at .2 to .3 the scene's sound changed its
    window's level by -0.5 to +1.2 dB. Measure what a sound adds (the render with it less the render without it), not
    the window's level.
  - The still is drawn at rest: every new beat (a pulse, a stamp, a light) checks `_still`, or the photo and the
    pre-flight catch it mid-move.
  - Rule numbers 177 and 178, and open items CD and CE, were taken on other branches the same day. Grep every branch,
    worktree and commit message right before writing one.

Checked: `clip_grounds_check` (all five parts), `full_ad_check`, `quick_ad_check`, `buylist_check`,
`motion_music_check`; twelve exports read back (1080 square, H.264 with AAC).

Then, at the owner's word ("Yes, put it live"), `main` (15 commits on: the trimmed toolbar, the card ads) merged in;
its toolbar took open item CF, so this one became CH. Every check passed on the merge, and it went on `main`.

RESUME HERE: the owner's notes on the scenes (§CH 1); the golden-hour city and the phone may want redrawn clips (§CH 3).

## 2026-11-25 — the pitch lines in Tune the mix (DESIGN-LAW 181; OPEN-ITEMS CI)

Asked: the owner, after the bold lines went live: add each pitch line to the gallery's Tune the mix.
  - The gallery is the "Ad Background Library" artifact; its panel saves to `tuning/choices`, and any `.opt` row the
    page has is saved by the same script, so the new rows needed no code on the page.
  - `WORD_WEIGHTS` lets the choices reach the engine; with every weight 1 it draws exactly what the even pick drew
    (4,680 ads measured before and after), and a test Never and More moved the shares as asked.

Found:
  - A point in the list is not a point on the ad: where four do not fit the longest drops, so a sample for "TOP
    DOLLAR in the points" must be read from the points drawn (`ad.perks.n`), not from `st.points`.
  - `build_recipe_stills.mjs` draws its first still two ways from the same code (r-bandKnockout-ck07-35: the same words,
    another type pair and number plate on alternate runs). Every other still is stable. A warm-up flake, not in this
    change; it shows as one changed still in any redraw.
  - The owner had already set four grounds to Less in the panel (abstract, colour and shape, painted scene, house);
    those wait for their word that the panel is done.

RESUME HERE: OPEN-ITEMS §CI 1, when the owner says the panel is done (§BZ 1 for the grounds).


## 2026-12-05 — colour that travels; famous styles as looks (DESIGN-LAW 194; OPEN-ITEMS CS; claude/color-theory-gradients-112f14)

Studied:
  OKLab/OKLCH gamut mapping (CSS Color 4's chroma reduction), interpolation routes round the hue wheel,
  relative chroma, perceptual re-spacing; APCA 0.0.98G; thin-film interference (Airy reflectance) against the
  CIE 1931 observer (Wyman, Sloan & Shirley's analytic fit); the hue shift painters use when shading; the public
  grammar of 26 art and design movements (docs/STYLE-MOVEMENTS.md).

Measured:
  - sRGB navy→orange midpoint `#854d1d` (brown); OKLCH by the clean route passes violet and rose.
  - Cusps: yellow L .97, green .87, orange .74, red .63, violet .55, blue .49 (why one-lightness rainbows are
    dull or out of gamut).
  - APCA white on `#ff7a00` Lc 55, black Lc 54 (WCAG 2.6 and 8.0).
  - 14 named gradients: 0 muddy samples, widest step .036 at 32 samples.
  - 32 movement ads (17 looks × their palettes) through fullPreflight: 32 pass.
  - Main's option lists unchanged with the looks held back: 91 vibes, 114 grounds, 124 palettes, 25 letterings.

Changed:
  motion/colour-science.js, movement-themes.js, movement-grounds.js, movement-lettering.js (new); engine.js hands
  unknown letterings to movementInk; style-grounds.js hands unknown grounds to movementGround; catalog.js merges
  the movement palettes and, once approved, the looks. scripts/movement_looks_sheet.mjs. docs/COLOR-THEORY.md,
  docs/STYLE-MOVEMENTS.md. The "Style Movements" artifact for the owner's picks.

Rejected:
  - A raw physical film for the iridescent presets: true in hue, but its grey and bronze bands read as dirt at
    ad size. Each band keeps its hue and order and is lifted to 60% of the preset's strength or more.
  - The beetle film at 560-900 nm, then 600-770: brown and khaki bands. Its second order (430 down to 325 nm,
    n 1.56) runs green, teal, blue, violet, magenta, which is what a scarab shows.
  - Chrome lettering on the pearl foil: passed the pre-flight, washed out by eye.
  - Cutting a brush's bristles out of the ground canvas (destination-out): left the ground see-through, and the
    pre-flight's edge check read the delivered picture as different from it.
  - Rules 189 to 193 and §CM to §CR were taken on main and other branches while this was built; this is rule 194 and §CS.

RESUME HERE: OPEN-ITEMS §CS 1: read the owner's picks from the Style Movements artifact and approve the Keeps.

## 2026-12-06 — audit before going live: colour and the movement looks (DESIGN-LAW 194; OPEN-ITEMS CS)

Asked: the owner, "audit and deploy", after "these are cool but gradient is out of place?" (each look now directs
its own chips, sticker and badges).

Found (an independent review of both commits, then the checks):
  - Nothing live moves: 2,000 styles replayed against main byte for byte; option lists, VIBES and THEME_FAMILIES equal.
  - The sheet had forced each style past the path an approved look takes. Through fullStyle's own-look path six
    palettes' letters went black (its rule trades an ink under 4.5:1 for black or white). Keyline letterings now keep
    their colour there; the sheet draws through that path.
  - The Deco frame's corner order was never reversed (a crooked frame with knotted corners); the oil film kept a pale
    khaki stop (a dark film now turns its straw bands to copper at their own depth); the spiral had a flat disc at its
    middle; `ramp(…, 1)`, `hueTurn(a, a, "ccw")` and an unknown rainbow kind failed.
  - Doc lines that said more than the code: APCA as a gate (it is only `holdFor`'s), the gradients' "ink that reads on
    all of it" (five do; nine need `holdFor` or a plate), the iridescent look's "chrome caps", approval's reach (it
    puts a look straight into the maker's mixed full ads, about 35%).
  - `full_ad_studio_check` and `ez_download_is_preview` fail under `pw_local.cjs` without FABRIC_JS (a TDZ on
    TYPE_VOICES and "fabric is not defined"): an environment fault, not the code. Served for real on a port of its
    own (8967) they pass. Under memory pressure (swap 22.8 of 23.5 GB) `ez_download_is_preview` crashed at card 72
    of 77 and `full_style_check` crashed whole: the first in each category passed, and the style check ran in three
    parts.

RESUME HERE: OPEN-ITEMS §CS 1: read the owner's picks from the Style Movements artifact and approve the Keeps.

## 2026-12-05 — the latest ad style: relevant grounds, a town's photos shared, two more stacks (DESIGN-LAW 189 continued, 190; OPEN-ITEMS CN)

Asked: work on the latest ad style, add more variety, make sure background images are relevant; then a town's
photos searched when someone enters it, approved on a page, kept in the library for the next shop there.

Found:
  - A cloud session had built most of the town gallery the same morning (`claude/stoic-hawking-7rl2mv`, rule 189,
    unmerged). Merged it whole and built on it rather than a second one; check unmerged branches for today's
    dates before starting.
  - "Relevant" was measurable: sampling `fullStyle` over seeds, lines and areas in Node (with `phones` set from
    `subjects.json`, or every line reads as showing nothing and draws no photograph at all) showed the same ten
    wallpapers behind every line. Tags said they suited every line; the tag, not the engine, was wrong.
  - Removing photographs from a pool concentrates the rest: a line left with one picture showed it on a third of
    its ads. The photo share now scales with the pool's size.
  - New layout choices added to a weighted table move every seed's other draws; drawn on a stream of their own,
    only the seeds that take a new order change.

RESUME HERE: OPEN-ITEMS §CN 1 (photographs for phones, watches and cameras: a download to approve) and §CN 2
(redraw the stills before this goes live).


## 2026-12-06 — the backgrounds audit (DESIGN-LAW 190 continued; OPEN-ITEMS CT)

Asked: a backgrounds audit; then "proper background fix into all designs", because iPhones LA's auto-post was
still posting ads on bad backgrounds.

Found:
  - The fixes existed and had never shipped. Rule 177 (cards painted, 11-24) and rule 190 (relevant grounds,
    12-05) sat on unmerged branches, and the memory said 177 was "engine-enforced". Before trusting a rule, check
    that `git branch -a --contains` its commit includes main.
  - The auto-post posts JPEGs saved in the studio's library, so a fix to the engine only reaches posts saved after
    it goes live. The saved ones need the owner (signed in) to remove them; reading iPhones LA's admin API with
    the Mac's token was refused by the permission check, and the master library asked for a sign-in.
  - A census against main's code (motion/ and spec/ from `git archive`, the rest symlinked, served on its own port)
    gives the before and after in the same numbers: 888 rule-breaking draws of 10,094, then 128 after the merges,
    then 0.
  - "Free licence" needs each file's own record: bg-web is half CC0 and public domain, bg-offer mostly CC BY-SA.
    Judging by folder flagged good photographs and missed bad ones.
  - Rule 190 still let a place of no metro stand behind ads that named no metro (Lake Tahoe, Big Sur, Alaska).
    A place photograph is a claim of being local; only its own place's ads get it.
  - Recipes copy their card's photograph (build_recipes reads the templates' bg.src), so a change to the designer
    layouts' pools makes the recipes stale: rebuild the recipes before drawing the stills, not after.

RESUME HERE: OPEN-ITEMS §CT 1 (the saved ads on old grounds, with the owner signed in) and §CT 2 (go-live).


## 2026-12-09: a video's number in pieces (DESIGN-LAW 195; OPEN-ITEMS CX; claude/nifty-pasteur-9wijno)

Asked, from iPhones LA's repository, over a screenshot of a paused video ad: "higher FPS?", "frames look
pixelated", "and dont render good", "if you cut between looks like this".

Found:
  - It was neither the frame rate nor the encoder. Drawing the same ad frame by frame in a browser gave the
    screenshot exactly: the `slot` number entrance cut the finished plate into twelve strips. Reproduce the frame
    before believing the question's own diagnosis.
  - A piece that is cut for an entrance has to be cut where its content allows (between two figures), and the
    part that does not move has to be a layer of its own. Cutting the finished sprite cannot give either.
  - "The last moving frame equals the landed one" is a cheap, exact check, and it found three faults no eye
    would: a figure .00001 px from home drawn a row away, a layer on a part of a pixel, a bracket's foot cut.
    Canvas draws an image's edge on whole pixels: 13.49999 and 13.5 are a row apart.
  - Canvas "lighter" at 1/n adds up n moments of a clear layer exactly; drawing each over the last does not.
  - The engine stamp moves with any edit to motion/*.js. Redrawn here, the 665 stills and the 366 renders came
    out the same files, so only their indexes changed: a same-browser redraw is how to prove "nothing moved".
  - A typed number's picture at rest differed from the others' by its old clip's edge; kept, so no still moved.

RESUME HERE: OPEN-ITEMS §CX 1 (merge the branch into `main`) and §CX 2 (the saved videos, with the owner).


## 2026-12-09: smoother video, measured (DESIGN-LAW 197; OPEN-ITEMS DA; claude/nifty-pasteur-9wijno)

Asked, after the number fix: "clean up test and audit all future videos so we can make it cleaner smoother
animation", "and less jittery frames".

Found:
  - Measure the frames, not the timeline. A metric needs a known-bad and a known-good case before it is believed:
    the first two forms of the jitter measure flagged a highlight sweeping across the headline and well-blurred
    fast motion; the third flagged a smooth ticker scroll (small text moving half its stroke spacing a frame
    comes back pixel by pixel) and a headline settling after its overshoot. Softening to a stroke's size and
    "3 of 5 frames, 4 in one place" fixed both without blinding it: keep a control that must fail in the check.
  - 96% of seeded ads were choppy because every frame was one moment. A shutter in the export fixed nearly all
    of it at once; per-animation fixes would have been dozens. A fixed number of moments left copies on the
    fastest moves (an outBack slide starts at its top speed); comparing moments at 96 px and drawing the frame
    again with as many as it needs fixed that.
  - Each moment is a whole frame drawn, so cost is the number of moments: six on every frame made a 6 s export
    ten times slower (6.8 s to 70 s); two where it barely moves, starting from the last frame's count, reading
    back only the first and last pair, and drawing what blurs itself (the phones) once a frame brought it to
    31 to 42 s. The probe could not tell a self-blurred phone from a sharp headline and spent 48 moments on
    phones flying in until they were drawn once across the whole shutter.
  - The encoder was not the pixelation (SSIM .95, text clean); it smooths film grain on flat grounds.
  - Penner's bounce and elastic and a 14 Hz shake are timed for a screen, not for 30 frames: their last wiggles
    fall between frames. Anything that turns round faster than every four frames reads as jitter in a video.
  - Laying each moment over the mean so far at 1/(k+1) keeps a still pixel exactly what it was; adding at 1/n
    would have rounded every still part of every frame.
  - Find a fault by switching options off one at a time: the last jittery look was not its glitch, transition,
    text effect, hook, entrance or idle, but a neon sign's flicker in decor.js.

RESUME HERE: OPEN-ITEMS §CX 2 (the saved videos, with the owner) and §DA 2 (the export's time on the owner's Mac).


## 2026-12-09 — the site's accessibility (DESIGN-LAW 199; OPEN-ITEMS DC)

Asked: "test and audit for max accessibility".

Found:
  - No axe-core on the Mac and a download would have needed the owner's yes; Chromium's own accessibility tree
    (CDP `Accessibility.getFullAXTree`) gives the names a screen reader gets, and the DOM gives the rest.
  - The pages follow the device's light or dark setting, so every check runs twice; dark found what light did not.
  - A texture of CSS gradients on the body hid every page's text from a "solid ground" contrast check; judging the
    text against every colour the gradient passes through, the worst kept, found 700 failures it had hidden. An
    opaque gradient must not count the colour under it (a false 1:1 on the Pro badge).
  - One blue cannot be both a fill under white words and a word on the dark ground: split the token (fill, type)
    and scope the new ones to the house accent, or every other accent theme turns blue.
  - Focus read in the first frame of a transition looks like no focus at all: switch transitions off for the walk.
  - What a click opens (the studio, the editor, the dialogs) holds as many failures as the pages; audit the states.

RESUME HERE: OPEN-ITEMS §DC 1 (go-live), then §DC 2 (the two tool pages).


## 2026-12-10 — the encode measured, and the best sellers turned as 3D models (DESIGN-LAW 201; OPEN-ITEMS DE)

Asked: "build quality just needs to be better for animations", "what can we do to make the highest quality
videos"; then the encode test, then "3D phones", "best sellers".

Found:
  - Score the whole chain, not the file: VMAF against the frames drawn, before and after a platform-style squeeze.
    Our file was already ~97; what a viewer sees is set by the platform's squeeze, which a bigger upload barely
    moves (+1 at three times the bytes). An engine or encoder swap would have polished the part that was fine.
  - Feed one drawn frame to several encoders at once (WebCodecs, in the page): every variant sees the same frames.
  - Apple's AR models are paler and greyer than the phones' photographs, and lighting only darkens them: match
    each channel to the photograph on a flat patch of the back, and check each finish by eye beside it.
  - At rest the photograph beats the render (lit lenses, real texture): blend, don't replace. Render at twice the
    size and take it down, or the lenses go to mud.
  - Centre every picture on the turn's axis (half way between the back's middle and the screen's), so the engine
    turns it in place; measure that the body is on it.
  - Two-size model files hold the Pro beside the Pro Max: drop the Pro's node. The 17 Pro's file has one finish.

RESUME HERE: OPEN-ITEMS §DE 2 (the renderer lands from its own branch), then §DE 3 (more phones).

## 2026-12-20 · Repetition across seasonal FullAds

The 47 approved square OfferUp videos shared one centred stack. A legibility
check on one still could not tell that the next ad followed the same path.
FullAd now keeps the original podium for saved styles and offers seven other
placements under Media → Music, effects & seasonal looks → Stage layout.
Next layout looks at the last three compositions in the session. At least
two measured centres must move by 9% of the square relative to each of those
ads. A new font or a different phone alone doesn't qualify. Choosing a layout
by name pins it, and Next layout returns to rotation. The saved style carries
the actual choice. The product bounds, badge, perks and glint follow the same
camera as the artwork. Narrow windows have their own product clearance check.

With the local range server on 8899, run node scripts/stage_layout_check.mjs
for the maker. For a separate review set run node scripts/season_stage_check.mjs
--variety, then the same with --encode, then node scripts/season_stage_audit.mjs
--variety and node scripts/season_queue_review.mjs --variety. The audit checks
both lines of a split headline and dark lettering on foil. The review set
produced 45 stage/layout combinations across 47 videos, 6–8 per layout. The
decoded checks covered 11,280 frames. All JPEGs matched their selected frames
and the smallest measured headline gap was two pixels at 1080. The original
24 dated and 23 schedule pairs separately passed season_release_check.mjs.

Full ad, quick ad, buying list, full colour, clip grounds, original stages,
maker and motion page light/dark accessibility checks passed. The global
cvd_audit.py still reports the same three deutan failures as main at 9b3d396e8
(White on Pink, Yellow on Red, Lime on Magenta). All six stage palettes passed
the same simulation with white, cream and reversed accent lettering.

RESUME HERE: Compare ratings by product and composition in the separate layout
review. Wide MacBook and desktop pictures qualified for three arrangements each.
Look at the available room for wide screens before adding more side layouts.
The published schedule and pair IDs were left in place.

## 2026-12-21 · Three takes per commercial direction

FullAd can play 36 named styles through the same stage, product, lettering
and audio paths. The review cast includes 18 phone, 13 Mac and five iPad
ads. Nine take their backgrounds from the existing Hailuo library. The
shop schedule and its published media are unchanged.

The button shine used to lighten the dark digits just as the camera settled.
The new styles light the plate rim instead. The export also checks for
retired recording aliases and compares each mixed cue with a render with
the effects fader closed. A track ID alone missed duplicate performances.

The final audit covered 8,640 decoded frames, 36 different recordings,
156 timed effects including 12 fireworks, and 36 exact JPEG extractions.
The smallest measured main-letter gaps on those JPEGs were two pixels in
headlines and three in numbers at 1080. All 36 palettes passed normal and
simulated colour-vision checks. The reference encoder for the 47 older
release pairs differs from this Mac's encoder. Their original asset hashes
passed, but re-encoding their JPEGs here changes the bytes. Keep the original
release files. Comparing each stored JPEG against all 240 decoded frames at
240 pixels wide picked the specified frame in 47 of 47. The new review's
exact-byte comparisons passed on this host.

RESUME HERE: Review the exported Good, Neutral and Bad notes with the
commercial ID, product and layout. See docs/COMMERCIAL-REVIEW.md to rebuild
the review set. The 36 take IDs remain outside automatic shop rotation.

## 2026-12-21 · Repeatable iPhones LA OfferUp recipes

The shop's 36 commercial studies and 47 queue recipes now opt into the
same FullAd profile. It uses the named product, house colour row, stage
face, logo, action, recording and layout. It bypasses look and score
selection. Snow, skyline, glass and ornaments are drawn in the stage.
The shop renderer refuses calls to external hosts, APIs, moving clip
files and the old stage sheets. The separate general maker keeps its
customer options. Some previously released files still use those sheets
or clips. Their dates, approvals, media and identifiers did not change.

The previous check could pass MESSAGE US as a label beside a valid number.
Both label and number now count at preflight and release. The manual
editor also clears the previous ad's findings during a new check. The
shop renders check the picture list, including accessories. A watch and
catalogue headphone photos replaced three flagged accessories. Resizing
the 2400-pixel shop logo once removed a small raster difference when
rendering a take alone. All 83 three-moment proofs repeated byte for byte
in the same Chrome build. All 324 deliberately altered commercial records
were rejected, as were pre-profile caches.

The older 47 published pairs matched the shop manifests and live digests.
This Mac still does not reproduce the older JPEG encoder's bytes. The
stored frame was the closest of 240 in every case. Keep the strict release
check on the original encoder. New pairs must pass their own exact check.

RESUME HERE: Use the house board in docs/COMMERCIAL-REVIEW.md and its
exported ratings. Keep the original votes separate. Only promote selected
takes through the shop's normal approval flow. A rotation entry and a dated
slot have different jobs and must keep their own identifiers.

## 2026-12-21 — Commercial controls and product finish review

**Studied** the 36 house takes, source turns, playback and mix, account and partner flows, the private board, then the photo ad downloads. See [the studio review](STUDIO-PRODUCTION.md) for the next edit to try on each take.

**Measured** 16 finishes and 1,920 WebP frames. The maker test selected 36 scenes with a fixed offer, 45 recording options, a local song excerpt and a denied 2K attempt. Chrome produced five eight-second square sample MP4s with 240 H.264 frames, AAC and matching JPEGs. The three featured mixes measured −16.0 to −15.9 LUFS after encoding. The three other aspect ratios each encoded 210 frames in seven seconds. The local comparison played at desktop and mobile widths. Service tests used local fixtures.

**Changed** the review tools (31de769ca), USDZ rendering and eight new phone finishes (9e0947918), shop validation test fixtures (5e04c5666), gallery and partner renders (6c1068b02), brand thumbnail isolation (d1c18108d), commercial and recording choices and export controls (4140c67ca), and 13 designer layouts (4584cac51). One obsolete caption prevented the number block loading. The photo audit now reports the preflight warning and returns to the editor instead of hanging. All 77 offered photos passed the actual file comparison, worst 1.93 of 255. The 13 adjusted designs also passed with website copy.

**Rejected** the first backwards-facing render and the dark-on-dark sample pair as defaults for the comparison. The 14 and 15 source models require a half-turn. Kept the approved hero pins, existing offer calendar and the current set of 77 offered designs. The full 543-classic check flagged 45 outside that set. Replacing the whole hold list with that run would have reintroduced 11 designs beyond the reviewed set. Kept the existing hold list. The older three deutan findings reproduce on 3ed1a9f65. Live health already reported mail disabled before this change.

**RESUME HERE** Compare Black tie, Turntable and Snap track on a physical phone, then compare two recordings on the same winning picture. Keep owner ratings separate from publishing. Address the three shared theme failures against references and check the production mail configuration before relying on account emails.

### 2026-12-21 · Black tie, model study and sound

**Studied** the actual phone meshes, starting with the gold iPhone 14 Pro Max. See [Black tie](BLACK-TIE.md) for rebuild steps and the 18 profiles. Follow the orientation of each file and select the right body in multi-device sources.

**Measured** 192 distinct Cycles frames at 2048 × 2048. FFprobe found 24 fps, eight seconds and stereo audio in both campaign films. FFmpeg measured −15.9 LUFS after AAC. Chrome encoded separate 2K square and story ZIPs with one simulated download each. The regular maker tested 36 takes and matched the exact video and photo bytes inside its ZIP. The billing, credit, fixed-offer and turn checks passed. Physical phones remain untested.

**Changed** After Hours and its four timed edits in 2ce195e40, the animated gallery and ZIP export in 73a6716ef and the Cycles maker, camera profiles and offline review in 80cb7c68f. The regular scene and fixed shop recipes retain their original settings. Private campaign outputs stay outside the shipped site.

**Rejected** the initial overlit gold back and the pass that covered the small rear sensor faces. The window and lens stack are reconstructed for the close-up. The first vertical crop put condition text over the bright plinth. The final layout gives those words a darker background.

**RESUME HERE** Play both files on an iPhone and Android with platform controls visible. Compare this cut with regular Black tie for offer recognition and legibility, then isolate the effect of the score using the same pictures. For the next product, use the measured 15 Pro Max positions and inspect the rail finish and upper button before rendering.

### 2026-12-22 · Black tie in titanium

**Studied** the separate 15 Pro, 15 Pro Max, 16 Pro and 16 Pro Max files in each finish. [Black tie](BLACK-TIE.md) links the four hardware references and gives the private build steps. The 15 Pro has a 3× telephoto. The other three have 5×. The lower Camera Control is specific to the 16 pair in this collection.

**Measured** all 16 meshes for three lens centres, the flash, microphone, LiDAR and both rails. Rendered 240 Cycles lighting samples at 2048 × 2048 and 60 empty backgrounds. Verified the 16 stereo films at 192 frames each and the 3D catalog at 2,880 angles across 24 finishes. Rebuilding the still indexes reproduced all 665 thumbnails and 366 partner pictures unchanged.

**Changed** the private scene and projection scripts in c5e2227b0, the turn library in 91a9a6c06 and the clean master and preview pairs in 21a7b1d15. The viewer can hold the same shot across finishes or switch to a draggable turn. Its camera angle stays separate from the film. The maker downloads only the selected preview and requests the master during export.

**Rejected** the overlapping back-glass faces on the 16s and the first projection that copied phone edges onto the floor. Render the bare set too. Inspect between lighting samples as well as on the keys. For the mark check, the player can announce a plan before it has drawn any pixels. Wait for the picture and a paint after seeking.

**RESUME HERE** Compare the blue 15 Pro and desert 16 Pro Max close-ups with physical devices under the same light. Check the square and story exports on phones with platform controls visible. Keep the supplied models and project files private.

### 2026-12-22 · First photo and included plans

**Studied** the path from a new visit to a personalized preview, first photo, standalone subscription or included plan. Checked the public category links, tutorial videos, signup, terms, plan descriptions and download guidance against the product.

**Measured** in Chrome at 390 × 844, the included-plan link moved from y=9,215 to y=496 and the primary action from y=443 to y=338. At 1440 × 900 the link moved from y=7,315 to y=718. Those are layout measurements. The local first-file test saved a 1080 × 1080 PNG after signup. All 77 photo cards matched their previews within the existing tolerance. Billing and partner fixtures passed 198 and 40 checks respectively. The same three color-vision findings reproduce on the original code.

**Changed** the first screen, mobile preview shortcut, area prompt, sign-in continuation, plan selection and included-plan display. Added download guidance, aligned the public descriptions with the product and rebuilt the 18 category pages. The plan generator reads the ranking from the enforced plans.

**Rejected** counting an export permission as a completed file, invented social proof and asking someone to choose the same plan twice. A paid checkout still requires agreement. A separately billed subscription still needs its own cancellation.

**RESUME HERE** Verify email recovery, the partner claim and the payment, cancellation and refund sequence with controlled accounts. Repeat the first download on real phones, check the saved file and separately confirm where the buyer posted it.

### 2026-12-22 · Black tie for iPads and MacBooks

**Studied** four tablet and four notebook meshes. The [collection notes](BLACK-TIE.md) link the finish references and reproduce the build. The Air and Pro tablet bundles both contain 13″ hardware. Separate the tablet from the keyboard and Pencil. On a notebook the display occupies the space previously used for the phone's left and right captions.

**Measured** 72 neutral lighting samples at 2048 × 2048. Reopened 26 Blender files with the intended materials, animated camera and packed score. Checked 26 full films, 26 clean masters, 26 audio previews and 26 turns. Each finish passed text and contrast checks in both square and Story. Exported a scored iPad Story, a silent MacBook square and a scored iPhone Story with a fixture account. Checked the offline viewer on desktop and at 390 px wide.

**Changed** the private studio in 8a206dfe5 and the model and finish selectors in 05a618726. The 78 text-free files in 95863aa71 and cd7905f81 support the editor. Keep the shop's review, geometry and working scenes outside the site. Give the shop and city a line above wide products. Carry the product family into the saved caption.

**Rejected** the initial MacBook Pro 14″ import with the palm rest removed and the abrupt border between lighting samples on light finishes. Inspect the intermediate poses as well as the source renders. The mini's edge shot does not show side buttons.

**RESUME HERE** Compare aluminium tints against physical examples under the same lights. Check source dimensions before adding 11″ Air or Pro models. Inspect the 360° seek controls on Safari and Android hardware with a slow connection.

### 2026-12-22 · Mobile preview during thumbnail loading

**Studied** a quick tap on the production preview shortcut. While photos arrived, the strip called scrollIntoView five times and the document scrolled back to the designs. With the designs already loaded the shortcut worked.

**Measured** the preview at y=2,400 in the interrupted run and y=12 after waiting. The new local check forces a strip rebuild after the jump. The download control stayed at y=642 in a 390 × 844 viewport and the last design remained reachable.

**Changed** revealSelectedTpl to move only the horizontal strip. Run scripts/preview_jump_check.mjs with the site URL to check it.

**Rejected** a timed delay before enabling the link. Image loads depend on the connection.

**RESUME HERE** Repeat this quick tap on physical phones with a cold cache alongside the first-photo and account checks above.

### 2026-12-22 · Landing page script policy

**Studied** the policy supplied to a phone browser after the public copy and analytics edits. The inline production-only analytics loader was blocked by the older hashes. The plan and FAQ structured data also changed.

**Measured** the three missing hashes with scripts/verify_csp.mjs. The phone check with the regenerated policy passed. The release checks also matched text and normalized link destinations on all 23 changed pages, and 41 product lines passed in six sizes.

**Changed** the generated hash lists in both header files using scripts/csp_hashes.mjs. Running it again changed neither file.

**Rejected** relaxing the policy to allow arbitrary inline code.

**RESUME HERE** Run scripts/verify_csp.mjs against production after each change to inline content and verify the real visitor path. Keep the phone and account checks above open for physical devices.

### 2026-12-22 · Three composed directions, and a review for them

**Studied** why today's default reads as busy: from one number typed it prints about three terms the shop never confirmed (99.8% of 26,000 sampled English ads that are not card ads carry one), two small products, a badge, a sticker, an arrow, and glow behind the words to save them from the photograph.

**Measured** the new directions in 738 pictures (41 lines, 3 directions, 3 sizes, English and Spanish): none fails its pre-flight. 72 of them, for the 4 reviewed lines, show a product. The other 666 are words only, so their product layouts are untested. The four spoiled ads of `scripts/art_directions.mjs break` are caught. Nine photos and nine MP4s were saved through the real pages: each photo is within 1.0 a channel of its preview (limit 4). At 390 px with the processor slowed four times, a new look builds in 0.5 to 4.4 s; the house ad took 3 to 14 s in the same run, and ran first.

**Changed** `motion/art-direction.js` (new), one branch in `FullAd`, Easy Mode's private control (`?directions=1`), the hand-off to the video maker, `scripts/design_review.mjs`, docs/ART-DIRECTION.md, DESIGN-LAW 203. A line typed under a gold or car headline no longer turns into ANY CARRIER, CRACKED OK. `ez_theme_audit.mjs` measures cards on offer in place of retired ones.

**Found, not changed.** White on Pink, Yellow on Red and Lime on Magenta still fall under 4.5:1 for a deutan reader. Darker grounds that reach it: #c2176e, #b1151a to #b40011, #a6146e to #a8026e (the full ad's own White on Pink light stop needs #bd2672). They are shared themes, so the owner picks. `library_api_check` still says the partner pictures were drawn by an older engine, as it did before this work, and any engine edit keeps it so until they are redrawn. A recipe opened in a direction, and a saved ad reopened, do not keep the direction: the library stores pixels only.

`full_type_check` fails with the same list on the code before this work.

**Rejected** a generated shopfront, cash clip art, outlines, the 15 Pro Max black plate (the camera broke up), and the two library cut-outs that are not the 17 Pro they are named for.

**RESUME HERE** Read the owner's decisions in the Design review. For a direction that is kept: review pictures for the next lines, take the `directions=1` gate off for that direction, decide whether it replaces the house default, then redraw the affected recipe and partner pictures and run every check. Do not redraw the 18 pinned hero tiles. A line typed in the video maker itself can still be swapped on an iPhone ad when it shares a word with the call to action.
## 2026-12-22 · Holiday and rotation headlines on the Mac

The released JPEGs had joined letters on nine headlines. A clean Mac render
separated them without a tracking change. The smallest gaps were 2 px on
ny06, 3 px on xm01, xm03, ny16, x166 and x167, and 4 px on xm06, x157 and
y161. All nine showed TEXT US (562) 999-4994.

The queue's cyan lettering fell below the audit's white-text cutoffs.
The audit now uses the commercial palette measurement for accent lines,
two-colour house headlines and condition tabs. That exposed the outer ring
crossing WE BUY on ny02. Raising both halves of the tabletop orbit by 35
stage units cleared the title. All 47 pairs passed the audit and release
check. The 665 library thumbnails and 366 partner pictures reproduced
byte for byte.

**RESUME HERE** Update iPhones.LA with the replacement pair IDs before
fast-forwarding studio main. Keep the existing dates and schedule slots.

### 2026-12-22 · Black tie 11-inch iPads and display controls

**Studied** the private Air and Pro keyboard bundles, the dimensions in Apple's 11-inch M3 Air and M5 Pro accessory drawings, and the screens used by the existing turns. The two bundled bodies were 13-inch units. The earlier iPad turns substituted the MacBook's studio ribbons for their own screens.

**Measured** six new finishes on two independent models. Reopened all six packed Cycles scenes. Checked the front and back, camera, buttons, USB-C and oblique turns. All 49 finishes passed the editor's square and vertical preflight. The display check exercises all 19 device wallpapers and verifies the PNG in the downloaded JPEG and MP4 at both aspect ratios. A deliberately solid spot makes that check independent of the wallpaper.

**Changed** the closing shot and turn to support screen swaps and a local transparent logo. Hiding the device inlay is a separate option. Both controls open unchecked. Only complete device renders, the empty stage and text-free films enter the site. Keep source textures, editable scenes, contact details and private review files out of the repository.

**Rejected** resizing the 13-inch enclosures, applying one screen orientation to every source and using an orthographic projection for the phone turns. A rapid finish change could read frame zero in the gap between decoding and seeking. Hold the chosen time while loading.

**RESUME HERE** Compare finish colours under the same lights with physical devices. The mini still uses the purple display across finishes. Check long drags on physical mobile Safari and Android. Run the commands in BLACK-TIE.md whenever the camera rig or display sources change.

### 2026-12-23 · The poster as what a new visitor opens on

**Studied** about 160 product pictures from the 37 lines nobody had reviewed, each drawn as the poster on cobalt, paper and butter.

**Measured** 492 posters (41 lines, three sizes, English and Spanish) through the shared engine with nothing to fix.
35 lines have a picture good enough. scripts/poster_default_check.mjs walks a new visitor, a returning one, the video
maker and a 390 px phone.

**Changed** the default for a visitor with nothing saved; one Style choice in Easy Mode and the maker; the poster's own
colours in the form; three layout rules (a wide product in 4:5, a long name on a square, no picture under a tall letter);
the credit line's ink. A product kept on one line no longer follows the shop to another.

**Rejected** the S24 Ultra back (jagged cut-out), its blank white front, four "cut-outs" that are rectangles of a room,
the Peace dollar pair and the drone (a dark patch under each), and making the maker's own first look a poster.

**RESUME HERE** On the owner's yes, fast-forward `main` to this branch, open webuy.ad in a private window and confirm the
poster. To take it back: DEFAULT_ART = "" in full-ad-studio.js. Then clean pictures for the six classic lines.

### 2026-12-23 · Mixed products in the generator

**Studied** the approved compositions on 18 designs. A tablet and a smaller phone at opposing angles
keep their silhouettes clear even in the narrow product space on a square ad. A nearly square group
was being cropped like a coin in Product portrait. Groups now stay inside the frame.

**Changed** the shared full ad, directions and opening shot. The generator draws from 31 studio views.
The 15 iPhone and iPad groups can appear when both products are named in either order, including across
the headline and supporting line. A held single product yields to those words. Other lines keep their pools.

**Measured** 17 library recipes plus 300 mixed-device layouts and 75 video openings with
`scripts/device_mix_check.mjs`. A missing iPad stops the export check. The separate colour-vision audit
still flags White on Pink, Yellow on Red and Lime on Magenta, as on the starting commit.

### 2026-12-23 · MacBook displays in Black tie

**Studied** the display maps in the private Air, Pro and Neo models, the Neo colour variants and the wallpaper files on macOS. The Silver Neo uses the purple map. Indigo uses blue. The two Sky Blue Air maps are identical.

**Measured** each open lid against its deck, including the active glass and inlay. Checked 53 finishes in both frame shapes, all 37 picker entries, local PNG validation, the lid switch, the 360° view and the encoded Mac campaign photo and film. Reopened all 16 packed Mac scenes. The independent colour-vision audit still flags White on Pink, Yellow on Red and Lime on Magenta.

**Changed** the MacBook default to the screen from the matching file. Added the four Neo finishes, 14 Mac wallpaper choices and the independent backdrop control. The four-second lid close-up and the closing screen make the two logo switches easy to check. Both start off. See [Black tie](BLACK-TIE.md) for the build.

**Rejected** a closing-shot-only swap because the amber display was still visible above the keys and beside the ports. Those shots now use the same tilted display plane with softer focus. The original ribbons remain available, including with a PNG.

**RESUME HERE** When adding a Mac, compare the first and last frames of the keyboard and port cuts, then turn past the edge of the lid and check the deck colour. Use the native panel from that model's file and keep the source files private.

### 2026-12-26 · iPhone 17 Pro and Pro Max in Black tie

**Studied** the two eSIM bodies in the supplied model, the back photographs in all three finishes, Apple’s product views and specifications, and the three static Pro wallpapers. The source poses face opposite ways. The file ships with the orange materials and screen. See [Black tie](BLACK-TIE.md) for sources and rebuild commands.

**Measured** the plateau across its upper surface at roughly 61.84 mm on Pro and 67.95 mm on Pro Max. The three camera collars stay the same size. The flash, microphone and LiDAR line up to their right. The inlay sits 20.30 mm below the midpoint on both bodies. Checked 59 finishes in both aspect ratios and 3,480 frames in the phone turn catalog. The separate colour audit still flags White on Pink, Yellow on Red and Lime on Magenta.

**Rejected** a centred logo patch and a shallow Camera Control angle. The former left the lower inlay visible during rotation and the latter let a soft reflection enter the macro. Kept the original plateau geometry and used a separate surface for the lower shield.

**Changed** the selector, films, 360° views and display choices for both sizes. Cosmic Orange leads, followed by Deep Blue and Silver. The phone picker puts iOS first after Match. The logo switches stay independent. Verified the full screen and rear choices in the private review, packed scenes and a sample PNG in both 2K exports.

**RESUME HERE** For the next dual-body file, isolate each device first and verify the camera order, inlay height and display orientation. Test a manual wallpaper across sizes, front and back at an oblique angle and the last frame of Camera Control. Check private turn copies against the finished manifest before packaging.

## 2026-12-26 — Everyday commercial selection and review

**Request** Build feedback and repeat protection into FullAd, then show 48 distinct everyday offers for review.

**Changed** The square maker can take a named direction or suggest three from twelve, applying existing placement and motion checks to the customer's own words and products. The offline board and maker share a versioned JSON ballot. Good carries a bounded preference, Neutral is unweighted and Bad excludes the exact edition. Only previous choices count toward the 30-item history. Previewing a card leaves history untouched. Notes stay local. No review writes to an approval or posting queue.

**Measured** The first pass caught cropped pairs, weak product contrast and two retired tracks. Comparing all placements together caught eight near repeats across families. After corrections, 48 distinct layouts, camera traces, recordings, cue timings and Foley orders passed. All 11,520 exported frames retained the offer. The smallest measured headline and number gaps were 2 and 3 px. All 48 JPEGs matched their own decoded MP4 frames byte for byte. Tested import, export, reload, product filtering, mobile width and a Bad vote changing the maker shortlist. Five Hailuo shots passed the moving-background test. Of 48 products, 40 are iPhone offers, five are MacBooks and three are iPads. The sitewide colour audit still flags White on Pink, Yellow on Red and Lime on Magenta, none used here.

**RESUME HERE** Run node scripts/everyday_check.mjs. With GFX_BASE pointing to the local studio, run node scripts/season_stage_check.mjs --everyday for proofs, repeat with --encode, run node scripts/season_stage_audit.mjs --everyday, then node scripts/everyday_review.mjs. Set EVERYDAY_RATINGS to the saved JSON for every pass of a new selection. Keep each edition's proofs and media together. Retain the exact subject, CTA, buyer and location guards. Release of a shop ad still needs its separate existing approval.

### 2026-12-26 · iPhone 17 and iPhone Air in Black tie

**Studied** Apple's two specifications, the separate eSIM meshes, nine finish references and matching static screens. The Air and 17 arrive facing different axes. Set the rear plane first and preserve the antenna breaks, camera collars and controls.

**Measured** the 17 at 7.95 mm and the Air at 5.64 mm between the screen and inlay, excluding the cameras. The 17 lens centres are 17.72 mm apart. The Air lens, microphone and flash are on a single horizontal line. The Air's Camera Control has a metal surround on the power-button side. Identify the two controls by height.

**Rejected** a second layer of Air glass that shimmered under the camera platform. Width measured across the buttons was also misleading. For orthographic cutouts, measure the case at mid-height and check the full crop separately. Preserve the high-resolution artwork when matching the small back views to the catalogue grain.

**Changed** the two bodies, nine finishes, 1,080 turn frames and nine screen choices. Old Lavender, Sage and Mist Blue selections now open the 17 directly. Check each logo switch separately, then together at a grazing angle, in the closing photo and in the video. The maker's scene count now includes the Everyday films.

**RESUME HERE** Use the private build in BLACK-TIE.md. For a new single-body model, inspect its axes, screen, inlay, glass overlap and button surrounds before matching a finish. Check the first macro, both side shots and a front screen swap at the closing pose. Keep the source panels and scenes outside the public site.

## 2026-12-26 — Device finishes, turns and shared studio films

**Measured** The keyboard rows stay straight in the mesh. Raising the turn camera opened the gaps between keys. Splitting normals along cutouts removed the triangular reflections near the iPad microphone and trackpad. The 17 Pro Max camera crown measures about 67.95 mm across a 78 mm body. Its off-axis closing pose exaggerated one margin.

**Changed** All 36 portable finishes have fresh turns and studio films. Dusk and Glacier use related screen artwork. The 17 Pro closing shot settles square. Gold and Desert use darker rose tones. The public catalog pairs 151 films with 151 turns. The storefront and video maker read the same finish ids. Scene files stay private.

**Checked** 13,800 phone views and 338 videos. Inspected the closing frame, screen and logo alignment, mobile selector and a 2K campaign ZIP. The two Yellow 14 sizes use graded Starlight geometry.

**RESUME HERE** Follow the shared catalog section of BLACK-TIE.md after changing media. Check both modes through a direct device link, including the storefront on a narrow screen. Inspect the slopes while rotating and the screen at a grazing angle before exporting.

## 2026-12-26 — Silver opening shot

**Found** One square opening on the silver 18 Pro Max left too little contrast behind the gold shop name. The original check caught it. The moving reflection crossed part of the lettering.

**Changed** The square phone opening now reaches the dark end of its gradient 100 pixels earlier. The clean film, portrait framing and contrast threshold stay the same. Both formats passed for that silver and six more finishes, including white, gold and Desert Titanium.

**RESUME HERE** Run the square and vertical checks for new bright finishes. Compare the shop name at the beginning, middle and end of the opening pan.

### 2026-12-26 · iPhone 16 and iPhone 16 Plus in Black tie

**Studied** both Apple specifications, the product photographs and ten separate 2024 eSIM assets. The two bodies share a vertical camera housing and aluminium rails. The imported material numbers vary within a size. Identify the enclosure, glass, inlay, controls and optics by position and dimensions.

**Measured** the two lens centres about 17.72 mm apart on both sizes. The Action buttons sit about 34.1 mm from the top. Camera Control sits about 51.4 mm from the bottom. Match the frame to the published width and height after checking source scale within 0.5%. Measure the 7.80 mm depth from the display to the back, excluding the cameras. Each pair of native screen JPEGs matched byte for byte across sizes.

**Rejected** enlarging the regular model into the Plus. It shifts the buttons and enlarges the camera assembly. A lens audit could pass a dual camera after detecting only one dark circle. Check the two expected positions and sizes independently, including on Black.

**Changed** both sizes in all five finishes, 1,200 turn frames, five shared wallpaper choices and the mapping from saved maker selections. The local review can turn the two models together at the same scale. Check the film and the interactive turn separately, with and without the rear inlay and a transparent PNG over the screen.

**RESUME HERE** Follow the 2024 build in BLACK-TIE.md. Check the first macro, Action and volume buttons, Camera Control, the rear inlay and the last front shot. Reopen the ten packed scenes and test the 16 and Plus selections in saved campaigns. Keep the source files, unpacked screens and review package private.

### 2026-12-27 · Search, checkout and the first private Everyday release

**Changed** Public pages and the two text guides use the same plan table as
checkout. The sitemap has 29 URLs, including 19 buying guides. The camera
guide also covers drones. A checkout shows the interval, renewal and any
single purchase before confirmation. Failed embedded forms can continue
on Stripe. The webhook and return route both wait for settlement.

Free previews and exports carry a faint staggered “Made with www.webuy.ad”
credit. So do linked shop admins, Social Studio and the local shop renderer.
Keep the shop credit separate from the Free hold. Paid customer exports stay
clean. The local Everyday renderer selects iPhones LA 1.1 before customer 1.0.
Private backgrounds and synthesized audio have no gallery clip or recording
dependency. Both editions retain product assets and the layout engine.

**Measured** The SEO build, plan check, 227 billing assertions with simulated
payments, mobile and desktop logo flows, 69 link assertions, library checks,
Social Studio and the six ad and typography checks passed. The crop test
kept a full credit in all 15,876 placements. Repeated 48 private still proofs.
Checked all 144 eligible audio designs and all 48 existing gallery pairs.
Only e01b, e02b and e03b were encoded for private review. The three pairs
passed frame, sound, lettering and poster checks. Nothing was marked issued.

**Baseline limits** The 64-theme CVD report is byte-identical to 1f828c5b.
White on Pink, Yellow on Red and Lime on Magenta still fail simulated deutan
contrast. The private image picker at that commit also rejects the orange
iPhone 17 Pro Max mix on r-bubblePop-io03-15. Its public credits still match.
The existing holiday queue was unchanged. FFmpeg 4.4 here uses a different
JPEG encoder from the releases. Its re-encoded xm01 fails byte equality.
Verified both original hashes and the selected decoded frame of all 49 pairs
separately, with the lowest frame comparison at 47.03 dB. Leave the original
release-host equality test intact.

**RESUME HERE** See COMMERCIAL-REVIEW.md for proof, audit and issue steps.
Complete and audit the batch before recording issued IDs. A change to the
artist, sound or credit requires fresh proofs. Verify real wallet availability
and delivery on a real purchase. Public campaign drafts stay outside this
repository. Never package the launch kit into the website.

### 2026-12-27 · Ultramarine and the rear Apple logo

**Studied** Apple’s angled and side views of the 16 and 16 Plus. The earlier calibration checked the 360° frames against a catalogue photograph. The Cycles film uses a different light and view transform, and the diffuse blue was too pale under the moving key.

**Measured** an sRGB patch at 44% across and 45% down the full frame of the regular 16 at pose 150. The old result was (162, 179, 219). The revised one is (132, 151, 227). A midtone on the angled Apple photograph at 28% across and 57% down was (135, 152, 216). The light and angle differ. Use several patches to check how the colour changes across the glass.

**Rejected** one flat tint on every surface and any proof of a bare iPhone back. Preserve the device mark in the 360° view and exports, including when a stored selection requests removal.

**Changed** the two Ultramarine Cycles scenes and masters, the live iPhone controls and phone review. The optional screen PNG belongs to the shop. Use the supplied iPhones.LA wordmark in private shop proofs. Leave iPad and MacBook controls independent.

**RESUME HERE** Review the actual encoded closing frame and the turn. Compare the regular and Plus shots under the same key, then check the phone screen with branding off and on. Run the cinema checks for both shapes, an iPad and a MacBook before deploying a shared control change.

## 2026-12-27 · Product color across the still and video makers

The owner preferred the sunlight iPhone 16 Ultramarine to the darker studio lid. Preserve the two daylight assets independently. The 16 and 16 Plus have different geometry. Both retail print maps in the private review are byte-identical to the matching daylight PNG. The studio and warm views use more fill. The generator uses a tightly cropped export of the daylight view. The moving camera keeps its own reflections.

**Three checks**

1. Compare against [iPhone](https://support.apple.com/en-us/108044), [iPad](https://support.apple.com/en-us/108043), [MacBook Air](https://support.apple.com/en-us/102869), [MacBook Pro](https://support.apple.com/en-us/108052) and [Neo](https://www.apple.com/newsroom/2026/03/say-hello-to-macbook-neo/) product imagery. The reference field in scripts/cinema/finishes.json is a sampled sRGB value. The day field is the working daylight target. Check the correct generation, finish order and lighting before choosing the target. Sample across several heights of unobstructed metal or glass, skipping rims, inlays, lenses and displays. Cross-check ambiguous colors in hands-on photos, for example [TechRadar](https://www.techradar.com/phones/iphone/iphone-16-cameras) and [MacStories](https://www.macstories.net/stories/iphone-16-plus-fun/). The Indigo Neo sample catches a bright angled reflection. Apple imagery and web photos are visual references, with no factory color guarantee.
2. Compare the still with turn frame 060. scripts/cinema/match-finishes.mjs takes original sources and an empty destination, using the executable built as described in orbit-grade.cpp. It skips differences below seven channel levels and preserves front views. Use pristine inputs on every run. Keep original Graphite and Alpine Green 13 Pro and Pro Max turns because the extra pass moved both farther from the references. Regenerate the affected films from source. For native projection, key is the original lit closing sample. Re-measure it when changing source plates. The private box artwork and Blender files stay out of the web tree.
3. Run scripts/cinema/capture-index.mjs and scripts/cinema/catalog.mjs with Node after updating the media, then rerun with --check. Use node scripts/turn3d_check.mjs and node scripts/cinema/verify-media.mjs --closing. Run python3 scripts/cinema/check-finishes.py with Pillow and ffmpeg to sample actual stills, turns and decoded videos across all 39 models. The second movie sample is at 7.88 seconds. Check any flagged rows visually before release. Use the rear view at 0 seconds for tablet orbits and 2.5 seconds for notebooks.

**Result** All 156 finishes checked, 79 phone stills and 94 phone turns updated, 137 film pairs regenerated. Existing audio preserved. The median across finishes of the mean absolute per-channel gap to the sampled reference went from 18.7 to 6.3 in turns and 18.7 to 7.0 at the closing pose. The preview and master samples differed by at most four levels per channel at 6.25 seconds. These are comparisons of lit screen pixels. The values depend on camera and exposure.

**RESUME HERE** Open Device finishes.html in the private iPhone colors review folder. Start with the annotated high-reflection finishes. Check both light and dark backgrounds before adjusting a target. Preserve the original designs, ballots and sunlight print maps.

### Refresh saved cutouts on returning browsers

After the color audit, the mixed-device loader still used unversioned URLs with a 30-day browser lifetime. It now shares CUTOUT_REV with the individual subject loader. Keep app.js ASSET_REV in step. The browser test in scripts/device_mix_check.mjs verifies both cutout URLs in the mixed Ultramarine phone and tablet pair. In the private box collection, 27 scenes and 25 ad options changed across the two passes. The 64 projections and all nine original vote images are unchanged.

The separate CVD report is byte-identical to 97e4581c4. White on Pink, Yellow on Red and Lime on Magenta still fall below the simulated deutan text threshold. The ad palettes are unchanged.

**RESUME HERE** Compare Retail finishes.jpg and the live still and video makers before approving future palette changes. Recheck the versioned URLs with GFX_BASE pointing to the local studio.

### 2026-12-28 · Regular iPhone 15 and iPhone 15 Plus in Black tie

**Studied** Apple’s 2023 lineup, both specification sheets, the hardware diagram and ten separate US 5G meshes. Each Plus display has the same embedded artwork as the corresponding 6.1-inch model. Both use a diagonal 48 MP Main and 12 MP Ultra Wide pair. The flash and microphone share the raised glass.

**Measured** The two camera centers differ by about 12.92 mm on each axis. The smaller US model’s Ring/Silent switch sits 114.8 mm from the bottom, the larger one’s 129.0 mm. The files have different origins and Pink also has a different scale. Use the rail and both glass planes to normalize each model to 7.80 mm body depth. The ten back images passed shape, grain and lens checks. The closing film, preview, still and turn passed the finish audit. The unrelated theme test still flags the three existing deutan combinations.

**Rejected** The older turn lighting nearly erased the reflective Apple inlay on pale glass. Some inlays share their original material with the camera square. A global material edit would recolor both. Keep the original mesh and give just the inlay its own reflection. Reserve the optional PNG for the front screen.

**Changed** Replaced the six existing films and painted backs, added Yellow and Black for each size, kept saved IDs, and made all five native wallpapers swappable. The ten editable projects reopen with their screens, score and 192 camera positions. The private collection includes front, branded and back films. Only the clean studio assets ship with the editor.

**RESUME HERE** Open the local 15 pair review. Compare both sizes at the same angle and check the switch, the side button, the inlay and the screen across all finishes. See docs/BLACK-TIE.md for the build, references and audits.

## 2026-12-28 — Flat artwork on Apple cartons in photo and video ads

**Studied** The owner’s zooms showed a second edge and an angular reflection on the mini, a hairline on the Air and a ridge around the Indigo lid. The first two were present in the source frame. The old lid also traced a second edge around the print. Compare product and unboxing photographs before changing the crop. The drawings are visual estimates of the packaging.

**Changed** Use the active iPad screen artwork, draw one frame with switches behind its silhouette, and light print and paper together. Share the new Black, White and intermediate Teal finishes across the phone backs, turns, and films. The full-ad Product image choice travels to video. Eligible automatic ads sample boxes on one seed in five. Keep a fixed lens on the presentation arc, centering the projected outline and then the visible group on each frame. The ten composed stacks and groups, Mac mini, and browsers without WebGL 2 keep the studio view.

**Measured** Run scripts/box_check.mjs against GFX_BASE for the 52 cutouts, 62 arrangements and actual video frames. The maximum error over 307 measured silhouettes was 0.5 px. All 52 packed Blender scenes passed inspection. The 39 variations of 13 Good ads had no overlap with reserved copy and a maximum offset below 0.44 px. A silent eight-second 2048-square export passed the frame meter. The existing theme simulation flags White on Pink, Yellow on Red and Lime on Magenta for deutan contrast. No theme colors changed here.

**RESUME HERE** Open WeBuy.ad Studio/Next release/Retail boxes - Calibration 2K/Review.html on the studio Mac. Editable scenes, full-resolution maps, projections, transparent 2K cutouts and proofs live beside it. Recheck the silhouettes after WebP encoding. A two-pixel guard could disappear on resize. Renew turn-centers.js if replacing one of the eight measured turn revisions.

## 2026-12-28 — iPhone 14 and 14 Plus in Black tie, iPhone 15 finish audit

**Studied** Apple’s September 2022 and March 2023 lineups, both 14 specification sheets, ten individual 5G models, the original Yellow panels in iOS 16 and Apple’s description of the etched 15 glass. Compared both 15 sizes with Apple’s bright group shot, Weekly ASCII’s side-by-side Blue and Yellow photograph and Inverse’s cooler hands-on image. Sources and rebuild steps are in BLACK-TIE.md.

**Measured** The 14 camera pitch is about 12.75 mm on both axes. The two cases measure 71.5 × 146.7 and 78.1 × 160.8 mm. Sampling clear back glass in the Weekly ASCII shot gave sRGB #d6e2f0 and #e7e5d6. The old and new daylight targets respectively measure ΔE00 4.8 and 3.1 for Blue, 7.7 and 3.2 for Yellow against those patches. Exposure, reflections, white balance and the camera change these values. They describe a visual comparison to that photograph.

**Rejected** Both 14 Yellow aliases resolved to Starlight with the wrong wallpaper. The 15 Blue had too little blue separation and Yellow was too saturated. Stretching a noise field to the imported mesh bounds gave the glass directional streaks. An early 14 Blue inlay also faded into the back under the key light.

**Changed** Rebuilt the 14 films with a glossy glass surface, original camera seats, notch, switch, buttons and measured side profiles. Yellow uses the correct size of Starlight enclosure, Yellow materials and the appropriate D27 or D28 panel. Made six iOS screens swappable. Tuned the 15 daylight targets across both sizes, their swatches, stills, turns, previews and masters. Used a common metric texture space, a soft reflection and a fine grain on the etched surface. Preserved the polished camera glass and rear mark. The private branded fronts use the owner’s transparent PNG.

**RESUME HERE** Compare the 14 and 15 all-color boards at phone size. Inspect frames 47 and 150 at full size, check the rear logo on both sizes and turn a Yellow 14 from back to front. Run the two standard-pair checks with --fourteen and --fifteen. Run check-finishes.py after regenerating the catalog so both the master and preview get sampled.

## 2026-12-29 — iPhone 13 and 13 mini in Black tie, second Blue and Yellow review for the 15

**Studied** Compared Apple’s launch and Green photography, both spec sheets and hands-on photos of the two sizes. Matched the 13 and mini cases to twelve individual US 5G models. Reviewed the 15 Blue and Yellow under the same light and camera at 6.25 seconds across the original, previous and revised films. See [Black tie](BLACK-TIE.md) for sources and rebuilds.

**Measured** The two 13 camera centers are offset by about 12.36 mm in each axis on both phones. The Ring/Silent switch centers sit 114.49 and 108.13 mm above the foot. The mini has the same depth as the 13. Both 15 sizes now use Blue #d6e8f3 and Yellow #faf2d0 in daylight. The median of five clear patches on frame 150 of the finished films is #cadde6 and #ece5c4 under the warm lights.

**Rejected** Scaling down the entire larger device moves the switches and shrinks the lenses. The prior 15 Blue was too blue and the Yellow appeared beige. Comparing the first and last RGB channels alone missed how green sits between them.

**Changed** Installed twelve 2K films and previews, twelve native fronts and six swappable iOS 15 wallpapers. Verified the separate private shop PNG and persistent rear inlays. Regraded both 15 sizes across swatches, backs, turns and films. Expanded the finish checks to cover both channel intervals and the closing frame. All 160 finishes passed the revised checks. Verified all 22 private Blender scenes and both sizes in each pair.

**RESUME HERE** Inspect the 13 and mini alongside one another at real relative size. Compare the same frame and patch locations before changing either 15 finish again. Keep the reference photograph samples separate from the chosen studio targets.

## 2026-12-29 — Pixel model copy and opening frames

**Studied** Compared the owner’s opening and model-line screenshots against the actual square export, then reviewed 4:5, 9:16 and 16:9 at phone size. Traced the default rear view to a painted asset. The [Android plan](ANDROID-3D.md) records the model and finish discrepancy and the first two 3D proofs.

**Measured** The new local check reads the text bounds and product transforms at 0, 0.33, 0.88 and 1.12 seconds in English and Spanish across the four sizes. Reviewed a ten-second 1080 square export and the transition to the full ad. All 27 motion cases passed. Updated all seven Pixel recipes and 27 Pixel library pictures. No partner recipe changed.

**Rejected** A tiny first line with no contact information squandered the opening seconds. A second number animation made the digits change at the handoff. The casual mention of Pro omitted Pro XL.

**Changed** The regular product opening now fits the headline, supplied model line and contact from the first frame. The single cutout moves into the final layout. The static output and separate holiday and countdown shots keep their existing paths. Updated the Pixel line to “Pixel 7 and newer · Pro / Pro XL” in the English source and its equivalent in Spanish. Saved custom wording stays intact.

**RESUME HERE** Run scripts/offer_opening_check.mjs --encode on the local server and inspect the actual transition. Use the Android plan for the future 3D builds. Reconcile the pre-existing differences between the full library generators and the checked-in subjects and designs separately. Only Pixel was rebaked here. The other 658 recipe thumbnails still report older drawing stamps. The color-vision audit still flags the same three unrelated palette combinations.

## 2026-12-29 — Match the Mac display to the product

**Measured** The generic wave could pass for a Windows laptop. Checked ads #72 and #69 against their Good votes with the original copy, layouts and colors. All six renders passed preflight. Across 1,000 eligible seeds we saw 700 device views, 200 boxes and 100 pairs. Of 50 Pro pairs, 40 showed matching artwork and 10 showed the alternate desktop. Six choices passed 36 still and 108 video frame checks across two styles and three shapes.

**Changed** Used the existing finish-specific fans on Air and dark retail print on Pro. Built a coastal desktop with a menu and Dock, and drew greetings for older iMacs. Re-rendered the open MacBooks at 2K and updated 49 front views, sets and sheets at native resolution. The two editors share pairing, pinning and the finish and size checks. An Air carton keeps its edge profile. Space Gray fronts use Midnight's fan because the studio has no dedicated gray artwork.

**Rejected** Randomizing both sides independently changed the product identity. Vary the Pro screen only. Leave a chosen product alone. Specifying 16 GB must not turn a 14-inch laptop into a 16-inch one. Also cleared the automatic poster setting when rebuilding the full color shelf since it collapsed twelve Mac and desktop previews into two.

**RESUME HERE** Use scripts/mac_pair_check.mjs with GFX_BASE, scripts/mac_wallpapers_check.mjs and scripts/build_mac_cutouts.mjs --check. Rebuilt the 18 Mac recipes and related library options. A separate fresh build of all 665 recipes found 40 differences among the other 647 older stamps, confined to iPhone and iPad. Audit those before changing those pictures. The three existing color-vision warnings remain.

## 2026-12-29 — Light the glass from the Black tie set

**Studied** The owner’s 13 and mini comparison, the original iPhone 12 geometry, Google’s hardware diagram and finish guide, Samsung’s product views and the real phones linked in ANDROID-3D.md. The little lights used for lens detail were also visible in the top right of the glass during the closing shot.

**Measured** At 6.25 seconds the brightest five percent of the upper-right sample started 139 luma levels above the middle of the iPhone 13 Midnight back. With the new light the difference is zero. The largest upward difference across the 36 revised finishes in both encodes is 10. Checked the 160-finish inventory, all 36 selectors and a campaign encode with a screen PNG for each of the three generations. Reopened 46 Cycles scenes to check the lens lights at frame 11 and the large light at 151. The offline viewer exercised all ten Android variants at desktop size and checked phone-width layout.

**Rejected** Painting over the patch would pin a highlight to the phone. The first larger light still exposed a hard edge lower down. A 71 × 540 mm off-axis source makes a continuous reflection. Kept the lights for the lenses and cut them when the camera moves back.

**Changed** Installed new Black tie films and previews for the 12, 12 mini, 13, 13 mini, 14 and 14 Plus. The 12 pair now uses its own macro, switch and side-button cameras. Added two private 3D reconstructions and a direct mesh viewer with separate Cycles stills. Camera depths and fine geometry on the Android builds are estimated from photographs.

**RESUME HERE** Use check-finishes.py and the three --twelve, --thirteen and --fourteen modes of scripts/cinema/check.mjs. For Pixel and Galaxy, verify the geometry against side-on measurements, confirm rights for the native screens and complete the maker checks in ANDROID-3D.md. Keep the existing saved model IDs intact.

## 2026-12-29 — Apple preview refresh and the MacBook display mask

**Measured** Reopened the 40 different previews from the previous Mac audit using their original recipe IDs. The list contains 27 iPhone, 11 joint iPhone and iPad, and two iPad ads. Eighteen were Good. The first render changed four palettes and caused an edge finding for the band layout. All 40 final frames passed preflight with the original numbers, copy, backgrounds and palettes. Every mixed ad has both products. Gallery references are 400px WebPs, with 1080px renders in the local review.

**Changed** Kept the reviewed first square views on their own recipe and seed. New looks and explicit picks stay independent. Changed the MacBook upper glass to a nonreflective black mask in Blender and bypassed the light stripe on the camera cutout in Cinema. Rebuilt seven 2048px angled views and refreshed 12 related recipe previews and 21 gallery variations. The Midnight Air notch median fell from 106 to zero on the 8-bit scale. The live shader draws the mask on Air and Pro at three angles, and leaves Neo alone.

**Rejected** Picking different phone colors should not recolor a reviewed ad. Three phones kept the original band layout clear of the edge by 36px. A single box let the burst extend into that margin. Darkening the whole Mac render would also have darkened the aluminum and the artwork.

**RESUME HERE** Run scripts/apple_preview_check.mjs with GFX_BASE after changes to the views or product selection. It tests the encoded images and opens representative recipes. The full download test passed all 77 cards with a fresh browser context every 12 cards. Only the 40 requested and 18 Mac recipe stamps were refreshed. The global builder still lists 607 other earlier versions. The same three palette warnings remain in the color-vision audit.

## 2026-12-29 · Pixel and Galaxy ad maker, glossy iPhone edges

**Studied** the ad maker’s opening, picture choices, stills and exported 2K campaigns alongside the Blender views in [Android 3D](ANDROID-3D.md). Inspected the iPhone 12, 13 and 14 families at both ends of the closing turn.

**Measured** 120 transparent angles for each of ten Android finishes. Checked four aspect ratios in English and Spanish and both 8-second masters at 2048 × 2048 with 192 video frames. Checked square and story preflight on all ten Android and 36 glossy Apple finishes. All 77 Easy Mode previews matched their downloads within the test tolerance.

**Rejected** a single drifting illustration for a turn, the old nonretail color labels, and raising lens exposure to reveal a dark rear corner.

**Changed** the product artwork, picker, automatic selections, Black tie controls, preflight coverage and offer previews. The regular maker loads a short arc of rendered views and keeps a 2K still for print. The glossy iPhones have three extra lighting samples in the close and feathered visibility at the rails. The 12 in Black uses its own measured glass plane. Studio screen artwork is original.

**RESUME HERE** Rebuild from [Black tie](BLACK-TIE.md) and [Android 3D](ANDROID-3D.md). Check a new model through the actual offer opening and export. Retain the saved picture mappings and keep the rear manufacturer mark.

### 2026-12-26 · Real songs in the New Year ads

**Request** "no more horrendous music?", "it's not jumbled nonsense?", "that was attrocious", "please make it real listenable music."

**Found** Each New Year scene played a recording with a second tune over it, then a sound on every cut and fireworks on top. Against a steady beat the finished sounds scored 0.06 to 0.59. The eight songs that replace them score 0.39 to 0.86. Eighteen more scores in the maker were made by a computer.

**Changed** Eight Kevin MacLeod songs, one unbroken piece each, 120 beats a minute, nothing over them. Every scene has one. So do the 14 dated ads from December 27 to January 3 and the three repeating ads that are New Year scenes (Y151, Y154, Y156), and the 16 originals on the rating board (YR01 to YR16). The old mixes and the computer scores are out of every list, and a design saved with one plays a song. The picture keeps the beats it was cut to (`cueTrack`).

**Measured** In all 33 finished videos the song starts on its first sample and matches the recording at 0.99 or better. All 7,920 frames were compared with the released ones: the only difference is at the credits along the foot (46.9 dB or better everywhere else). 4,300 shuffled looks are unchanged.

**Rejected** Rendering the pictures again. Another computer draws the same type a pixel or two apart, so the released frames stay and only the credit's corner is new. The first try drew the music's credit over the Mac Studio photo's credit. The picture's credit now stands to its left, and both are inside OfferUp's crop.

**RESUME HERE** NY13 posted on December 25 and keeps its old mix (`finished` in `scripts/season_queue.mjs`). The other eight repeating New Year ads each play one real recording with their scene's sounds over it. To give one a song, add it to `songs` there and follow the commands in IPHONESLA-CONNECTION.md. Listen to the finished file, not the source, before release.

### 2027-01-01 · Black Tie rear microphone on glossy iPhones

**Studied** The two owner crops, the original product turns and matched 2K frames of the six non-Pro iPhone 12–14 bodies. An exposed sliver around the grille caught a green highlight on 14 Plus Midnight. The same dark material on every grille made the 12 look punched through.

**Rejected** Recoloring the center alone left a crescent at an angle. A raised backing cast its own fine shadow in Cycles.

**Changed** Seated the microphone on matching glass in Blender. The 3D compositor uses the measured opening and samples the illuminated camera square on both sides of each lighting transition. The grille texture fades as the phone recedes. Rebuilt 36 masters and 36 previews.

**Measured** Sampled the center and surrounding glass on frames 26 and 150 of each master and preview. Center luma was 61–68% of the nearby glass. At frame 150 the blue 12 went from 10% to 66%. The bright rim on 14 Plus Midnight went from 232% to 98%. Checked the six bodies in the maker, two 2K campaign exports and four native Cycles close-ups.

**RESUME HERE** Recheck the edge at an angle and the full closing turn after changing either the camera square or lighting. Use the microphone locations from the original body profiles. Keep the lens collars and flash independent.

### 2027-01-02 · iPhone 11 in Black Tie

**Studied** Apple's iPhone 11 launch photos, measurements of the original 2019 enclosure, photos in stores and the six iOS 13 light wallpapers. The rear glass and the camera square catch different reflections. The microphone sits above the flash on the right of the two lenses.

**Rejected** The first correction to the color of the glass gave the flash a blue cast on Red. The existing phone turn also assumed a perspective camera, which moved replacement wallpaper away from the physical screen at oblique angles.

**Changed** Used the same original enclosure for all six finishes. Kept the lens glass, flash and inlay independent of the color adjustment. Matched the display projection to the orthographic Cycles turn. The front accepts a local PNG. The Apple mark stays on the back.

**Measured** The lens centers are 14.28 mm apart and the microphone measures 2.05 mm across. All 720 turn frames are present. At frame 150 each sampled rear color was within one RGB level per channel between preview and master. The sampled center of the display returned to the original pixels after disabling the PNG on all six native screens and on the swapped pink wallpaper. Checked all 18 private films and their controls in the offline review.

**RESUME HERE** See BLACK-TIE.md under iPhone 11 for the build. Inspect Red at frame 26, Black at the edge of the closing turn and a side angle with alternate artwork after changes to lighting or projection.
