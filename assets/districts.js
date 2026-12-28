// Landmarks stay addressable for quest tracking. Terrain and forage stream in 8-tile blocks.
const permanent = new Set(),
  chunks = new Map();
let viewStamp = "";
// The waterline is independent of the streamed tile cache. Leave a dry apron
// around each ward, including its main roads and all building entrances.
function naturalWater(x, y) {
  const dx = (x % 160) - 80,
    dy = (y % 160) - 80,
    i = zone(x, y);
  const [u, v] = piers[i],
    shore = (dx - u) * Math.sign(u);
  if (Math.abs(dy - v) <= 2 && Math.abs(shore) <= 3)
    return shore > 0 && shore + Math.abs(dy - v) < 5;
  if (bossLand(dx, dy)) return false;
  if (
    dx * dx + dy * dy <= (radiusFor(i) + 2) ** 2 ||
    (dx >= -12 && dx < 12 && dy >= -12 && dy < 12)
  )
    return false;
  return (
    Math.abs(
      dx +
        28 +
        (8 + i) * Math.sin((y + i * 40) / (8 + i)) +
        Math.sin(y / 5) * 5,
    ) <
      1.2 + (i % 4) * 0.55 || lakes(x, y, i)
  );
}
// A whole three-tile cross section shares one surface. Extend the deck by
// one plank section at either bank, across district and chunk seams too.
const crossings = new Map();
function bridgeAt(x, y) {
  const horizontal = Math.abs((y % 160) - 80) <= 1,
    across = horizontal ? y : x,
    along = horizontal ? x : y,
    mid = Math.floor(across / 160) * 160 + 80,
    id = (horizontal ? 0 : N * N) + mid * N + along;
  if (crossings.has(id)) return crossings.get(id);
  let deck = false;
  for (let j = Math.max(0, along - 1); j <= Math.min(N - 1, along + 1); j++) {
    const wet = (k) =>
      horizontal ? naturalWater(j, mid + k) : naturalWater(mid + k, j);
    const left = wet(-2),
      right = wet(2);
    if ((left && right) || ((left || right) && wet(0))) {
      deck = true;
      break;
    }
  }
  crossings.set(id, deck);
  return deck;
}
// Surveyed shoreline berths, in district order. Each replaces a water cell
// and faces away from town, leaving the old buildable bank untouched.
const piers = [
  [-18, 12],
  [-17, -5],
  [-15, 5],
  [25, -5],
  [23, 10],
  [-26, 5],
  [-20, 5],
  [-15, 21],
  [-21, -5],
  [-17, 5],
  [-14, 7],
  [-25, -5],
  [21, -5],
  [-17, -5],
  [5, -15],
  [25, -5],
  [21, -5],
  [-5, -17],
  [-5, -15],
  [-6, -25],
  [-21, -5],
  [-17, -5],
  [-6, 21],
  [-10, 26],
  [-21, -5],
  [-17, -5],
  [-20, -5],
  [-25, -5],
  [21, -5],
  [17, 6],
  [7, 14],
  [14, 21],
  [10, -19],
  [-17, 5],
  [15, 5],
  [25, -5],
];
function generateCell(x, y, keep = false) {
  const id = y * N + x;
  if (tiles[id]) return tiles[id];
  const i = zone(x, y),
    dx = (x % 160) - 80,
    dy = (y % 160) - 80,
    a = dx + 12,
    b = dy + 12,
    r = rand(x, y),
    path = Math.abs(dx) <= 1 || Math.abs(dy) <= 1,
    [dockX, dockY] = piers[i],
    landing = Math.abs(dy - dockY) <= 1 && Math.abs(dx - dockX) <= 2;
  let kind = path
    ? bridgeAt(x, y)
      ? "bridge"
      : "path"
    : naturalWater(x, y)
      ? "water"
      : "grass";
  let obj = (type, sub = 0) =>
    (cells[id] = { x: x + 0.5, y: y + 0.5, type, i, sub, id });
  if (
    keep &&
    (a === -17 || a === 41 || a === -49 + (i % 25)) &&
    (b === -17 || b === 41 || b === 66 - (i % 25))
  ) {
    kind = "grass";
    obj("camp");
    camps.push(cells[y * N + x]);
  } else if (
    (a === 10 && b === 6) ||
    ((a === -29 || a === 53) && (b === -29 || b === 53))
  ) {
    kind = "grass";
    obj("vista");
  } else if (i === 5 && b === 9 && (a === 14 || a === 15)) obj("resource", 2);
  else if (a === 13 && b === 11) obj("npc");
  else if (a >= 5 && a < 17 && b >= 8 && b <= 19 && village(a, b, i) >= 0)
    obj(["house", "portal", "shop", "ruin"][village(a, b, i)]);
  else if (a === 17 + (i % 4) && b === 16 + Math.floor(i / 4)) obj("obelisk");
  else if (a >= 13 && a <= 15 && b >= 13 && b <= 14) obj("farm");
  else if (dx === dockX && dy === dockY) {
    kind = "dock";
    obj("fish");
  } else if (a === 19 && b === 6) obj("chest");
  else if (
    kind === "grass" &&
    !landing &&
    !bossLand(dx, dy) &&
    !paving.has(id) &&
    !((x < 4 || x >= N - 4) && Math.abs(dy) < 4) &&
    !((y < 4 || y >= N - 4) && Math.abs(dx) < 4) &&
    (a < 7 || a > 16 || b < 8 || b > 15) &&
    r <
      (Math.hypot(dx, dy) < radiusFor(i)
        ? 0.09
        : a >= 0 && b >= 0 && a < 24 && b < 24
          ? 0.235
          : 0.05 + 0.26 * noise(x, y, 12, 41))
  ) {
    let pick = rand(x, y, 27);
    obj("resource", pick < 0.5 ? 0 : pick < 0.76 ? 1 : 2);
  }
  if (campPads.has(id)) {
    kind = "grass";
    if (cells[id]?.type === "resource") delete cells[id];
  }
  if (keep) {
    permanent.add(id);
    if (cells[id]) objects.push(cells[id]);
  }
  tiles[y * N + x] = kind;
  if (
    kind === "grass" &&
    !campPads.has(id) &&
    !landing &&
    !bossLand(dx, dy) &&
    !paving.has(id) &&
    Math.abs(dy) > 2 &&
    Math.abs(dx) > 2 &&
    Math.hypot(dx, dy) > radiusFor(i) + 2
  ) {
    let field =
      Math.sin(x * 0.135 + i) +
      Math.cos(y * 0.105 + i * 2) +
      Math.sin(x * 0.063 + y * 0.08);
    hills[y * N + x] = field > 1.9 ? 20 : field > 0.7 ? 10 : 0;
  }
  return kind;
}
function sample(x, y) {
  const id = y * N + x;
  if (tiles[id]) return tiles[id];
  const v = generateCell(x, y);
  delete tiles[id];
  delete cells[id];
  hills[id] = 0;
  return v;
}
const grade = (i) => (i * 3 + 2) % 4,
  radiusFor = (i) => [16, 20, 26, 32][grade(i)],
  townRace = (i) => i % 20;
