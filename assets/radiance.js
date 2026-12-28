branches.push("คมอรุณ", "ย่างเงา", "นักธนูลม", "ดาวเหนือ", "ผู้พิทักษ์", "กำปั้นเพลิง");
talents.push(
  "ดาบ +4",
  "หอก +5",
  "ค้อน +8",
  "เอื้อมไกลขึ้น",
  "คมคู่ +20%",
  "หลบไวขึ้น",
  "เงายาวขึ้น",
  "ทะลวง +12",
  "ฟื้น 5 HP",
  "ประกายสายฟ้า",
  "ธนู +5",
  "ลูกศรเร็วขึ้น",
  "ยิงไกลขึ้น",
  "ชาร์จเร็วขึ้น",
  "ลูกศรเพลิง +12",
  "เวท +8",
  "ฟื้นมานาเร็วขึ้น",
  "รักษาแรงขึ้น",
  "แช่แข็งนานขึ้น",
  "ดาวตก +18",
  "ชีวิต +10",
  "เกราะ +1",
  "มานา +15",
  "ลดความเสียหาย",
  "ชีวิต +25",
  "หมัด +3",
  "ต่อยเร็วขึ้น",
  "ระยะหมัด",
  "หมัด +5",
  "หมัดเพลิง +12",
);
function bolt(s) {
  let x = X(s.x),
    y = Y(s.y) - elevation(s.x, s.y) - 11;
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(s.dy, s.dx));
  let col = s.hostile
    ? "#ff8854"
    : s.dart
      ? "#8ef1d6"
      : s.blast
        ? "#ff963b"
        : "#ffe9ac";
  if (quality) glow(0, 0, s.blast ? 24 : 14, col + "7f");
  if (s.hostile) {
    for (let i = 0; i < 10; i++)
      box(
        -i * 2,
        -4 + i * 0.4 + Math.sin(t * 19 + i) * 1.6,
        3,
        8 - i * 0.8,
        col,
      );
    oval(1, 0, 4, 4, "#ffffc5");
  } else {
    box(-12, -2, 23, 4, ink);
    box(-12, -1, 22, 2, "#e7b972");
    for (let j = 0; j < 5; j++) {
      box(6 + j, -4 + j, 2, 9 - j * 2, j ? "#f5fcff" : "#7296b3");
      box(-13 + j, -4 + j, 3, 2, col);
      box(-13 + j, 3 - j, 3, 2, col);
    }
    if (s.blast)
      for (let j = 0; j < 9; j++)
        box(
          -13 - j * 2,
          Math.sin(t * 28 + j) * 3,
          3,
          2,
          j % 2 ? "#ff7e48" : "#ffff77",
        );
  }
  c.restore();
}
function skillArt(x, y, a) {
  let { arc, heading, weapon: w, cast, wave, dash, rank } = a;
  if (dash)
    for (let j = 0; j < (rank ? 12 : 6); j++) {
      let q = (t * 6 + j / 6) % 1;
      box(
        x - a.face * q * 43,
        y - 5 - j * 2,
        14 * a.face,
        1 + (j % 2),
        j % 2 ? "#c8ffff" : "#98b9ff",
      );
    }
  if (arc > 0) {
    let end = heading + 1.25 - arc * 9,
      r = [46, 70, 49, 18, 32][w];
    c.save();
    c.translate(x, y - 12);
    c.rotate(end);
    for (let j = 0; j < 28; j++) {
      let v = j / 28,
        u = -v * 1.85,
        h = Math.sin(v * Math.PI) * 7;
      let d = r + Math.sin(v * 3) * 4;
      box(
        Math.cos(u) * d,
        Math.sin(u) * d,
        3 + h * 0.42,
        h + 1,
        rank ? "#ffad65" : "#49d3d9",
      );
      box(Math.cos(u) * (d + 3), Math.sin(u) * (d + 3), 3, 3, "#fff4d7");
      if (rank && j % 2)
        box(Math.cos(u) * d * 0.72, Math.sin(u) * d * 0.72, 3, 3, "#ffe494");
    }
    c.restore();
  }
  if (wave > 0) {
    let v = 1 - wave / 0.46,
      r = v * (cast === 2 ? 52 : 112),
      color = ["#95ffeb", "#aff1ff", "#abff81", "#ffb551"][cast];
    if (quality) glow(x, y, r + 14, color + "40");
    for (let j = 0; j < 12; j++) {
      let angle = (j * Math.PI) / 6 + v * 0.7,
        px = x + Math.cos(angle) * r,
        py = y + Math.sin(angle) * r * 0.75,
        h = Math.sin(v * 3.14);
      if (cast === 1) {
        for (let u = 0; u < 12; u++)
          box(
            px - 5 + u * 0.5,
            py - u * 2 * h,
            11 - u,
            3,
            u % 3 ? "#8ad5ff" : "#fff",
          );
      } else if (cast === 2) {
        box(px - 1, py - 7 - v * 15, 3, 9, color);
        box(px - 4, py - 4 - v * 15, 9, 3, color);
      } else if (cast === 3) {
        for (let u = 0; u < 12; u++)
          box(
            px + u,
            py - u * 3 - 56 * (1 - v),
            8 - u * 0.5,
            6,
            u > 4 ? "#ff744c" : color,
          );
      } else {
        box(px - 3, py, 7, 2, color);
        box(px, py - 3, 2, 7, "#fff");
      }
    }
  }
}
// District order is the map's stable ID (not its position in the world grid).
// Skylight, night bounce, water, local airborne detail, morning mist density.
const districtLight = [
  ["ffe4ae", "645b92", "346689", "wind", 0.53], // Dragon summit
  ["c2f6ff", "439dc2", "3a94ae", "snow", 0.42],
  ["fffae2", "74afe0", "3b9da8", "wind", 0.94],
  ["ffcaff", "a165ea", "51509c", "stars", 0.44],
  ["ffe0c5", "51ac99", "318b7a", "petal", 0.72],
  ["fff2a4", "54b7b2", "258c96", "fly", 0.74], // Emerald Brook
  ["ffce69", "dc8649", "348591", "dust", 0.2],
  ["ffb279", "bf5767", "42627d", "dust", 0.18],
  ["99ffff", "499bdf", "197fb4", "spray", 0.67],
  ["c8a5ff", "ac70fb", "4369a0", "spore", 0.92],
  ["afe6b8", "3aa19f", "296877", "spore", 1],
  ["ffe292", "d37e59", "389eac", "dust", 0.06],
  ["b1ffe1", "49b5cf", "1f9faa", "spray", 0.63],
  ["e2c6e1", "9283cc", "4b6684", "wind", 0.56],
  ["ff8c50", "ff5340", "694661", "coal", 0.22], // Fire crags
  ["c093fa", "8853e7", "3c417f", "spore", 0.83],
  ["e3fffa", "78beff", "367b9a", "snow", 0.62],
  ["addeff", "5a9cee", "2d7695", "spray", 0.85],
  ["ffe1ed", "e59ede", "399a9d", "petal", 0.68],
  ["ffbf8b", "ff8251", "476495", "lantern", 0.46],
  ["eaffac", "96c96c", "298775", "leaf", 0.95],
  ["bfcfff", "8b99fc", "2c65a1", "stars", 0.52],
  ["fff0ce", "f5ac86", "407d91", "paper", 0.38],
  ["ff9e90", "e368aa", "674b8d", "coal", 0.56],
  ["ffd1f3", "ad8cff", "5f7cba", "petal", 0.91],
  ["ddfaff", "6cf4d4", "4793c1", "snow", 0.57],
  ["e2c2ff", "9686ff", "584ea1", "stars", 0.33],
  ["cfe6a8", "428793", "23687a", "leaf", 0.78],
  ["fff3fd", "7cdfef", "3599b0", "spray", 0.58],
  ["ffd39b", "ffa74b", "326885", "lantern", 0.63],
  ["ffe488", "f3a535", "50918b", "fly", 0.34],
  ["b1f5e7", "48d7b6", "1d8183", "leaf", 0.73],
  ["efcafa", "86e5fa", "5b6eaf", "spore", 0.44],
  ["ccdfff", "80a7ff", "356bb5", "stars", 0.77],
  ["ffc187", "ef7e44", "467786", "dust", 0.32],
  ["ffdeec", "ec94f6", "398eb9", "prism", 0.71],
].map(([sun, night, water, kind, mist]) => ({
  sun: parseInt(sun, 16),
  night: parseInt(night, 16),
  water: parseInt(water, 16),
  kind,
  mist,
}));
let skyFrame;
function lightEase(a, b, x) {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
}
function lightMix(a, b, k) {
  if (k === 0 || a === b) return a;
  if (k === 1) return b;
  let v = 0;
  for (let i = 0; i <= 16; i += 8) {
    const l = (a >> i) & 255;
    v |= Math.round(l + (((b >> i) & 255) - l) * k) << i;
  }
  return v;
}
function lightHex(n) {
  return "#" + n.toString(16).padStart(6, "0");
}
// Blend adjacent skies for twelve tiles on both sides, including corners.
function localSky(x, y) {
  const sample = (u, v) =>
    districtLight[zone(clamp(u, 0, N - 1), clamp(v, 0, N - 1))];
  const west = sample(x - 12, y - 12),
    east = sample(x + 12, y - 12),
    south = sample(x - 12, y + 12),
    far = sample(x + 12, y + 12);
  if (west === far) return west;
  const u = lightEase(0, 24, (x + 12) % 160),
    v = lightEase(0, 24, (y + 12) % 160);
  const mix = (k) =>
    lightMix(lightMix(west[k], east[k], u), lightMix(south[k], far[k], u), v);
  const row = (a, b) => a.mist + (b.mist - a.mist) * u;
  return {
    sun: mix("sun"),
    night: mix("night"),
    water: mix("water"),
    kind: sample(x, y).kind,
    mist: row(west, east) * (1 - v) + row(south, far) * v,
  };
}
function beginDaylight() {
  const hr = p.time,
    sky = localSky(p.x, p.y),
    phase = ((hr - 12) * Math.PI) / 12,
    sun = Math.cos(phase),
    side = Math.sin(phase),
    day = lightEase(-0.32, 0.43, sun),
    dark = 1 - day,
    warm = 1 - lightEase(0, 0.59, Math.abs(sun - 0.085)),
    clear = p.weather === 1 ? 0.23 : p.weather === 2 ? 0.42 : 1,
    dawn = warm * (1 - lightEase(9, 15, hr)),
    dusk = warm - dawn,
    gold = warm * clear,
    lit = day * clear,
    lamp = 1 - lightEase(-0.26, 0.31, sun),
    // The moon takes over the shadow as the sun drops below the horizon.
    dir = side * (2 * lightEase(-0.52, 0.02, sun) - 1),
    low = Math.abs(dir),
    key = lightMix(sky.sun, 0xfff2c8, 0.18),
    beam = lightMix(
      lightMix(key, hr < 12 ? 0xffc58c : 0xff9c46, gold),
      0xb5e6ff,
      dark * 0.86,
    ),
    water = lightMix(
      lightMix(sky.water, 0x204668, 0.52 * dark),
      0x435e78,
      (1 - clear) * 0.52,
    );
  skyFrame = {
    day,
    dark,
    sun,
    side,
    dir,
    warm,
    gold,
    dawn,
    dusk,
    lit,
    clear,
    lamp,
    kind: sky.kind,
    dx: dir * (0.56 + 0.82 * low) * clear,
    dy: 0.18 + (0.09 + 0.33 * low) * clear,
    shade: 0.095 + 0.18 * lit + 0.052 * dark * clear + 0.12 * gold,
    mist: sky.mist,
    tint: lightHex(sky.night),
    key: lightHex(key),
    beam: lightHex(beam),
    lake: lightHex(water),
    foam: lightHex(lightMix(water, beam, 0.38)),
    glint: lightHex(lightMix(beam, 0xffffff, 0.38)),
    window: lightHex(
      lightMix(lightMix(0x99edea, beam, 0.22 + 0.64 * gold), 0x354780, dark),
    ),
    horizon: lightHex(lightMix(0x111971, sky.night, 0.28)),
    reflection: W * (0.5 - 0.34 * dir),
  };
  return skyFrame;
}

