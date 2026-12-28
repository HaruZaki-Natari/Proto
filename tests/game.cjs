const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const store = {},
  els = {},
  noop = () => {},
  ctx = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
    },
    { get: (o, k) => o[k] || noop },
  );
global.document = {
  getElementById: (id) => (els[id] ??= { style: {}, getContext: () => ctx }),
};
global.localStorage = {
  getItem: (k) => store[k],
  setItem: (k, v) => (store[k] = v),
};
store["af.lang"] = "th";
global.window = global;
global.innerWidth = 960;
global.innerHeight = 540;
global.requestAnimationFrame = noop;
vm.runInThisContext(fs.readFileSync("assets/mobile.js", "utf8"));
vm.runInThisContext(fs.readFileSync("assets/frontier.js", "utf8"));
vm.runInThisContext(fs.readFileSync("assets/opening.js", "utf8"));
for (const f of [
  "isles",
  "studio",
  "atlas",
  "roads",
  "wild",
  "station",
  "party",
  "english",
  "languages",
  "traveler",
  "districts",
  "borders",
  "venues",
  "happenings",
  "radiance",
  "field",
  "ranch",
  "camps",
  "outposts",
  "patrol",
  "life",
  "guild",
  "adventure",
  "horizons",
  "soundscape",
  "legends",
  "hearth",
  "wonders",
  "game",
])
  vm.runInThisContext(fs.readFileSync("assets/" + f + ".js", "utf8"));
start(1, 0, 0);
stopFilm();
resume();
assert.equal(z(), 5);
assert.equal(p.gold, 0);
assert.ok(p.inv.every((v) => v === 0));
assert.equal(p.sword, 0);
assert.deepEqual(p.hot, [4, ...Array(9).fill(null)]);
assert.equal(nearest().type, "npc");
interact();
assert.match(els.panel.innerHTML, /มะลิ/);
resume();
function reach(type, i = 5) {
  let o = objects.find((o) => o.type === type && o.i === i);
  p.x = o.x;
  p.y = o.y;
  interact();
  if (gathering) workTick(3);
}
reach("farm");
assert.equal(p.inv[5], 0);
reach("fish");
for (let k = 0; k < 1500 && fishStart; k++) {
  angling.pressure = angling.y + angling.v * 0.14 > angling.target;
  reelTick(0.016);
}
trade(3, -1);
trade(5, 1);
resume();
reach("farm");
assert.equal(p.inv[5], 0);
p.time += 5;
reach("farm");
assert.equal(p.inv[4], 2);
reach("fish");
for (let k = 0; k < 1500 && fishStart; k++) {
  angling.pressure = angling.y + angling.v * 0.14 > angling.target;
  reelTick(0.016);
}
assert.equal(p.inv[3], 1);
reach("chest");
p.inv[6]++;
assert.equal(p.book.length, 1);
equip(3);
assert.equal(p.weapon, 3);
equip(0);
resume();
reach("resource");
assert.ok(Object.keys(p.loot).length > 1);
p.inv[0] = 2;
p.inv[1] = 3;
make(3);
assert.equal(p.sword, 1);
resume();
for (let i = 0; i < zones.length; i++) {
  Object.assign(p, center(i));
  update(0.05);
  draw();
  assert.equal(z(), i);
  reach("npc", i);
  p.quests[i] = 1;
  p.inv[needs[i]] = 3;
  deliver(i);
  let g = p.gold;
  deliver(i);
  assert.equal(g, p.gold);
  resume();
  const b = units.find((e) => !e.j && e.i === i);
  p.x = b.x;
  p.y = b.y;
  for (let j = 0; j < 100; j++) {
    cd = 0;
    attack();
  }
  assert.ok(p.boss.includes(i));
  reach("ruin", i);
  for (let floor = 1; floor <= 3; floor++) {
    let queue = [[1, 1, []]],
      seen = new Set(),
      path;
    while (queue.length) {
      let [x, y, steps] = queue.shift();
      if (x === 13 && y === 13) {
        path = steps;
        break;
      }
      if (seen.has(x + y * 15)) continue;
      seen.add(x + y * 15);
      for (let [a, b] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ])
        if (maze[y + b][x + a] !== 1)
          queue.push([x + a, y + b, [...steps, [a, b]]]);
    }
    assert.ok(path);
    for (let s of path) stepMaze(...s);
  }
  assert.ok(p.cleared.includes(i));
}
assert.equal(finished(), 36);
assert.equal(p.vis.length, 36);
travel(5);
endFlight();
reach("portal");
assert.match(els.panel.innerHTML, /บทสุดท้าย/);
for (let j = 1; j <= 3; j++) {
  finish(j);
  assert.equal(load(1).end, j);
}
start(2, 2, 1);
stopFilm();
assert.equal(p.boss.length, 0);
start(1);
assert.equal(p.boss.length, 36);
assert.equal(p.cleared.length, 36);
assert.equal(p.end, 3);
assert.equal(load(3), null);
console.log(
  "PASS: harvesting, fishing, trade, crafting, weapons, 36 quests, 36 bosses, 108 maze floors, 3 endings, save isolation",
);
assert.equal(N, 960);
assert.equal(camps.length, 324);
let old = migrate({
  x: 36.5,
  y: 36.5,
  build: { [36 * 96 + 36]: 1 },
  loot: {},
  crops: {},
});
assert.equal(old.x, 144.5);
assert.equal(old.build[144 * 384 + 144], 1);
assert.equal(migrate(old).x, 144.5);
reach("house");
assert.equal(room.w, 13);
p.inv[0] = 20;
p.inv[1] = 20;
p.gold = 100;
carpenter(true);
assert.equal(room.w, 15);
assert.equal(p.gold, 65);
storagePage();
transfer(0, 1);
assert.equal(p.chest[0], 1);
resume();
indoorAction();
assert.equal(room, null);
mapPage();
resume();
for (let [w, h] of [
  [296, 619],
  [360, 270],
  [480, 300],
  [280, 350],
  [360, 760],
  [780, 320],
  [890, 380],
  [640, 280],
  [950, 425],
  [1080, 510],
]) {
  els.hud.clientWidth = w;
  els.hud.clientHeight = h;
  arrange();
  let rects = [];
  for (let id of [...pads, "belt"]) {
    let s = els[id].style,
      x = parseFloat(s.left),
      y = parseFloat(s.top),
      d = parseFloat(s.width),
      height = parseFloat(s.height);
    assert.ok(x >= 0 && y >= 0 && x + d <= w + 0.01 && y + height <= h + 0.01);
    for (let [a, b, r, tall] of rects)
      assert.ok(
        x + d <= a || a + r <= x || y + height <= b || b + tall <= y,
        id + " " + w,
      );
    rects.push([x, y, d, height]);
  }
}
$("heroName").value = "เรน";
start(2, 3, 1);
assert.equal(load(2).name, "เรน");
assert.ok(paused && els.hud.hidden && !els.skip.hidden);
const begin = t;
for (const cue of opening) {
  t = film.at + cue.duration - 0.01;
  cinema();
  assert.equal(film.shot, cue.shot);
  if (cue.who === "*") assert.equal(els.speaker.textContent, "เรน");
  t += 0.011;
  cinema();
}
assert.equal(film, null);
assert.ok(!paused && !els.hud.hidden && els.reel.hidden);
console.log("Opening seconds", t - begin);
start(2);
assert.equal(film, null);
menu();
assert.doesNotMatch(els.panel.innerHTML, /playFilm/);
resume();
console.log(
  "PASS: migration, camps, home upgrades, storage, 10 mobile layouts, opening",
);
start(3, 1, 1);
stopFilm();
resume();
assert.equal(p.weapon, 4);
assert.deepEqual(p.unlocked, [4]);
assert.equal(expandSave(newRegion(old)).x, 240.5);
assert.equal(old.build[240 * N + 240], 1);
assert.ok(units.some((e) => e.beast));
assert.equal(objects.filter((a) => a.type === "obelisk").length, 36);
let animalTest = units.find((e) => e.beast);
p.x = animalTest.x - 1;
p.y = animalTest.y;
cd = 0;
attack(Math.PI, 1);
assert.equal(animalTest.hp, animalTest.max);
cd = 0;
attack(0, 1);
assert.equal(p.hunted, 1);
assert.equal(p.inv[11], 1);
let goldBefore = p.gold;
p.gold = 500;
let free = false;
for (let y = 200; y < 250 && !free; y++)
  for (let x = 200; x < 250 && !free; x++) {
    survey = { x, y, w: 4, h: 3 };
    if (
      Array.from({ length: 12 }, (_, i) =>
        freeLand(x + (i % 4), y + Math.floor(i / 4)),
      ).every(Boolean)
    )
      free = true;
  }