const siteIcons = [8, 13, 27, 25, 34, 32, 28, 7, 4, 35, 31],
  siteNames = [
    "โรงเตี๊ยม",
    "คลังอาวุธ",
    "ร้านผ้า",
    "สำนักฝึก",
    "ปราสาท",
    "เรือนพัก",
    "ร้านสัตว์",
    "ร้านยา",
    "ยุ้งฉาง",
    "ตลาด",
    "ร้านช่าง",
  ];
const cityTypes = ["หมู่บ้านเล็ก", "หมู่บ้านใหญ่", "เมืองเล็ก", "เมืองหลวง"];
function seedWorld() {
  for (let i = 0; i < 36; i++) {
    const pier = piers[i];
    pier[0] = Math.sign(pier[0]) * (radiusFor(i) + 4);
    pier[1] = Math.sign(pier[1]) * (5 + (i % 4));
  }
  for (let i = 0; i < zones.length; i++) {
    let a = center(i),
      place = (dx, dy) =>
        generateCell(Math.floor(a.x) + dx, Math.floor(a.y) + dy, true);
    for (let dx of [-29, 29, -61 + (i % 25)])
      for (let dy of [-29, 29, 54 - (i % 25)]) place(dx, dy);
    for (let dx of [-41, 41]) for (let dy of [-41, 41]) place(dx, dy);
    for (let [x, y] of [
      [-2, -6],
      [1, -1],
      [5 + (i % 4), 4 + Math.floor(i / 4)],
      piers[i],
      [7, -6],
      [2, -3],
      [3, -3],
    ])
      place(x, y);
    for (let y = -4; y <= 7; y++)
      for (let x = -7; x <= 4; x++)
        if (
          village(x + 12, y + 12, i) >= 0 ||
          (x >= 1 && x <= 3 && y >= 1 && y <= 2)
        )
          place(x, y);
    let plan = [
      [5, -3, 0],
      [-9, -4, 10],
      [-5, -10, 1],
      [2, 7, 2],
      [-3, 8, 3],
      [9, 2, 5],
      [2, -9, 5],
      [-8, 4, 6],
    ];
    if (grade(i) > 0)
      plan.push([9, -8, 7], [-9, -8, 8], [9, 8, 5], [-8, 10, 5]);
    if (grade(i) > 1)
      plan.push(
        [4, -15, 4],
        [-13, 4, 5],
        [-4, -14, 5],
        [14, 3, 5],
        [3, 14, 8],
        [14, -4, 7],
      );
    if (grade(i) > 2)
      plan.push(
        [-15, -9, 5],
        [14, 12, 5],
        [-12, 14, 5],
        [8, 17, 0],
        [-4, 18, 3],
        [18, -7, 5],
        [14, -13, 1],
      );
    expandDistrict(plan, i);
    for (let [dx, dy, sub] of plan) {
      let x = a.x + dx,
        y = a.y + dy,
        id = Math.floor(y) * N + Math.floor(x);
      let o = { x, y, id, type: "venue", sub, i };
      permanent.add(id);
      cells[id] = o;
      tiles[id] = "grass";
      objects.push(o);
    }
  }
}
// Keep the old object IDs as save keys for furnished houses and crops.
// Only the spatial index moves. A pre-existing player lot takes priority.
const streetSites = [];
function planStreets() {
  for (const o of objects) {
    const a = center(o.i);
    let dx = o.x - a.x,
      dy = o.y - a.y;
    if (o.type === "farm") {
      dx++;
      dy += 2;
    } else if (o.type === "house" && (dx >= -2 || dy >= -1)) {
      dx = Math.min(-3, dx);
      dy = Math.min(-2, dy);
    } else if (o.type === "shop" && (dx !== -3 || dy < 4)) {
      // Leave two tiles between the market awning and the cave entrance.
      dx = -3;
      dy = Math.max(4, dy);
    } else if (o.type === "ruin" && dx > -5) {
      dx = -5;
    } else if (o.type === "venue" && dx === 2) {
      dx = 3;
    } else if (o.type === "venue" && o.sub === 5 && dy > 0 && dy < 5) {
      // A two-storey roof extends three tiles north of its entrance.
      if (dx === 9) dx = 11;
      dy = 5;
    } else continue;
    const target = Math.floor(a.y + dy) * N + Math.floor(a.x + dx);
    if (permanent.has(target)) continue;
    permanent.add(target);
    tiles[target] = "grass";
    streetSites.push({ o, target });
    if (tiles[o.id] === "grass") tiles[o.id] = "yard";
  }
}
function arrangeStreets() {
  for (const { o, target } of streetSites) {
    const x = target % N,
      y = Math.floor(target / N);
    const keep = p.build[target] || plotAt(x, y);
    const id = keep ? o.id : target;
    delete cells[keep ? target : o.id];
    cells[id] = o;
    o.x = (id % N) + 0.5;
    o.y = Math.floor(id / N) + 0.5;
  }
  connectStreets();
}
function ensureView() {
  const rx = Math.ceil(W / 64) + 3,
    ry = Math.ceil(H / 64) + 4,
    left = Math.max(0, Math.floor((p.x - rx) / 8)),
    right = Math.min(119, Math.floor((p.x + rx) / 8)),
    top = Math.max(0, Math.floor((p.y - ry) / 8)),
    bottom = Math.min(119, Math.floor((p.y + ry) / 8));
  let stamp = [left, right, top, bottom].join("/");
  if (stamp === viewStamp) return;
  viewStamp = stamp;
  for (let [k, ids] of chunks)
    if (
      k % 120 < left ||
      k % 120 > right ||
      Math.floor(k / 120) < top ||
      Math.floor(k / 120) > bottom
    ) {
      for (let id of ids) {
        delete tiles[id];
        delete cells[id];
        hills[id] = 0;
      }
      chunks.delete(k);
    }
  for (let b = top; b <= bottom; b++)
    for (let a = left; a <= right; a++) {
      let key = b * 120 + a;
      if (chunks.has(key)) continue;
      let ids = [];
      for (let y = b * 8; y < b * 8 + 8; y++)
        for (let x = a * 8; x < a * 8 + 8; x++) {
          let id = y * N + x;
          if (permanent.has(id)) continue;
          generateCell(x, y);
          ids.push(id);
        }
      chunks.set(key, ids);
    }
}
let follower = null,
  guard = null,
  scenery = null;