// Highlights drift over world-anchored wavelets. A bright column follows the light source.
function lakeLight(a, b, x, y) {
  const s = skyFrame;
  box(a, b, T, T, s.lake);
  const up = tiles[(y - 1) * N + x];
  if (up && up !== "water" && up !== "dock") {
    box(a, b, T, 9, "#12274157");
    box(a, b + 9, T, 5, "#18254130");
    for (let j = 0; j < 5; j++)
      box(a + 6 * j, b + 7, 5, 4 + Math.floor(rand(x, y, j) * 9), "#172f5050");
  }
  // The bank mirrors nearby trunks and crowns in broken, drifting strips.
  if (quality === 2) {
    for (let d = 1; d <= 2; d++) {
      const o = cells[(y - d) * N + x];
      if (!o || o.type !== "resource" || o.sub || !active(o)) continue;
      for (let j = 0; j < 8; j++) {
        const h = (d - 1) * T + 4 * j,
          u = a + 16 + Math.sin(t * 1.7 + j * 2) * 2;
        const w =
          h < 9 ? 4 : Math.min(15, Math.max(0, Math.floor((55 - h) * 0.62)));
        if (w > 0) {
          box(u - w, b + 4 * j, w * 2, 3, "#10234370");
          box(u - w + 1, b + 4 * j + 2, w, 1, palettes[o.i][0] + "87");
        }
      }
    }
  }
  const glimmer =
    (1 -
      lightEase(
        3,
        Math.max(W * 0.2, 55),
        Math.abs(a + 16 - s.reflection + 18 * Math.sin(y * 0.65 + t * 0.6)),
      )) *
    s.clear;
  for (let j = 0; j < [3, 5, 8][quality]; j++) {
    const seed = rand(x, y, j),
      phase = seed * 27 + t * (1.4 + seed),
      r = Math.sin(phase),
      u = a + 4 + seed * 13 + 4 * r,
      v = b + 2 + ((j * 5 + seed * 3) % 28);
    box(u, v, 3 + j, 1, j % 2 ? s.foam : "#13385c52");
    if (quality && r + glimmer * 1.5 > 1.03) {
      box(u - 2, v, 7 + j, 2, s.beam + "6a");
      box(u, v, 3 + j, 1, s.glint);
      if (!softFlash && r * glimmer > 0.72 && seed > 0.6)
        box(u + 3, v - 2, 1, 5, "#ffffe0");
    }
    if (quality === 2 && s.dawn > 0.04 && !p.weather && !j) {
      c.globalAlpha = 0.19 * s.dawn;
      oval(a + 10 + r * 10, b + 7 + seed * 20, 21, 3, "#ffefd6");
      c.globalAlpha = 1;
    }
  }
}
function groundLight(x, y, a, b) {
  if (!quality) return;
  const s = skyFrame,
    n = y * N + x,
    k = tiles[n],
    r = rand(x, y, 37);
  if (p.weather === 1) {
    const wet = k === "water" || k === "dock",
      road = k === "path" || paving.has(n);
    if (!wet && r < (road ? 0.45 : 0.085)) {
      const u = a + 12 + rand(y, x, 29) * 7,
        v = b + 9 + rand(x, y, 8) * 15;
      box(u - 8, v - 2, 17, 5, "#1e446751");
      box(u - 11, v, 21, 2, "#8cd3f449");
      box(u - 6, v + 3, 11, 1, "#aaa8db67");
      box(u + Math.sin(t * 2 + x) * 3, v - 1, 6, 1, s.glint + "8c");
    }
    if (r < (wet ? 0.53 : road ? 0.24 : 0.09)) {
      const q = (r * 137 + t * (1.07 + r)) % 1,
        u = a + 6 + rand(x, y, 26) * 20,
        v = b + 5 + rand(y, x, 14) * 22;
      c.globalAlpha = 0.72 * (1 - q);
      if (q < 0.18) box(u, v - 3, 1, 3, "#e9fbff");
      else {
        c.strokeStyle = "#bdecff";
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(u, v, q * 6, q * 2.8, 0, 0, Math.PI * 2);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  } else if (!p.weather && k === "grass" && r < 0.24 && s.dawn > 0.04) {
    const u = a + rand(y, x) * 29,
      v = b + rand(x, y, 17) * 29;
    c.globalAlpha =
      s.dawn * (softFlash ? 0.5 : 0.5 + 0.47 * Math.sin(t * 1.8 + x * 7 + y));
    box(u, v, 3, 1, "#ffffe1");
    box(u + 1, v - 1, 1, 3, "#cfffff");
    c.globalAlpha = 1;
  }
}
const tallVenue = (o) => o.type === "venue" && (o.sub === 4 || o.sub === 5);
const shadowShapes = {
  tree: [
    -4, 0, -4, 16, -14, 16, -14, 20, -20, 20, -20, 25, -24, 25, -24, 36, -19,
    36, -19, 42, -13, 42, -13, 49, -7, 49, -7, 53, 8, 53, 8, 50, 16, 50, 16, 43,
    20, 43, 20, 39, 24, 39, 24, 27, 19, 27, 19, 21, 12, 21, 12, 18, 4, 18, 4, 0,
  ],
  roof: [
    -34, 0, -34, 32, -41, 32, -24, 58, 15, 58, 15, 65, 28, 65, 28, 54, 41, 32,
    34, 32, 34, 0,
  ],
  actor: [
    -6, 0, -6, 10, -9, 11, -9, 20, -5, 20, -5, 23, -8, 23, -8, 32, -5, 32, -5,
    36, 6, 36, 6, 32, 9, 32, 9, 23, 5, 23, 5, 20, 9, 20, 9, 10, 6, 10, 6, 0, 2,
    0, 2, 7, -2, 7, -2, 0,
  ],
  tent: [-25, 0, -21, 14, -5, 40, 6, 40, 22, 14, 25, 0],
  stone: [-12, 0, -11, 11, -6, 16, 5, 16, 14, 8, 14, 0],
  pillar: [-8, 0, -5, 29, -2, 34, 3, 34, 7, 26, 8, 0],
};
function caster(o) {
  switch (o.type) {
    case "house":
    case "shop":
    case "venue":
      return "roof";
    case "resource":
      return !o.sub ? "tree" : o.sub === 1 ? "stone" : null;
    case "station":
      return o.part <= 3 ? "tent" : null;
    case "portal":
    case "obelisk":
    case "lamp":
      return "pillar";
    case "bench":
    case "chest":
    case "ruin":
      return "stone";
    case "life":
    case "npc":
    case "citizen":
    case "patrol":
    case undefined:
      return "actor";
    default:
      return null;
  }
}
function canopyLight(list, s) {
  c.save();
  for (const o of list) {
    if (o.type !== "resource" || o.sub || (scenery && dist(o, scenery) < 1.7))
      continue;
    const x = X(o.x),
      y = Y(o.y) - elevation(o.x, o.y);
    c.globalAlpha = 0.095 * s.lit;
    oval(x + s.dx * 22, y + 8, 27, 10, "#172141");
    c.globalAlpha = 0.28 * s.lit;
    for (let j = 0; j < 10; j++) {
      let u =
          x + (rand(o.id, j, 6) - 0.5) * 65 + s.dx * 28 + Math.sin(j + t) * 2,
        v = y + rand(j, o.id, 9) * 25 - 6;
      box(u, v, 2 + (j % 6), 1 + (j % 3), s.beam);
      if (j % 3 === 1) box(u + 3, v + 3, 3, 2, s.glint);
    }
  }
  c.restore();
}
function groundShadows(list) {
  const s = skyFrame;
  if (!quality) return;
  if (quality === 2 && s.lit > 0.32) canopyLight(list, s);
  c.save();
  c.fillStyle = "#11182f";
  c.globalAlpha = s.shade;
  // A single path keeps overlapping canopies from building up opaque shadows.
  c.beginPath();
  const partner = party.friend;
  const withFriend =
    partner && !partner.inside && dist(partner, p) < Math.max(W, H) / T + 16;
  for (let i = 0; i < list.length + (withFriend ? 1 : 0); i++) {
    const o = i < list.length ? list[i] : partner;
    const shape = caster(o);
    if (!shape || (shape === "tree" && scenery && dist(o, scenery) < 1.7))
      continue;
    let x = X(o.x),
      y = Y(o.y) - elevation(o.x, o.y),
      scale =
        shape === "roof" && tallVenue(o) ? 1.45 : o.max && o.j === 0 ? 1.64 : 1;
    const pts = shadowShapes[shape];
    const width = shape === "roof" ? 1 : scale;
    if (shape === "tree") x += Math.round(Math.sin(t * 1.5 + o.id));
    if (o === p) {
      x += wingLift * s.dx;
      y += wingLift * s.dy;
    }
    c.save();
    c.transform(width, 0, s.dx * scale, s.dy * scale, x, y);
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.restore();
  }
  c.fill();
  c.restore();
}
// Rim lights belong to the sprite, so nearer objects can occlude them.
function eaves(o, x, y) {
  const s = skyFrame,
    side = s.dir > 0 ? -1 : 1;
  if (o.type !== "house" && o.type !== "venue") return;
  const b = y - (tallVenue(o) ? 28 : 0);
  c.save();
  c.globalAlpha *= 0.35 * s.clear + 0.23 * s.gold;
  box(x - 22, b - 59, 43, 2, s.glint);
  for (let i = 0; i < 6; i++)
    box(x + side * (38 - i * 3) - 2, b - 32 - i * 4, 4, 3, s.beam);
  c.restore();
  if (s.lamp > 0.01) {
    c.save();
    c.globalAlpha *= s.lamp;
    for (const d of [-1, 1]) {
      const a = x + 21 * d;
      for (const u of [-5, 1])
        for (const v of [-19, -13]) box(a + u, b + v, 4, 4, "#fff4ac");
      if (o.type === "venue") box(x + 29 * d - 2, y - 20, 4, 6, "#fffac7");
      if (tallVenue(o))
        for (const u of [-5, 1]) box(x + 20 * d + u, y - 23, 4, 12, "#ffdf80");
    }
    c.restore();
  }
}

// The night veil and its light falloff are reused across frames. No pixel readback.
let shadeCanvas, falloff;
function nightVeil(s, lights, amount) {
  if (amount < 0.003) return;
  if (!quality || !document.createElement) {
    c.save();
    c.globalAlpha = amount * 0.74;
    box(0, 0, W, H, s.horizon);
    c.restore();
    return;
  }
  if (!shadeCanvas) {
    shadeCanvas = document.createElement("canvas");
    falloff = document.createElement("canvas");
    falloff.width = falloff.height = 96;
    const stamp = falloff.getContext("2d"),
      g = stamp.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.23, "#ffffffee");
    g.addColorStop(0.65, "#ffffff58");
    g.addColorStop(1, "#ffffff00");
    stamp.fillStyle = g;
    stamp.fillRect(0, 0, 96, 96);
  }
  const div = quality === 1 ? 3 : 2,
    w = Math.ceil(W / div),
    h = Math.ceil(H / div);
  if (shadeCanvas.width !== w || shadeCanvas.height !== h) {
    shadeCanvas.width = w;
    shadeCanvas.height = h;
  }
  const m = shadeCanvas.getContext("2d");
  const g = m.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, s.horizon);
  g.addColorStop(1, "#0e1b58");
  m.fillStyle = g;
  m.fillRect(0, 0, w, h);
  m.save();
  m.globalCompositeOperation = "destination-out";
  for (const [x, y, r, power] of lights) {
    m.globalAlpha = power;
    m.drawImage(
      falloff,
      (x - r) / div,
      (y - r) / div,
      (2 * r) / div,
      (2 * r) / div,
    );
  }
  m.restore();
  c.save();
  c.imageSmoothingEnabled = true;
  c.globalAlpha = amount * 0.64;
  c.globalCompositeOperation = "multiply";
  c.drawImage(shadeCanvas, 0, 0, w * div, h * div);
  c.globalAlpha = amount * 0.56;
  c.globalCompositeOperation = "source-over";
  c.drawImage(shadeCanvas, 0, 0, w * div, h * div);
  c.restore();
}
function gatherLights(list, x, y) {
  const s = skyFrame,
    lights = [[x, y - 12, fed(4) ? 182 : 97, 0.9, "#ffdd91", 0.11 * s.dark]],
    strength = Math.max(s.lamp, p.weather === 1 ? 0.24 : 0);
  const add = (u, v, r, power, color, intensity) => {
    if (u > -r && u < W + r && v > -r && v < H + r)
      lights.push([u, v, r, power, color, intensity]);
  };
  if (party.friend && !party.friend.inside) {
    const a = party.friend;
    add(
      X(a.x),
      Y(a.y) - elevation(a.x, a.y) - 12,
      73,
      0.79,
      "#ffdb8a",
      0.09 * s.dark,
    );
  }
  for (const o of list) {
    const a = X(o.x),
      b = Y(o.y) - elevation(o.x, o.y);
    switch (o.type) {
      case "house":
      case "shop":
      case "venue": {
        if (strength < 0.02) break;
        const high = tallVenue(o);
        add(
          a,
          b - (high ? 27 : 12),
          high ? 89 : 72,
          0.84 * strength,
          "#ff9b38",
          0.27 * strength,
        );
        if (quality && o.type !== "shop")
          for (const d of [-1, 1]) {
            add(
              a + d * 21,
              b - (high ? 17 : 14),
              26,
              strength,
              "#ffca53",
              0.38 * strength,
            );
            if (high)
              add(a + d * 21, b - 42, 21, strength, "#ffbc49", 0.29 * strength);
          }
        break;
      }
      case "fire":
      case "camp":
      case "lamp": {
        const flame = o.type !== "lamp",
          r = flame ? 101 : 60;
        add(
          a,
          b - (o.type === "camp" ? 9 : 19),
          r + (softFlash ? 0 : 4 * Math.sin(t * 5 + o.x)),
          0.98,
          flame ? "#ff8334" : "#ffc860",
          0.14 + 0.29 * strength,
        );
        break;
      }
      case "portal":
      case "obelisk":
        add(a, b - 18, 63, 0.91, "#57faff", 0.26 + 0.1 * s.dark);
        break;
      case "wonder":
        if (o.kind === "prize")
          add(a, b - 21, 75, 0.85, heirloomTint[o.j], 0.22);
        break;
      case "resource": {
        if (!o.sub && s.kind === "spore" && quality && rand(o.id, 5) > 0.53)
          add(a, b - 30, 42, 0.66, s.tint, 0.18 + 0.21 * s.dark);
        break;
      }
    }
  }
  if (strength > 0.02 && quality)
    for (const [a, b, lit] of roadPosts)
      if (lit) add(a, b - 18, 59, 0.94 * strength, "#ffb345", 0.29 * strength);
  return lights;
}
function lampPools(lights) {
  const s = skyFrame;
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [x, y, r, power, col, intensity] of lights) {
    if (intensity < 0.004) continue;
    c.globalAlpha = intensity * 1.13;
    glow(x, y, r, col);
    if (quality && intensity > 0.12 && r >= 50) {
      c.save();
      c.translate(x, y + 22);
      c.scale(1, 0.28);
      c.globalAlpha = intensity * 0.62;
      glow(0, 0, r * 0.74, col);
      c.restore();
      if (p.weather === 1)
        for (let j = 0; j < 7; j++) {
          const len = 5 + Math.floor(rand(Math.floor(x + cx), j) * 14);
          c.globalAlpha = intensity * (1 - j * 0.11);
          box(
            x - len / 2 + Math.sin(t * 3 + j) * 6,
            y + 24 + j * 4,
            len,
            1 + (j % 2),
            j % 2 ? col : "#ffecaa",
          );
        }
    }
  }
  c.restore();
}
function lightWrap(x, n) {
  return x - n * Math.floor(x / n);
}
function shafts(s) {
  if (!quality || p.weather === 1) return;
  const opacity =
    (0.045 + 0.088 * s.gold + 0.018 * s.dawn - 0.018 * s.dark) *
    (softFlash ? 0.62 : 1);
  const span = 212,
    skew = s.dir * 0.74 - 0.13;
  c.save();
  c.globalCompositeOperation = "screen";
  c.transform(1, 0, skew, 1, -skew * H * 0.5, 0);
  const offset = lightWrap(-cx * 0.43 + cy * skew * 0.43 + t * 2.5, span * 3);
  for (let j = -4; j * span < W + H * 0.5; j++) {
    const x = j * span + offset + Math.sin(j * 2.094395 + t * 0.27) * 43;
    if (x < -H * 0.5 - 130 || x > W + H * 0.5) continue;
    const g = c.createLinearGradient(x, 0, x + 118, 0);
    g.addColorStop(0, s.beam + "00");
    g.addColorStop(0.28, s.beam);
    g.addColorStop(0.46, s.beam + "83");
    g.addColorStop(0.57, s.beam + "bb");
    g.addColorStop(1, s.beam + "00");
    c.globalAlpha = opacity;
    box(x, 0, 118, H, g);
    if (quality === 2) {
      c.globalAlpha = opacity * 0.32;
      box(x + 14, 0, 17, H, s.glint);
      box(x + 37, 0, 4, H, s.glint);
      box(x + 68, 0, 8, H, s.glint);
    }
  }
  c.restore();
}
function lightAir(s) {
  c.save();
  // Opposing warm and cool gradients anchor the sun at the side facing the shadows.
  const x = W * (0.5 - 0.59 * s.dir);
  const sky = c.createLinearGradient(x, 0, W - x, H);
  sky.addColorStop(0, s.key + "d7");
  sky.addColorStop(1, s.tint + "68");
  c.globalAlpha = 0.072 + 0.027 * s.dark;
  box(0, 0, W, H, sky);
  if (s.gold > 0.001) {
    const g = c.createLinearGradient(x, 0, W - x, H);
    g.addColorStop(0, s.dawn > s.dusk ? "#ffd08b" : "#ff9e35");
    g.addColorStop(0.45, s.dawn > s.dusk ? "#ffc5906a" : "#ff803a86");
    g.addColorStop(1, s.dawn > s.dusk ? "#8ba6e0a0" : "#773779ab");
    c.globalAlpha = s.gold * 0.21;
    box(0, 0, W, H, g);
    if (quality) {
      c.globalCompositeOperation = "overlay";
      c.globalAlpha = s.gold * 0.74;
      box(0, 0, W, H, g);
      c.globalCompositeOperation = "source-over";
    }
  }
  if (p.weather) {
    c.globalAlpha = p.weather === 1 ? 0.24 : 0.22;
    box(0, 0, W, H, p.weather === 1 ? "#223761" : "#d4e3e9");
  }
  c.restore();
}
function lighting(list, x, y) {
  const s = skyFrame,
    lights = gatherLights(list, x, y);
  lightAir(s);
  nightVeil(s, lights, s.dark * 0.6);
  shafts(s);
  lampPools(lights);
  if (quality) {
    const shade = c.createRadialGradient(
      W * 0.5,
      H * 0.49,
      Math.min(W, H) * 0.28,
      W * 0.5,
      H * 0.5,
      Math.hypot(W, H) * 0.54,
    );
    shade.addColorStop(0, "#17183600");
    shade.addColorStop(0.63, "#1413370f");
    shade.addColorStop(1, "rgba(20,14,51," + (0.38 + 0.09 * s.dark) + ")");
    box(0, 0, W, H, shade);
  }
}