assert.ok(free);
buyLand();
assert.equal(p.gold, 476);
buyLand();
assert.equal(p.plots.length, 1);
assert.equal(p.gold, 476);
p.x = survey.x + 0.5;
p.y = survey.y + 0.5;
p.inv[0] = 12;
p.inv[1] = 5;
cabin();
assert.ok(p.plots[0].home);
assert.equal(nearest().type, "house");
save();
start(3);
assert.equal(p.plots.length, 1);
assert.equal(p.version, 5);
p.stars = 30;
unlock(2);
assert.equal(learn(2), 0);
for (let i = 0; i < 30; i++) unlock(i);
assert.equal(p.nodes.length, 30);
resume();
meet(0);
assert.equal(units.filter((e) => e.bandit).length, 2);
strike(4, 1000);
roadEvents(0.1, 0);
assert.equal(p.rescued, 1);
p.fish = 2;
claimJob(0);
claimJob(1);
assert.equal(p.jobs[1], 1);
let coins = p.gold;
claimJob(1);
assert.equal(p.gold, coins);
resume();
p.weapon = 3;
cd = 0;
attack(0, 1);
assert.equal(shots.length, 3);
assert.ok(shots[0].blast);
skyline();
console.log(
  "PASS: fists, directed charge, hunt drops, 30 talents, rescue, job rewards, migration, deeds, construction, triple shot",
);
// A 0.0.4-style save has 640-wide tile keys and 1-based cabin references.
const legacy = fresh(1, 2, 0),
  atOld = 639 * 640 + 632,
  atNew = 639 * N + 632;
Object.assign(legacy, {
  version: 3,
  build: { [atOld]: 4 },
  crops: { [atOld - 1]: 200 },
  loot: { [atOld - 2]: 1e10 },
  plots: [{ x: 632, y: 635, w: 4, h: 5, home: atOld + 1 }],
  camps: [atOld - 3],
  gold: 456,
  name: "ผู้เดินทาง",
  hot: [4, 3, 7, 8],
  unlocked: [4, 3],
});
legacy.inv[5] = 12;
localStorage.setItem(key + 1, JSON.stringify(legacy));
start(1);
assert.equal(p.build[atNew], 4);
assert.equal(p.plots[0].home, atNew + 1);
assert.equal(p.crops[atNew - 1], 200);
assert.equal(p.loot[atNew - 2], 1e10);
assert.equal(p.camps[0], atNew - 3);
assert.equal(p.gold, 456);
assert.equal(p.inv[5], 12);
assert.deepEqual(p.unlocked, [4, 3]);
assert.equal(p.name, "ผู้เดินทาง");
start(1);
assert.equal(p.build[atNew], 4);
start(1, 1, 0);
stopFilm();
assert.ok(!ownsLook(4) && !ownsLook(5));
const origin = center(5);
p.quests[5] = 1;
spell();
assert.equal(p.mp, maxmp());
assert.equal(p.magicLocked, true);
for (let k of [2, 3]) {
  p.x = origin.x + k;
  p.y = origin.y - 3;
  assert.equal(nearest().sub, 2);
  interact();
  workTick(2);
  if (gathering) workTick(3);
}
assert.equal(p.inv[2], 4);
deliver(5);
assert.equal(p.quests[5], 2);
assert.equal(p.magicLocked, false);
for (const [i, chapter] of journey.entries()) {
  const [id, kind] = chapter;
  if (i) {
    passGate(id);
    assert.ok(p.pin && !voyage);
    assert.notEqual(z(), id);
    Object.assign(p, center(id));
    update(0.02);
    passGate(id);
    assert.ok(voyage);
    endFlight();
    assert.equal(z(), id);
    assert.ok(p.vis.includes(id));
    trackStop(id, i);
    assert.ok(p.pin);
    assert.equal(zone(p.pin.x, p.pin.y), id);
    stamp(i, 1);
    assert.equal(p.route, i);
    if (kind === "quests") {
      p.quests[id] = 1;
      p.inv[needs[id]] = 3;
      deliver(id);
    }
    if (kind === "book") reach("chest", id);
    if (kind === "relics") reach("obelisk", id);
    if (kind === "cleared") p.cleared.push(id);
    if (kind === "boss") {
      let e = units.find((a) => a.i === id && !a.j);
      shoot(e, p, true);
      assert.equal(shots.length, 3);
      e.hp = Math.floor(e.max / 3);
      shoot(e, p, true);
      assert.equal(shots.length, 8);
      strike(1, 999, e);
    }
  }
  assert.ok(reached(chapter));
  routePage();
  readStop(i);
  assert.match(els.panel.innerHTML, /ประทับตรา|เขียนถึงตัวเอง/);
  stamp(i, i === 6 ? 2 : undefined);
  let paid = p.gold;
  stamp(i, 1);
  assert.equal(p.gold, paid);
  assert.equal(p.route, i + 1);
}
start(1);
assert.equal(p.outfit, 4);
assert.equal(p.letter, 2);
assert.ok(ownsLook(4));
for (let i = 0; i < 3; i++) {
  let { k, n, coins } = order();
  p.inv[k] = n * 2;
  let before = p.gold;
  fulfilOrder();
  fulfilOrder();
  assert.equal(p.gold, before + coins);
  assert.equal(p.inv[k], n);
  morning();
}
assert.ok(ownsLook(5));
assert.equal(p.orders, 3);
save();
start(1);
assert.ok(ownsLook(5));
for (let q of [0, 1, 2]) {
  for (let v of [0.85, 1, 1.15]) {
    configure(q, v, true);
    for (let wh of [
      [320, 640],
      [780, 322],
    ]) {
      [innerWidth, innerHeight] = wh;
      resize();
      draw();
      assert.ok(W && H);
    }
  }
}
for (let id = 0; id < 36; id++) {
  let a = center(id);
  assert.equal(zone(a.x, a.y), id);
  for (const type of [
    "house",
    "npc",
    "portal",
    "shop",
    "ruin",
    "fish",
    "chest",
    "obelisk",
  ])
    assert.ok(
      objects.some((o) => o.i === id && o.type === type),
      type + id,
    );
}
console.log(
  "PASS: empty-start path, old save migration, 7 railway chapters, daily rewards, 36 settlements, graphics presets",
);

