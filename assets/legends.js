// The bond belongs to a weapon family. Hotbar changes never destroy an heirloom.
const heirloomTypes = [0, 1, 3, 2, 0, 0, 1, 0],
  heirloomTint = [
    "#b9d4ff",
    "#64ffe0",
    "#ddafff",
    "#ffbd64",
    "#ff7867",
    "#b99aff",
    "#aaff90",
    "#ffd575",
  ];
const legendNames = () =>
  frontierWords(
    "คมจันทร์|ทวนวายุ|ธนูวิญญาณ|ค้อนภูผา|คมโลหิต|มีดเงา|คทาไพร|ดาบสนิม",
    "Moonwake|Gale Lance|Spirit Bow|Mountain Hammer|Bloodthorn|Shadow Knife|Grove Staff|Rustbound",
  );
const legendPowers = () =>
  frontierWords(
    "กลางคืนแรงขึ้น 45%|ชาร์จครึ่งหลอดแล้วพุ่งแทง|ลูกศรโค้งหามอนสเตอร์|ชาร์จแล้วสะเทือนพื้นรอบตัว|ใช้ 3 HP เพิ่มพลัง 52% เมื่อเลือดพอ|ชาร์จแล้ววาร์ปไปหลังเป้าหมาย|รากไม้ตรึงศัตรู|ฟันโดน 40 ครั้งแล้วตื่น เพิ่มพลัง 50%",
    "45% stronger at night|Half charge to dash forward|Arrows seek monsters|Charged slams shake the ground|Spend 3 HP for 52% more damage when healthy|Charge to slip behind a foe|Bind foes with roots|Awakens after 40 hits for +50% power",
  );
let freezeFrame,
  slowFrame,
  cameraPulse,
  guardStart,
  guardLock,
  feedback,
  quakeAt,
  pressure;