function weatherArt() {
  const s = skyFrame,
    rain = p.weather === 1,
    fog = p.weather === 2;
  const vapor = fog ? 0.34 : rain ? 0.09 : s.mist * s.dawn * 0.2;
  if (quality && vapor > 0.005) {
    c.save();
    for (let j = 0; j < quality * 4 + 3; j++) {
      const x =
          lightWrap(
            rand(j, 55) * (W + 400) + t * (6 + (j % 4)) - cx * 0.64,
            W + 400,
          ) - 200,
        y =
          lightWrap(
            rand(j, 81) * (H + 120) + Math.sin(t * 0.21 + j) * 14 - cy * 0.62,
            H + 120,
          ) - 60;
      c.save();
      c.globalAlpha = vapor * (0.59 + 0.34 * rand(j, 21));
      c.translate(x, y);
      c.scale(1, fog ? 0.24 : 0.14);
      glow(
        0,
        0,
        175 + rand(3, j) * 56,
        s.dark > 0.6 ? "#9bbdeb" : rain ? "#c5e4ff" : "#fff6dc",
      );
      c.restore();
    }
    c.restore();
  }
  if (!rain) return;
  const wind = 30 + 13 * Math.sin(t * 0.36);
  c.save();
  for (let j = 0; j < [45, 94, 164][quality]; j++) {
    const near = j % 3 === 0,
      d = near ? 0.96 : 0.58,
      x = lightWrap(
        rand(j, 86) * W + 32 * t * d - 36 * Math.cos(t * 0.36) * d - cx * d,
        W,
      ),
      y =
        lightWrap(rand(j, 45) * H + t * (near ? 249 : 164) - cy * d, H + 16) -
        12;
    c.globalAlpha = near ? 0.54 : 0.27;
    box(x, y, 1, near ? 6 : 4, "#caeeff");
    if (near) box(x + (wind > 21 ? 1 : 0), y + 6, 1, 4, "#e6faff");
  }
  c.restore();
}
function aurora(s) {
  if (s.dark < 0.03 || p.weather || !quality) return;
  const band = quality === 2 ? 5 : 10;
  c.save();
  const g = c.createLinearGradient(0, 0, 0, H * 0.54);
  g.addColorStop(0, "#78f3fe00");
  g.addColorStop(0.45, "#82ffd0aa");
  g.addColorStop(0.85, "#57ffdc");
  g.addColorStop(1, "#b895ff00");
  c.globalCompositeOperation = "screen";
  c.fillStyle = g;
  for (let x = 0; x < W; x += band) {
    let u = (x + cx * 0.26) / 77 + t * 0.21,
      y =
        H *
        (-0.19 + 0.099 * Math.sin(u) + 0.046 * Math.sin(2.1 * u + t * 0.15));
    c.save();
    c.translate(x, y);
    c.globalAlpha =
      s.dark * (0.17 + 0.12 * Math.sin(u * 1.64) + 0.065 * rand(x, 14));
    c.fillRect(0, 0, band, H * 0.54);
    c.restore();
  }
  c.restore();
}
function regionalDrift() {
  const s = skyFrame,
    k = s.kind;
  if (!quality || p.weather === 1) return;
  if (k === "snow") aurora(s);
  const dense = k === "snow" || k === "coal" || k === "spore",
    count = (quality === 2 ? 22 : 11) * (dense ? 1.48 : 1),
    rises = ["lantern", "spore", "coal", "stars", "prism"].includes(k);
  c.save();
  for (let j = 0; j < count; j++) {
    const depth = 0.48 + 0.49 * rand(5, j),
      phase = t * (0.62 + depth * 0.51) + j * 2.1,
      x =
        lightWrap(
          rand(2, j) * (W + 48) +
            Math.sin(phase) * 13 +
            t * (rises ? 4 : k === "dust" ? 31 : 16) * depth -
            cx * depth,
          W + 48,
        ) - 24,
      y =
        lightWrap(
          rand(3, j) * (H + 48) +
            Math.cos(phase * 0.84) * 8 +
            t *
              depth *
              (rises
                ? -16
                : k === "snow"
                  ? 25
                  : k === "leaf" || k === "petal"
                    ? 14
                    : 3) -
            cy * depth,
          H + 48,
        ) - 24,
      pulse = softFlash ? 0.74 : 0.64 + 0.32 * Math.sin(phase * 1.7);
    c.globalAlpha = p.weather === 2 ? 0.5 : 0.88;
    if (k === "lantern" && j % 3 === 0) {
      c.globalAlpha *= 0.47 + 0.53 * s.lamp;
      glow(x, y, 19, "#ffb13aac");
      box(x - 3, y - 4, 7, 8, "#ef6032");
      box(x - 2, y - 3, 5, 6, "#ffd260");
      box(x, y - 2, 2, 4, "#fff4b8");
      box(x - 1, y + 4, 3, 1, ink);
      continue;
    }
    if (k === "snow") {
      const size = depth > 0.8 ? 2 : 1;
      box(x, y, size, size, "#f3ffff");
      if (j % 7 === 2) {
        box(x - 1, y, 4, 1, "#f4ffff");
        box(x, y - 1, 1, 4, "#f4ffff");
      }
    } else if (
      k === "coal" ||
      k === "spore" ||
      k === "prism" ||
      k === "stars"
    ) {
      const hue =
        k === "coal"
          ? "#ff732d"
          : k === "prism"
            ? ["#fb8aaa", "#82ffcc", "#fff567", "#83cdff"][j % 4]
            : s.tint;
      c.globalAlpha *= pulse;
      if (j % 2 || k === "spore") glow(x, y, 7 + (j % 7), hue + "d0");
      box(x, y, 2, 2, k === "coal" ? "#ffe180" : s.glint);
      if (k === "stars" || k === "prism") {
        box(x - 2, y, 6, 1, "#fffddd");
        box(x, y - 2, 1, 6, "#fffddd");
      } else if (k === "coal") box(x, y + 2, 1, 3, "#ff7539");
    } else if (s.lamp > 0.1 && j % 2 === 0) {
      c.globalAlpha *= s.lamp * pulse;
      glow(x, y, 11, "#d1fb5ab2");
      box(x, y, 2, 2, "#fffbb4");
    } else if (k === "petal" || k === "leaf" || k === "paper") {
      c.globalAlpha *= 1 - s.dark * 0.5;
      const flip = Math.sin(phase * 3) > 0 ? 1 : -1;
      box(
        x,
        y,
        k === "paper" ? 5 : 3,
        2,
        k === "leaf" ? "#bcdd69" : k === "paper" ? "#fff6c6" : "#ffbdce",
      );
      box(
        x + 1,
        y + flip,
        2,
        2,
        k === "leaf" ? "#82a64b" : k === "paper" ? "#daa56b" : "#eb7896",
      );
    } else if (k === "fly" && j % 5 === 0 && s.day > 0.62) {
      c.globalAlpha *= s.day;
      const w = 1 + Math.abs(Math.round(2 * Math.sin(t * 7 + j)));
      for (const d of [-1, 1])
        box(x + d * w, y, 2, 3, j % 2 ? "#ffc5d7" : "#fffaaa");
      box(x + 1, y, 1, 3, ink);
    } else {
      c.globalAlpha *= pulse * 0.72;
      box(x, y, k === "wind" ? 6 : 2, 1, s.glint);
    }
  }
  c.restore();
}
function windowBeams(width, offset) {
  if (!quality) return;
  const s = skyFrame;
  c.save();
  c.beginPath();
  c.rect(X(0), Y(0), width * T, room.h * T);
  c.clip();
  for (let j = 0; j < width; j++) {
    if (offset === undefined ? j % 4 !== 2 : (j + offset) % 3 !== 0) continue;
    const x = X(j) + 14,
      y = Y(0),
      len = 61 + Math.abs(s.dir) * 53;
    c.save();
    c.transform(1, 0, s.dir * 0.55, 1, x, y);
    const g = c.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, s.beam);
    g.addColorStop(1, s.beam + "00");
    c.globalAlpha = 0.13 + 0.22 * s.lit + 0.09 * s.gold;
    for (const u of [-12, 1]) {
      box(u, 0, 11, len, g);
      for (const v of [len * 0.28, len * 0.55])
        box(u, v, 11, Math.floor(len * 0.22), s.glint + "b6");
    }
    if (quality === 2)
      for (let q = 0; q < 7; q++)
        box(
          Math.sin(t + j + q * 7) * 10,
          (t * 4 + rand(j, q) * len) % len,
          2,
          1,
          s.glint,
        );
    c.restore();
  }
  c.restore();
}
function roomLight() {
  const s = skyFrame,
    x = X(room.x),
    y = Y(room.y);
  c.save();
  c.globalAlpha = 0.06 + s.gold * 0.09;
  box(0, 0, W, H, s.beam);
  c.restore();
  nightVeil(
    s,
    [
      [x, y - 12, 115, 0.8],
      [X(room.w / 2), Y(room.h / 2), 175, 0.84],
    ],
    s.dark * 0.43,
  );
  if (quality && s.dark > 0.04) {
    c.save();
    c.globalAlpha = 0.22 * s.dark;
    glow(X(room.w / 2), Y(room.h / 2), 158, "#ffae45");
    glow(x, y - 9, 92, "#ffe58a");
    c.restore();
  }
}