// Progress and map data from a 0.0.5 slot use an 800-tile row stride.
{
  const oldId = 799 * 800 + 797,
    newId = 799 * 960 + 797;
  const old5 = {
    ...fresh(4, 0, 0),
    name: "ดาว",
    version: 4,
    pet: true,
    build: { [oldId]: 4 },
    plots: [{ x: 796, y: 796, w: 3, h: 4, home: oldId + 1 }],
    camps: [oldId - 1],
    loot: { [oldId - 2]: 123 },
    crops: { [oldId - 3]: 456 },
  };
  const migrated = readBackup(JSON.stringify(old5));
  assert.equal(migrated.version, 5);
  assert.equal(migrated.build[newId], 4);
  assert.equal(migrated.plots[0].home, newId + 1);
  assert.equal(migrated.camps[0], newId - 1);
  assert.equal(migrated.loot[newId - 2], 123);
  assert.equal(migrated.crops[newId - 3], 456);
  assert.equal(migrated.pets[0].kind, 3);
  start(4, 0, 0);
  stopFilm();
  assert.deepEqual(p.gates, [5]);
  assert.ok(discovered(p.x, p.y));
  assert.ok(!discovered(880, 880));
  mapPage();
  showLayer(1);
  assert.ok(chart.points.some((o) => o.type === "resource"));
  showLayer(2);
  focusMap();
  const atlasCanvas = els.atlas;
  atlasCanvas.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 300,
    height: 300,
  });
  atlasCanvas.setPointerCapture = () => {};
  const finger = (pointerId, clientX) => ({ pointerId, clientX, clientY: 150 });
  atlasCanvas.onpointerdown(finger(1, 100));
  atlasCanvas.onpointerdown(finger(2, 200));
  atlasCanvas.onpointermove(finger(2, 250));
  assert.ok(chart.span < 26);
  atlasCanvas.onpointerup(finger(2, 250));
  atlasCanvas.onpointermove(finger(1, 120));
  atlasCanvas.onpointerup(finger(1, 120));
  assert.ok(chart.x < p.x && !chart.mark);
  focusMap(true);
  assert.equal(chart.span, N);
  focusMap();
  atlasCanvas.onpointerdown(finger(1, 150));
  atlasCanvas.onpointerup(finger(1, 150));
  assert.ok(chart.mark);
  resume();
  p.vis.push(35);
  travel(35);
  assert.ok(p.pin && !voyage);
  assert.equal(z(), 5);
  Object.assign(p, center(35));
  update(0.01);
  assert.ok(p.gates.includes(35));
  save();
  start(4);
  assert.ok(discovered(p.x, p.y));
  for (let i = 0; i < 3; i++) {
    p.job = i;
    travel(5);
    assert.ok(voyage);
    t += 0.3;
    travelArt();
    endFlight();
    assert.equal(z(), 5);
  }
  assert.equal(objects.filter((o) => o.type === "vista").length, 180);
  const view = objects.find((o) => o.type === "vista" && o.i === 5);
  restView(view);
  assert.ok(vista);
  draw();
  endView();
  restView(view);
  endView();
  assert.deepEqual(p.views, [view.id]);
  const monster = { ...center(5), sx: 250, sy: 250, hp: 2, max: 32 };
  assert.ok(scorch(monster));
  assert.ok(monster.dead > clock());
  assert.equal(scorch({ ...center(5), beast: true }), false);
  const hpBefore = p.hp;
  shots = [{ ...center(5), dx: 0, dy: 0, life: 1, hostile: true }];
  projectiles(0.05);
  assert.equal(p.hp, hpBefore);
  assert.equal(shots.length, 0);
  p.inv[0] = 3;
  p.inv[1] = 1;
  p.inv[2] = 2;
  makeLauncher();
  toggleDarts();
  const animal = units.find((e) => e.beast && e.kind === 4);
  p.x = animal.x - 1;
  p.y = animal.y;
  cd = 0;
  attack(0);
  projectiles(0.05);
  assert.ok(sleeper() === animal);
  interact();
  assert.equal(p.pets[0].kind, 4);
  selectPet(0, true);
  assert.ok(rideSpeed() > 1.5);
  pat(0);
  pat(0);
  assert.equal(p.pets[0].bond, 2);
  p.gold = 900;
  buyPet(4);
  assert.equal(p.gold, 900);
  buyPet(6);
  selectPet(1, true);
  assert.ok(!p.riding);
  assert.equal(p.pets.length, 2);
  secretBazaar();
  secretBuy(0);
  assert.equal(p.pets[2].kind, 7);
  p.stars = 45;
  for (let i = 0; i < 45; i++) unlock(i);
  assert.equal(p.nodes.length, 45);
  assert.equal(p.stars, 0);
  for (let i = 0; i < roadTales.length; i++) finishTale(i);
  save();
  start(4);
  assert.equal(p.pets.length, 3);
  assert.deepEqual(readBackup(JSON.stringify(p)).pets, p.pets);
  console.log(
    "PASS 0.0.5 migration, maps, flight, lookouts, barriers, taming, mounts, shop, 45 talents, 20 new encounters",
  );
}
// 0.0.7 world streaming, wards, interactions and per-address floor plans.
{
  start(5, 0, 1);
  stopFilm();
  p.gold = 9999;
  p.inv.fill(100);
  p.stars = 99;
  const go = (o) => {
    p.x = o.x;
    p.y = o.y;
    ensureView();
  };
  const inside = (sub, i = 5) => {
    let o = objects.find(
      (v) => v.type === "venue" && v.sub === sub && v.i === i,
    );
    go(o);
    interact();
    return o;
  };
  const useProp = (k, n = 0) => {
    let a = furniture().filter((a) => a.k === k)[n];
    assert.ok(a, k);
    room.x = a.x;
    room.y = a.y;
    assert.equal(roomTarget().k, k);
    indoorAction();
  };
  assert.equal(peoples.length, 20);
  assert.equal(talents.length, 75);
  for (let i = 0; i < 36; i++) {
    const sites = objects.filter((o) => o.type === "venue" && o.i === i);
    assert.ok(sites.length >= 7);
    for (let v of sites) {
      assert.ok(insideWard(v));
      // Venue IDs preserve the interior layout. The entrance may move back
      // from the road, except castles which are addressed by permit ID.
      const entry = Math.floor(v.y) * N + Math.floor(v.x);
      assert.equal(cells[entry], v);
      assert.equal(tiles[entry], "grass");
      if (v.sub === 4) assert.equal(entry, v.id);
      if (v.sub === 5) assert.ok(v.y < center(i).y || v.y - center(i).y >= 5);
    }
    const a = center(i);
    const market = objects.find((o) => o.type === "shop" && o.i === i);
    const cave = objects.find((o) => o.type === "ruin" && o.i === i);
    assert.ok(market.x - cave.x >= 2);
    go(a);
    assert.ok(insideWard({ ...a, x: a.x + radiusFor(i) - 0.01 }));
    assert.ok(!insideWard({ ...a, x: a.x + radiusFor(i) + 0.01 }));
    assert.ok(
      units.filter((o) => o.i === i && !o.beast).every((o) => !insideWard(o)),
    );
    for (let sub of [0, 1, 2, 3, 5, 6]) {
      inside(sub, i);
      assert.equal(room?.site?.sub, sub);
      assert.ok(
        roomProps()
          .filter((v) => v.k === "seat")
          .every((v) => Math.abs(v.x - 7) > 1.5),
      );
      draw();
      exitBuilding();
    }
  }
  console.log("PASS 36 ward sizes and venue entrances");
  for (let v of objects.filter((o) => o.type === "vista")) {
    assert.ok(tiles[v.id] !== "path");
    assert.ok(v.x % 160 !== 80.5 && v.y % 160 !== 80.5);
  }
  let seat = objects.find((o) => o.type === "vista" && o.i === 5);
  go(seat);
  p.y += 0.25;
  draw();
  let pos = [p.x, p.y, cx, cy];
  interact();
  assert.equal(vista, seat);
  draw();
  assert.deepEqual([p.x, p.y, cx, cy], pos);
  endView();
  assert.deepEqual([p.x, p.y, cx, cy], pos);
  let castle = inside(4, 0);
  assert.ok(!room);
  permit(castle.id);
  assert.ok(!room);
  p.quests[0] = 2;
  permit(castle.id);
  useProp("stairs");
  assert.equal(room.level, 1);
  useProp("stairs");
  exitBuilding();
  inside(0);
  useProp("counter");
  orderMeal(3);
  const cost = room.order.price;
  p.hp = 1;
  useProp("seat");
  t += 2;
  update(0.02);
  assert.ok(room.sitting && room.order.eaten && p.hp > 1);
  indoorAction();
  assert.ok(!room.sitting);
  let g = p.gold;
  useProp("checkout");
  settle();
  assert.equal(p.gold, g - cost);
  assert.ok(!room.order);
  tip(1);
  assert.equal(p.gold, g - cost - 1);
  useProp("exit");
  assert.ok(!room);
  inside(1);
  useProp("rack");
  holdArm(0);
  assert.equal(room.order.rack, 0);
  useProp("rack");
  assert.match(els.panel.innerHTML, /วางคืน/);
  room.order = null;
  resume();
  holdArm(3);
  let w = room.order.n;
  useProp("counter");
  settle();
  assert.ok(p.unlocked.includes(w));
  holdArm(2);
  exitBuilding();
  assert.ok(room);
  flee();
  update(0.01);
  assert.ok(guard && p.fine);
  pay(p.fine);
  p.fine = 0;
  update(0.01);
  assert.equal(guard, null);
  inside(2);
  wearStyle(2);
  assert.ok(p.back && p.closet.length === 1);
  exitBuilding();
  inside(3);
  unlock(45);
  assert.ok(!learn(45));
  for (let j = 9; j <= 14; j++) {
    lesson(j);
    for (let n = 1; n < 5; n++) unlock(j * 5 + n);
  }
  assert.equal(p.nodes.length, 30);
  exitBuilding();
  for (let cast = 0; cast < 4; cast++) {
    magic = 0;
    p.cast = cast;
    p.mp = 100;
    p.magicLocked = false;
    castMagic();
    draw();
  }
  console.log(
    "PASS seated dining, checkout, tips, theft, pursuit, castle pass, outfits and 30 academy skills",
  );
  let homeSite = objects.find((o) => o.i === 5 && o.type === "house");
  go(homeSite);
  interact();
  finishHouse(0, 3);
  finishHouse(1, 4);
  finishHouse(2, 2);
  let wood = p.inv[0];
  brush = 1;
  paintHome(24);
  assert.equal(p.inv[0], wood);
  paintHome(11);
  assert.equal(p.inv[0], wood - 1);
  brush = 0;
  paintHome(11);
  assert.equal(p.inv[0], wood);
  brush = 2;
  paintHome(10);
  resume();
  useProp("placed");
  assert.ok(room.sitting);
  getUp();
  useProp("stairs");
  assert.equal(room.level, 1);
  brush = 15;
  paintHome(12);
  draw();
  let blueprint = readBackup(JSON.stringify(p)).homes[homeSite.id];
  assert.deepEqual(blueprint, {
    theme: 3,
    plan: 2,
    roof: 4,
    decor: { 10: 2, 112: 15 },
  });
  exitBuilding();
  start(5);
  assert.deepEqual(p.homes[homeSite.id], blueprint);
  enterHome(homeSite);
  for (let j of [0, 1, 2]) {
    furnish(j);
    furnish(j, true);
    for (let [slot, n] of blueprints[j]) {
      assert.ok(!reserved(slot));
      assert.equal(planFor().decor[slot], n);
    }
  }
  let materials = p.inv.slice(0, 2);
  furnish(2, true);
  assert.deepEqual(p.inv.slice(0, 2), materials);
  readBackup(JSON.stringify(p));
  room.x = room.w / 2;
  room.y = room.h - 1;
  for (let i = 0; i < 25; i++) walkRoom(0, -0.2);
  assert.ok(room.y < 4);
  exitBuilding();
  assert.equal(p.hot.length, 10);
  go({ x: 105, y: 126 });
  let tileCount = Object.keys(tiles).length;
  let sig = JSON.stringify(localObjects(3));
  go({ x: 849, y: 875 });
  assert.ok(!tiles[126 * N + 105]);
  go({ x: 105, y: 126 });
  assert.equal(JSON.stringify(localObjects(3)), sig);
  assert.ok(tileCount < 10000);
  addPet(3);
  p.buddy = 0;
  followPet(0.05);
  let oldPetX = follower.x;
  p.x += 6;
  followPet(0.05);
  assert.ok(follower.x > oldPetX && dist(follower, p) > 2);
  walking = true;
  for (let j = 0; j < 37; j++) {
    go({ x: 105, y: 126 });
    scenery = null;
    assert.ok(stageScene(4 / 60, 0, j));
    assert.ok(dist(p, scenery) > W / 64);
    let event = scenery;
    go(event);
    sceneTick(0, 0, 0);
    assert.ok(!paused);
    draw();
    if (j < 4) {
      assert.ok(encounter);
      strike(5, 500);
      roadEvents(0.02, 0);
      assert.ok(!encounter);
    } else {
      assert.equal(nearest(), event);
      interact();
      assert.ok(paused);
      resume();
    }
    scenery = null;
  }
  setLanguage("en");
  for (let cue of opening) {
    assert.doesNotMatch(tr(cue.line), /[ก-๛]/);
    assert.doesNotMatch(tr(cue.who), /[ก-๛]/);
  }
  for (let line of [
    ...talents,
    ...peoples,
    ...zones,
    ...lore,
    ...story,
    ...endings,
    ...chance,
    ...roadTales.flat(),
    ...dishes,
    ...furnitureNames,
  ])
    assert.doesNotMatch(String(tr(line)), /[ก-๛]/);
  console.log(
    "PASS floor plans, free aisles, save round trip, streamed terrain, follower distance, 37 physical events, English dialogue",
  );
}
// 0.0.8. The street simulation must survive midnight and time skips without removing anyone.
{
  start(6, 0, 1);
  stopFilm();
  resume();
  const go = (o) => {
    p.x = o.x;
    p.y = o.y;
    ensureView();
  };
  for (let i = 0; i < 36; i++) {
    go(center(i));
    let prev,
      pausedOnce = new Set();
    for (let f = 0; f < 720; f++) {
      streetTime = f / 20;
      p.time = f < 300 ? 23.99 : 0.01;
      const people = locals().filter((a) => a.type === "citizen");
      assert.equal(people.length, 8 + grade(i) * 7);
      for (let j = 0; j < people.length; j++) {
        const o = people[j];
        if (prev) {
          assert.equal(o.id, prev[j].id);
          assert.ok(dist(prev[j], o) <= 0.05, "No teleport or speed spike");
        }
        if (o.idle) pausedOnce.add(o.id);
        assert.ok(insideWard(o));
        for (let m = 0; m < j; m++) assert.ok(dist(o, people[m]) >= 1.08);
      }
      prev = people.map(({ x, y, id }) => ({ x, y, id }));
    }
    assert.equal(pausedOnce.size, prev.length);
  }
  go(center(5));
  p.time = 10;
  arc = 0.13;
  for (let j = 0; j < 120; j++) {
    t += 0.05;
    update(0.05);
    if (j > 2) assert.equal(arc, 0);
  }
  let rotations = 0;
  els.actors.width = 1536;
  ctx.rotate = () => rotations++;
  for (let j = 0; j < 120; j++) {
    t += 0.05;
    person(100, 100, 0, "#df3e3a", false);
  }
  assert.equal(rotations, 0);
  ctx.rotate = noop;
  console.log(
    "PASS continuous residents, pedestrian speed, spacing and pauses in 36 towns, no idle rotation",
  );
  const before = JSON.parse(JSON.stringify(p));
  for (const k of ["tools", "suits", "twigs", "stone"]) delete before[k];
  assert.deepEqual(readBackup(JSON.stringify(before)).tools, [0, 0, 0]);
  const hold = (o, seconds = 3) => {
    go(o);
    assert.equal(nearest().id, o.id);
    interact();
    workTick(seconds);
  };
  let here = center(5);
  go({ x: here.x + 38, y: here.y + 24 });
  const wild = localObjects(20).filter((o) => o.type === "resource");
  const ore = wild.find((o) => o.sub === 1),
    herbs = wild.find((o) => o.sub === 2),
    wood = wild.filter((o) => o.sub === 0);
  assert.ok(ore && herbs && wood.length >= 3);
  hold(ore);
  assert.ok(!paused && gathering && !gathering.tier);
  cancelWork();
  assert.equal(p.inv[1], 0);
  resume();
  hold(herbs, 0.13);
  assert.ok(gathering);
  cancelWork();
  assert.equal(p.inv[2], 0);
  hold(herbs, 0.1);
  keys.KeyD = true;
  update(0.01);
  keys.KeyD = false;
  assert.equal(gathering, null);
  assert.equal(p.inv[2], 0);
  update(0.01);
  hold(herbs);
  assert.equal(p.inv[2], 2);
  assert.ok(!active(herbs));
  hold(wood[0], 4);
  assert.equal(p.inv[0], 1);
  assert.ok(!active(wood[0]));
  assert.equal(p.inv[0], 1);
  resume();
  hold(wood[1], 4);
  assert.deepEqual(p.inv.slice(0, 3), [2, 0, 2]);
  getTool(1, false);
  assert.equal(p.tools[1], 1);
  assert.equal(p.inv[0], 0);
  resume();
  hold(ore, 0.5);
  assert.equal(p.inv[1], 0);
  workTick(2);
  workTick(2);
  assert.equal(p.inv[1], 2);
  assert.ok(p.stone > 0);
  p.gold = 555;
  getTool(1, true);
  assert.equal(p.gold, 555);
  for (let i = 0; i < 36; i++) {
    const o = objects.find(
      (a) => a.type === "venue" && a.sub === 10 && a.i === i,
    );
    assert.ok(o && insideWard(o));
    go(o);
    interact();
    assert.equal(room.site.sub, 10);
    assert.equal(furniture().filter((q) => q.k === "tool").length, 6);
    if (i === 5) {
      const q = furniture().find((q) => q.k === "tool");
      room.x = q.x;
      room.y = q.y;
      interact();
      assert.ok(paused);
      getTool(0, true);
      assert.equal(p.gold, 539);
      assert.equal(p.tools[0], 1);
      resume();
    }
    exitBuilding();
  }
  hold(wood[2], 1.6);
  assert.equal(p.inv[0], 2);
  assert.ok(!active(wood[2]));
  const farm = objects.find((o) => o.type === "farm");
  p.crops[farm.id] = clock() - 0.1;
  hold(farm, 0.2);
  assert.equal(p.inv[4], 0);
  workTick(2);
  assert.equal(p.inv[4], 2);
  assert.deepEqual(readBackup(JSON.stringify(p)).tools, p.tools);
  console.log(
    "PASS early release, movement cancel, starter stone, pickaxe, mining, felling, rice, 36 tool shops and backups",
  );
  const stocked = new Set();
  for (let i = 0; i < 36; i++) {
    const o = objects.find(
      (a) => a.type === "venue" && a.sub === 2 && a.i === i,
    );
    go(o);
    interact();
    const suits = furniture().filter((a) => a.k === "suit");
    assert.equal(suits.length, 4);
    for (let q of suits) stocked.add(suitAt(q.n));
    if (i === 3) {
      let n = suitAt(1),
        prior = p.outfit,
        cash = p.gold;
      room.x = suits[1].x;
      room.y = suits[1].y;
      interact();
      assert.ok(paused);
      assert.equal(p.outfit, prior);
      assert.ok(!ownsLook(n));
      purchaseSuit(1, false);
      assert.equal(p.outfit, prior);
      assert.ok(ownsLook(n));
      purchaseSuit(1, true);
      assert.equal(p.outfit, n);
      assert.equal(p.gold, cash - suitPrice(n));
      assert.equal(load(6).outfit, n);
      assert.deepEqual(readBackup(JSON.stringify(p)).suits, [n]);
    }
    exitBuilding();
  }
  assert.equal(stocked.size, 10);
  const faunaSet = new Set(units.filter((a) => a.beast).map((a) => a.kind));
  assert.equal(faunaSet.size, 24);
  for (let i = 0; i < 24; i++) {
    const wild = units.find((a) => a.beast && a.kind === i);
    go(wild);
    wild.nap = t + 4;
    interact();
    assert.equal(p.pets[p.buddy].coat, wild.coat);
    assert.equal(p.pets[p.buddy].kind, i);
    resume();
  }
  assert.equal(mounts.length, 16);
  assert.ok(petSizes[7] > petSizes[4]);
  const lastCoat = p.pets.at(-1).coat;
  assert.ok(addPet(23, (lastCoat + 1) % 6));
  assert.ok(!addPet(23, lastCoat));
  go(center(5));
  selectPet(4, false);
  followPet(0.05);
  ranchCommand(3);
  const wait = { ...p.stay };
  p.x += 40;
  followPet(0.05);
  assert.equal(dist(follower, wait), 0);
  assert.deepEqual(readBackup(JSON.stringify(p)).stay, wait);
  ranchCommand(4);
  assert.ok(!p.riding);
  ranchCommand(3);
  assert.ok(!p.stay);
  ranchCommand(4);
  assert.ok(p.riding);
  let speed = rideSpeed();
  ranchCommand(5);
  assert.ok(rideSpeed() > speed);
  ranchCommand(6);
  assert.equal(fieldSkill(), 2);
  let until = wardUntil;
  t++;
  ranchCommand(6);
  assert.equal(until, wardUntil);
  ranchCommand(7);
  assert.ok(scentUntil > t);
  ranchCommand(4);
  assert.ok(!p.riding);
  t += 17;
  selectPet(23, true);
  ranchCommand(6);
  assert.equal(fieldSkill(), 3);
  assert.equal(safeHero(publicHero()).ride, 23);
  assert.equal(safeHero(publicHero()).coat, p.pets[23].coat);
  p.hot[9] = 17;
  quick(9);
  assert.ok(!p.riding);
  assert.equal(readBackup(JSON.stringify(p)).hot[9], 17);
  assert.equal(readBackup(JSON.stringify(p)).pets.length, 25);
  lang = "en";
  for (let word of [
    ...species,
    ...outfits,
    ...implementsList,
    ...toolTiers,
    ...coatNames,
    ...hotNames,
    ...siteNames,
  ])
    assert.doesNotMatch(tr(word), /[ก-๛]/);
  console.log(
    "PASS walking tailor shops, paid looks, 24 wild species, multiple coats, mounting, recall, skills and co-op appearance",
  );
}

