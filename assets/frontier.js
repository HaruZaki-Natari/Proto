"use strict";
let aim = null,
  heading = 0,
  trail = [],
  dashUntil = 0,
  combo = 0,
  lastSwing = -9,
  enemyFreeze = 0,
  encounter = null,
  walked = 0,
  hotState = "",
  lastWorld = 0;
const learn = (i) => (p.nodes?.includes(i) ? 1 : 0);
const branches = ["หมัดดาวตก", "เงาพริบตา", "นักล่า", "นักเวท", "ช่างป่า", "นักเดินทาง"];
const talents = [
  "หมัด +4",
  "ชาร์จเร็ว 25%",
  "คอมโบครั้งที่สาม ×2",
  "ดูดเลือดเมื่อสังหาร",
  "หมัดสะเทือนพื้น",
  "หลบไกลขึ้น",
  "ลดเวลารอหลบ",
  "อมตะนานขึ้น",
  "ทิ้งเงาโจมตี",
  "หลบแล้วฟื้นมานา",
  "ลูกธนูแรงขึ้น",
  "เพิ่มระยะหอก",
  "เนื้อเพิ่ม",
  "ธนูสามดอก",
  "ชาร์จเต็มยิงระเบิด",
  "ลดมานาเวท",
  "เวทแรงขึ้น",
  "พายุเยือกแข็ง",
  "แสงฟื้นฟู",
  "ดาวตก",
  "เก็บไม้เพิ่ม",
  "เก็บแร่เพิ่ม",
  "ข้าวเพิ่ม",
  "ลดราคาที่ดิน",
  "รายได้ที่ดิน ×2",
  "เดินเร็ว",
  "ขายของแพงขึ้น",
  "สังหารรับทองเพิ่ม",
  "ฟื้นมานาเร็ว",
  "รับ XP เพิ่ม 25%",
];
function skillBook() {
  page(
    "กลุ่มดาว • " + p.stars + " แต้ม",
    "<small>เลเวลละ 2 แต้ม • เรียนจากซ้ายไปขวาในแต่ละสาย</small>" +
      branches
        .map(
          (v, b) =>
            "<h3>" +
            v +
            '</h3><div class="nodes">' +
            talents
              .slice(b * 5, b * 5 + 5)
              .map((a, j) => {
                let i = b * 5 + j;
                return btn(
                  (learn(i) ? "✓ " : j && !learn(i - 1) ? "◇ " : "＋ ") + a,
                  "unlock(" + i + ")",
                  learn(i),
                  [17, 30, 16, 29, 31, 25][b],
                );
              })
              .join("") +
            "</div>",
        )
        .join("") +
      "<hr>" +
      ["คลื่น", "น้ำแข็ง", "รักษา", "ดาวตก"]
        .map((a, j) => btn(a, "chooseSpell(" + j + ")", j === p.cast))
        .join(""),
  );
}
function unlock(i) {
  if (learn(i)) return;
  if (i % 5 && !learn(i - 1)) return note("เรียนทักษะก่อนหน้าก่อน");
  if (!p.stars) return note("เลเวลอัปเพื่อรับแต้ม");
  p.nodes.push(i);
  p.stars--;
  save();
  skillBook();
}
function chooseSpell(j) {
  if (j && !learn(16 + j)) return note("เรียนสายเวทก่อน");
  p.cast = j;
  skillBook();
}
function prepare(s) {
  s.name ||= "ฮารุ";
  s.cut ??= 0;
  s.skin ??= 0;
  s.outfit ??= 0;
  s.route ??= 0;
  s.orders ??= 0;
  s.nodes ??= [];
  s.stars ??= 2 * (s.level - 1);
  s.plots ??= [];
  s.hunted ??= 0;
  s.rescued ??= 0;
  s.events ??= 0;
  s.jobs ??= {};
  s.cast ??= 0;
  s.mode ??= 0;
  s.style ??= 0;
  s.hot ??= [4, s.weapon === 4 ? 0 : s.weapon, 7, 8];
  if (!s.unlocked.includes(4)) s.unlocked.push(4);
  while (s.inv.length < items.length) s.inv.push(0);
  if (s.chest) while (s.chest.length < items.length) s.chest.push(0);
  return s;
}
function newRegion(s) {
  if (!s || s.version >= 3) return s;
  const shift = (v) => v + 32 + 64 * Math.floor(v / 96),
    id = (n) => shift(n % 384) + 640 * shift(Math.floor(n / 384));
  for (let k of ["build", "crops", "loot"])
    s[k] = Object.fromEntries(
      Object.entries(s[k]).map(([n, v]) => [id(+n), v]),
    );
  s.camps = s.camps?.map(id) || [];
  for (let o of [s, s.pin])
    if (o) {
      o.x = shift(o.x);
      o.y = shift(o.y);
    }
  s.version = 3;
  return s;
}
function quick(i) {
  if (editing || paused) return;
  let v = p.hot[i];
  if (v == null) return setupPad();
  if (v <= 4) {
    if (!p.unlocked.includes(v)) return armory();
    p.weapon = v;
    beep(380);
  } else if (take([[v, 1]])) {
    p.hp = Math.min(maxhp(), p.hp + (v === 7 ? 55 : 90));
    if (v === 8) p.mp = maxmp();
    burst(p, "#aaff94");
  }
  save();
  hotbar();
}
function hotbar() {
  let code = [
    ...p.hot,
    p.weapon,
    p.inv[7],
    p.inv[8],
    p.style,
    p.cast,
    p.magicLocked,
  ].join(".");
  if (hotState === code) return;
  hotState = code;
  $("belt").innerHTML = p.hot
    .map((v, i) =>
      btn(
        v == null ? "＋" : v <= 4 ? weapons[v] : items[v] + " " + p.inv[v],
        "quick(" + i + ")",
        v === p.weapon,
        v == null ? -1 : v <= 4 ? 13 + v : v,
      ),
    )
    .join("");
  $("hud").dataset && ($("hud").dataset.style = p.style);
  const icon = $("hit").querySelector?.(".glyph");
  if (icon) icon.outerHTML = glyph(13 + p.weapon);
  $("attackName").textContent = weapons[p.weapon];
  $("magicBtn").style.filter = p.magicLocked ? "grayscale(1)" : "";
  $("spellName").textContent = p.magicLocked
    ? "ล็อก"
    : ["เวท", "น้ำแข็ง", "ฟื้น", "ดาวตก"][p.cast];
}
function setupPad() {
  page(
    "การควบคุม",
    "<small>จอยขวา • แตะโจมตี ลากเล็ง ค้างชาร์จ ปล่อยเพื่อใช้</small><br>" +
      ["เล็งและชาร์จ", "กดค้างโจมตีซ้ำ"]
        .map((v, i) => btn(v, "p.mode=" + i + ";setupPad()", p.mode === i))
        .join("") +
      "<h3>รูปแบบปุ่ม</h3>" +
      ["คลาสสิก", "เหลี่ยม", "โปร่งใส"]
        .map((v, i) =>
          btn(v, "p.style=" + i + ";hotbar();setupPad()", p.style === i),
        )
        .join("") +
      btn("ลากย้ายและปรับขนาด", "editButtons()", true) +
      "<h3>เลือกของในช่องลัด</h3>" +
      p.hot
        .map(
          (v, i) =>
            "<p>" +
            (i + 1) +
            " " +
            [...p.unlocked, 7, 8, null]
              .map((j) =>
                btn(
                  j == null ? "ว่าง" : j <= 4 ? weapons[j] : items[j],
                  "p.hot[" + i + "]=" + j + ";setupPad()",
                  j === v,
                  j == null ? -1 : j <= 4 ? 13 + j : j,
                ),
              )
              .join("") +
            "</p>",
        )
        .join(""),
  );
}
function aimControls() {
  let b = $("hit");
  function move(e) {
    if (!aim || aim.id !== e.pointerId) return;
    let x = e.clientX - aim.x,
      y = e.clientY - aim.y,
      d = Math.hypot(x, y);
    aim.angle = d > 7 ? Math.atan2(y, x) : null;
    $("reticle").style.transform =
      "translate(" +
      x / Math.max(1, d / 21) +
      "px," +
      y / Math.max(1, d / 21) +
      "px)";
  }
  b.onpointerdown = (e) => {
    if (paused || room || aim) return;
    b.setPointerCapture(e.pointerId);
    if (p.mode) {
      held = true;
      attack();
      return;
    }
    aim = { id: e.pointerId, x: e.clientX, y: e.clientY, at: t, angle: null };
    $("reticle").hidden = false;
  };
  b.onpointermove = move;
  b.onpointerup = (e) => {
    if (aim?.id === e.pointerId) {
      move(e);
      attack(aim.angle, charge());
      cancelAim();
    }
    held = false;
  };
  b.onlostpointercapture = b.onpointercancel = cancelAim;
}
function cancelAim() {
  held = false;
  aim = null;
  $("reticle").hidden = true;
  $("reticle").style.transform = "";
}
function charge() {
  return aim
    ? clamp(
        (t - aim.at) /
          ([0.75, 0.95, 1.3, 1, 0.6][p.weapon] * (1 - 0.25 * learn(1))),
        0,
        1,
      )
    : 0;
}
function attack(angle = null, power = 0) {
  if (room || paused || cd > 0) return;
  let w = p.weapon;
  cd = [0.34, 0.48, 0.76, 0.5, 0.27][w];
  let target = units
    .filter(
      (e) =>
        Math.abs(e.x - p.x) < 9 && alive(e) && dist(p, e) < (w === 3 ? 9 : 3),
    )
    .sort((a, b) => dist(p, a) - dist(p, b))[0];
  facingNorth = false;
  heading =
    angle ??
    (target
      ? Math.atan2(target.y - p.y, target.x - p.x)
      : face > 0
        ? 0
        : Math.PI);
  face = Math.cos(heading) >= 0 ? 1 : -1;
  combo = t - lastSwing < 1 ? combo + 1 : 1;
  lastSwing = t;
  arc = 0.23;
  let dmg = Math.round(
    ([12, 15, 32, 14 + 6 * learn(10), 6 + 4 * learn(0)][w] +
      (w === 4 ? 0 : (p.sword + (p.job === 0 ? 1 : 0)) * 5) +
      p.level +
      p.skill[2] * 3 +
      (p.pet ? 5 : 0) +
      (p.end === 3 ? 10 : 0)) *
      (1 + power * 1.65) *
      (learn(2) && combo % 3 === 0 ? 2 : 1),
  );
  beep(130 + w * 42 + power * 130);
  if (w === 3) {
    for (let a of learn(13) ? [-0.18, 0, 0.18] : [0])
      shots.push({
        x: p.x,
        y: p.y,
        dx: Math.cos(heading + a),
        dy: Math.sin(heading + a),
        life: 1 + power * 0.65,
        dmg,
        blast: learn(14) && power > 0.95,
      });
    return;
  }
  let reach = [1.9, 2.85 + learn(11), 2.2, 0, 1.36][w] + power * 0.78;
  strike(reach, dmg, p, w === 2 || (w === 4 && learn(4)) ? null : heading);
  if (power > 0.9) {
    burst(p, "#ffe18c");
    wave = 0.24;
  }
}
function castMagic() {
  let cost = 20 - 5 * learn(15);
  if (paused || room) return;
  if (p.magicLocked) return note("ปลดล็อกเวทเมื่อทำเควสชาวเมืองสำเร็จ หรือถึง Lv.2");
  if (magic > 0 || p.mp < cost) return;
  p.mp -= cost;
  magic = 1.15;
  wave = 0.46;
  beep(870, 0.25);
  if (p.cast === 2) {
    p.hp = Math.min(maxhp(), p.hp + 48);
    burst(p, "#a0ff9a");
    return;
  }
  if (p.cast === 1) enemyFreeze = t + 2.4;
  strike(
    p.cast === 3 ? 3 : 4,
    (29 +
      p.level * 2 +
      p.skill[1] * 7 +
      learn(16) * 12 +
      (p.job === 1 ? 14 : 0)) *
      (p.cast === 3 ? 2 : 1),
  );
}
function evade() {
  if (room || paused || roll > 0) return;
  roll = 1.42 - 0.5 * learn(6);
  blink = 0.28 + 0.24 * learn(7);
  dashUntil = t + 0.18 + 0.07 * learn(5);
  if (learn(8)) strike(2, 22);
  if (learn(9)) p.mp = Math.min(maxmp(), p.mp + 8);
  beep(275);
}
function combatFX(x, y) {
  for (let a of trail) {
    c.globalAlpha = clamp((a.until - t) * 2, 0, 0.5);
    person(X(a.x), Y(a.y), p.hair, "#68ffff", true);
  }
  c.globalAlpha = 1;
  let w = p.weapon,
    a = aim?.angle ?? (face === 1 ? 0 : Math.PI);
  if (aim) {
    let q = charge();
    for (let i = 0; i < 10; i++) {
      let r = 22 + i * (w === 3 ? 9 : 4);
      box(
        x + Math.cos(a) * r,
        y - 9 + Math.sin(a) * r,
        3,
        3,
        q === 1 ? "#ffcb59" : "#bcffff",
      );
    }
    ring(x, y - 9, 20 + q * 9, q === 1 ? "#ffc164" : "#7fefff");
    glow(x, y - 10, 30, "rgba(255,206,72," + q * 0.6 + ")");
  }
  if (arc > 0) {
    let col = ["#ffda83", "#baffea", "#ff9544", "#8cf8ef", "#fff5b7"][w];
    for (let i = 0; i < 24; i++) {
      let b = heading + 1.15 - arc * 8 + i * 0.055,
        r = [44, 69, 50, 24, 30][w];
      box(x + Math.cos(b) * r, y - 9 + Math.sin(b) * r, 2 + (i % 4), 3, col);
    }
    glow(
      x + Math.cos(heading) * 26,
      y - 10 + Math.sin(heading) * 26,
      24,
      col + "66",
    );
  }
  if (w !== 4) {
    c.save();
    c.translate(x + face * 11, y - 11);
    c.rotate(arc > 0 ? heading + 1.57 : face * 0.46);
    box(-2, -15, 4, 22, ink);
    box(-1, -16, 2, 20, "#d8ab66");
    if (w === 0) {
      box(-3, -19, 6, 15, "#d5fafa");
      box(-5, -5, 10, 2, "#ffca58");
    }
    if (w === 1) box(-2, -26, 4, 11, "#abe4fd");
    if (w === 2) box(-7, -18, 14, 9, "#88a2bc");
    if (w === 3)
      for (let i = -10; i <= 10; i++)
        box(7 - i * i * 0.07, i - 5, 2, 2, "#ffba69");
    c.restore();
  }
  if (wave > 0) {
    for (let i = 0; i < 36; i++) {
      let a = (i * Math.PI) / 18 + wave,
        r = (0.46 - wave) * 235;
      box(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        3,
        3,
        ["#a6ffff", "#c9dcff", "#acff91", "#ff9953"][p.cast],
      );
    }
  }
}
let survey;
function landPage(reset = true) {
  if (room) return note("ออกจากบ้านเพื่อเลือกที่ดิน");
  if (reset)
    survey = { x: Math.floor(p.x) - 2, y: Math.floor(p.y) - 2, w: 5, h: 5 };
  let a = survey;
  page(
    "สำนักงานที่ดิน • " + p.gold + " เหรียญ",
    '<small>แตะแผนผังเพื่อวางมุมซ้ายบน • สีแดงทับทาง น้ำ หรือสิ่งปลูกสร้าง • สีทองคือที่ของคุณ</small><canvas id="parcel" width="300" height="220" onclick="markLand(event)"></canvas><div id="deed"></div>' +
      ["กว้าง", "ยาว"]
        .map(
          (v, i) =>
            v +
            btn("−", "sizeLand(" + i + ",-1)", false, -1) +
            btn("+", "sizeLand(" + i + ",1)", false, -1),
        )
        .join("") +
      "<br>" +
      btn("ซื้อที่ดิน", "buyLand()", true) +
      btn("ปักหมุดแปลงของฉัน", "holdings()") +
      "<p>ราคาตามพื้นที่ • สร้างกระท่อมในที่ของคุณได้ 1 หลังต่อแปลง รับค่าเช่าตามพื้นที่ทุกวัน</p>",
  );
  plotPreview();
}
function holdings() {
  page(
    "โฉนด " + p.plots.length + " แปลง",
    p.plots
      .map((a, i) =>
        btn(
          zones[zone(a.x, a.y)] +
            " " +
            a.w +
            "×" +
            a.h +
            " • " +
            a.x +
            "," +
            a.y,
          "p.pin={x:" + a.x + ",y:" + a.y + "};resume()",
        ),
      )
      .join("") || "ยังไม่มีที่ดิน",
  );
}
function contains(a, x, y) {
  return x >= a.x && y >= a.y && x < a.x + a.w && y < a.y + a.h;
}
function plotAt(x, y) {
  return p.plots.find((a) => contains(a, x, y));
}
function sizeLand(i, n) {
  let k = i ? "h" : "w";
  survey[k] = clamp(survey[k] + n, 3, 16);
  plotPreview();
}
function markLand(e) {
  let b = e.target.getBoundingClientRect();
  survey.x =
    Math.floor(p.x) - 15 + Math.floor(((e.clientX - b.left) / b.width) * 30);
  survey.y =
    Math.floor(p.y) - 11 + Math.floor(((e.clientY - b.top) / b.height) * 22);
  plotPreview();
}
function freeLand(x, y) {
  let id = y * N + x;
  return (
    x >= 0 &&
    y >= 0 &&
    x < N &&
    y < N &&
    tiles[id] === "grass" &&
    (!cells[id] || cells[id].type === "resource") &&
    !p.build[id] &&
    !plotAt(x, y)
  );
}
function plotCost() {
  return Math.ceil(survey.w * survey.h * (learn(23) ? 1.5 : 2));
}
function plotPreview() {
  let m = $("parcel").getContext("2d"),
    a = survey;
  for (let j = 0; j < 22; j++)
    for (let i = 0; i < 30; i++) {
      let x = Math.floor(p.x) - 15 + i,
        y = Math.floor(p.y) - 11 + j,
        k = tiles[y * N + x];
      m.fillStyle = contains(a, x, y)
        ? freeLand(x, y)
          ? "#84e693"
          : "#eb6259"
        : plotAt(x, y)
          ? "#f4c85d"
          : freeLand(x, y)
            ? "#34645b"
            : k === "water"
              ? "#315783"
              : "#82534b";
      m.fillRect(i * 10, j * 10, 9, 9);
    }
  m.fillStyle = "white";
  m.fillRect(152, 112, 5, 5);
  $("deed").textContent =
    a.x +
    ", " +
    a.y +
    " • " +
    a.w +
    " × " +
    a.h +
    " • " +
    plotCost() +
    " เหรียญ";
}
function buyLand() {
  let a = survey;
  for (let x = a.x; x < a.x + a.w; x++)
    for (let y = a.y; y < a.y + a.h; y++)
      if (!freeLand(x, y)) return note("เลือกแปลงที่เป็นสีเขียวทั้งหมด");
  if (!pay(plotCost())) return;
  p.plots.push({ ...a });
  resume();
  note("ได้โฉนดแล้ว • ยืนในแปลงเพื่อสร้างบ้าน");
}
function cabin() {
  let x = Math.floor(p.x),
    y = Math.floor(p.y),
    a = plotAt(x, y),
    id = y * N + x;
  if (!a || a.home || p.build[id]) return note("เลือกที่ว่างในแปลงที่ยังไม่มีบ้าน");
  if (
    !take([
      [0, 12],
      [1, 5],
      [11, 1],
    ])
  )
    return;
  a.home = id + 1;
  p.build[id] = 4;
  resume();
}
function plotsDraw() {
  for (let a of p.plots) {
    let x = X(a.x),
      y = Y(a.y);
    if (x > W || y > H || x + a.w * T < 0 || y + a.h * T < 0) continue;
    for (let i = 0; i <= a.w; i++)
      for (let j of [0, a.h]) {
        box(x + i * T - 2, y + j * T - 9, 4, 10, "#703e32");
        box(x + i * T - 2, y + j * T - 10, 4, 3, "#ffe49a");
      }
    c.strokeStyle = "#ffce74";
    c.lineWidth = 1;
    c.strokeRect(x, y, a.w * T, a.h * T);
  }
}
const tasks = [
  [
    "จดหมายจากทางม้าลาย",
    "มะลิพบป้ายทะเบียนสีขาวอยู่ในท้องปลา จับปลา 2 ตัวเพื่อตามหาชิ้นส่วน",
    "fish",
    2,
  ],
  ["อาหารมื้อสุดท้ายของโจร", "ช่วยคนที่ถูกปล้น แล้วฟังเรื่องของคนขับรถ", "rescued", 1],
  ["ห้องส่งพัสดุข้ามโลก", "ซื้อที่ดินสร้างจุดรับจดหมายจากบ้านเกิด", "plots", 1],
  ["ระฆังอีกด้าน", "สร้างกระท่อมให้วิญญาณคนส่งของพักก่อนเดินทางกลับ", "homes", 1],
  ["กวางกินแผนที่", "ล่าสัตว์ในป่าเพื่อตามหารอยกระดาษ", "hunted", 3],
  ["ข้าวกล่องแม่", "เก็บเกี่ยวข้าวให้คนงานเหมือง", "rice", 3],
  ["สมาคมคนหลงทาง", "เดินทางไปยังภูมิภาคต่าง ๆ", "vis", 5],
  ["ช่างฝึกหัด", "สร้างของที่โต๊ะช่าง", "made", 4],
  ["พิพิธภัณฑ์จิ๋ว", "เปิดหีบความทรงจำ", "book", 4],
  ["คนคุมค่าย", "ค้นหาค่ายพักใหม่", "camps", 6],
  ["มือปราบกลางคืน", "ปราบศัตรู", "kills", 18],
  ["ลายเซ็นในฝุ่น", "ผ่านถ้ำเขาวงกต", "cleared", 2],
  ["นักสะสมเรื่องเหลือเชื่อ", "พบเหตุการณ์ระหว่างทาง", "events", 5],
  ["เกราะแห่งรุ่งอรุณ", "ตีเกราะถึงระดับ 3", "armor", 3],
  ["เพื่อนต่างสายพันธุ์", "รับจิ้งจอกที่ตลาด", "pet", 1],
  ["ผู้ฟังเสียงภูผา", "พิชิตผู้พิทักษ์", "boss", 5],
];
function progress(k) {
  if (k === "homes") return p.plots.filter((a) => a.home).length;
  return Array.isArray(p[k]) ? p[k].length : Number(p[k] || 0);
}
function board() {
  page(
    "จดหมายข้ามโลก",
    "<small>เรื่องต่อเนื่อง 4 ตอน • งานเสริม 12 งาน • นับผลงานสะสม</small>" +
      tasks
        .map(([name, info, k, n], i) =>
          i < 4 && i && !p.jobs[i - 1]
            ? ""
            : '<section class="task"><b>' +
              name +
              "</b><br>" +
              info +
              " • " +
              Math.min(progress(k), n) +
              "/" +
              n +
              " " +
              (p.jobs[i]
                ? "✓"
                : btn("รับรางวัล", "claimJob(" + i + ")", progress(k) >= n)) +
              "</section>",
        )
        .join(""),
  );
}
function claimJob(i) {
  let [, , k, n] = tasks[i];
  if ((i > 0 && i < 4 && !p.jobs[i - 1]) || p.jobs[i] || progress(k) < n)
    return note("ยังทำไม่ครบ");
  p.jobs[i] = 1;
  p.gold += 35;
  p.stars++;
  xp(28);
  save();
  page(
    tasks[i][0],
    "<p>" +
      ([
        "บนป้ายมีชื่อบริษัท “ทรัคคุง ส่งถึงทุกภพ” และที่อยู่ของคุณ",
        "คนขับไม่ได้ตั้งใจชน เขาพยายามเบรกให้แมวตัวหนึ่ง ตอนนี้เขากำลังตามหาเจ้า",
        "ซองแรกมีรูปแมวตัวนั้นกำลังนอนอยู่บนหมอนของคุณ",
        "จดหมายถึงแม่เดินทางผ่านกล่องพัสดุได้แล้ว “ผมยังอยู่ดีครับ แม่ไม่ต้องห่วง”",
      ][i] || "สมาคมส่งเหรียญและแต้มทักษะมาให้คุณแล้ว") +
      "</p>+35 เหรียญ • แต้มดาว +1<br>" +
      btn("อ่านต่อ", "board()"),
  );
}
const chance = [
  "โจรป่าล้อมพ่อค้า",
  "โจรปล้นคาราวานยา",
  "คนส่งของถูกดักกลางป่า",
  "วงดนตรีโจรขอค่าผ่านทาง",
  "เป็ดเก็บภาษีขอข้าว 1",
  "แมวติดหนี้ขอปลา 1",
  "หุ่นไล่กาขอยืมไม้ 1",
  "แฟรี่จามเป็นประกาย ขอสมุนไพร 1",
  "เห็ดแฝดเถียงกันว่าใครเกิดก่อน",
  "คุณยายขายแผนที่กลับบ้าน",
  "กระต่ายวิ่งแข่งกับนาฬิกา",
  "พัสดุหล่นจากฟ้า มีชื่อคุณบนกล่อง",
  "เจ้าชายกบขอให้เรียกแท็กซี่",
  "ก้อนหินร้องเพลงผิดคีย์",
  "ตลาดเร่บนหลังเต่า",
  "บ่อน้ำสะท้อนดวงจันทร์สองดวง",
];
function meet(i) {
  p.events++;
  p.lastEvent = i;
  if (i < 4) {
    encounter = { x: p.x, y: p.y - 1 };
    for (let d of [-1, 1]) {
      let x = clamp(p.x + d * 2.8, 0.5, N - 0.5),
        y = p.y;
      units.push({
        x,
        y,
        sx: x,
        sy: y,
        j: 7,
        i: z(),
        bandit: true,
        hp: 30,
        max: 30,
        delay: 0,
        wind: 0,
        dead: 0,
      });
    }
    return note(chance[i] + " • สู้เพื่อช่วยเหยื่อ หรือเดินหนี");
  }
  page(
    chance[i],
    (i < 8
      ? "แลกกับของฝากลึกลับ"
      : i === 14
        ? "ซื้อขายสินค้าราคาท้องถิ่น"
        : "มีเสียงเล็ก ๆ ถามว่า “ช่วยหน่อยได้ไหม?”") +
      "<br>" +
      btn(
        [
          "ช่วยตัดสิน",
          "ซื้อแผนที่ 10 เหรียญ",
          "ส่งเสียงเชียร์",
          "เปิดกล่อง",
          "เรียกรถ",
          "ร้องประสาน",
          "เข้าตลาด",
          "แตะผิวน้ำ",
        ][i - 8] || "มอบให้",
        "resolveEvent(" + i + ")",
        true,
      ) +
      btn("ผ่านไป", "resume()"),
  );
}
function resolveEvent(i) {
  if (i < 8 && !take([[[4, 3, 0, 2][i - 4], 1]])) return;
  if (i === 14) return shop();
  if (i === 9) {
    if (!pay(10)) return;
    p.pin = center(5);
  }
  if (i === 15) p.hp = maxhp();
  else if (i === 10) p.stars++;
  else if (i !== 9) p.inv[[6, 9, 8, 7][i % 4]]++;
  xp(8);
  resume();
  note(
    [
      "ได้ผลึก",
      "ได้ไข่มุก",
      "ได้อาหาร",
      "ได้ยา",
      "เห็ดแบ่งผลึกให้คนละครึ่ง",
      "ปักหมุดธารมรกตแล้ว",
      "ได้แต้มดาว 1",
      "ได้ยาจากแม่",
      "รถม้ามารับกบแล้ว ได้ผลึก",
      "ได้รับไข่มุกจากก้อนหิน",
      "",
      "ฟื้นพลังเต็ม",
    ][i - 4],
  );
}
function roadEvents(dt, speed) {
  trail = trail.filter((a) => a.until > t);
  if (t < dashUntil) trail.push({ x: p.x, y: p.y, until: t + 0.23 });
  if (encounter) {
    if (dist(p, encounter) > 13 || !units.some((e) => e.bandit && alive(e))) {
      let ok = dist(p, encounter) <= 13;
      for (let i = units.length - 1; i >= 0; i--)
        if (units[i].bandit) units.splice(i, 1);
      encounter = null;
      if (ok) {
        p.rescued++;
        p.gold += 42;
        xp(35);
        note("ช่วยสำเร็จ • 42 เหรียญ");
        save();
      } else note("คาราวานจากไปแล้ว");
    }
    return;
  }
  if (walking && dist(p, center(z())) > 10) walked += speed;
  if (walked > 48) {
    walked = 0;
    let i = Math.floor(Math.random() * chance.length);
    meet(i === p.lastEvent ? (i + 1) % chance.length : i);
  }
}
function wildlife() {
  for (let e of units) e.kind = e.j ? (e.i + e.j) % 6 : 6;
  for (let y = 8; y < N - 6; y += 17)
    for (let x = 7; x < N - 6; x += 17) {
      let a = x + Math.floor(rand(x, y) * 10),
        b = y + Math.floor(rand(y, x) * 10);
      if (
        a >= N ||
        b >= N ||
        tiles[b * N + a] !== "grass" ||
        dist({ x: a, y: b }, center(zone(a, b))) < 10
      )
        continue;
      let beast = rand(a, b) > 0.43,
        hp = beast ? 14 : 38;
      units.push({
        x: a,
        y: b,
        sx: a,
        sy: b,
        i: zone(a, b),
        j: 8,
        kind: Math.floor(rand(a, b, 1) * (beast ? 4 : 6)),
        beast,
        hp,
        max: hp,
        delay: 0,
        dead: 0,
        wind: 0,
      });
    }
}
function wander(e, d, dt) {
  let angle = d < 3 ? Math.atan2(e.y - p.y, e.x - p.x) : t * 0.65 + e.sx;
  let v = dt * (d < 3 ? 1.52 : 0.48);
  if (dist(e, { x: e.sx, y: e.sy }) > 6)
    angle = Math.atan2(e.sy - e.y, e.sx - e.x);
  e.x = clamp(e.x + Math.cos(angle) * v, 0.4, N - 0.4);
  e.y = clamp(e.y + Math.sin(angle) * v, 0.4, N - 0.4);
}
function animal(e, x, y) {
  let k = e.kind,
    a = ["#ede6db", "#b86a43", "#825344", "#e68437"][k],
    b = y - 12 - Math.round(Math.abs(Math.sin(t * 5 + e.sx)) * (k ? 2 : 6));
  oval(x, y, 12, 4, "#1d253955");
  for (let j of [-1, 1])
    box(x + j * 6, b + 7, 3, 5 + Math.round(j * Math.sin(t * 7) * 2), ink);
  oval(x, b + 4, 11, 6, a);
  box(x + 2, b - 6, 11, 12, a);
  box(x + 10, b, 5, 5, "#ffdab0");
  box(x + 9, b - 3, 2, 3, ink);
  box(x + 14, b, 2, 2, ink);
  for (let j of [3, 9]) {
    box(x + j, b - (k ? 10 : 16), 3, k ? 5 : 11, a);
    if (!k) box(x + j + 1, b - 14, 1, 6, "#ffaaa7");
    if (k === 1) {
      box(x + j, b - 16, 2, 8, ink);
      box(x + j - 3, b - 13, 4, 2, ink);
    }
  }
  if (k === 2) box(x + 12, b + 2, 2, 5, "#fff4ba");
  if (k === 3) {
    oval(x - 12, b, 8, 4, a);
    box(x - 20, b - 3, 5, 5, "#fffbd5");
  }
  if (k === 1)
    for (let j = 0; j < 3; j++)
      box(x - 7 + j * 3, b + 2 - (j % 2) * 2, 2, 2, "#fff2c9");
}
function demon(e, x, y) {
  let k = e.kind,
    b = y - 14 + Math.round(Math.sin(t * 5 + e.sx) * 2);
  if (e.bandit) {
    person(x, y, 3, "#632c40", true);
    box(x - 9, y - 18, 18, 4, ink);
    box(x + 11, y - 17, 3, 15, "#ffb479");
    return true;
  }
  if (e.beast) {
    animal(e, x, y);
    return true;
  }
  if (!k) return false;
  let a = [
    "",
    "#743e95",
    "#28978e",
    "#e06042",
    "#58609b",
    "#972e5a",
    ["#72438c", "#327e91", "#bd4f62", "#ba7336", "#3a8a64"][e.i % 5],
  ][k];
  oval(x, y, 14, 4, "#19213755");
  if (k === 1 || k === 4) b -= 9;
  if (k === 6) b -= 12;
  let s = k === 6 ? 2 : 1;
  if (k === 6 && e.i >= 16) {
    const rage = e.hp < e.max * 0.5;
    for (let j = 0; j < 5; j++) {
      let angle = j * 1.257 + t * (rage ? 2 : 1);
      worldIcon(
        [25, 39, 6, 27, 2, 9, 36, 27, 21][e.i - 16],
        x + 35 * Math.cos(angle),
        b + 24 * Math.sin(angle),
        12,
      );
    }
    if (rage) glow(x, b, 50, "#ff4b6a99");
  }
  for (let d of [-1, 1]) {
    if (k === 1 || k === 6)
      for (let j = 0; j < 9; j++)
        box(
          x + d * (j + 5) * 2 * s,
          b - j * 1.5 * s + Math.sin(t * 10) * j,
          3 * s,
          (13 - j) * s,
          ink,
        );
    if (k === 2 || k === 5)
      for (let j = 0; j < 4; j++)
        box(
          x + d * (8 + j * 2),
          b + j * 3,
          3,
          7 + Math.sin(t * 8 + j) * 3,
          ink,
        );
    if (k === 3 || k === 6)
      box(x + d * 7 * s - 2, b - 14 * s, 4 * s, 12 * s, "#ffd05c");
  }
  oval(x, b, 11 * s, 10 * s, ink);
  oval(x, b - 2, 9 * s, 8 * s, a);
  box(x - 5 * s, b - 8 * s, 7 * s, 2 * s, "#ffffff77");
  if (k === 4) {
    oval(x, b, 6, 6, "#fff4ca");
    box(x - 1, b - 4, 3, 8, ink);
  } else
    for (let d of [-1, 1])
      box(x + d * 4 * s - 1, b - 2, 3 * s, 4 * s, "#ffec75");
  if (k === 3) glow(x, b, 23, "#ff864566");
  if (k === 5) {
    box(x - 14, b - 11, 28, 6, ink);
    box(x - 10, b - 17, 20, 7, a);
    box(x - 4, b - 21, 7, 5, ink);
  }
  return true;
}
function skyline() {
  let h = H * 0.61;
  for (let i = 0; i < 72; i++) {
    let u = i / 72;
    box(
      0,
      Math.floor((i * H) / 72),
      W,
      Math.ceil(H / 72),
      "rgb(" +
        [
          Math.floor(36 + 200 * u),
          Math.floor(36 + 103 * u),
          Math.floor(94 + 32 * u),
        ].join(",") +
        ")",
    );
  }
  let x = W * 0.78,
    y = H * 0.32;
  glow(x, y, H * 0.4, "#ffbc75aa");
  oval(x, y, H * 0.115, H * 0.115, "#ffe2a0");
  for (let j = 0; j < 68; j++)
    box(rand(j, 5) * W, rand(j, 9) * H * 0.31, 1, 1, "#fff8d9");
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < W; i += 2) {
      let b =
        h +
        j * H * 0.07 -
        H *
          (0.09 * Math.sin(i * 0.027 + j + t * 0.04) +
            0.04 * Math.cos(i * 0.06 + j) +
            0.03 * Math.sin(i * 0.12));
      box(i, b, 2, H, ["#925779", "#633f6a", "#393458"][j]);
    }
  for (let i = 0; i < 9; i++) {
    let a = W * 0.12 + i * 9,
      v = h - 11 - rand(i, 7) * 49;
    box(a, v, 10, h - v + 40, "#322449");
    for (let j = 0; j < 9; j++)
      box(a - j * 0.6 + 5, v - 9 + j, 2 + j, 1, "#35264b");
    box(a + 4, v + 5, 2, 4, "#ffdb81");
  }
  box(0, H * 0.74, W, H, "#294166");
  for (let j = 0; j < 185; j++) {
    let a = rand(j, 2) * W;
    box(
      a,
      H * (0.74 + rand(j, 4) * 0.26),
      4 + Math.floor(Math.sin(t * 2 + j) * 3),
      1,
      Math.abs(a - x) < 25 ? "#f8ac72" : "#506189",
    );
  }
  for (let i = 0; i < 12; i++)
    tree(i % 2 ? W - i * 3 : i * 4, H * 0.98 - i * 3, 4, i);
  for (let j = 0; j < 5; j++) {
    let a = ((W + t * 5 + j * 15) % (W + 60)) - 30,
      b = H * 0.18 + Math.sin(j) * 8;
    for (let d of [-1, 1]) {
      box(a + d * 2, b, 3, 1, ink);
      box(a + d * 4, b + Math.sin(t * 5 + j) * 2, 2, 1, ink);
    }
  }
  for (let j = 0; j < 48; j++) {
    let a = (rand(j, 9) * W + t * 7) % W,
      b = (j * 17 + t * 5) % H;
    box(a, b, 3, 2, "#ffb8ad");
    if (j % 5 === 0) glow(a, b, 7, "#ffbb7077");
  }
}
// Raised ground with vertical cliff faces and depth-ordered sprites.
const hills = new Uint8Array(800 * 800);
function elevation(x, y) {
  return hills[Math.floor(y) * N + Math.floor(x)] || 0;
}
function terrain(x, y) {
  let a = X(x),
    b = Y(y),
    h = elevation(x, y),
    v = elevation(x, y + 1);
  c.save();
  c.translate(0, -h);
  tile(x, y);
  if (h > v) {
    box(a, b + 32, 32, h - v, "#654452");
    box(a, b + 32, 32, Math.min(h - v, 4), "#ac7658");
    for (let j = 0; j < 6; j++)
      box(
        a + j * 6,
        b + 33,
        2,
        Math.min(h - v, Math.floor(1 + rand(x + j, y) * 9)),
        "#533948",
      );
    box(a, b + 30, 32, 2, palettes[zone(x, y)][0]);
  }
  if (h) {
    box(a, b, 32, 32, "#fff5b515");
    if (h > elevation(x - 1, y)) box(a, b, 2, 32, "#ffe1a755");
  }
  c.restore();
}
function landmark(x, y, i) {
  let hue = palettes[i][2];
  oval(x, y, 29, 7, "#19233d55");
  for (let j = 0; j < 3; j++)
    box(
      x - 24 + j * 4,
      y - j * 5 - 4,
      48 - j * 8,
      5,
      ["#524561", "#87709a", "#c3ac99"][j],
    );
  switch (i % 4) {
    case 0:
      for (let j = 0; j < 5; j++) {
        box(x - 5, y - 18 - j * 10, 10, 10, ink);
        box(x - 24 + 3 * j, y - 23 - j * 10, 48 - 6 * j, 5, hue);
        box(x - 3, y - 19 - j * 10, 6, 4, "#ffbf5e");
      }
      break;
    case 1:
      for (let d of [-1, 1]) {
        box(x + d * 16 - 4, y - 49, 8, 36, "#aa4744");
        box(x + d * 16 - 5, y - 23, 10, 10, ink);
      }
      box(x - 25, y - 46, 50, 5, "#ea8553");
      box(x - 29, y - 53, 58, 6, ink);
      break;
    case 2:
      for (let j = 0; j < 5; j++) {
        let a = j * 1.257 + t;
        oval(x + Math.cos(a) * 19, y - 31 + Math.sin(a) * 19, 8, 8, hue);
      }
      box(x - 3, y - 35, 6, 24, ink);
      break;
    case 3:
      for (let j = -18; j <= 18; j++) {
        let w = 12 - Math.floor(Math.abs(j) * 0.6);
        box(x - w, y - 40 + j + Math.sin(t) * 4, w, 1, hue);
        box(x, y - 40 + j + Math.sin(t) * 4, w, 1, "#fff2bb");
      }
      break;
  }
  glow(x, y - 36, 32, hue + "55");
}
function village(a, b, i) {
  let offsets = [
    [10, 10],
    [15, 10],
    [9, 13],
    [8, 15],
  ];
  if (i !== 5) {
    offsets = [
      [8 + (i % 4), 9 + (i % 3)],
      [14 + (i % 3), 8 + (i % 2)],
      [8 + (i % 4), 14 + (i % 3)],
      [5 + (i % 3), 16 + (i % 4)],
    ];
  }
  return offsets.findIndex(([x, y]) => a === x && b === y);
}
function visitShrine(i) {
  p.relics ??= [];
  if (!p.relics.includes(i)) {
    p.relics.push(i);
    p.stars++;
    p.inv[6]++;
    save();
    note("ปลุกศิลาดาว • +1 ผลึก +1 แต้มดาว");
  } else note("ศิลาดาว " + p.relics.length + "/25");
}
function noise(x, y, size, seed) {
  let a = Math.floor(x / size),
    b = Math.floor(y / size),
    u = x / size - a,
    v = y / size - b;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return (
    (rand(a, b, seed) * (1 - u) + rand(a + 1, b, seed) * u) * (1 - v) +
    (rand(a, b + 1, seed) * (1 - u) + rand(a + 1, b + 1, seed) * u) * v
  );
}
function lakes(x, y, i) {
  let coast =
    noise(x, y, 37, 22) * 0.53 +
    noise(x, y, 18, 92) * 0.3 +
    noise(x, y, 7, 8) * 0.13 +
    noise(x, y, 3, 4) * 0.04;
  return (
    coast >
    [
      0.65, 0.69, 0.62, 0.58, 0.71, 0.68, 0.66, 0.72, 0.52, 0.6, 0.55, 0.79,
      0.48, 0.63, 0.72, 0.66, 0.65, 0.6, 0.69, 0.55, 0.68, 0.56, 0.7, 0.69,
      0.57,
    ][i]
  );
}
function beltLayout() {
  let bar = $("belt"),
    root = $("hud"),
    v = positions.belt || {},
    w = root.clientWidth,
    h = root.clientHeight;
  if (!w || !h) return;
  let size = clamp(Math.round(47 * (v.scale || 1)), 42, 62),
    len = Math.min(w, 4 * size + 12),
    x = (w - len) * (v.x ?? 0.5),
    y =
      (h - size - 4) *
      (v.y ?? (w < 540 ? Math.max(0, 1 - 143 / (h - size - 4)) : 1));
  Object.assign(bar.style, {
    width: len + "px",
    height: size + "px",
    left: x + "px",
    top: y + "px",
    bottom: "auto",
    transform: "none",
  });
}
function dragBelt() {
  let el = $("belt"),
    start;
  el.addEventListener("pointerdown", (e) => {
    if (!editing) return;
    selectBtn("belt");
    el.setPointerCapture(e.pointerId);
    start = [e.clientX - el.offsetLeft, e.clientY - el.offsetTop];
  });
  el.onpointermove = (e) => {
    if (!editing || !start) return;
    let a = (positions.belt ??= {});
    a.x = clamp(
      (e.clientX - start[0]) /
        Math.max(1, $("hud").clientWidth - el.offsetWidth),
      0,
      1,
    );
    a.y = clamp(
      (e.clientY - start[1]) /
        Math.max(1, $("hud").clientHeight - el.offsetHeight - 4),
      0,
      1,
    );
    beltLayout();
  };
  el.onlostpointercapture = () => (start = null);
}
function chooseLayout(v) {
  defaults();
  let w = $("hud").clientWidth,
    h = $("hud").clientHeight;
  if (v === 1)
    for (let id of pads.slice(0, 5)) {
      let e = $(id);
      positions[id] = {
        x: 1 - e.offsetLeft / (w - e.offsetWidth),
        y: e.offsetTop / (h - e.offsetHeight - 4),
      };
    }
  if (v === 2) for (let id of pads) positions[id] = { scale: 0.84 };
  arrange();
}
