// One game hour is sixty seconds. Combat timers use active play seconds, never world time.
let duelZone = null,
  combatLeft = 0,
  wingLift = 0;
const affinityNames = () =>
  frontierWords(
    "ไฟ|พฤกษา|ดิน|สายฟ้า|น้ำ|น้ำแข็ง|ลม|ดารา",
    "Flame|Grove|Earth|Storm|Tide|Frost|Wind|Astral",
  );
const affinityColors = [
  "#ff7951",
  "#9ae279",
  "#dfa065",
  "#ffe070",
  "#69bcff",
  "#95fcff",
  "#83efc8",
  "#d4a5ff",
];
const foeElement = (e) => ((e.kind || 0) + e.i) % 8;
function affinityScale(a, b) {
  return (a + 1) % 8 === b ? 1.35 : (b + 1) % 8 === a ? 0.45 : 1;
}
// Positive and negative modifiers use the same definitions for their labels and effects.
const traits = [
  [0, 1, 8, 6],
  [1, 0, 20, 10],
  [2, 3, 14, 12],
  [3, 4, 18, 10],
  [4, 0, 14, 9],
  [2, 1, 13, 14],
  [5, 3, 24, 10],
  [4, 2, 18, 9],
  [0, 5, 22, 23],
  [2, 6, 19, 30],
  [6, 2, 35, 10],
  [2, 0, 16, 13],
  [5, 0, 40, 19],
  [1, 2, 25, 8],
  [6, 4, 40, 12],
  [3, 4, 28, 20],
  [1, 3, 35, 18],
  [3, 5, 16, 16],
  [4, 3, 16, 15],
  [5, 6, 38, 20],
];
const traitNames = () =>
  frontierWords(
    "ชีวิต|มานา|โจมตี|ลดความเสียหาย|ความเร็ว|ฟื้นมานา|ฟื้นชีวิต",
    "HP|MP|Power|Resistance|Speed|MP regen|HP regen",
  );
const wingRace = (r) => [8, 9, 10, 12, 16, 18, 19].includes(r);
function raceText(r = 0) {
  let [a, b, c, d] = traits[r],
    n = traitNames();
  return (
    '<div class="trait"><b>' +
    tr(peoples[r]) +
    "　" +
    n[a] +
    " +" +
    c +
    "%</b>　<em>" +
    n[b] +
    " −" +
    d +
    "%</em>" +
    (wingRace(r) ? dual("　✦ บินข้ามน้ำ", "　✦ Water flight") : "") +
    "</div>"
  );
}
function traitRate(k) {
  let [a, b, c, d] = traits[p.race || 0];
  return 1 + (a === k ? c : b === k ? -d : 0) / 100;
}
const pathNames = () =>
  frontierWords(
    "นักรบ|ขุนศึก|ราชันดาบ|องครักษ์|อัศวิน|ป้อมปราการ|นักล่า|นักดาบเงา|เงาอสูร|ผู้กล้า|ดาบศักดิ์สิทธิ์|เทพสงคราม|จอมอัคคี|นักเผา|สุริยคราส|ผู้คุ้มครอง|ผู้ผนึก|ปราการมนตรา|นักพยากรณ์|โหราดารา|ผู้ทอเวลา|นักบวช|อัครสาวก|เซราฟ|คนตัดไม้|ขวานเหล็ก|ราชาพนา|ช่างหิน|ช่างเกราะ|ผู้สร้างนคร|นักหาแร่|นักสำรวจ|ผู้เบิกฟ้า|หมอยา|นักปรุงยา|ผู้ปรุงอมฤต",
    "Fighter|Warlord|Sword sovereign|Sentry|Knight|Iron bastion|Hunter|Shadowblade|Phantom|Champion|Templar|War saint|Pyromancer|Cinder mage|Eclipse|Keeper|Sealer|Spellguard|Seer|Astrologer|Time weaver|Cleric|High priest|Seraph|Woodcutter|Iron axe|Forest lord|Mason|Armorer|City founder|Prospector|Explorer|Sky pioneer|Herbalist|Alchemist|Elixir master",
  );