// 0.0.9. Check the actual world and controls, including the unloaded map.
{
  start(6, 1, 0);
  stopFilm();
  resume();
  const go = (x, y) => {
    p.x = x;
    p.y = y;
    ensureView();
  };
  const ground = () => tiles[(p.y | 0) * N + (p.x | 0)];
  for (let i = 0; i < 36; i++) {
    const a = center(i),
      r = radiusFor(i);
    for (let dy = -Math.ceil(r); dy <= r; dy++)
      for (let dx = -Math.ceil(r); dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r)
          assert.notEqual(sample((a.x | 0) + dx, (a.y | 0) + dy), "water");
    const fish = objects.filter((o) => o.type === "fish" && o.i === i);
    assert.equal(fish.length, 1);
    const { x, y } = fish[0],
      side = Math.sign(x - a.x);
    go(x - side, y);
    assert.equal(ground(), "grass");
    assert.equal(sample((x | 0) + side, y | 0), "water");
    go(x, y);
    assert.equal(ground(), "dock");
    assert.equal(nearest(), fish[0]);
  }
  for (const o of objects) {
    const id = (o.y | 0) * N + (o.x | 0);
    assert.equal(cells[id], o);
    if (["house", "venue", "farm", "shop", "vista"].includes(o.type))
      assert.equal(tiles[id], "grass");
  }
  const { o, target } = streetSites.find((q) => q.o.type === "farm");
  p.crops[o.id] = clock() + 1;
  p.build[target] = 4;
  save();
  start(6);
  assert.equal(cells[o.id], o);
  assert.equal(cells[target], undefined);
  assert.equal(p.build[target], 4);
  delete p.build[target];
  save();
  start(6);
  assert.equal(cells[target], o);
  assert.ok(p.crops[o.id]);
  console.log(
    "PASS 36 dry towns, shoreline piers, old farm saves and occupied plots",
  );
  let spans = 0,
    sections = 0;
  for (const horizontal of [true, false])
    for (let mid = 80; mid < N; mid += 160) {
      let previous = "";
      for (let j = 0; j < N; j++) {
        const at = (k) =>
          horizontal ? sample(j, mid + k) : sample(mid + k, j);
        const tile = at(0);
        assert.ok(["path", "bridge"].includes(tile));
        assert.equal(at(-1), tile);
        assert.equal(at(1), tile);
        if (at(-2) === "water" && at(2) === "water")
          assert.equal(tile, "bridge");
        if (tile === "bridge") {
          if (previous !== tile) spans++;
          sections++;
          for (const side of [-1, 1]) {
            const edge = mid + 0.5 + side * 1.16;
            go(horizontal ? j + 0.5 : edge, horizontal ? edge : j + 0.5);
            travelStep(
              horizontal ? 0.18 : side * 2.2,
              horizontal ? side * 2.2 : 0.18,
            );
            assert.equal(ground(), "bridge");
            assert.ok(Math.abs((horizontal ? p.y : p.x) - mid - 0.5) <= 1.231);
          }
        }
        previous = tile;
      }
    }
  assert.ok(spans > 100 && sections > 1800);
  console.log(
    "PASS",
    spans,
    "bridge spans, both rails in",
    sections,
    "cross sections, all main roads 3 tiles wide",
  );
  for (const [x, y, surface] of [
    [240, 240, "path"],
    [246, 246, "grass"],
    [208, 240, "bridge"],
    [80, 45, "bridge"],
  ]) {
    for (const run of [false, true]) {
      go(x + 0.5, y + 0.5);
      assert.equal(ground(), surface);
      setRun(run);
      ax = 1;
      ay = 0;
      update(0.05);
      assert.ok(Math.abs(p.x - x - 0.5 - (run ? 7 : 4) * 0.05) < 1e-6);
      assert.equal(safeHero(publicHero()).runAngle, run ? 0 : null);
      resetInput();
    }
  }
  go(208.5, 240.5);
  p.weather = 1;
  ax = ay = 1;
  for (let j = 0; j < 10; j++) {
    t += 0.04;
    update(0.04);
    assert.equal(ground(), "bridge");
  }
  assert.ok(p.x > 210 && p.y < 241.74);
  ax = 0;
  ay = 1;
  update(0.04);
  assert.equal(runAngle, null);
  addPet(4);
  selectPet(0, true);
  assert.ok(p.riding);
  dash();
  update(0.06);
  assert.equal(ground(), "bridge");
  resetInput();
  selectPet(0, false);
  console.log(
    "PASS road speed, running, rain, diagonal sliding, mounted dodge and co-op stride",
  );
  assert.equal(tunnels.length, 24);
  for (const gate of tunnels) {
    const exit = tunnelExit(gate);
    assert.equal(tunnelExit(exit), gate);
    assert.equal(exit.side, (gate.side + 2) % 4);
    p.chart = {};
    p.gates = [5];
    lastScan = "";
    go(gate.x, gate.y);
    discover();
    assert.ok(!discovered(exit.x, exit.y));
    assert.equal(nearest(), gate);
    assert.doesNotMatch(tunnelName(gate), /[ก-๛]/);
    for (quality = 0; quality <= 2; quality++) draw();
    quality = 2;
    interact();
    assert.equal(z(), exit.i);
    assert.equal(dist(p, exit), 2);
    assert.ok(p.vis.includes(exit.i) && discovered(exit.x, exit.y));
    assert.deepEqual(p.gates, [5]);
    assert.ok(["path", "bridge"].includes(ground()));
    assert.ok(!paused && !voyage && nearest()?.type !== "tunnel");
    assert.equal(dist(load(6), p), 0);
  }
  for (let x of [0.4, N - 0.4])
    for (let y of [0.4, N - 0.4]) {
      go(x, y);
      travelStep(x < N / 2 ? -3 : 3, y < N / 2 ? -3 : 3);
      draw();
      follower = null;
      followPet(0.05);
      assert.ok(
        follower.x >= 0 && follower.x < N && follower.y >= 0 && follower.y < N,
      );
      assert.deepEqual([p.x, p.y], [x, y]);
    }
  console.log(
    "PASS all 24 tunnel directions without prior discovery, saves, travel unlocks and four corners",
  );
}
// 0.0.10 world simulation and save migration.
{
  start(6, 0, 0);
  stopFilm();
  resume();
  lang = "en";
  function visit(o) {
    p.x = o.x;
    p.y = o.y;
    ensureView();
    nearCache = null;
  }
  assert.equal(campPads.size, 324 * 99);
  assert.equal(camps.filter(hostileCamp).length, 108);
  assert.equal(new Set(camps.map((a) => a.race)).size, 20);
  assert.ok(
    units.every(
      (e) => e.outpost != null || !campPads.has((e.y | 0) * N + (e.x | 0)),
    ),
  );
  for (let i = 0; i < 36; i++) {
    assert.equal(companies[i].filter(hostileCamp).length, 3);
    assert.equal(new Set(companies[i].map(campRole)).size, 9);
    for (const a of companies[i]) {
      assert.equal(zone(a.x, a.y), i);
      assert.equal(cells[(a.y | 0) * N + (a.x | 0)], a);
      assert.equal(campObjects(a, true).filter((s) => s.part <= 3).length, 3);
    }
  }
  const a = companies[5].find(hostileCamp),
    old = JSON.parse(JSON.stringify(p));
  delete old.posts;
  delete old.life;
  old.camps = [a.id];
  prepare(old);
  assert.equal(old.posts[a.id], 8);
  visit(a);
  draw();
  assert.equal(nearest().type, "camp");
  campDo(a.id, 2);
  assert.ok(hostileCamp(a));
  campDo(a.id, 1);
  assert.ok(a.posts.every((e) => e.hp <= Math.ceil(e.max * 0.55)));
  draw();
  const kills = p.kills;
  strike(3.25, 5000);
  assert.equal(remaining(a), 0);
  assert.equal(p.kills, kills);
  assert.equal(
    campObjects(a, true).filter((o) => o.part >= 10 && o.part <= 12).length,
    3,
  );
  save();
  start(6);
  resume();
  assert.equal(remaining(a), 0);
  campDo(a.id, 2);
  assert.ok(!hostileCamp(a));
  assert.ok(p.camps.includes(a.id));
  const gold = p.gold;
  campDo(a.id, 2);
  assert.equal(p.gold, gold);
  p.inv[0] = 3;
  campDo(a.id, 7);
  assert.equal(campBits(a) & 16, 0);
  campDo(a.id, 8);
  assert.equal(campBits(a) >> 5, 1);
  campDo(a.id, 6);
  const saved = p.inv.slice();
  campDo(a.id, 6);
  assert.deepEqual(p.inv, saved);
  for (let v of companies[5].filter((o) => !o.band)) {
    visit(v);
    draw();
    interact();
    assert.ok(p.camps.includes(v.id));
    campDo(v.id, 4);
    resume();
  }
  console.log(
    "PASS 324 reserved camps, role distribution, nonlethal combat, burn, reload, capture, repair and daily supplies",
  );
  for (let i = 0; i < 36; i++) {
    visit(center(i));
    const setSec = (sec) => {
      p.time = 8 + ((sec - ((i * 37 + 15) % 100) + 100) % 100) / 60;
    };
    setSec(17);
    let q = townCase(i);
    assert.ok(q.chase);
    assert.ok(!q.jailed);
    const thief = patrolObjects(i)[1];
    visit(thief);
    assert.equal(nearest().role, 1);
    let n = p.catches;
    interact();
    assert.equal(p.catches, n + 1);
    intercept(i);
    assert.equal(p.catches, n + 1);
    assert.ok(townCase(i).escort);
    draw();
    setSec(48);
    q = townCase(i);
    assert.ok(q.jailed);
    assert.equal(dist(q.thief, q.cell), 0);
    assert.equal(patrolObjects(i).length, 4);
    draw();
    setSec(68);
    q = townCase(i);
    assert.ok(!q.jailed && dist(q.thief, q.cell) > 1);
    assert.equal(p.kills, kills);
    setSec(10);
    delete p.assists[i];
    delete p.escorts[i];
    p.time += 17 / 60;
    assert.ok(townCase(i).escort);
    p.time += 21 / 60;
    assert.ok(townCase(i).jailed);
  }
  console.log(
    "PASS all 36 watch posts, automatic and player-assisted arrests, escort, custody and release",
  );
  p.time = 9;
  visit(center(5));
  p.inv.fill(999);
  p.gold = 10000;
  for (let i = 0; i < 12; i++) {
    lifeOpen(i);
    assert.ok(els.panel.innerHTML.includes("lifePage()"));
  }
  assert.deepEqual(
    counts,
    [150, 100, 200, 100, 80, 100, 150, 80, 60, 250, 144, 200, 100],
  );
  for (let g = 0; g < counts.length; g++) {
    const seen = new Set();
    for (let k = 0; k < counts[g]; k++) {
      let name = catalogName(g, k);
      assert.doesNotMatch(name, /undefined|[ก-๛]/);
      seen.add(name);
      catalogArt(g, k);
    }
    assert.equal(seen.size, counts[g]);
    catalogue(g, 0);
    catalogItem(g, counts[g] - 1);
    if (![4, 5, 10].includes(g)) {
      craftVariant(g, 0);
      assert.ok(catalogCount(g, 0));
      if (g !== 9 && g !== 12) useVariant(g, 0);
    }
  }
  assert.ok(gearStat(0) > 0 && gearStat(1) > 0 && gearStat(11) > 0);
  assert.equal(p.weapon, 0);
  let farm = objects.find((o) => o.type === "farm" && o.i === 5);
  visit(farm);
  p.tools[2] = 2;
  selectCrop(2);
  resume();
  interact();
  assert.ok(p.crops[farm.id]);
  p.time += 6;
  interact();
  workTick(8);
  assert.ok(ld("veg2"));
  cookMeal(1);
  eatMeal(1);
  assert.ok(fed(1));
  const f = catchSpecies();
  fishChoice(f, 0);
  assert.equal(ld("tank" + f), 1);
  fishChoice(f, 2);
  fishChoice(f, 1);
  assert.equal(ld("release" + f), 1);
  function freeSpace() {
    const a = center(5);
    for (let dy = 8; dy < 30; dy++)
      for (let dx = 6; dx < 25; dx++) {
        visit({ x: a.x + dx, y: a.y + dy });
        if (clearPlace()) return;
      }
    throw Error("No free tile");
  }
  freeSpace();
  putLife("stall");
  restock(2);
  setAsking(1);
  p.time = 10.2;
  lifeTick(0.03);
  assert.equal(ld("sold"), 1);
  restock(2);
  draw();
  freeSpace();
  hiveBuild();
  morning();
  honey();
  assert.ok(ld("honey"));
  freeSpace();
  putLife("ranch");
  addPet(4, 1);
  addPet(6, 3);
  selectPet(0, true);
  draw();
  raceStart();
  for (let j = 0; j < 4; j++) {
    visit(p.pin);
    p.time += 0.12;
    lifeTick(0.01);
  }
  assert.equal(ld("record"), 48);
  freeSpace();
  p.plots.push({ x: Math.floor(p.x), y: Math.floor(p.y), w: 4, h: 4 });
  placeBanner();
  for (let j = 0; j < 4; j++) civic(1);
  civic(2);
  assert.equal(ld("council"), 4);
  assert.ok(insideWard(p));
  draw();
  freeSpace();
  p.plots.push({ x: Math.floor(p.x), y: Math.floor(p.y), w: 4, h: 4 });
  p.spouse = 5;
  familyTable();
  familyVisit(1);
  familyVisit(2);
  p.time = 19;
  assert.ok(familyHome());
  draw();
  const gate = tunnels[0];
  takeCargo(0, 3);
  visit(gate);
  interact();
  assert.equal(ld("passed"), 1);
  visit(cargoTarget());
  unload(false);
  assert.equal(ld("deliveries"), 1);
  for (let i = 0; i < 36; i++) {
    visit(center(i));
    p.quests[i] = 2;
    localStory();
    trackStory(i);
    visit(p.pin);
    draw();
    storyAction(i);
    finishStory(i, i % 2);
    assert.equal(ld("local" + i), 2 + (i % 2));
    draw();
  }
  assert.equal(ld("stories"), 36);
  festival();
  visit(p.pin);
  draw();
  festivalGame((p.day + z()) % 5);
  assert.equal(ld("festivalWon" + z()), p.day);
  visit(center(5));
  meet(0);
  let beforeKills = p.kills;
  strike(3, 1000);
  roadEvents(0.05, 0);
  assert.equal(p.kills, beforeKills);
  assert.equal(roadCustody(15).length, 2);
  p.time += 0.3;
  assert.ok(roadInCell(5, 1) && roadInCell(5, -1));
  draw();
  p.time += 0.48;
  assert.ok(roadJourney(5, 1).released);
  const copy = readBackup(JSON.stringify(p));
  assert.equal(copy.life.stories, 36);
  assert.equal(copy.catches, 36);
  assert.equal(copy.posts[a.id], p.posts[a.id]);
  console.log(
    "PASS 12 life menus, collection, wearables, crops, cooking, tank, sales, hive, ranch, race, settlement, household, freight, 36 stories, festival, backups",
  );
}