function followPet(dt) {
  const pet = p.pets[p.buddy];
  if (!pet || p.riding) {
    follower = null;
    return;
  }
  if (follower && breathEnd > t) {
    follower.moving = false;
    return;
  }
  if (p.stay) {
    if (!follower || follower.x !== p.stay.x || follower.y !== p.stay.y)
      follower = { ...p.stay, left: false };
    follower.moving = false;
    return;
  }
  if (!follower || dist(follower, p) > 18)
    follower = {
      x: clamp(p.x - 1.3 * face, 0.4, N - 0.4),
      y: clamp(p.y + 0.6, 0.4, N - 0.4),
      left: false,
    };
  let f = follower,
    k = pet.kind,
    d = dist(f, p),
    idle = !walking && d < 2.5,
    goal = idle
      ? {
          x: clamp(p.x + Math.cos(t * 0.43 + k) * 1.65, 0.4, N - 0.4),
          y: clamp(p.y + Math.sin(t * 0.55 + k) * 1.3, 0.4, N - 0.4),
        }
      : p;
  if (d > 2.3 + (k % 4) * 0.15) f.run = true;
  if (d < 1.28) f.run = false;
  let r = dist(f, goal);
  f.moving = (f.run || (idle && Math.sin(t * 1.35 + k) > 0.05)) && r > 0.4;
  if (!f.moving) return;
  let v = Math.min(1, ((idle ? 1.2 : Math.max(3.5, d * 2)) * dt) / r);
  f.x += (goal.x - f.x) * v;
  f.y += (goal.y - f.y) * v;
  f.left = f.x > goal.x;
}
// Each resident keeps a stretch of pavement. No time-of-day wrap or overlap culling.
let streetTime = 0;
const streetRoutes = new Map();
function residents(i) {
  if (streetRoutes.has(i)) return streetRoutes.get(i);
  const count = 8 + grade(i) * 7;
  const routes = Array.from({ length: count }, (_, j) => {
    const leg = j % 4,
      lane = j % 8 < 4 ? 1 : -1;
    const blocks = 1 + Math.floor((count - 1 - (j % 8)) / 8);
    const span = (radiusFor(i) - 4.4) / blocks;
    const start = 3.1 + Math.floor(j / 8) * span;
    const length = span - 1.1;
    const duration = length / (0.68 + rand(i, j, 42) * 0.27) + 0.6;
    const pause = 1.7 + rand(j, i, 22) * 3.1;
    return {
      type: "citizen",
      id: 1000000 + i * 32 + j,
      i,
      j,
      start,
      length,
      duration,
      pause,
      phase: rand(i, j, 71) * 2 * (duration + pause),
      lane: lane * 0.55,
      cross: leg % 2,
      sign: leg < 2 ? 1 : -1,
    };
  });
  streetRoutes.set(i, routes);
  return routes;
}
function locals() {
  const i = z(),
    a = center(i),
    out = scenery ? [scenery] : [];
  if (guard) out.push(guard);
  if (dist(p, a) > radiusFor(i) + Math.hypot(W, H) / 64 + 5) return out;
  for (const o of residents(i)) {
    const span = o.duration + o.pause,
      u = (streetTime + o.phase) % (2 * span),
      v = u % span;
    // Smooth acceleration and braking for the first and last 600 ms of each leg.
    const left = o.duration - v,
      ramp = 0.6,
      cruise = o.duration - ramp;
    const progress =
      left <= 0
        ? 1
        : v < ramp
          ? (v * v) / (2 * ramp * cruise)
          : left < ramp
            ? 1 - (left * left) / (2 * ramp * cruise)
            : (v - ramp / 2) / cruise;
    const along =
      o.sign * (o.start + o.length * (u < span ? progress : 1 - progress));
    o.x = a.x + (o.cross ? o.lane : along);
    o.y = a.y + (o.cross ? along : o.lane);
    o.dir = o.sign * (u < span ? 1 : -1);
    o.idle = left <= 0;
    o.pauseTime = -left;
    out.push(o);
  }
  return out;
}
function placeTitle(o) {
  if (!o) return "";
  if (o.type === "venue")
    return (
      siteNames[o.sub] +
      " · " +
      peoples[townRace(o.i)] +
      " · " +
      cityTypes[grade(o.i)]
    );
  if (o.type === "citizen")
    return o.guard ? "ยาม · " + p.fine : names[(o.i + o.j + 1) % 36];
  if (o.type === "station" || o.type === "camp") return campHint(o);
  if (o.type === "patrol" || o.type === "life" || o.type === "wonder")
    return o.label;
  if (o.type === "tunnel") return tunnelName(o);
  if (o.type === "road") return sceneName(o.kind);
  return "";
}
function alertGem(x, y, n) {
  y += Math.round(Math.sin(t * 3) * 2);
  let color = ["#7fffce", "#ffdc62", "#ff7655"][n];
  oval(x, y, 7, 9, ink);
  box(x - 2, y - 6, 4, 7, color);
  box(x - 2, y + 3, 4, 3, color);
}
function drawCitizen(o, x, y) {
  let q = {
    ...npcLook(o.i + o.j),
    local: true,
    beat: o.j * 1.47,
    race: townRace(o.i),
    hat: o.guard ? 4 : o.j % 3 ? 0 : 1 + (o.i % 12),
  };
  let talking = o.idle && dist(p, o) < 2.2;
  figure(
    q,
    x,
    y,
    !o.idle,
    talking ? Math.sign(p.x - o.x) || 1 : o.dir || 1,
    !talking && o.cross && o.dir < 0,
  );
  if (talking && o.pauseTime > 0.25 && o.pauseTime < 1.45 && !o.guard) {
    let sign = Math.sign(p.x - o.x) || 1,
      wave = Math.round(Math.sin(o.pauseTime * 12) * 2);
    box(x + sign * 10 - 2, y - 16, 5, 10, "#253653");
    box(x + sign * 11 - 2, y - 16, 4, 8, "#a48dae");
    box(x + sign * 12 + wave - 3, y - 20, 6, 6, ink);
    box(
      x + sign * 12 + wave - 2,
      y - 19,
      4,
      4,
      ["#ffdbac", "#f5ad6d", "#c57658"][q.skin],
    );
  }
  if (o.guard || (o.j % 3 === 1 && p.favors[o.id] !== p.day))
    alertGem(x, y - 51, o.guard ? 2 : (o.j % 4) % 3);
}
function citizenAction(o) {
  if (o.guard) return finePage();
  let need = (o.j + o.i) % 5,
    n = 1 + ((o.j % 4) % 3);
  page(
    placeTitle(o),
    actor({
      ...npcLook(o.i + o.j),
      local: true,
      beat: o.j * 1.47,
      race: townRace(o.i),
    }) +
      "<p>" +
      zones[o.i] +
      " · " +
      peoples[townRace(o.i)] +
      "</p>" +
      (o.j % 3 === 1 && p.favors[o.id] !== p.day
        ? "<p>" +
          ["สวนต้องการเสบียง", "ช่วยซ่อมสะพาน", "ส่งของด่วน"][n - 1] +
          "</p>" +
          btn(
            items[need] + " × " + n + " → " + n * 12 + " ●",
            "favor(" + o.id + "," + need + "," + n + ")",
            true,
            need,
          )
        : "<p>" + lore[o.i] + "</p>") +
      btn("ภารกิจประจำเมือง", "talk(" + o.i + ")"),
  );
}
function favor(id, k, n) {
  if (p.favors[id] === p.day || !take([[k, n]])) return;
  p.favors[id] = p.day;
  p.gold += n * 12;
  xp(8 * n);
  resume();
}
function facade(o, x, y) {
  let i = townRace(o.i),
    color = dyes[i % 12],
    high = o.sub === 4 || o.sub === 5,
    style = i % 5;
  if (high) {
    house(x, y - 28, i);
    box(x - 33, y - 33, 66, 35, ink);
    box(
      x - 30,
      y - 32,
      60,
      31,
      ["#b67651", "#789064", "#716096", "#af765c", "#a26d57"][style],
    );
    for (let j of [-20, 20]) {
      box(x + j - 7, y - 26, 14, 21, ink);
      box(x + j - 5, y - 24, 10, 14, "#ffd88b");
      box(x + j - 1, y - 25, 2, 16, ink);
    }
    box(x - 8, y - 24, 16, 25, ink);
  } else house(x, y, i);
  let h = y - (high ? 60 : 32);
  for (let j = 0; j < 7; j++) {
    let w = 40 - j * (style === 1 ? 5 : style === 4 ? 2 : 3);
    box(x - w, h - 4 * j, w * 2, 4, color);
    for (let u = -w; u < w - 2; u += 7)
      box(x + u, h - 4 * j, 6, 3, j % 2 ? "#1920407d" : "#18243844");
  }
  if (style === 1 || style === 4)
    for (let d of [-1, 1])
      for (let j = 0; j < 7; j++)
        box(x + d * (36 + j) - 2, h - j, 4, 4, "#ffe69a");
  if (o.sub === 4) {
    for (let d of [-1, 1]) {
      box(x + d * 37 - 7, y - 78, 14, 78, "#868aa7");
      for (let j = 0; j < 13; j++)
        box(x + d * 37 - j, y - 100 + j * 2, j * 2 + 1, 2, color);
      box(x + d * 37, y - 110, 2, 14, ink);
      box(x + d * 37, y - 109, 14, 7, "#e0535d");
    }
  }
  for (let j = -4; j <= 4; j++) {
    box(x + j * 7 - 3, y - 33, 7, 10, j % 2 ? color : "#ffefc9");
    box(x + j * 7 - 3, y - 23, 7, 2, "#69334d");
  }
  townTrim(o, x, y);
  box(x - 12, y - 56, 24, 23, ink);
  box(x - 11, y - 55, 22, 21, "#f4bd67");
  box(x - 10, y - 54, 20, 19, "#392c44");
  districtTrim(o, x, y);
  worldIcon(siteIcons[o.sub], x, y - 45, 23);
  for (let d of [-1, 1]) {
    let u = x + 29 * d;
    box(u - 4, y - 22, 8, 10, ink);
    box(u - 3, y - 21, 6, 8, "#ffb450");
    box(u - 6, y - 6, 12, 7, "#8b4344");
    for (let j = 0; j < 5; j++)
      box(u - 6 + j * 2, y - 10 - (j % 2) * 2, 4, 4, j % 2 ? color : "#509a68");
  }
}
// Give each entrance a clear landing. Garden props are drawn behind the walls.
function approachLane(o) {
  const a = X(o.x),
    b = Y(o.y),
    m = townRace(o.i),
    d = (o.x % 160) - 80.5,
    h = (o.y % 160) - 80.5;
  for (let j = -1; j <= 1; j++)
    for (let k = 0; k < 3; k++) {
      let u = a + j * 12 - 5,
        v = b + 4 + k * 6;
      box(u, v, 11, 5, "#5c3b4540");
      box(u, v, 10, 4, m % 2 ? "#d5b383" : "#b9a8a1");
      box(u, v, 10, 1, "#ffe4ad");
    }
  if (Math.abs(d) < 2 || Math.abs(h) < 2) return;
  for (let j of [-1, 1]) {
    let u = a + j * 45;
    if (Math.abs(d + j * 1.4) < 1.5) continue;
    let k = (o.id + o.i + j + 4) % 4;
    prop([25, 8, 9, 14][k], u, b - 1, 0.82);
    if (quality && k === 3 && (p.time >= 18 || p.time < 6))
      glow(u, b - 22, 36, "#ffc98a5e");
  }
}
function canPlaceSeat(x, y) {
  if (Math.abs((x % 160) - 80) < 2 || Math.abs((y % 160) - 80) < 2)
    return false;
  return !localObjects(3)
    .concat(built())
    .some(
      (o) =>
        [
          "house",
          "venue",
          "shop",
          "portal",
          "ruin",
          "camp",
          "bench",
          "vista",
        ].includes(o.type) &&
        Math.abs(x + 0.5 - o.x) < 1.6 &&
        Math.abs(y + 0.5 - o.y) < 2.1,
    );
}
function townTrim(o, x, y) {
  let m = townRace(o.i),
    color = dyes[m % 12],
    high = o.sub === 4 || o.sub === 5,
    k = y - (high ? 91 : 63);
  for (let d of [-1, 1]) {
    let u = x + 27 * d;
    if ([1, 2, 14, 12, 4].includes(m))
      for (let j = 0; j < 8; j++) {
        let v = k + j * 4;
        box(u + j * 1.8 * d, v, 5, 6, "#236453");
        box(u + (j * 1.8 + 2) * d, v + 2, 5, 3, "#95cf70");
        if (j % 3 === 1) box(u + (j * 1.8 + 1) * d, v - 1, 4, 4, "#ffced9");
      }
    else if ([3, 15, 8, 9, 11].includes(m)) {
      box(u - 4, k - 7, 9, 16, ink);
      box(u - 2, k - 8, 5, 14, "#9e6970");
      box(u - 4, k - 8, 10, 3, color);
      for (let j = 0; j < 3; j++) box(u - 3 + j * 3, k - 12, 2, 5, "#fce69e");
    } else if ([10, 13, 16, 18, 19].includes(m)) {
      let v = k - 6 + 2 * Math.sin(t * 2);
      for (let j = -6; j <= 6; j++)
        box(
          u - (6 - Math.abs(j)) * 0.6,
          v + j,
          1 + (6 - Math.abs(j)) * 1.2,
          1,
          j < 0 ? "#fff8cf" : color,
        );
      if (quality) glow(u, v, 18, color + "77");
    } else {
      box(u, k - 5, 2, 15, "#502f48");
      box(u + 2, k - 5, 8, 12, color);
      box(u + 4, k - 4, 2, 11, "#ffe7a9");
      box(u + 2, k + 6, 4, 3, color);
    }
  }
}
