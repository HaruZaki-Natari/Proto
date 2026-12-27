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
assert.deepEqual(p.hot, [4, null, null, null]);
assert.equal(nearest().type, "npc");
interact();
assert.match(els.panel.innerHTML, /มะลิ/);
resume();
function reach(type, i = 5) {
  let o = objects.find((o) => o.type === type && o.i === i);
  p.x = o.x;
  p.y = o.y;
  interact();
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
  for (let id of pads) {
    let s = els[id].style,
      x = parseFloat(s.left),
      y = parseFloat(s.top),
      d = parseFloat(s.width);
    assert.ok(x >= 0 && y >= 0 && x + d <= w + 0.01 && y + d <= h + 0.01);
    for (let [a, b, r] of rects)
      assert.ok(
        x + d <= a || a + r <= x || y + d <= b || b + r <= y,
        id + " " + w,
      );
    rects.push([x, y, d]);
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
  "PASS: migration, camps, home upgrades, storage, 7 mobile layouts, opening",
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
  panorama();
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