// 0.0.10 field, combat, affinity, academy, flight and fishing regressions.
{
  start(6, 1, 0);
  stopFilm();
  resume();
  const home = center(5),
    boss = units.find((e) => !e.j && e.i === 5),
    initial = p.time;
  update(0.05);
  assert.ok(Math.abs(p.time - initial - 0.05 / 60) < 1e-10);
  assert.ok(
    els.top.innerHTML.includes("/" + maxhp()) &&
      els.top.innerHTML.includes("/" + maxmp()),
  );
  assert.ok(ld("attuned") & (1 << ld("element")));
  for (let i = 0; i < 36; i++) {
    const e = units.find((v) => !v.j && v.i === i),
      c = center(i);
    assert.ok(dist(e, c) > radiusFor(i) + 30);
    assert.equal(sample(e.sx | 0, e.sy | 0), "grass");
    assert.ok(!campPads.has((e.sy | 0) * N + (e.sx | 0)));
    assert.ok(
      objects.filter((o) => o.type === "venue" && o.i === i).length >=
        [12, 21, 35, 57][grade(i)],
    );
  }
  for (let i = 0; i < 20; i++) {
    p.race = i;
    let mods = traitNames().map((_, k) => traitRate(k));
    assert.ok(mods.some((v) => v > 1) && mods.some((v) => v < 1));
    assert.ok(raceText(i).includes("−"));
  }
  p.race = 0;
  aim = { at: t - 2, angle: 0 };
  draw();
  assert.equal(charge(), 1);
  attack(0, 1);
  cancelAim();
  assert.ok(wave <= 0 && arc > 0);
  draw();
  p.x = boss.x - 1;
  p.y = boss.y;
  nearCache = null;
  ensureView();
  p.hp = 41;
  strike(1.25, 1);
  assert.equal(duelZone?.target, boss);
  assert.ok(combatLeft > 0);
  combatTick(0.1);
  assert.equal(p.hp, 41);
  travelStep(-13, 0);
  assert.ok(dist(p, duelZone) <= duelZone.r + 0.001);
  takeFlight(home, "Home");
  assert.ok(!voyage);
  draw();
  strike(0.8, 10000, boss);
  assert.ok(!duelZone);
  p.hp = 41;
  combatTick(3);
  assert.equal(p.hp, 41);
  combatTick(1.1);
  assert.ok(p.hp > 41);
  guildPin(true);
  assert.ok(alive(boss) && p.pin);
  Object.assign(p, home);
  nearCache = null;
  combatLeft = 0;
  findNearby(9);
  const schoolSite = objects.find(
    (o) => o.type === "venue" && o.sub === 3 && dist(o, p.pin) < 0.1,
  );
  assert.ok(schoolSite);
  p.x = schoolSite.x;
  p.y = schoolSite.y;
  ensureView();
  interact();
  assert.ok(inAcademy());
  classPage();
  p.inv[1] = 5;
  p.life.shards = 0;
  const a = (ld("element") + 1) % 8;
  pickAffinity(a);
  assert.equal(p.inv[1], 0);
  assert.equal(ld("element"), a);
  assert.equal(affinityScale(a, (a + 7) % 8), 0.45);
  assert.equal(affinityScale(a, (a + 1) % 8), 1.35);
  assert.equal(new Set(pathNames()).size, 36);
  p.level = 15;
  advanceClass(1);
  advanceClass(2);
  assert.equal(ld("tier"), 1);
  advanceClass(1);
  advanceClass(1);
  assert.equal(pathBonus(1), 3);
  assert.equal(readBackup(JSON.stringify(p)).life.tier, 3);
  exitBuilding();
  const dock = objects.find((o) => o.type === "fish" && o.i === 5);
  p.x = dock.x + Math.sign(dock.x - home.x);
  p.y = dock.y;
  nearCache = null;
  ensureView();
  p.race = 10;
  update(0.05);
  assert.ok(wingLift > 0);
  draw();
  Object.assign(p, home);
  update(0.05);
  update(0.05);
  assert.equal(wingLift, 0);
  p.tools = [0, 0, 0];
  Object.assign(p, { x: home.x + 38, y: home.y + 24 });
  ensureView();
  const mineral = localObjects(16).find(
    (o) => o.type === "resource" && o.sub === 1 && active(o),
  );
  p.x = mineral.x;
  p.y = mineral.y;
  ensureView();
  walking = false;
  arc = 0;
  startWork(mineral);
  workTick(2);
  assert.ok(gathering && gathering.tier === 0);
  draw();
  workTick(3);
  assert.equal(p.inv[1], 1);
  for (let i = 0; i < 8; i++) {
    gainLife("found" + i);
    const n = ld("found" + i);
    refineFind(i);
    assert.equal(ld("found" + i), n - 1);
  }
  resume();
  Object.assign(p, home);
  p.rod = 0;
  p.weather = 0;
  p.time = 0;
  fish();
  let easy = angling;
  resume();
  p.weather = 2;
  p.time = 19;
  fish();
  assert.ok(
    angling.rarity === 4 &&
      angling.width < easy.width &&
      angling.pace > easy.pace,
  );
  const before = p.inv[3];
  for (let j = 0; fishStart && j < 1200; j++) reelTick(0.02);
  assert.ok(!fishStart && p.inv[3] === before);
  fish();
  for (let j = 0; fishStart && j < 2000; j++) {
    angling.pressure = angling.y + angling.v * 0.14 > angling.target;
    reelTick(0.016);
  }
  assert.equal(p.inv[3], before + 1);
  assert.ok(ld("length" + fishHere()));
  console.log(
    "PASS new HUD, charge, day rate, arenas and recovery, 20 races, flight, 36 class stages, academy, elements, hand stone, rare loot, fish difficulty and escape",
  );
}
// 0.0.11. Use the live interaction and save paths to catch inaccessible landmarks.
{
  start(6, 1, 0);
  stopFilm();
  resume();
  const at = (o, dx = 0, dy = 0) => {
    p.x = o.x + dx;
    p.y = o.y + dy;
    ensureView();
  };
  const legacy = JSON.parse(JSON.stringify(p));
  delete legacy.life;
  assert.doesNotThrow(() => readBackup(JSON.stringify(legacy)));
  assert.equal(mysteries.filter(Boolean).length, 36);
  assert.equal(new Set(mysteries.map((o) => o.j)).size, 12);
  p.quests[5] = 1;
  p.inv[2] = 3;
  deliver(5);
  beginTour();
  pauseTour();
  assert.equal(ld("guide"), 0);
  beginTour();
  for (let g = 1; g < 5; g++) {
    for (let k = 0; k < 500 && dist(escortMali, tourPoints()[g]) > 0.01; k++) {
      at(escortMali);
      villageTick(0.06);
    }
    at(escortMali, 0.2, 0.4);
    assert.equal(nearest().kind, "mali");
    interact();
    assert.ok(paused);
    if (g === 4) waitMeal();
    tourNext();
    assert.equal(ld("guide"), g + 1);
    assert.equal(load(6).life.guide, g + 1);
  }
  assert.equal(p.friend[5], 5);
  assert.equal(p.time, 17);
  let q = familyPosition(5, 0);
  at(q);
  p.inv[1] = 1;
  helpFamily(5, 0);
  assert.equal(ld("goodwill5"), 1);
  helpFamily(5, 0);
  assert.equal(ld("goodwill5"), 1);
  p.life.gift5 = p.day;
  collectCoat(5);
  assert.equal(ld("coat5"), 0);
  morning();
  collectCoat(5);
  assert.ok(p.suits.includes(p.outfit) && ld("coat5"));
  console.log(
    "PASS optional Mali walk, evening meal, family memories, delayed gift and old ledger migration",
  );
  p.day = 3;
  p.race = 8;
  p.inv[6] = 8;
  p.inv[2] = 10;
  idleFrom = t - 4;
  walking = false;
  for (const a of mysteries) {
    const { i, j } = a;
    p.weather = j === 10 ? 1 : 0;
    p.time = j === 2 ? 0 : j === 11 || j === 0 ? 18 : 12;
    for (let step = 0; step < (j === 4 ? 3 : 1); step++) {
      at(j === 4 ? mothAt(a) : sitePosition(a));
      draw();
      const o = nearest();
      assert.equal(o?.kind, "secret", "site " + i + " blocked by " + o?.type);
      interact();
      if ([6, 9].includes(j)) {
        assert.ok(!ld("found" + i));
        acceptOffer(i);
      }
      if (paused) resume();
    }
    assert.equal(ld("found" + i), 1, "missing discovery " + i);
  }
  assert.equal(readBackup(JSON.stringify(p)).life.found35, 1);
  assert.throws(() =>
    readBackup(JSON.stringify({ ...p, life: { ...p.life, echoBlade: 9 } })),
  );
  console.log(
    "PASS 36 physical discovery sites, all 12 event interactions, rewards and backup checks",
  );
  const e = units.find((e) => !e.j && e.i === 5);
  at(e, 0.2, 0.3);
  e.hp = e.max * 0.42;
  e.pulse = 0;
  assert.ok(guardianPulse(e, 0.6, 0.03));
  assert.ok(e.pulse > 0);
  guardianPulse(e, 0.6, 0.9);
  assert.ok(shots.length >= 6);
  shots = [];
  e.wind = 0.1;
  preciseDash();
  assert.ok(actionDelta(0.05) < 0.05);
  guardStart = t;
  const hp = p.hp;
  p.weapon = 0;
  takeHit(e);
  assert.equal(p.hp, hp);
  assert.ok(e.hp < e.max * 0.42);
  strike(2, 100000);
  assert.ok(ld("prize5"));
  const tile = ld("prize5");
  save();
  assert.equal(load(6).life.prize5, tile);
  at(prizePoint(5));
  assert.equal(nearest().kind, "prize");
  interact();
  assert.ok(ld("keepsakes") & 32);
  assert.equal(ld("prize5"), 0);
  resume();
  for (let j = 0; j < 8; j++) {
    awardRelic(j);
    bindWeapon(j);
    assert.equal(boundWeapon(), j);
    assert.ok(p.unlocked.includes(p.weapon));
  }
  p.life.rust = 39;
  const enemy = units.find(
    (a) => a.j && !a.beast && !a.bandit && a.outpost == null && a.i === 5,
  );
  at(enemy, 1);
  const swing = windWeapon(9, 0.8, enemy);
  weaponImpact(enemy, 10, swing, p, false);
  assert.equal(ld("rust"), 40);
  assert.equal(windWeapon(10, 0, enemy).damage, 15);
  p.life.stillCam = 1;
  const coord = [cx, cy];
  shakeView();
  assert.deepEqual([cx, cy], coord);
  console.log(
    "PASS boss telegraph, dodge, parry, persistent drop, eight heirlooms, awakening and camera preference",
  );
}

