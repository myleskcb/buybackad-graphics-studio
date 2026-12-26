// Direction is independent of shop, offer, logo and product. The same ID
// travels with a FullAd from planning through its still and its video.
export const DIRECTIONS = [
  ["luxury", "Luxury reveal", "Soft light travels across a single finish."],
  ["kinetic", "Kinetic typography", "The buying headline answers the rhythm section."],
  ["cascade", "Product cascade", "A staggered entrance establishes depth between two products."],
  ["retail", "Retail showcase", "The camera tracks the product across a showroom plinth."],
  ["assembly", "Exploded view", "Accessories arrive in sequence and assemble around the product."],
  ["spotlight", "Spotlight", "A moving pool of light finds the product."],
  ["gift", "Gift unwrapping", "A ribbon releases and a gift opens to reveal the product."],
  ["winter", "Winter wonderland", "Snow, light and glass move on separate planes."],
  ["midnight", "Midnight countdown", "The countdown resolves into fireworks around the offer."],
  ["city", "LA lifestyle", "Passing lights trace the horizon behind the product."],
  ["editorial", "Editorial", "A graphic crop and a measured camera move frame the offer."],
  ["energy", "High energy", "Short, decisive changes of direction land on the drums."],
];

// Each take has its own instrumental recording, gallery set, type and
// four foreground sounds. Cue times are read from the recording below.
const takes = [
  ["Black tie", "new_world", "black_gold", "silk", "gloock", "air silk lens velvet"],
  ["Silver arc", "vivaldi_winter", "white_on_navy", "silk", "house", "silk lens air brush"],
  ["Dawn glass", "morning_mood", "green_gold", "silk", "house", "air lift shimmer lens"],
  ["Press type", "km_funkorama", "yellow_on_black", "print", "house", "key stamp snap key"],
  ["Double time", "sheridan_square", "white_on_blue", "print", "house", "rim key stamp tick"],
  ["Headline wave", "km_disco_medusae", "purple_gold", "print", "house", "snap rim slide stamp"],
  ["Domino", "small_note_boogaloo", "teal_orange", "stairs", "house", "tap drop roll tick"],
  ["Switchback", "sousa_funk", "navy_gold", "stairs", "house", "drop rim slide tap"],
  ["Fan fold", "km_pamgaea", "black_cyan", "stairs", "house", "brush snap lift snap"],
  ["Window display", "km_inspired", "navy_orange", "plinth", "house", "lift velvet lens tap"],
  ["Turntable", "km_smooth_lovin", "midnight_cyan", "plinth", "house", "slide tick silk lens"],
  ["Showroom rails", "km_rollin_at_5", "blue_white_yellow", "plinth", "house", "rail snap rail velvet"],
  ["Magnetic orbit", "km_intrepid", "black_cyan", "circuit", "house", "snap magnet dock key", "qs-device-airpods-pro"],
  ["Desk set", "aero_groove", "navy_gold", "circuit", "house", "rail key magnet dock", "qs-device-airpods-max"],
  ["Satellite", "km_hyperfun", "black_lime", "circuit", "house", "tick roll dock snap", "qs-device-airpods"],
  ["Follow spot", "km_cool_vibes", "purple_gold", "beam", "house", "switch air lens velvet"],
  ["Crosslight", "eagle_eyes", "black_gold", "beam", "house", "air switch silk tick"],
  ["Iris", "km_vibing_over_venus", "midnight_cyan", "beam", "house", "lens iris lift shimmer"],
  ["Satin bow", "king_swing", "red_yellow", "ruby", "gloock", "tug open rustle sleigh"],
  ["Under the tree", "tree_soul", "green_gold", "tree", "house", "rustle open sleigh lens"],
  ["Peppermint twist", "kings_horns", "red_yellow", "spiral", "shrikhand", "brush open tug sleigh"],
  ["First flurry", "tree_guitar", "midnight_cyan", "polar", "gloock", "wind glass snow shimmer"],
  ["Frost line", "king_walk", "navy_gold", "polar", "house", "snow sleigh wind ice"],
  ["Crystal lake", "kings_lift", "midnight_cyan", "polar", "house", "glass wind ice sleigh"],
  ["Last three", "nye_piano", "navy_gold", "city_aerial", "house", "tick tick tick lens"],
  ["Champagne dial", "nye_sax", "black_gold", "city_gold", "house", "tap tap tap shimmer"],
  ["Neon midnight", "nye_finale", "purple_gold", "neon_street", "house", "key key key velvet"],
  ["Golden commute", "km_chill_wave", "navy_gold", "city_gold", "house", "wind pass rail lens"],
  ["Over Long Beach", "km_fearless_first", "black_cyan", "city_aerial", "house", "air wind lift brush"],
  ["After hours", "km_groove_grove", "white_on_violet", "neon_street", "house", "pass snap pass tick"],
  ["Contact sheet", "mozart40", "white_on_black", "page", "gloock", "shutter slide shutter lens"],
  ["Page turn", "william_tell", "blue_white_yellow", "page", "house", "brush page stamp silk"],
  ["Cover story", "km_stay_the_course", "white_on_red", "page", "house", "page shutter brush key"],
  ["Snap track", "km_werq", "black_lime", "speed", "house", "zip stamp zip dock"],
  ["Fast lane", "km_raving_energy", "electric_blue_white_orange", "speed", "house", "kick rail slam kick"],
  ["Photo finish", "km_exhilarate", "black_white_orange", "speed", "house", "slam zip roll stamp"],
];
const clips = new Set(["city_aerial", "city_gold", "neon_street", "circuit"]);
export const FILMS = takes.map(([name, track, palette, ground, face, sounds, accessory], i) => {
  const [kind, direction, idea] = DIRECTIONS[Math.floor(i / 3)],
    take = i % 3;
  const key = "film-" + kind + "-" + (take + 1);
  return {
    key,
    name,
    kind,
    direction,
    idea,
    take,
    track,
    palette,
    ground,
    accessory,
    companion: accessory ? "qs-watch-s10--titanium-gold" : undefined,
    sounds: sounds.split(" "),
    house: face === "house",
    face: face === "house" ? "barlow-cond" : face,
    season: kind === "midnight" ? "new_year" : ["gift", "winter"].includes(kind) ? "christmas" : "off",
    festive: kind === "midnight" ? ["ny01", "ny03", "ny04"][take] : "",
    clip: clips.has(ground) ? "clip_" + ground : "",
  };
});

