// Camp IDs are the discovery keys from 0.0.9. Move only the footprints that
// used to overlap, keeping the player's original travel and property rights.
const campPads = new Map(),
  campByID = new Map(),
  companies = Array.from({ length: 36 }, () => []);
const frontierWords = (th, en) => dual(th, en).split("|");
function prepareFrontier(s) {
  if (!s.posts) {
    s.posts = {};
    for (const id of s.camps) s.posts[id] = 8;
  }
  s.assists ??= {};
  s.catches ??= 0;
  s.escorts ??= {};
  s.dividends ??= {};
}
function validateFrontier(s, check, int) {
  for (const k of ["posts", "assists", "dividends", "escorts", "life"])
    if (s[k] != null)
      check(
        typeof s[k] === "object" &&
          !Array.isArray(s[k]) &&
          Object.entries(s[k]).every(
            ([key, v]) =>
              /^[a-zA-Z0-9_.]+$/.test(key) &&
              Number.isSafeInteger(v) &&
              v >= 0 &&
              (k !== "posts" || (int(+key, N * N - 1) && v <= 255)),
          ),
      );
  if (s.catches != null) check(int(s.catches, 1e9));
  if (s.life) {
    const bounds = {
      echoBlade: 8,
      keepsakes: 255,
      guide: 5,
      quiet: 1,
      stillCam: 1,
      element: 7,
      attuned: 255,
      tier: 3,
      path: 4,
      flagColor: 19,
      ward: 1,
      council: 4,
      ware: 12,
      ware1: 12,
      ware2: 12,
      shelf: 2,
      clue: 3,
      investigate: 36,
      branch: 2,
      parcel: 36,
      roommate: 36,
      cargo: 24,
      crop: 10,
      oldScarf: 12,
      oldSuit: 15,
      lap: 3,
      style: 250,
      display: 100,
      duel: 36,
    };
    for (const k of tradeSites.concat(["race"])) bounds[k] = N * N;
    for (const [k, v] of Object.entries(s.life)) {
      if (Object.prototype.hasOwnProperty.call(bounds, k))
        check(int(v, bounds[k]));
      if (/^prize[0-9]+$/.test(k)) check(int(v, N * N));
      if (/^local[0-9]+$/.test(k)) check(int(v, 3));
      if (/^plant[0-9]+$/.test(k)) check(int(v, 10));
      if (/^gear[0-9]+$/.test(k)) check(int(v, counts[+k.slice(4)]));
    }
    check(!s.life.tier || s.life.path);
    check(!s.life.decor || s.life.style);
    check(!s.life.relic || s.life.display);
  }
}
const reservedGround = (id) =>
  campPads.has(id) || watchSites.has(id) || wonderPads.has(id);