{
  let voices = 0;
  const param = () => ({
    value: 0,
    setValueAtTime: noop,
    exponentialRampToValueAtTime: noop,
    linearRampToValueAtTime: noop,
  });
  const node = () => ({
    frequency: param(),
    Q: param(),
    gain: param(),
    connect: noop,
    start: () => voices++,
    stop: noop,
  });
  global.AudioContext = class {
    sampleRate = 8000;
    currentTime = 0;
    state = "running";
    createBuffer() {
      return { getChannelData: () => new Float32Array(16000) };
    }
    createGain = node;
    createOscillator = node;
    createBufferSource = node;
    createBiquadFilter = node;
  };
  p.sound = true;
  audio = null;
  wakeSound();
  paused = false;
  combatLeft = 0;
  p.weather = 1;
  Object.assign(p, center(5));
  ensureView();
  soundFrame(0.05);
  assert.ok(voices > 2);
  assert.equal(musicScene, 2);
  combatLeft = 4;
  duelZone = null;
  soundFrame(0.05);
  assert.equal(musicScene, 3);
  const was = voices;
  p.sound = false;
  soundFrame(1);
  assert.equal(voices, was);
  assert.equal(orchestra.gain.value, 0);
  console.log(
    "PASS Web Audio voice routing, music transitions and mute with a mock context",
  );
}