// Short-time energy flux in the actual decoded recording. Aim cuts at nearby
// attacks, not a free-running BPM clock on top of a rubato performance.
export function accents(buffer) {
  const x = buffer.getChannelData(0),
    step = Math.round(buffer.sampleRate * 0.01),
    list = [];
  let bass = 0,
    last = 0,
    old = 0;
  for (let j = 0; j + step < x.length && j < buffer.sampleRate * 12; j += step) {
    let power = 0;
    for (let i = j; i < j + step; i++) {
      bass += 0.035 * (x[i] - bass);
      power += bass * bass + 7 * (x[i] - last) ** 2;
      last = x[i];
    }
    power = Math.sqrt(power / step);
    list.push({ t: j / buffer.sampleRate, strength: Math.max(0, power - old) });
    old = 0.5 * old + 0.5 * power;
  }
  return list;
}
export function directCues(scene, st, peaks) {
  const T = st.duration,
    b = 60 / st.bpm;
  const snap = (target, w = 0.24) => {
    let high = 0,
      time = target;
    for (const p of peaks) {
      const gain = p.strength * (1 - Math.abs(p.t - target) / w);
      if (gain > high) {
        high = gain;
        time = p.t;
      }
    }
    return Math.round(time * 30) / 30;
  };
  const end = snap(T - 1.18, 0.29);
  const a = [0.85, 1.22, 0.68][scene.take],
    off = [0, 0.27, -0.16][scene.take];
  const times =
    scene.kind === "midnight"
      ? [0, b * 1.5, b * 3].map((x) => snap(x + 0.15, 0.105))
      : [snap(a), snap(2.44 + off, 0.33), snap(T * 0.59 + off, 0.36)];
  const third = times[2];
  const cues = { times: [...times, end], points: [third, third + b * 0.5, third + b], pulse: end };
  cues.marks = scene.sounds.map((sound, i) => ({
    t: cues.times[i],
    sound,
    pan: i === 3 ? 0 : (i % 2 ? 1 : -1) * [0.38, -0.35, 0.23][scene.take],
  }));
  if (scene.kind === "midnight") {
    cues.zero = snap(0.15 + 4.5 * b, 0.12);
    cues.fire = [cues.zero, snap(cues.zero + 2 * b), snap(cues.zero + 5 * b), snap(end - 0.81)].filter(
      (t, i, all) => t < end - 0.42 && (!i || t > all[i - 1] + 0.6),
    );
    cues.points = cues.fire.slice(0, 3);
  }
  if (scene.path && scene.season === "new_year" && !cues.fire) {
    // Spark trails and panned firework samples use the very same frame.
    cues.fire = [snap((times[1] + third) * 0.5, 0.22), snap((third + end) * 0.5, 0.21)];
  }
  return cues;
}

