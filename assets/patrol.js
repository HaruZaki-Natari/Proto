// One independent pickpocket, trader and ranger per settlement. Paths derive
// from world time, so leaving a town, saving, or sleeping cannot freeze a chase.
const watchSites = new Set(),
  jails = [];
function establishWatch() {
  watchSites.clear();
  jails.length = 0;
  for (let i = 0; i < 36; i++) {
    const a = center(i);
    let cell;
    for (const dy of [-6, -7, -8, -10, -11, -12, -9])
      for (const dx of [3, -3, 4, -4, 5, -5]) {
        if (cell) continue;
        if (
          Math.hypot(dx, dy) > radiusFor(i) - 0.75 ||
          objects.some(
            (o) =>
              o.i === i &&
              o.type !== "resource" &&
              Math.abs(o.x - a.x - dx) < 2.6 &&
              Math.abs(o.y - a.y - dy) < 2.85,
          )
        )
          continue;
        if (
          p.plots.some(
            (r) =>
              a.x + dx + 1 >= r.x &&
              a.x + dx - 1 < r.x + r.w &&
              a.y + dy + 1 >= r.y &&
              a.y + dy - 1 < r.y + r.h,
          )
        )
          continue;
        if (
          [-1, 0, 1].some((u) =>
            [-1, 0, 1].some(
              (v) =>
                p.build[
                  Math.floor(a.y + dy + v) * N + Math.floor(a.x + dx + u)
                ],
            ),
          )
        )
          continue;
        cell = { x: dx, y: dy };
      }
    cell ??= { x: 2.8, y: -7 };
    jails.push(cell);
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++)
        watchSites.add(
          Math.floor(a.y + cell.y + v) * N + Math.floor(a.x + cell.x + u),
        );
  }
}
function routeWalk(points, time) {
  let a = points[0];
  for (const b of points.slice(1)) {
    if (time <= b[0]) {
      const f = clamp((time - a[0]) / (b[0] - a[0]), 0, 1),
        dx = b[1] - a[1],
        dy = b[2] - a[2];
      return {
        x: a[1] + dx * f,
        y: a[2] + dy * f,
        dir: Math.sign(dx) || 1,
        north: dy < 0 && Math.abs(dy) > Math.abs(dx),
        moving: !!(dx || dy),
        run: Math.hypot(dx, dy) > (b[0] - a[0]) * 2,
      };
    }
    a = b;
  }
  return { x: a[1], y: a[2], dir: 1, moving: false };
}
function caseTime(i) {
  const now = (clock() - 32) * 60 + 1500 + ((i * 37 + 15) % 100);
  const epoch = Math.floor(now / 100);
  return { epoch, sec: now - epoch * 100 };
}
function townCase(i) {
  const { epoch, sec } = caseTime(i),
    cell = jails[i];
  const key = i,
    caught = p.assists[key] === epoch || party.intercept?.[i] === epoch;
  const rush = [
    [0, 6, 1.08],
    [5, 5, 1.08],
    [10, 5, 1.08],
    [13, 2.7, 1.08],
    [15, 2.7, 1.08],
    [16, 0, 1.08],
    [18, -6.6, 1.08],
    [20, -1, 1.08],
    [22, -1, -5.4],
    [24, -1, -10],
  ];
  // The ambush changes by district and by shift. Both actors use the same turns.
  const detour = ((i + epoch) % 3) - 1;
  rush[6][1] += detour * 1.1;
  rush[7][1] += detour * 0.45;
  rush[8][1] += detour * 0.45;
  const at = caught
    ? clamp(
        ((party.intercept?.[i] === epoch ? party.times?.[i] : p.escorts[key]) ||
          2400) / 100,
        15,
        24,
      )
    : 24;
  const catchPoint = routeWalk(rush, at),
    xx = catchPoint.x,
    yy = catchPoint.y;
  let walk = at + 2;
  const journey = [[walk, xx, yy]];
  const step = (x, y) => {
    const last = journey[journey.length - 1];
    walk += Math.max(0.1, Math.hypot(last[1] - x, last[2] - y) / 1.48);
    journey.push([walk, x, y]);
  };
  if (Math.abs(xx) > 1) step(0, yy);
  step(0, cell.y);
  step(cell.x, cell.y);
  const locked = walk;
  journey.push([62, cell.x, cell.y]);
  step(0, cell.y);
  step(0, 1.08);
  step(6, 1.08);
  journey.push([88, 6, 1.08], [94, 9, 1.08], [100, 6, 1.08]);
  const thief = routeWalk(
    [...rush.filter((q) => q[0] < at), [at, xx, yy], ...journey],
    sec,
  );
  const chase = !caught && sec >= 15 && sec < at,
    jailed = sec >= locked && sec < 62,
    escort = (caught || sec >= at) && sec < locked;
  const rangerPath = [
    [0, 0.03, -3],
    [6, 0.03, -6],
    [14, 0.03, -3],
    [15, 0.03, -3],
    [16.25, 1.5, 0],
    [18, -3.5, 0],
    [20, -2.6, 0],
    [22, -0.05, -3.9],
    [24, -0.05, -9.6],
  ];
  rangerPath[5][1] += detour * 1.1;
  rangerPath[6][1] += detour * 0.45;
  let ranger = routeWalk(rangerPath, sec);
  if (escort) {
    const before = routeWalk(rangerPath, at);
    const f = clamp((sec - at) / 2, 0, 1);
    ranger = {
      ...thief,
      x: before.x * (1 - f) + (thief.x - 0.75 * Math.sign(cell.x)) * f,
      y: before.y * (1 - f) + (thief.y + 0.4) * f,
      moving: thief.moving || f < 1,
    };
  } else if (sec >= locked)
    ranger = routeWalk(
      [
        [locked, cell.x - Math.sign(cell.x) * 0.75, cell.y + 0.4],
        [locked + 2, 0, cell.y],
        [50, 0, -3],
        [60, 0, cell.y],
        [64, 0, cell.y],
        [76, 0, 4],
        [83, 0.03, 6],
        [95, 0.03, -3],
        [100, 0.03, -3],
      ],
      sec,
    );
  const seller = routeWalk(
    [
      [0, 2.65, 0.14],
      [15, 2.65, 0.14],
      [17, 0.8, 0.14],
      [18, -0.45, 0.14],
      [21, -0.45, 0.14],
      [26, 2.65, 0.14],
      [75, 2.65, 0.14],
      [83, 8, 0.14],
      [92, 8, 0.14],
      [100, 2.65, 0.14],
    ],
    sec,
  );
  return {
    i,
    thief,
    ranger,
    seller,
    cell,
    sec,
    epoch,
    at,
    chase,
    jailed,
    escort,
    caught,
  };
}
function patrolObjects(i, visual) {
  const scene = townCase(i),
    a = center(i),
    list = [];
  const labels = frontierWords(
    "สถานียาม|หัวขโมย|พรานติดตาม|คนขายผ้า",
    "Watch post|Pickpocket|Tracker|Cloth trader",
  );
  let j = 0;
  for (const q of [scene.cell, scene.thief, scene.ranger, scene.seller]) {
    const label =
      j === 1
        ? scene.jailed
          ? dual("ผู้ถูกคุมขัง", "In custody")
          : scene.escort
            ? dual("ถูกจับแล้ว", "Under arrest")
            : scene.chase
              ? labels[1]
              : dual("นักเดินทาง", "Traveller")
        : labels[j];
    list.push({
      ...q,
      x: a.x + q.x,
      y: a.y + q.y,
      type: "patrol",
      i,
      id: 1300000 + i * 5 + j,
      role: j,
      scene,
      label,
      action:
        j === 1 && scene.chase
          ? dual("จับโจร", "Catch")
          : j === 0
            ? dual("ตรวจ", "Check")
            : dual("คุย", "Talk"),
    });
    j++;
  }
  return list;
}
function patrolHint() {
  if (dist(center(z()), p) > 13) return "";
  const q = townCase(z());
  if (q.chase)
    return dual("โจรวิ่งหนี! เข้าใกล้แล้วแตะจับโจร", "Thief! Get close and tap Catch");
  if (q.escort) return dual("พรานกำลังพาโจรไปขัง", "Tracker escorting a suspect");
  return "";
}
function visitPatrol(o) {
  const q = townCase(o.i);
  if (o.role === 1 && q.chase) return intercept(o.i);
  const status = q.chase
    ? dual("กำลังตามจับ", "In pursuit")
    : q.jailed
      ? dual(
          "อยู่ในห้องขัง • จะปล่อยตัวเมื่อครบเวลา",
          "Serving time • Release scheduled",
        )
      : q.escort
        ? dual("กำลังนำตัวไปขัง", "Under escort")
        : dual("ยามเดินตรวจตลาด", "Patrolling the market");
  const quote =
    o.role === 1
      ? q.jailed
        ? dual(
            "ฉันจะกลับไปทำงานหลังพ้นโทษ",
            "I’ll get back to work when I’m released.",
          )
        : q.escort
          ? dual("ยอมแล้ว เอาถุงเงินคืนไปเถอะ", "I give up. Take the purse back.")
          : dual(
              "มีใครเห็นพรานเดินผ่านมาบ้างไหม",
              "Have you seen the tracker around?",
            )
      : o.role === 2
        ? q.chase
          ? dual("ช่วยดักทางแยกที!", "Cut them off at the crossing!")
          : dual(
              "ถ้าเจอใครหยิบของหนี ช่วยสกัดไว้ เดี๋ยวผมพาไปเอง",
              "Stop anyone running off with stolen goods. I’ll handle the escort.",
            )
        : o.role === 3
          ? q.chase
            ? dual("ถุงเงินของฉัน!", "My purse!")
            : q.escort || q.jailed
              ? dual(
                  "ได้ของคืนแล้ว ขอบคุณที่ช่วยกัน",
                  "I got my purse back. Thanks for helping.",
                )
              : dual(
                  "ผ้าทอย้อมสีมาใหม่ ลองแวะดูที่ร้านนะ",
                  "The new dyes are in. Visit the tailor.",
                )
          : "";
  const a = center(o.i);
  page(
    o.label,
    (o.role === 3 && ld("gift" + o.i) && !ld("coat" + o.i)
      ? ld("gift" + o.i) < p.day
        ? btn(
            dual("รับเสื้อเย็บมือ", "Take handmade coat"),
            "collectCoat(" + o.i + ")",
            true,
            20,
          )
        : "<p>" +
          dual(
            "พรุ่งนี้ฉันจะเย็บเสื้อให้ ขอบใจที่ช่วยนะ",
            "Come back tomorrow. I’m sewing you a thank-you gift.",
          ) +
          "</p>"
      : "") +
      "<p>" +
      quote +
      "</p><p>" +
      status +
      "</p><p>" +
      dual("ช่วยจับแล้ว ", "Arrests assisted ") +
      p.catches +
      "</p>" +
      btn(
        dual("ที่ตั้งห้องขัง", "Mark holding cell"),
        "p.pin={x:" +
          (a.x + q.cell.x) +
          ",y:" +
          (a.y + q.cell.y) +
          "};resume()",
        true,
        37,
      ) +
      (p.fine ? btn(dual("ค่าปรับ", "Pay fines"), "finePage()", false, 35) : "") +
      btn(dual("สมาคมนักเดินทาง", "Travellers’ Guild"), "lifePage()"),
  );
}
function intercept(i, friend = false) {
  const q = townCase(i),
    a = center(i),
    who = friend ? party.friend : p;
  if (
    !q.chase ||
    !who ||
    dist(who, { x: a.x + q.thief.x, y: a.y + q.thief.y }) > 1.75
  )
    return;
  if (!friend && sharedArea()) {
    sendPacket(party, { type: "detain", i, hero: publicHero() });
    return;
  }
  p.assists[i] = q.epoch;
  p.escorts[i] = Math.round(q.sec * 100);
  p.catches++;
  if (!ld("gift" + i)) p.life["gift" + i] = p.day;
  p.life["alarm" + i] = 0;
  gainLife("fame");
  p.gold += 18;
  xp(10);
  save();
  note(dual("ส่งตัวให้พรานแล้ว • +18 เหรียญ", "Handed to the tracker • +18 gold"));
  beep(825);
}
function patrolArt(o, x, y) {
  const q = o.scene,
    j = o.role;
  if (o.transport) return drawEscort(o, x, y);
  if (!j) {
    if (p.build[(o.y | 0) * N + (o.x | 0)] || plotAt(o.x, o.y)) return;
    oval(x, y, 39, 8, "#19253877");
    box(x - 34, y - 53, 68, 55, ink);
    box(x - 30, y - 47, 60, 45, "#574451");
    for (let u = -24; u <= 24; u += 8) box(x + u - 3, y - 47, 5, 43, "#423543");
    for (let d of [-1, 1]) {
      post(x + d * 32, y, 54);
      campLight(x + d * 33, y - 27);
    }
    for (let l = 0; l < 6; l++) {
      box(x - 40 + 3 * l, y - 51 - l * 4, 80 - l * 6, 6, ink);
      box(
        x - 39 + 3 * l,
        y - 50 - l * 4,
        78 - l * 6,
        3,
        l % 2 ? "#6b8a98" : "#436483",
      );
    }
    worldIcon(21, x, y - 60, 19);
    if (q.jailed) drawPrisoner(q, x, y);
    for (const j of [-1, 1])
      if (roadInCell(o.i, j))
        figure(
          { ...npcLook(3), race: townRace(3) },
          x + j * 17,
          y - 4,
          false,
          -j,
          false,
          true,
        );
    for (let u = -26; u <= 26; u += 7) {
      if (
        !q.jailed &&
        !roadInCell(o.i, 1) &&
        !roadInCell(o.i, -1) &&
        Math.abs(u) < 12
      )
        continue;
      box(x + u, y - 47, 3, 46, "#202137");
      box(x + u, y - 47, 1, 46, "#8e98a3");
    }
    box(x - 32, y - 3, 64, 4, ink);
    if (q.jailed) box(x - 4, y - 21, 8, 8, "#ffe594");
    return;
  }
  if (
    j === 1 &&
    q.jailed &&
    !p.build[(o.y | 0) * N + (o.x | 0)] &&
    !plotAt(o.x, o.y)
  )
    return;
  const skin = {
    ...npcLook(o.i * 3 + j),
    outfit: [0, 7, 13, 2][j],
    hat: j === 2 ? 4 : 0,
    race: townRace(o.i),
    scarf: j === 1 ? 4 : 1,
    local: true,
    runAngle: o.run ? 0 : null,
  };
  figure(skin, x, y, o.moving, o.dir, o.north);
  if (j === 2) {
    box(x - 11, y - 32, 3, 32, "#72472e");
    box(x - 12, y - 36, 5, 7, "#c2d3d2");
    if (q.escort) {
      c.save();
      c.strokeStyle = "#f1b469";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y - 11);
      c.lineTo(
        x + (q.thief.x - q.ranger.x) * 32,
        y + (q.thief.y - q.ranger.y) * 32 - 11,
      );
      c.stroke();
      c.restore();
    }
  }
  if (j === 1 && q.chase) {
    worldIcon(35, x + 10, y - 10, 16);
    alertGem(x, y - 49, 2);
  }
  if (j === 3) {
    if (q.chase) alertGem(x, y - 48, 1);
    else if (!q.escort) worldIcon(35, x + 9, y - 10, 13);
  }
  if (j === 2 && q.escort) worldIcon(35, x + 9, y - 9, 14);
  if (j === 1 && q.escort) box(x - 6, y - 11, 14, 3, "#e6b25e");
}
function drawPrisoner(q, x, y) {
  figure(
    { ...npcLook(q.i * 3 + 1), outfit: 7, scarf: 4, race: townRace(q.i) },
    x,
    y - 5,
    false,
    -1,
    false,
    true,
  );
}
// Defeated roadside bandits leave combat and travel under escort in world time.
// Each record keeps its own origin so reloading a slot resumes the journey.
function disarmRoad(e) {
  if (e.disarmed || (sharedArea() && !e.flank)) return;
  e.disarmed = true;
  e.wind = 0;
  e.hp = e.max;
  const i = zone(e.x, e.y),
    key = "transfer" + i + "_" + (e.flank < 0 ? 0 : 1);
  p.life[key] = Math.round(clock() * 100);
  p.life[key + "X"] = Math.round(e.x * 100);
  p.life[key + "Y"] = Math.round(e.y * 100);
  burst(e, "#f6c795");
  save();
}
function roadJourney(i, j) {
  const key = "transfer" + i + "_" + (j < 0 ? 0 : 1),
    at = ld(key);
  if (!at) return;
  const a = center(i),
    q = jails[i],
    age = (clock() * 100 - at) * 0.6,
    dx = ld(key + "X") / 100 - a.x,
    dy = ld(key + "Y") / 100 - a.y;
  const u = 1 + Math.abs(dx) / 2.6,
    v = u + Math.abs(dy - q.y) / 2.6,
    w = v + Math.abs(q.x) / 2.6;
  if (age < -0.01 || age > w + 54) return;
  const jailed = age >= w && age < w + 25;
  const pos = routeWalk(
    [
      [0, dx, dy],
      [1, dx, dy],
      [u, 0, dy],
      [v, 0, q.y],
      [w, q.x, q.y],
      [w + 25, q.x, q.y],
      [w + 28, 0, q.y],
      [w + 34, 0, 1],
      [w + 54, j * 35, 1],
    ],
    age,
  );
  return {
    ...pos,
    x: a.x + pos.x,
    y: a.y + pos.y,
    jailed,
    released: age >= w + 25,
  };
}
const roadInCell = (i, j) => roadJourney(i, j)?.jailed;
function roadCustody(radius) {
  let rows = [];
  for (let j of [-1, 1]) {
    const i = z(),
      a = roadJourney(i, j);
    if (!a || a.jailed || dist(a, p) > radius * 1.5 + 2) continue;
    rows.push({
      ...a,
      type: "patrol",
      id: 1480000 + i * 4 + j,
      i,
      transport: true,
      flank: j,
    });
  }
  return rows;
}
function drawEscort(o, x, y) {
  const d = o.flank;
  figure({ ...npcLook(3), race: townRace(3) }, x, y, o.moving, o.dir, o.north);
  if (o.released) return;
  box(x - 7, y - 12, 14, 3, "#ffe895");
  figure(
    { ...npcLook(o.i + 2), outfit: 13, hat: 4, race: townRace(o.i) },
    x + d * 21,
    y + 5,
    o.moving,
    o.dir,
    o.north,
  );
  box(x + d * 11 - 9, y - 9, 18, 2, "#eda453");
}
