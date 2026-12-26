// Art stays inside the same FullAd product plane for the whole commercial.
// The brightest edges sit outside the turning product and never cover text.
export function scenery(c, ad, m, { oval, grad, lens, halo }) {
  const { s, hot, ink, dark } = ad.stage;
  const { t, v, drift, strike, p, q, r, z } = m;
  const phase = (p + q + r + z) * 0.25;
  const line = (x, y, a, b, w, color) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke();
  };
  const sheen = grad(c, 100, 0, 900, 380, [dark, hot, ink, hot, dark]);
  const disc = (x, y, r, color) => oval(c, x, y, r, r, color);
  c.save();
  switch (s.family) {
    case 0: // Fluted curtains with a travelling highlight
      for (let x = 0; x < 1000; x += 25) {
        const alpha = 0.02 + 0.2 * Math.exp(-(((x - 120 - 760 * phase) / 115) ** 2));
        c.globalAlpha = alpha;
        c.fillStyle = grad(c, x, 0, x + 25, 0, [dark, hot, dark]);
        c.fillRect(x, 0, 25, 500);
      }
      break;
    case 1: // Machined titanium
      c.translate(500, 277);
      c.rotate(-0.62 + v * 0.3);
      for (let i = -12; i <= 12; i++) {
        const x = i * 61 + drift * 14;
        c.fillStyle = grad(c, x, 0, x + 59, 0, [dark, hot + "35", dark, ink + "69"]);
        c.fillRect(x, -630, 60, 1260);
      }
      line(-460 + phase * 900, -660, -460 + phase * 900, 620, 5, ink + "ad");
      break;
    case 2:
    case 12: {
      const warm = s.family === 12;
      const x = 260 + v * 160 + 75 * drift,
        y = 343 - 136 * phase;
      const sun = warm ? "#ffb04a" : "#9ce8ff";
      halo(c, x, y, 313, sun + "ab", 1);
      disc(x, y, 135, grad(c, x, y - 140, x, y + 125, ["#fff4c1", sun]));
      for (let i = 0; i < 5; i++) {
        c.fillStyle = grad(c, 0, 310 + i * 39, 0, 417 + i * 39, [warm ? "#973d1a" : "#13769a", dark]);
        c.beginPath();
        c.moveTo(0, 700);
        for (let j = 0; j <= 1000; j += 10)
          c.lineTo(j, 310 + i * 37 + Math.sin(j * 0.011 + t * (0.28 + i * 0.1) + i) * 24);
        c.lineTo(1000, 720);
        c.fill();
      }
      break;
    }
    case 3:
    case 13:
      for (let i = 0; i < 2; i++) {
        const x = 500 + (i ? 1 : -1) * (147 + 60 * Math.sin(t + v));
        halo(c, x, 245, 227, i ? ink + "81" : hot + "c0", 0.9);
        if (s.family === 13)
          for (let j = 0; j < 4; j++) {
            const a = x + 80 * j - 165 + phase * 125;
            line(a - 25, 175, a + 63, 279, 12, ink + "42");
            line(a + 63, 279, a - 25, 383, 12, ink + "42");
          }
      }
      break;
    case 4:
    case 10:
      for (let i = 0; i < 6; i++) {
        c.save();
        c.translate(500 + (i - 3) * 142, 300);
        c.rotate((s.family === 4 ? 0.2 : -0.38) + (v - 1) * 0.25 + 0.09 * drift);
        c.shadowBlur = 24;
        c.shadowOffsetX = 18;
        c.shadowColor = "#00000070";
        c.fillStyle = i % 2 ? dark : grad(c, -120, 0, 178, 78, [dark, hot + "69", dark]);
        c.fillRect(-105, -510, 208, 1100);
        line(-103, -540, -103, 540, 2, ink + "8a");
        c.restore();
      }
      break;
    case 5:
      for (let i = 0; i < 4; i++) {
        const x = 90 + i * 208 + drift * 48;
        c.fillStyle = grad(c, x, 0, x + 213, 60, [ink + "63", hot + "27", ink + "09", hot + "54"]);
        c.beginPath();
        c.roundRect(x, 80 + 50 * (i % 2), 204, 363, 58);
        c.fill();
        c.strokeStyle = ink + "89";
        c.lineWidth = 2;
        c.stroke();
      }
      break;
    case 6:
    case 14:
      for (let i = 0; i <= 50; i++) {
        const x = i * 20,
          y = i % 5 ? 16 : 40;
        line(x, 120, x, 120 + y, 2, hot + "8f");
        line(x, 465, x, 465 - y, 2, hot + "8f");
        if (i % 5 === 0) line(x, 170, x, 402, 1, hot + "4a");
      }
      line(140 + 720 * phase, 123, 140 + 720 * phase, 459, 4, ink + "9b");
      break;
    case 7: // leave the city footage visible
      break;
    case 8:
      for (const side of [-1, 1]) {
        const x = 500 + side * (257 + 42 * drift);
        for (const j of [-26, 0, 26]) line(x + j + 100, 0, x + j - 160, 560, j ? 5 : 24, sheen);
        lens(c, x - 26, 268, 9 + 11 * strike, ink);
      }
      break;
    case 9:
      for (let j = 0; j < 5; j++) {
        const a = t * 0.62 + (j * Math.PI * 2) / 5;
        oval(c, 500 + 336 * Math.cos(a), 475 + 47 * Math.sin(a), 12, 4, hot);
      }
      break;
    case 11:
    case 15:
      for (let i = 0; i < 22; i++) {
        const a = (i * Math.PI) / 11 + 0.14 * phase;
        line(
          500 + 192 * Math.cos(a),
          288 + 192 * Math.sin(a),
          500 + 614 * Math.cos(a),
          288 + 614 * Math.sin(a),
          6 + 8 * strike,
          hot + "4a",
        );
      }
      break;
  }
  c.restore();
}