function enlistOutposts() {
  for (const a of camps) {
    const i = a.i,
      n = companies[i].length;
    companies[i].push(a);
    campByID.set(a.id, a);
    a.n = n;
    a.race = (i + n * 7) % 20;
    a.kind = (n + 2 * i) % 9;
    a.band = a.kind >= 6;
    a.mirror = (i + n) % 2 ? 1 : -1;
    a.style = (a.race + Math.floor(n / 3)) % 6;
    a.posts = [];
    if (a.band)
      for (let j = 0; j < 3; j++) {
        const hp = (j === 2 ? 35 : 16) + Math.floor(i * 1.4) + 4 * (a.kind - 6);
        const e = {
          outpost: a.id,
          guardNo: j,
          i,
          j: j + 1,
          hp,
          max: hp,
          delay: 0.55,
          dead: 0,
          wind: 0,
          kind: j === 1 ? 4 : 7,
        };
        a.posts.push(e);
        units.push(e);
      }
    delete cells[a.id];
  }
}
function initOutposts() {
  establishWatch();
  nearCache = null;
  viewStamp = "";
  for (const [, ids] of chunks)
    for (const id of ids) {
      delete cells[id];
      delete tiles[id];
      hills[id] = 0;
    }
  chunks.clear();
  for (const [id, a] of campPads)
    if (cells[id] === a) {
      delete cells[id];
      if (id !== a.id) {
        permanent.delete(id);
        delete tiles[id];
      }
    }
  campPads.clear();
  for (const a of camps) {
    const home = center(a.i),
      ox = a.id % N,
      oy = Math.floor(a.id / N);
    let x = ox,
      y = oy;
    if (ox - home.x < -34) x = Math.min(ox, Math.floor(home.x) - 50);
    if (oy - home.y > 29) y = Math.max(oy, Math.floor(home.y) + 50);
    // Search nearby unoccupied ground when an old save has built here.
    function open(u, v) {
      if (
        Math.hypot(u - home.x - 53, v - home.y - 43) < 14 ||
        Math.hypot(u - home.x - piers[a.i][0], v - home.y - piers[a.i][1]) <
          9 ||
        Math.abs(u - home.x) > 72 ||
        Math.abs(v - home.y) > 72 ||
        Math.abs(u - home.x) < 9 ||
        Math.abs(v - home.y) < 9 ||
        dist({ x: u, y: v }, home) < radiusFor(a.i) + 9
      )
        return false;
      if (
        p.plots.some(
          (r) =>
            u + 5 >= r.x &&
            u - 5 < r.x + r.w &&
            v + 4 >= r.y &&
            v - 4 < r.y + r.h,
        )
      )
        return false;
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -5; dx <= 5; dx++) {
          const id = (v + dy) * N + u + dx;
          if (
            campPads.has(id) ||
            p.build[id] ||
            cells[id] ||
            watchSites.has(id)
          )
            return false;
        }
      return true;
    }
    if (!open(x, y))
      seek: for (let r = 1; r <= 65; r++)
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++)
            if (
              (Math.abs(dx) === r || Math.abs(dy) === r) &&
              open(x + dx, y + dy)
            ) {
              x += dx;
              y += dy;
              break seek;
            }
    a.x = x + 0.5;
    a.y = y + 0.5;
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -5; dx <= 5; dx++) campPads.set((y + dy) * N + x + dx, a);
    const spot = y * N + x;
    permanent.add(spot);
    cells[spot] = a;
    tiles[spot] = "grass";
    hills[spot] = 0;
    for (const e of a.posts) {
      e.x = e.sx = a.x + [-2.45, 2.45, 0][e.guardNo];
      e.y = e.sy = a.y + [1.55, 1.55, -1.55][e.guardNo];
      e.moving = false;
    }
  }
  clearSpawns();
}
function clearSpawns() {
  for (const e of units) {
    if (e.outpost != null || e.bandit) continue;
    const x = e.origX ?? e.sx,
      y = e.origY ?? e.sy;
    e.origX = x;
    e.origY = y;
    e.x = e.sx = x;
    e.y = e.sy = y;
    if (!campPads.has((y | 0) * N + (x | 0))) continue;
    for (let r = 7; r <= 60; r++) {
      const theta = rand(x | 0, y | 0, r) * 6.283,
        xx = x + r * Math.cos(theta),
        yy = y + r * Math.sin(theta);
      if (
        xx < 1 ||
        xx >= N - 1 ||
        yy < 1 ||
        yy >= N - 1 ||
        zone(xx, yy) !== e.i ||
        dist(center(e.i), { x: xx, y: yy }) < radiusFor(e.i) + 4 ||
        companies[e.i].some((a) => dist(a, { x: xx, y: yy }) < 9) ||
        naturalWater(xx | 0, yy | 0)
      )
        continue;
      e.x = e.sx = xx;
      e.y = e.sy = yy;
      break;
    }
  }
}
function campBits(a) {
  return (
    (sharedArea() && party.posts?.[a.id] != null
      ? party.posts[a.id]
      : p.posts[a.id]) || 0
  );
}
function hostileCamp(a) {
  return a.band && !(campBits(a) & 8);
}
function campSurrendered(e) {
  const a = campByID.get(e.outpost);
  return !a || !hostileCamp(a) || !!(campBits(a) & (1 << e.guardNo));
}
function campColor(a) {
  return hostileCamp(a) ? "#ff5848" : a.band ? "#6bffe0" : "#ffc769";
}
function remaining(a) {
  const bits = campBits(a);
  return 3 - (bits & 1) - ((bits >> 1) & 1) - ((bits >> 2) & 1);
}
function campRole(a) {
  return frontierWords(
    "ครัวคาราวาน|หอสมุนไพร|ช่างพเนจร|คนเลี้ยงสัตว์|นักทำแผนที่|ตลาดคืนดาว|โจรเขี้ยวแดง|โจรจันทร์ดับ|ป้อมหนามเหล็ก",
    "Caravan kitchen|Herbalists|Travelling smiths|Beast keepers|Cartographers|Star market|Red Fangs|Eclipse raiders|Ironthorn fort",
  )[a.kind];
}
function campName(a) {
  return (
    (hostileCamp(a) ? "⚔ " : a.band ? "⚑ " : "✦ ") +
    campRole(a) +
    " · " +
    tr(peoples[a.race])
  );
}
function campVerb(o) {
  let a = o.camp || o;
  return hostileCamp(a)
    ? remaining(a)
      ? dual("ค่ายเถื่อน", "Raid")
      : dual("ยึดธง", "Claim")
    : o.part === 3
      ? dual("พัก", "Rest")
      : dual("ค่าย", "Camp");
}
function campHint(o) {
  const a = o.camp || o;
  return (
    campName(a) +
    (hostileCamp(a)
      ? " • " + remaining(a) + "/3"
      : a.band
        ? dual(" • ยึดแล้ว", " • Secured")
        : "")
  );
}
function campGuide() {
  const byDist = camps.slice().sort((a, b) => dist(p, a) - dist(p, b));
  const find = (enemy) =>
    byDist.find((a) => hostileCamp(a) === enemy && !p.camps.includes(a.id)) ||
    byDist.find((a) => hostileCamp(a) === enemy);
  const n = camps.filter((a) => a.band && !hostileCamp(a)).length;
  return (
    "<p>" +
    dual("ค่ายเถื่อนที่ยึดแล้ว", "Outposts secured") +
    " " +
    n +
    "/108</p>" +
    [false, true]
      .map((q) => {
        let a = find(q);
        return a
          ? btn(
              (q
                ? dual("⚔ ตามหาค่ายเถื่อน", "⚔ Track raiders")
                : dual("✦ ตามหาค่ายพัก", "✦ Track a camp")) +
                " · " +
                Math.ceil(dist(p, a)),
              "trackCamp(" + a.id + ")",
              q,
              37,
            )
          : "";
      })
      .join("")
  );
}
function trackCamp(id) {
  const a = campByID.get(id);
  if (!a) return;
  p.pin = trackPoint = { x: a.x, y: a.y };
  trackName = campRole(a);
  resume();
  note(campName(a));
}
function surrender(e) {
  const a = campByID.get(e.outpost);
  if (!a || campSurrendered(e)) return;
  e.wind = 0;
  e.hp = e.max;
  e.x = e.sx;
  e.y = e.sy;
  if (sharedArea()) return;
  p.posts[a.id] = campBits(a) | (1 << e.guardNo);
  burst(e, "#ffd898");
  save();
  note(
    remaining(a)
      ? dual("วางอาวุธแล้ว • เหลือ ", "Disarmed • left ") + remaining(a)
      : dual(
          "ค่ายยอมแพ้แล้ว ไปชักธงที่กองไฟ",
          "Raiders surrendered. Claim the hearth!",
        ),
  );
}
function outpostMove(e, d, dt) {
  const a = campByID.get(e.outpost),
    home = dist(e, a);
  if (campBits(a) & 16) e.hp = Math.min(e.hp, Math.ceil(e.max * 0.55));
  if (t < enemyFreeze) return true;
  if (d < 5.2 && dist(p, a) < 6.2 && home < 6.6) {
    e.moving = d > 1 && !e.wind;
    return false;
  }
  e.wind = 0;
  const angle = streetTime * 0.53 + e.guardNo * 2.1;
  const dx = e.sx + Math.sin(angle) * 0.68 - e.x,
    dy = e.sy + Math.cos(angle) * 0.45 - e.y;
  const k = Math.min(1, (dt * 1.95) / (Math.hypot(dx, dy) || 1));
  e.x += dx * k;
  e.y += dy * k;
  e.moving = Math.abs(dx) + Math.abs(dy) > 0.012;
  return true;
}
function campObjects(a, visual) {
  const pts = [],
    m = a.mirror,
    ring = a.style % 3,
    enemy = hostileCamp(a);
  const put = (part, u, v, interactive = true) => {
    if (!visual && !interactive) return;
    pts.push({
      id: a.id,
      camp: a,
      type: "station",
      part,
      x: a.x + m * u,
      y: a.y + v,
      i: a.i,
    });
  };
  put(1, -3.15, ring === 2 ? -0.35 : -1.55);
  put(2, 3.15, ring === 1 ? 0.35 : -1.45);
  put(3, 0, -2.12);
  put(4, -3.45, 1.95);
  put(5, 3.5, 2);
  put(6, 1.62, -0.54);
  if (!enemy) {
    for (let j = 0; j < 3; j++) {
      const theta = streetTime * (0.45 + 0.07 * j) + a.n + j * 2;
      put(
        7 + j,
        [-1.55, 1.8, -1.05][j] + Math.cos(theta) * 0.49,
        [0.65, 1.44, -1.05][j] + Math.sin(theta) * 0.52,
      );
    }
  } else
    for (const e of a.posts)
      if (campSurrendered(e))
        put(10 + e.guardNo, [-2.4, 2.4, 0][e.guardNo], 2.35, false);
  if (visual) {
    put(16, ring === 2 ? 2.95 : -3, ring === 2 ? 0.25 : 0.38, false);
    put(17, 0, 2.8, false);
    put(13, -1.9, 2.8, false);
    put(14, 1.9, 2.8, false);
    put(15, 0, -3.15, false);
  }
  return pts;
}
function frontierObjects(radius, visual = false) {
  const out = [];
  for (const a of companies[z()] || [])
    if (Math.abs(a.x - p.x) < radius + 5 && Math.abs(a.y - p.y) < radius + 5)
      out.push(...campObjects(a, visual));
  if (dist(p, center(z())) < radius + 24)
    out.push(...patrolObjects(z(), visual));
  if (visual) out.push(...roadCustody(radius));
  out.push(
    ...lifeObjects(radius, visual),
    ...villageScenes(radius, visual),
    ...discoveries(radius, visual),
  );
  return out;
}
function frontierHint() {
  const a = companies[z()].find((a) => dist(p, a) < 5.7);
  return a ? campHint(a) : patrolHint();
}
function overworldTick(dt) {
  lifeTick(dt);
  if (room) return;
  for (const a of companies[z()]) {
    if (
      !combatLeft &&
      !hostileCamp(a) &&
      dist(p, a) < 4.3 &&
      p.camps.includes(a.id)
    )
      p.hp = Math.min(maxhp(), p.hp + dt * 2);
    if (hostileCamp(a) && dist(p, a) < 5 && !(a.id in p.posts)) {
      p.posts[a.id] = 0;
      note(campName(a));
    }
  }
}
function safeCamp(a) {
  return a && dist(p, a) <= 6 && !room;
}
function campPage(id, part = 0) {
  const a = campByID.get(id);
  if (!safeCamp(a)) return;
  const bits = campBits(a),
    bad = hostileCamp(a);
  let body =
    '<div class="camp-head">' +
    actor({ ...npcLook(a.i + a.n), race: a.race, outfit: bad ? 7 : 10 }) +
    "<div><b>" +
    tr(zones[a.i]) +
    "　" +
    (a.n + 1) +
    "/9</b><br>" +
    tr(peoples[a.race]) +
    "　" +
    (bad
      ? dual("ฝ่ายโจร", "Raiders")
      : a.band
        ? dual("เขตของคุณ", "Your banner")
        : dual("พันธมิตร", "Allies")) +
    "</div></div>";
  const action = (s, k, icon, g = false) =>
    btn(s, "campDo(" + id + "," + k + ")", g, icon);
  if (bad) {
    body +=
      "<p>" +
      dual(
        "ปลดอาวุธทหารยามแล้วชักธงที่กองไฟ • เหลือ ",
        "Disarm the guards, then raise your banner at the hearth • ",
      ) +
      remaining(a) +
      "/3</p>";
    if (!(bits & 16))
      body += action(
        dual("เผาเสบียง • ทำลายเกราะ", "Burn supplies • break armour"),
        1,
        29,
      );
    else
      body +=
        "<p>" + dual("คลังเถื่อนถูกเผาแล้ว", "Supply stockade burned") + "</p>";
    if (!remaining(a))
      body +=
        dist(p, a) <= 1.85
          ? action(dual("ชักธงยึดค่าย", "Claim the camp"), 2, 23, true)
          : btn(
              dual("ไปที่กองไฟกลางค่าย", "Mark campfire"),
              "trackCamp(" + id + ")",
              true,
              37,
            );
    body += btn(dual("กลับไปต่อสู้", "Return to field"), "resume()", false, 13);
  } else {
    if (!p.camps.includes(id)) {
      p.camps.push(id);
      p.gold += 25;
      xp(20);
      body +=
        "<p>" + dual("ค้นพบค่าย", "Camp discovered") + " • +25 ● +20 XP</p>";
      save();
    }
    const service = [
      dual("ครัวกลางป่า", "Field kitchen"),
      dual("ปรุงยา", "Brew remedies"),
      dual("โต๊ะช่าง", "Forge"),
      dual("ร้านสัตว์", "Tamer"),
      dual("เปิดแผนที่รอบค่าย", "Survey area"),
      dual("แผงค้าขาย", "Trade goods"),
    ][a.kind % 6];
    body +=
      "<p>" +
      frontierWords(
        "พักข้างกองไฟ|เต็นท์ตะวันตก|เรือนพัก|เต็นท์หัวหน้าค่าย|คลังเสบียง|โต๊ะงาน|เสาธง|หัวหน้าค่าย|ลูกมือ|นักเดินทาง",
        "By the fire|Canvas lodge|Rest tent|Chief’s pavilion|Supplies|Workbench|Banner|Camp keeper|Apprentice|Traveller",
      )[part] +
      "</p>";
    body +=
      action(dual("พักเต็มพลัง", "Recover HP & MP"), 3, 28, !part) +
      action(service, 4, [8, 7, 15, 28, 37, 35][a.kind % 6], !!part) +
      action(dual("นอนถึงเช้า", "Sleep until dawn"), 5, 32);
    if (p.dividends[id] !== p.day)
      body += action(dual("แบ่งเสบียงวันนี้", "Daily share"), 6, 33);
    if (a.band && bits & 16)
      body += action(dual("ซ่อมคลัง • ไม้ 3", "Repair • 3 wood"), 7, 0);
    if (a.band) body += action(dual("เปลี่ยนสีธง", "Dye banner"), 8, 27);
    body += btn(
      dual("สมาคมนักเดินทาง", "Travellers’ Guild"),
      "lifePage()",
      false,
      36,
    );
  }
  page(campName(a), body, false, "outpost");
}
function campDo(id, k, fromFriend = false) {
  const a = campByID.get(id);
  if (!a || (!fromFriend && !safeCamp(a))) return;
  const bits = campBits(a);
  if (sharedArea() && [7, 8].includes(k))
    return note(dual("เจ้าบ้านดูแลธงและคลัง", "Host manages supplies and banner"));
  if (sharedArea() && [1, 2].includes(k)) {
    sendPacket(party, { type: "banner", id, k, hero: publicHero() });
    resume();
    return;
  }
  if (hostileCamp(a)) {
    const hero = fromFriend ? party.friend : p;
    if (k === 2 && dist(hero, a) > 1.85) {
      if (!fromFriend)
        note(dual("เข้าใกล้กองไฟกลางค่าย", "Get closer to the hearth"));
      return;
    }
    if (k === 1 && !(bits & 16)) {
      p.posts[id] = bits | 16;
      p.life["fire" + id] = Math.round(clock() * 100) + 9;
      for (const e of a.posts) e.hp = Math.min(e.hp, Math.ceil(e.max * 0.55));
      burst({ x: a.x - 3.45 * a.mirror, y: a.y + 1.95 }, "#ff9645");
      beep(108);
    } else if (k === 2 && !remaining(a)) {
      p.posts[id] = bits | 8;
      if (!p.camps.includes(id)) p.camps.push(id);
      p.gold += 75;
      p.inv[6] += 2;
      xp(45);
      p.rescued++;
      burst(a, "#66ffdb");
      beep(947);
      note(dual("ยึดค่ายแล้ว • +75 ● +2 ผลึก", "Secured • +75 gold +2 crystals"));
    } else return;
  } else if (k === 3 || k === 5) {
    if (k === 5) {
      if (guestMode())
        return note(dual("ใช้เวลาของเจ้าบ้าน", "Time follows host"));
      morning();
      p.time = 7;
    }
    p.hp = maxhp();
    p.mp = maxmp();
  } else if (k === 4) {
    return [
      () => fieldKitchen(),
      () => catalogue(7),
      () => catalogue(0),
      () => petShop(),
      () => {
        reveal(a.x, a.y, 42);
        mapPage();
      },
      () => shop(),
    ][a.kind % 6]();
  } else if (k === 6 && p.dividends[id] !== p.day) {
    p.dividends[id] = p.day;
    const item = [8, 2, 1, 10, 5, 4, 0, 1, 6][a.kind];
    p.inv[item] += a.band && !(bits & 16) ? 3 : 1;
    note(tr(items[item]) + " +" + (a.band && !(bits & 16) ? 3 : 1));
  } else if (k === 7 && a.band && bits & 16 && take([[0, 3]])) {
    p.posts[id] = bits & ~16;
    delete p.life["fire" + id];
  } else if (k === 8 && a.band) p.posts[id] = (bits & 31) | ((bits + 32) & 224);
  else return;
  save();
  if (!fromFriend) resume();
}