function resetLegends() {
  freezeFrame = slowFrame = cameraPulse = guardLock = 0;
  guardStart = quakeAt = -10;
  feedback = [];
  pressure = new WeakMap();
  tracks = [];
  roarAt = 0;
  idleFrom = t;
  footDistance = nextBeat = nextAmbience = 0;
  musicScene = -1;
}
const weaponRank = (w) => Math.min(10, Math.floor(ld("master" + w) / 24));
function boundWeapon() {
  const j = ld("echoBlade") - 1;
  return ld("keepsakes") & (1 << j) && heirloomTypes[j] === p.weapon ? j : -1;
}
function legendPage() {
  page(
    dual("มรดกผู้พิทักษ์", "Guardian relics"),
    "<p>" +
      dual(
        "เก็บแสงหลังชนะบอส • แตะโจมตีก่อนถูกตีเพื่อปัด หรือแดชหลบเสี้ยววินาทีสุดท้าย",
        "Collect the light after a boss falls. Press attack just before impact to parry or dash at the last instant.",
      ) +
      "</p>" +
      weapons.map((v, j) => tr(v) + " " + weaponRank(j) + "/10").join(" · ") +
      "<p>" +
      dual(
        "โดนเป้า 24 ครั้งต่อระดับ • แรงขึ้นระดับละ 2%",
        "24 hits per rank • +2% damage each",
      ) +
      '</p><div class="tiles">' +
      legendNames()
        .map((v, j) => {
          const have = ld("keepsakes") & (1 << j);
          return card(
            glyph(13 + heirloomTypes[j]),
            v,
            "bindWeapon(" + j + ")",
            boundWeapon() === j,
            (have ? "" : tr(zones[j]) + " · ") +
              legendPowers()[j] +
              (j === 7 ? " " + Math.min(40, ld("rust")) + "/40" : ""),
            !have,
          );
        })
        .join("") +
      "</div>" +
      btn(dual("ถอดมรดก", "Unbind"), "p.life.echoBlade=0;save();armory()") +
      btn(dual("อาวุธ", "Weapons"), "armory()"),
  );
}
function bindWeapon(j) {
  if (!(ld("keepsakes") & (1 << j))) return;
  const w = heirloomTypes[j];
  if (!p.unlocked.includes(w)) p.unlocked.push(w);
  p.life.echoBlade = j + 1;
  equip(w);
  resume();
  note(legendNames()[j]);
}
function actionDelta(dt) {
  if (party.role || room) return dt;
  if (freezeFrame > 0) {
    freezeFrame -= dt;
    return dt * 0.04;
  }
  if (slowFrame > 0) {
    slowFrame -= dt;
    return dt * 0.42;
  }
  return dt;
}
function shakeView() {
  if (ld("stillCam") || !cameraPulse || cameraPulse < t || paused) return;
  const v = Math.min(3, (cameraPulse - t) * 26);
  cx += Math.round(Math.sin(t * 176) * v);
  cy += Math.round(Math.cos(t * 137) * v * 0.68);
}
function punchFX(a, text, color, force = 1) {
  cameraPulse = t + 0.065 * force;
  freezeFrame = 0.022 * force;
  if (text) feedback.push({ x: a.x, y: a.y, text, color, at: t });
  voice(172, 50, 0.13, 0.07 * force, "triangle");
  voice(2400, 280, 0.12, 0.07 * force, "air");
}
function preciseDash() {
  if (
    combatUnits().some(
      (e) =>
        alive(e) &&
        !e.beast &&
        e.wind > 0 &&
        e.wind < 0.2 &&
        dist(e, p) < (e.j ? 1.6 : 2.7),
    ) ||
    shots.some(
      (s) =>
        s.hostile &&
        dist(s, p) < 1.2 &&
        (p.x - s.x) * s.dx + (p.y - s.y) * s.dy > 0,
    )
  ) {
    slowFrame = 0.42;
    p.mp = Math.min(maxmp(), p.mp + 6);
    punchFX(p, dual("หลบสมบูรณ์", "PERFECT"), "#91ffdc");
    burst(p, "#87fff9");
    voice(540, 1200, 0.29, 0.066);
  }
}
function parry(e) {
  if (
    t - guardStart > 0.16 ||
    t < guardStart ||
    t < guardLock ||
    p.weapon === 3 ||
    !Number.isFinite(e.x) ||
    !alive(e) ||
    dist(e, p) > 2.75
  )
    return false;
  guardLock = t + 0.85;
  guardStart = -10;
  blink = 0.31;
  cd = 0.12;
  burst(p, "#ffe091");
  punchFX(p, dual("ปัดสวน", "PARRY"), "#ffe082", 1.6);
  voice(1500, 990, 0.4, 0.05);
  strike(2.9, 20 + p.level * 2, p, Math.atan2(e.y - p.y, e.x - p.x));
  return true;
}
function windWeapon(dmg, power, target) {
  const j = boundWeapon(),
    charged = power >= 0.5;
  if (j === 0 && (p.time < 6 || p.time >= 18)) dmg *= 1.45;
  if (j === 1 && charged) {
    const span = target ? clamp(dist(p, target) - 0.4, 0, 1.5) : 1.5;
    travelStep(span * Math.cos(heading), span * Math.sin(heading));
    burst(p, heirloomTint[j]);
  }
  if (j === 3 && charged) {
    quakeAt = t;
    cameraPulse = t + 0.15;
  }
  if (j === 4 && target && p.hp > 6) {
    p.hp -= 3;
    dmg *= 1.52;
  }
  if (
    j === 5 &&
    charged &&
    target &&
    Math.cos(Math.atan2(target.y - p.y, target.x - p.x) - heading) > 0.6
  ) {
    burst(p, heirloomTint[j]);
    travelStep(
      target.x - p.x + 0.68 * Math.cos(heading),
      target.y - p.y + 0.68 * Math.sin(heading),
    );
    heading = Math.atan2(target.y - p.y, target.x - p.x);
    face = Math.sign(Math.cos(heading)) || 1;
    blink = 0.15;
    burst(p, heirloomTint[j]);
  }
  if (j === 7) dmg *= ld("rust") >= 40 ? 1.5 : 0.93;
  return {
    damage: Math.round(dmg * (1 + weaponRank(p.weapon) * 0.02)),
    w: p.weapon,
    j,
    power,
    critical: (combo % 3 === 0 && power >= 0.65) || Math.random() < 0.065,
    finisher: combo % 3 === 0,
  };
}
function seekTarget(s, dt) {
  let target,
    best = 5;
  for (let e of combatUnits()) {
    if (
      !alive(e) ||
      e.beast ||
      e.bandit ||
      e.outpost != null ||
      (e.x - s.x) * s.dx + (e.y - s.y) * s.dy < 0
    )
      continue;
    const d = dist(e, s);
    if (d < best) {
      target = e;
      best = d;
    }
  }
  if (!target || best < 0.1) return;
  const a = Math.min(1, dt * 9);
  s.dx += ((target.x - s.x) / best - s.dx) * a;
  s.dy += ((target.y - s.y) / best - s.dy) * a;
  const n = Math.hypot(s.dx, s.dy) || 1;
  s.dx /= n;
  s.dy /= n;
}
function weaponImpact(e, hit, move, origin, remote) {
  const { w, j, power, finisher } = move,
    heavy = power > 0.6 || w === 2 || finisher;
  const state = pressure.get(e) || { hits: 0, until: 0, last: t };
  if (t - state.last > 2.6) state.hits = 0;
  state.last = t;
  state.hits += heavy ? 2 : 1;
  const stagger = state.hits >= (e.j ? 5 : 10),
    crit = !!move.critical;
  if (stagger) {
    state.hits = 0;
    state.until = t + (e.j ? 0.64 : 0.36);
    e.wind = e.lunge = 0;
  }
  if (j === 6) {
    state.until = Math.max(state.until, t + (e.j ? 0.85 : 0.3));
    state.root = true;
  }
  pressure.set(e, state);
  let dx = e.x - (remote ? origin : p).x,
    dy = e.y - (remote ? origin : p).y,
    d = Math.hypot(dx, dy) || 1,
    force =
      [0.15, 0.25, 0.39, 0.09, 0.06][w] * (heavy ? 1.7 : 1) * (e.j ? 1 : 0.3);
  if (origin !== p && origin.dx != null) {
    dx = origin.dx;
    dy = origin.dy;
    d = 1;
  }
  if (!sharedArea()) {
    e.x = clamp(e.x + (dx * force) / d, 0.4, N - 0.4);
    e.y = clamp(e.y + (dy * force) / d, 0.4, N - 0.4);
  }
  if (!remote) {
    const k = "master" + w;
    if (gainLife(k) === 240)
      note(dual("ชำนาญสูงสุด", "Mastered") + " · " + tr(weapons[w]));
    if (j === 7 && gainLife("rust") === 40) {
      burst(p, "#ffdf74");
      note(dual("ดาบสนิมตื่นขึ้นแล้ว", "Rustbound awakened"));
    }
    punchFX(
      e,
      stagger
        ? dual("เสียหลัก", "BREAK")
        : crit
          ? dual("คริติคอล", "CRITICAL")
          : "",
      stagger ? "#98fffd" : "#ffe379",
      heavy ? 1.6 : 1,
    );
  }
  return Math.round(hit * (crit ? 1.45 : 1));
}
function guardianPulse(e, d, dt) {
  const state = pressure.get(e);
  if (state?.until > t) return true;
  if (e.j || d > 7 || e.hp > e.max * 0.5 || e.bandit || e.outpost != null)
    return false;
  if (e.pulse > 0) {
    e.pulse -= dt;
    if (e.pulse <= 0) {
      const count = 6 + (e.i % 4);
      for (let j = 0; j < count; j++) {
        let a = (2 * Math.PI * j) / count + e.i * 0.3;
        shots.push({
          x: e.x,
          y: e.y,
          dx: Math.cos(a),
          dy: Math.sin(a),
          life: 1.42,
          source: e,
          hostile: true,
        });
      }
      burst(e, "#ff7664");
      e.delay = 0.55;
      e.nextPulse = t + 4.6;
    }
    return true;
  }
  if ((!e.nextPulse || t >= e.nextPulse) && !(e.wind > 0 || e.lunge > 0)) {
    e.pulse = 0.86;
    voice(83, 220, 0.78, 0.065, "triangle");
    return true;
  }
  return false;
}
function battleFlourish(list, x, y) {
  for (const e of list) {
    if (!e.max) continue;
    const a = X(e.x),
      b = Y(e.y) - elevation(e.x, e.y),
      state = pressure.get(e);
    if (state?.until > t) {
      if (state.root)
        for (let u = -2; u <= 2; u++) {
          box(a + u * 5, b - 11 + u * u, 3, 11, "#397653");
          box(a + u * 5 - 2, b - 13 + u * u, 5, 4, "#bcff73");
        }
      else worldIcon(6, a, b - 38, 14);
    }
    if (e.pulse > 0)
      for (let j = 0; j < 6 + (e.i % 4); j++) {
        let theta = (2 * Math.PI * j) / (6 + (e.i % 4)) + e.i * 0.3;
        for (let r = 18; r < 65; r += 7)
          box(
            a + r * Math.cos(theta),
            b + r * Math.sin(theta),
            4,
            3,
            r < 65 - e.pulse * 52 ? "#ffffbf" : "#f1584d",
          );
      }
  }
  if (t - quakeAt < 0.34)
    for (let j = 0; j < 19; j++) {
      const r = (t - quakeAt) * 335;
      box(
        x + Math.sin(j * 4) * r,
        y + Math.cos(j * 4) * r * 0.63,
        6,
        5,
        "#ffbb63",
      );
    }
  feedback = feedback.filter((a) => a.at > t - 0.58);
  for (let a of feedback)
    smallCaption(X(a.x), Y(a.y) - 52 - 35 * (t - a.at), a.text, a.color);
}
