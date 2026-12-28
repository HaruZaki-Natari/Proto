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
t = fishStart + 1.57 / 3.3;
catchFish();
trade(3, -1);
trade(5, 1);
resume();
reach("farm");
assert.equal(p.inv[5], 0);
p.time += 5;
reach("farm");
assert.equal(p.inv[4], 2);
reach("fish");
t = fishStart + 1.57 / 3.3;
catchFish();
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
  for (let j = 0; j < 15; j++) {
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
assert.equal(p.mp, 60);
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
      assert.equal(people.length, 6 + grade(i) * 4);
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
  assert.ok(ore && herbs && wood.length >= 2);
  hold(ore);
  assert.ok(paused && !gathering);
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
  hold(wood[0]);
  assert.equal(p.inv[0], 1);
  hold(wood[0]);
  assert.equal(p.inv[0], 1);
  resume();
  hold(wood[1]);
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
  hold(wood[0]);
  assert.equal(p.inv[0], 2);
  assert.ok(!active(wood[0]));
  const farm = objects.find((o) => o.type === "farm");
  p.crops[farm.id] = clock() - 0.1;
  hold(farm, 0.2);
  assert.equal(p.inv[4], 0);
  workTick(2);
  assert.equal(p.inv[4], 2);
  assert.deepEqual(readBackup(JSON.stringify(p)).tools, p.tools);
  console.log(
    "PASS early release, movement cancel, bare-handed start, pickaxe, mining, felling, rice, 36 tool shops and backups",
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