const pathBonus = (n) => (ld("path") === n + 1 ? ld("tier") : 0);
const classTitle = () =>
  ld("tier")
    ? pathNames()[p.job * 12 + (ld("path") - 1) * 3 + ld("tier") - 1]
    : tr(jobs[p.job]);
const inAcademy = () => room?.site?.sub === 3;
function schoolLink() {
  return btn(
    dual("⚑ นำทางไปสำนักฝึก", "⚑ Track school"),
    "findNearby(9)",
    true,
    37,
  );
}
function classPage() {
  const tier = ld("tier"),
    a = ld("element"),
    names = affinityNames();
  let html =
    raceText(p.race) +
    "<p>" +
    classTitle() +
    "　♥ " +
    maxhp() +
    "　◆ " +
    maxmp() +
    "　⚔ ×" +
    (traitRate(2) * (1 + pathBonus(0) * 0.07)).toFixed(2) +
    "</p>" +
    (inAcademy()
      ? btn(dual("เรียนวิชา", "Lessons"), "school()", false, 25)
      : schoolLink()) +
    "<h3>" +
    dual(
      "วิวัฒนาการ • เลือกหนึ่งสายถาวรที่สำนักฝึก",
      "Evolution • choose one permanent path at school",
    ) +
    "</h3>";
  const perks = frontierWords(
    "พลังโจมตี +7%|ชีวิต +9% และลดความเสียหาย 4%|ความเร็ว +5% และฟื้นมานา +12%|ฟื้นชีวิต +25% และมานาสูงสุด +10%",
    "Power +7%|HP +9% and resist 4%|Speed +5% and MP regen +12%|HP regen +25% and MP +10%",
  );
  for (let i = 0; i < 4; i++) {
    let route = pathNames().slice(p.job * 12 + i * 3, p.job * 12 + i * 3 + 3);
    html +=
      '<div class="ascend ' +
      (pathBonus(i) ? "chosen" : "") +
      '">' +
      route
        .map(
          (s, j) =>
            '<b class="' + (pathBonus(i) > j ? "lit" : "") + '">' + s + "</b>",
        )
        .join(" ✦ ") +
      "<br><small>" +
      perks[i] +
      dual(" ต่อขั้น", " per rank") +
      "</small>" +
      ((!tier || pathBonus(i)) && tier < 3
        ? btn(
            "Lv." + [3, 8, 15][tier] + " · " + dual("เลื่อนขั้น", "Evolve"),
            "advanceClass(" + i + ")",
            true,
            25,
          )
        : "") +
      "</div>";
  }
  html +=
    "<h3>" +
    dual("ธาตุปัจจุบัน", "Active element") +
    " · " +
    names[a] +
    "</h3><p>" +
    dual(
      "ชนะ ×1.35 • แพ้ ×0.45 • ธาตุอื่น ×1 • เรียนที่สำนักด้วยเศษธาตุ 3 ชิ้นจากมอน หรือแร่ 5 ชิ้น",
      "Strong ×1.35 • Weak ×0.45 • Others ×1 • Learn at school for 3 monster shards or 5 ore",
    ) +
    " (" +
    ld("shards") +
    " / " +
    p.inv[1] +
    ')</p><div class="tiles">';
  for (let i = 0; i < 8; i++)
    html += card(
      glyph(29),
      names[i],
      "pickAffinity(" + i + ")",
      a === i,
      (ld("attuned") & (1 << i) ? "✓ " : "") +
        "▲ " +
        names[(i + 1) % 8] +
        "　▼ " +
        names[(i + 7) % 8],
    );
  page(
    dual("คลาสและธาตุ", "Classes & elements"),
    html + "</div>" + btn(dual("ผังทักษะ", "Skills"), "skillBook()"),
  );
}
function advanceClass(i) {
  let rank = ld("tier");
  if (!inAcademy()) return findNearby(9);
  if (rank >= 3 || (rank && !pathBonus(i)) || p.level < [3, 8, 15][rank])
    return note(dual("ตรวจเลเวลและสายที่เลือก", "Check level and chosen path"));
  p.life.path = i + 1;
  gainLife("tier");
  save();
  beep(890);
  classPage();
}
function pickAffinity(i) {
  if (!(ld("attuned") & (1 << i))) {
    if (!inAcademy()) return findNearby(9);
    if (ld("shards") >= 3) gainLife("shards", -3);
    else if (!take([[1, 5]])) return;
    p.life.attuned |= 1 << i;
  }
  p.life.element = i;
  save();
  classPage();
}
function chargeArt(x, y, q) {
  y -= Math.round(41 * proportions(p)[1]) + 6;
  let col = q === 1 ? "#ffcd66" : "#83f5e2";
  c.save();
  c.textAlign = "center";
  c.font = "bold 10px sans-serif";
  c.lineWidth = 3;
  c.strokeStyle = ink;
  c.fillStyle = col;
  const word =
    q === 1
      ? dual("✦ พร้อมฟัน ✦", "✦ READY ✦")
      : dual("ชาร์จ ", "CHARGE ") + Math.floor(q * 100) + "%";
  c.strokeText(word, x, y - 5);
  c.fillText(word, x, y - 5);
  box(x - 27, y - 2, 54, 7, ink);
  for (let i = 0; i < 10; i++) {
    box(x - 25 + 5 * i, y, 4, 3, "#374863");
    box(x - 25 + 5 * i, y, Math.round(4 * clamp(q * 10 - i, 0, 1)), 3, col);
  }
  for (const side of [-1, 1]) {
    let u = x + side * 30;
    box(u - 2, y, 5, 3, col);
    box(u, y - 2, 1, 7, "#fff4d7");
    if (q === 1) box(u - 1, y - 4 - ((t * 18) % 10), 2, 2, col);
  }
  c.restore();
}
function engage(e) {
  if (e.beast || e.bandit || e.outpost != null) return;
  combatLeft = 4;
  if (duelZone || e.alert > 0 || insideWard(p) || !alive(e)) return;
  duelZone = {
    x: (p.x + e.x) / 2,
    y: (p.y + e.y) / 2,
    r: Math.max(e.j ? 4.6 : 6, dist(p, e) / 2 + 1),
    target: e,
    shared: !!sharedArea(),
  };
}
function combatTick(dt) {
  if (duelZone) {
    const a = duelZone,
      b = a.target;
    if (a.shared && sharedArea())
      a.target = party.mobs.find(
        (e) =>
          e.i === b.i && e.j === b.j && e.kind === b.kind && dist(b, e) < 3,
      );
    if (
      !a.target ||
      !alive(a.target) ||
      a.shared !== !!sharedArea() ||
      dist(p, a) > a.r + 1 ||
      room
    )
      duelZone = null;
    else combatLeft = 4;
  }
  combatLeft = Math.max(0, combatLeft - dt);
  if (!combatLeft)
    p.hp = Math.min(
      maxhp(),
      p.hp + dt * maxhp() * 0.018 * traitRate(6) * (1 + pathBonus(3) * 0.25),
    );
}
function arenaArt() {
  if (duelZone) {
    const a = duelZone;
    for (let i = 0; i < 96; i++) {
      let u = X(a.x + Math.cos((i * Math.PI) / 48) * a.r),
        v = Y(a.y + Math.sin((i * Math.PI) / 48) * a.r);
      box(u - 2, v - 1, 5, 2, i % 4 ? "#ff995ba0" : "#ffdf88");
      if (!(i % 4)) box(u, v - 4, 1, 7, "#fff2ce");
    }
  }
  const boss = nearUnits().find(
    (e) => !e.j && !e.beast && dist({ x: e.sx, y: e.sy }, p) < 16,
  );
  if (!boss) return;
  const a = X(boss.sx),
    b = Y(boss.sy),
    col = affinityColors[foeElement(boss)];
  for (let j = 0; j < 12; j++) {
    let x = a + Math.round(109 * Math.cos((j * Math.PI) / 6)),
      y = b + Math.round(100 * Math.sin((j * Math.PI) / 6));
    oval(x, y, 13, 6, "#19163177");
    box(x - 9, y - 7, 18, 7, "#393450");
    box(x - 6, y - 9, 12, 4, "#8c7895");
    if (j % 3) {
      box(x - 5, y - 29, 10, 24, ink);
      box(x - 3, y - 27, 6, 21, "#635477");
      box(x - 1, y - 23, 2, 12, col);
      glow(x, y - 31, 13, col + "80");
      box(x - 2, y - 33, 4, 5, col);
    }
  }
}
// Pursuit, telegraphed lunges, staggered volleys and recovery windows.
function enemyTurn(e, d, dt) {
  if (guardianPulse(e, d, dt)) return;
  let k = e.kind || 0,
    boss = !e.j,
    locked = duelZone?.target === e,
    range = boss ? 2.2 : 1.2,
    phase = boss && e.hp < e.max * 0.5;
  e.delay -= dt;
  e.alert = Math.max(0, (e.alert || 0) - dt);
  if (!locked && d > (boss ? 7 : 6.2) && !e.alert) {
    e.wind = 0;
    e.lunge = 0;
    let back = Math.hypot(e.sx - e.x, e.sy - e.y) || 1,
      s = Math.min(1, (dt * 2) / back);
    e.x += (e.sx - e.x) * s;
    e.y += (e.sy - e.y) * s;
    return;
  }
  let dx = (p.x - e.x) / (d || 1),
    dy = (p.y - e.y) / (d || 1),
    side = (e.i + e.j) % 2 ? -1 : 1;
  if (e.lunge > 0) {
    e.lunge -= dt;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (scorch(e)) {
      e.lunge = 0;
      return;
    }
    if (dist(e, p) < range) {
      e.lunge = 0;
      if (blink <= 0 && !insideWard(p)) return takeHit(e);
    }
    return;
  }
  if (e.wind > 0) {
    e.wind -= dt;
    if (e.wind <= 0) {
      if (e.moveKind === "bolt") shoot(e, p, true);
      else if (e.moveKind === "rush") e.lunge = 0.29;
      else if (d < range && blink <= 0 && !insideWard(p)) return takeHit(e);
    }
    return;
  }
  const turn = e.turn || 0,
    bolt = (boss || k === 4 || k === 8) && d > 1.6 && d < 5.6,
    rush =
      (k === 1 || k === 5 || k === 7 || (boss && turn % 2)) &&
      d >= 1.2 &&
      d < 3.6;
  if (e.delay <= 0 && (bolt || rush || d < range - 0.12)) {
    e.moveKind = rush ? "rush" : bolt ? "bolt" : "hit";
    e.turn = turn + 1;
    e.wind =
      (boss ? 0.66 : k === 2 ? 0.72 : k === 7 ? 0.25 : 0.4) *
      (phase ? 0.73 : 1);
    e.delay =
      e.wind +
      (phase
        ? 0.43
        : k === 5 && turn % 2 === 0
          ? 0.18
          : k === 8
            ? 0.65
            : k === 2
              ? 1.36
              : 0.85);
    e.vx = dx * 10;
    e.vy = dy * 10;
    return;
  }
  if (locked && d > 7.5) {
    e.x += dx * dt * 3;
    e.y += dy * dt * 3;
    return;
  }
  let v = [1.9, 2.55, 1.27, 2.35, 1.85, 2.6, 1.95, 3.6, 2.3, 2.9][k] || 2.2;
  if (phase) v *= 1.45;
  let forward = d > range - 0.17 ? 1 : 0,
    flank = 0;
  if ((k === 4 || k === 8) && d < 3.1) forward = -0.62;
  if (k === 0 && e.delay > 0) forward = -0.35;
  if (k === 3 || k === 8 || k === 9 || phase) {
    flank = side * (k === 9 ? Math.sin(streetTime * 5) : 0.64);
    forward *= 0.81;
  }
  e.x += (forward * dx - flank * dy) * v * dt;
  e.y += (forward * dy + flank * dx) * v * dt;
  scorch(e);
}