// Foley uses the mixer's room, recorded percussion and transient generators.
// The small transient at the named frame is distinct from the preceding air.
export function playMarks(marks, S, boom) {
  for (const { sound, t, pan } of marks) {
    const play = (id, gain, rate = 1) => S.hit(t, id, 1.6 * gain, pan, rate);
    const air = (length, gain) => S.swish(t - length, length, true, pan, gain);
    switch (sound) {
      case "air":
        air(0.61, 0.137);
        S.thump(t, 0.15, pan);
        break;
      case "silk":
        air(0.42, 0.131);
        play("cabasa", 0.14, 0.82);
        break;
      case "lens":
        S.key(t, 0.25);
        S.swish(t, 0.27, false, pan, 0.15);
        break;
      case "velvet":
        S.thump(t, 0.19, pan);
        play("bass_drum", 0.12);
        break;
      case "lift":
        S.reverseCymbal(t - 0.58, t, 0.13);
        boom(t, 0.23);
        break;
      case "brush":
        air(0.23, 0.135);
        play("shaker", 0.19, 0.83);
        break;
      case "shimmer":
        air(0.27, 0.1);
        play("triangle", 0.13);
        break;
      case "key":
        S.key(t, 0.18);
        play("clave", 0.14, 0.73);
        break;
      case "stamp":
        S.thump(t, 0.27, pan);
        play("cajon_slap", 0.17);
        break;
      case "snap":
        play("clap2", 0.23);
        S.key(t, 0.097);
        break;
      case "rim":
        play("rim", 0.23);
        break;
      case "tick":
        S.tock(t, 0.32, pan);
        break;
      case "slide":
        air(0.32, 0.17);
        play("guiro_hit", 0.115);
        break;
      case "tap":
        play("woodblock", 0.18);
        S.thump(t, 0.12, pan);
        break;
      case "drop":
        air(0.28, 0.09);
        S.thump(t, 0.32, pan);
        break;
      case "roll":
        S.tock(t - 0.19, 0.08, -pan);
        S.tock(t - 0.1, 0.14, 0);
        play("tom_lo", 0.2);
        break;
      case "rail":
        S.swish(t - 0.4, 0.46, false, -pan, 0.14);
        S.tock(t, 0.13, pan);
        break;
      case "magnet":
        air(0.19, 0.135);
        play("brake_drum", 0.11);
        S.key(t, 0.16);
        break;
      case "dock":
        S.tock(t, 0.164, pan);
        S.thump(t, 0.25, pan);
        break;
      case "switch":
        S.key(t, 0.14);
        S.key(t + 0.045, 0.09);
        S.thump(t, 0.2, pan);
        break;
      case "iris":
        S.swish(t - 0.25, 0.36, true, pan, 0.11);
        S.key(t, 0.166);
        break;
      case "rustle":
        play("cabasa", 0.22);
        play("shaker_up", 0.16, 0.76);
        break;
      case "tug":
        air(0.2, 0.123);
        play("guiro", 0.14, 1.3);
        break;
      case "open":
        air(0.49, 0.18);
        play("sleigh_shake", 0.23);
        boom(t, 0.27);
        break;
      case "sleigh":
        play("sleigh", 0.235);
        break;
      case "snow":
        play("shaker", 0.21, 0.68);
        S.swish(t, 0.35, false, pan, 0.09);
        break;
      case "wind":
        air(0.6, 0.167);
        play("shaker_up", 0.12);
        break;
      case "glass":
        play("triangle", 0.155, 1.05);
        S.tock(t, 0.1, pan);
        break;
      case "ice":
        play("bell_tree", 0.24);
        S.tock(t, 0.19, pan);
        S.key(t, 0.18);
        break;
      case "pass":
        air(0.39, 0.16);
        S.swish(t, 0.42, false, -pan, 0.13);
        S.thump(t, 0.13);
        break;
      case "shutter":
        S.key(t, 0.165);
        S.tock(t + 0.046, 0.13, pan);
        break;
      case "page":
        air(0.3, 0.136);
        play("shaker_up", 0.24, 1.3);
        break;
      case "zip":
        air(0.21, 0.2);
        S.key(t, 0.11);
        break;
      case "kick":
        play("bass_drum", 0.24);
        S.thump(t, 0.22, pan);
        break;
      case "slam":
        play("cajon", 0.28);
        boom(t, 0.27);
        break;
      default:
        throw Error("Unknown picture cue " + sound);
    }
  }
}