// 0.0.12. Exercise the light model independently of the display frame rate.
{
  assert.equal(districtLight.length, 36);
  assert.equal(new Set(districtLight.map((v) => v.night)).size, 36);
  const sample = (hr, weather = 0) => {
    p.time = hr;
    p.weather = weather;
    return beginDaylight();
  };
  for (let i = 0; i < 36; i++) {
    Object.assign(p, center(i));
    assert.equal(sample(12).kind, districtLight[i].kind);
    const am = sample(7),
      noon = sample(12),
      pm = sample(17),
      night = sample(0);
    assert.ok(am.dx < 0 && Math.abs(noon.dx) < 1e-9 && pm.dx > 0);
    assert.ok(am.dy > noon.dy && pm.shade > noon.shade);
    assert.ok(night.lamp === 1 && noon.lamp === 0 && night.dark === 1);
    assert.equal(night.lake, sample(24).lake);
    assert.ok(Math.abs(night.dx - sample(24).dx) < 1e-9);
    assert.ok(sample(17, 1).shade < pm.shade && sample(7, 2).lit < am.lit);
    for (const h of [0, 4.5, 6, 7.5, 12, 16.7, 18, 19, 23.99]) {
      const a = sample(h),
        b = sample(h + 0.001);
      for (const k of ["dx", "dy", "dark", "shade", "lamp", "gold"])
        assert.ok(Math.abs(a[k] - b[k]) < 0.01, k + " at " + h);
    }
  }
  for (const v of [0, 80, 160, 321, 479.9, 639, 959]) {
    for (let u = 160; u < N; u += 160) {
      for (const k of ["sun", "night", "water"]) {
        const left = localSky(u - 0.00001, v)[k],
          right = localSky(u + 0.00001, v)[k];
        for (const bit of [0, 8, 16])
          assert.ok(
            Math.abs(((left >> bit) & 255) - ((right >> bit) & 255)) <= 1,
          );
      }
    }
  }
  Object.assign(p, center(5));
  room = null;
  let canvases = 0;
  document.createElement = () => {
    canvases++;
    return { getContext: () => ctx };
  };
  for (quality of [0, 1, 2, 1]) {
    sample(22);
    draw();
    assert.equal(canvases, quality ? 2 : 0);
    if (quality)
      assert.equal(shadeCanvas.width, Math.ceil(W / (quality === 1 ? 3 : 2)));
  }
  delete document.createElement;
  console.log(
    "PASS 36 district skylights, border gradients, dawn, sunset, midnight, weather and reusable night buffers",
  );
}
