const species = [
  "กระต่ายหิมะ",
  "กวางดาว",
  "หมูป่า",
  "จิ้งจอกแดง",
  "ม้าเกาลัด",
  "หมาป่าเมฆ",
  "แมวส้ม",
  "มังกรแก้ว",
  "นกฮูก",
  "กวางมรกต",
  "ม้าเงา",
  "จิ้งจอกจันทร์",
  "เสือเพลิง",
  "เสือดาวหิมะ",
  "หมีน้ำผึ้ง",
  "แกะเขาทอง",
  "มังกรเพลิง",
  "ยูนิคอร์น",
  "นกเค้าเพลิง",
  "แบดเจอร์",
  "อัลปากา",
  "มังกรเหมันต์",
  "ลูกหมีดาว",
  "มังกรคราส",
];
const mounts = [1, 2, 4, 5, 7, 9, 10, 12, 13, 14, 15, 16, 17, 20, 21, 23],
  petCost = [
    22, 98, 76, 90, 110, 140, 40, 290, 65, 166, 180, 118, 196, 212, 174, 130,
    350, 310, 79, 45, 158, 376, 64, 410,
  ];
const habitats = [
  [1, 4, 5, 3, 0, 19, 20, 15],
  [0, 5, 8, 9, 11, 13, 21, 22],
  [7, 1, 8, 10, 11, 17, 18, 23],
  [2, 4, 6, 3, 1, 12, 14, 22],
  [6, 2, 0, 8, 9, 14, 19, 20],
  [5, 7, 10, 9, 3, 16, 18, 12],
];
const fauna = (i) => habitats[[1, 25].includes(i) ? 1 : i === 5 ? 0 : i % 6];
function wildSprite(e, x, y) {
  let sleep = e.nap > t;
  oval(x, y, petSizes[e.kind] * 0.27, 5, "#12224050");
  spritePet(
    e.kind,
    x,
    y + (sleep ? 4 : 0),
    !sleep && e.moving,
    e.left ?? e.x > p.x,
    false,
    e.coat,
  );
  if (dist(e, p) < 4 || (p.dartMode && dist(e, p) < 8)) {
    c.save();
    c.font = "bold 9px sans-serif";
    c.textAlign = "center";
    const label = tr(species[e.kind]),
      py = y - petSizes[e.kind] * 0.73 - 6;
    let width = c.measureText(label)?.width || 50;
    box(x - width / 2 - 4, py - 10, width + 8, 14, "#102238ba");
    c.fillStyle = "#fdf4ce";
    c.fillText(label, x, py);
    c.restore();
  }
  if (sleep) {
    c.fillStyle = "#fff8bb";
    c.font = "bold 11px sans-serif";
    c.fillText("z Z", x - 5, y - 32 + Math.sin(t * 4) * 2);
  } else if (p.dartMode && dist(e, p) < 8) ring(x, y - 10, 19, "#fff9ae");
}
function companion(x, y) {
  let a = p.pets[p.buddy];
  if (!a) return 0;
  if (p.riding) {
    oval(x, y, petSizes[a.kind] * 0.28, 5, "#1d234749");
    spritePet(
      a.kind,
      x,
      y,
      walking,
      breathEnd > t ? Math.cos(breathHeading) < 0 : face === -1,
      true,
      a.coat,
    );
    const u = clamp((t - mountingAt) / 0.32, 0, 1);
    return mountLift(a.kind) * u + 7 * Math.sin(Math.PI * u);
  }
  if (follower && dist(follower, p) < Math.max(W, H) / T + 5) {
    let f = follower;
    oval(
      X(f.x),
      Y(f.y) - elevation(f.x, f.y),
      petSizes[a.kind] * 0.23,
      4,
      "#1d234749",
    );
    spritePet(
      a.kind,
      X(f.x),
      Y(f.y) -
        elevation(f.x, f.y) -
        ([8, 18].includes(a.kind) ? 12 + Math.sin(t * 4) * 3 : 0),
      f.moving,
      f.left,
      false,
      a.coat,
    );
  }
  return 0;
}
function rideSpeed() {
  return p.riding
    ? 1.6 +
        Number(fed(1)) * 0.34 +
        (spurUntil > t ? 0.62 : 0) +
        learn(36) * 0.25 +
        Math.min(0.25, (p.pets[p.buddy]?.bond || 0) * 0.025)
    : 1;
}
function petShop() {
  page(
    "บ้านอุ้งเท้า · " + p.gold + " เหรียญ",
    "<p>รับเลี้ยงได้ทันที • สัตว์ป่าทุกพันธุ์จับเองได้ด้วยปืนกล่อมฝัน</p>" +
      (!p.launcher
        ? btn("ปืนกล่อมฝัน + 6 ลูก · 35", "buyLauncher()", true, 16)
        : btn("ลูกดอก 6 ลูก · 9", "buyLauncher()", true, 16)) +
      '<div class="tiles">' +
      [...new Set([0, 4, 6, 3, ...fauna(z())])]
        .map((i) =>
          card(
            petIcon(i, penCoat(i)),
            species[i],
            "buyPet(" + i + ")",
            false,
            (mounts.includes(i) ? "ขี่ได้ · " : "") + petPrice(i) + " G",
            p.pets.some((a) => a.kind === i),
          ),
        )
        .join("") +
      "</div>" +
      btn("สัตว์ของฉัน", "petPage()") +
      btn("ตลาด", "shop()"),
  );
}
function petPrice(i) {
  return Math.ceil(petCost[i] * (learn(38) ? 0.8 : 1));
}
function buyLauncher() {
  if (!pay(p.launcher ? 9 : 35)) return;
  p.launcher = true;
  p.darts += 6;
  save();
  petShop();
}
function makeLauncher() {
  if (
    !take(
      p.launcher
        ? [
            [0, 1],
            [2, 1],
          ]
        : [
            [0, 3],
            [1, 1],
            [2, 2],
          ],
    )
  )
    return;
  p.launcher = true;
  p.darts += learn(35) ? 10 : 6;
  save();
  petPage();
}
function addPet(kind, coat = penCoat(kind)) {
  if (p.pets.some((a) => a.kind === kind && a.coat === coat)) return false;
  p.pets.push({ kind, coat, name: species[kind], bond: 1 });
  selectPet(p.pets.length - 1, false);
  return true;
}
function buyPet(i) {
  if (p.pets.some((a) => a.kind === i) || !pay(petPrice(i))) return;
  addPet(i);
  petPage();
}
function selectPet(i, ride) {
  follower = null;
  p.stay = null;
  breathEnd = wardUntil = spurUntil = scentUntil = 0;
  mountingAt = -1;
  let a = p.pets[i];
  p.pet = !!a;
  p.buddy = a ? i : -1;
  p.riding = !!(a && ride && mounts.includes(a.kind));
  save();
}
function petPage(i = p.buddy) {
  let a = p.pets[i],
    n = learn(35) ? 10 : 6;
  page(
    "เพื่อนสัตว์ · " +
      new Set(p.pets.map((a) => a.kind)).size +
      "/" +
      species.length +
      " · " +
      p.pets.length +
      " ♥",
    (i === p.buddy && a
      ? btn(dual("เล่นกับคู่หู", "Play together"), "playBuddy()", true, 39)
      : "") +
      "<small>" +
      dual(
        "สกิลคู่หูอยู่ที่ปุ่มคำสั่ง • เร่งฝีเท้าขณะขี่ ดมกลิ่นหาสัตว์ คุ้มกันลดความเสียหาย มังกรพ่นไฟได้",
        "Open Skills for sprint, scent tracking and guard. Dragons breathe fire instead of guarding.",
      ) +
      "</small><br>" +
      "<small>ตลาดในหมู่บ้านมีร้านสัตว์ • แตะโจมตีเพื่อเล็งสัตว์ใกล้ตัว ลากเพื่อเลือกทิศ แล้วยืนข้างตัวที่หลับและแตะรับเลี้ยง</small><br>" +
      (p.launcher
        ? btn(
            p.dartMode ? "เก็บปืนกล่อมฝัน" : "ถือปืน · " + p.darts + " ลูก",
            "toggleDarts()",
            true,
            16,
          )
        : "") +
      btn(
        p.launcher
          ? "คราฟต์ " + n + " ลูก · ไม้ 1 สมุนไพร 1"
          : "ทำปืนพร้อมลูกดอก · ไม้ 3 แร่ 1 สมุนไพร 2",
        "makeLauncher()",
        false,
        15,
      ) +
      (a
        ? '<div class="petCard">' +
          petIcon(a.kind, a.coat) +
          "<b>" +
          named(a.name === species[a.kind] ? tr(a.name) : a.name) +
          "</b>　♥ " +
          a.bond +
          " / 10<br><small>" +
          tr(species[a.kind]) +
          " · " +
          tr(coatNames[a.coat]) +
          " • คู่หูช่วยโจมตี +5" +
          (mounts.includes(a.kind) ? " • ยิ่งสนิทยิ่งวิ่งเร็ว" : "") +
          "</small><br>" +
          btn(
            "พาเดิน",
            "selectPet(" + i + ",false);resume()",
            i === p.buddy && !p.riding,
          ) +
          (mounts.includes(a.kind)
            ? btn("ขี่", "selectPet(" + i + ",true);resume()", true, 30)
            : "") +
          (i === p.buddy && !room
            ? btn(
                p.stay ? "เรียกกลับ" : "รอตรงนี้",
                "resume();ranchCommand(3)",
                false,
                36,
              )
            : "") +
          btn("ลูบหัว", "pat(" + i + ")", false, 28) +
          btn("ตั้งชื่อ", "namePet(" + i + ")", false, 36) +
          btn("ให้พัก", "selectPet(-1);resume()") +
          "</div>"
        : "") +
      '<div class="tiles">' +
      p.pets
        .map((v, j) =>
          card(
            petIcon(v.kind, v.coat),
            named(v.name === species[v.kind] ? tr(v.name) : v.name),
            "petPage(" + j + ")",
            i === j,
            p.buddy === j
              ? p.riding
                ? "กำลังขี่"
                : p.stay
                  ? "รอตรงนี้"
                  : "ติดตาม"
              : "♥ " + v.bond,
          ),
        )
        .join("") +
      "</div>" +
      btn("กลับ", "menu(1)"),
  );
}
function pat(i) {
  let a = p.pets[i];
  if (a.last === p.day) return note("วันนี้ลูบหัวแล้ว");
  a.last = p.day;
  a.bond = Math.min(10, a.bond + 1 + learn(37));
  beep(720);
  save();
  petPage(i);
  note(a.name + " ♥");
}
function namePet(i) {
  page(
    "ตั้งชื่อคู่หู",
    '<input class="paper" id="petName" maxlength="16">' +
      btn("บันทึก", "renamePet(" + i + ")", true),
  );
  $("petName").value = p.pets[i].name;
}
function renamePet(i) {
  let n = $("petName").value.trim();
  if (n) p.pets[i].name = n.slice(0, 16);
  save();
  petPage(i);
}
function toggleDarts() {
  if (!p.dartMode && !p.darts) return note("ลูกดอกหมดแล้ว");
  p.dartMode = !p.dartMode;
  resume();
}
function fireDart(angle) {
  if (!p.darts || !p.launcher) {
    p.dartMode = false;
    return;
  }
  let e = combatUnits()
    .filter((a) => a.beast && alive(a) && !(a.nap > t) && dist(p, a) < 8)
    .sort((a, b) => dist(a, p) - dist(b, p))[0];
  if (angle == null && !e) return note("ยังไม่มีสัตว์ในระยะ");
  let q = angle ?? Math.atan2(e.y - p.y, e.x - p.x);
  face = Math.sign(Math.cos(q)) || 1;
  heading = q;
  arc = 0.24;
  cd = 0.48;
  p.darts--;
  shots.push({
    x: p.x,
    y: p.y,
    dx: Math.cos(q),
    dy: Math.sin(q),
    dart: true,
    life: 1.2,
  });
  beep(810);
  if (!p.darts) {
    p.dartMode = false;
    held = false;
  }
  save();
}
function dartCollision(s) {
  let a = combatUnits().find(
    (e) => e.beast && alive(e) && Math.abs(e.x - s.x) < 1 && dist(e, s) < 0.8,
  );
  if (!a) return;
  s.life = 0;
  held = false;
  if (sharedArea())
    sendPacket(party, {
      type: "sleep",
      hero: publicHero(),
      pos: [a.x, a.y],
      kind: a.kind,
    });
  a.nap = t + 14 + 10 * learn(39);
  burst(a, "#87fff7");
  note(species[a.kind] + " หลับแล้ว • เข้าใกล้แล้วแตะรับเลี้ยง");
}
function sleeper() {
  return combatUnits().find(
    (e) => e.beast && e.nap > t && alive(e) && dist(p, e) < 1.9,
  );
}
function adoptSleeping() {
  let a = sleeper();
  if (!a) return;
  if (!addPet(a.kind, a.coat)) {
    a.nap = 0;
    return note(
      dual("มีคู่หูลายนี้แล้ว ปล่อยกลับป่า", "Already have this coat · Released"),
    );
  }
  a.nap = 0;
  if (sharedArea())
    sendPacket(party, {
      type: "adopt",
      hero: publicHero(),
      pos: [a.x, a.y],
      kind: a.kind,
    });
  a.dead = clock() + 36;
  p.dartMode = false;
  held = false;
  xp(18);
  save();
  beep(865);
  petPage();
}
function fieldHint(h) {
  let friend = sleeper();
  if (friend) return "แตะรับเลี้ยง " + species[friend.kind];
  if (p.dartMode) return "ปืนกล่อมฝัน × " + p.darts + " • เปลี่ยนอาวุธเพื่อเก็บ";
  return h;
}
function livingTick(dt) {
  embers = embers.filter((e) => (e.life -= dt) > 0);
  if (!combatLeft && !room && insideWard(p) && learn(34))
    p.hp = Math.min(p.hp + dt * 3, maxhp());
}

function insideWard(o) {
  if (p?.life?.ward && dist(o, lifeSpot("flag")) < realmRadius()) return true;
  let x = (o.x % 160) - 80.5,
    y = (o.y % 160) - 80.5;
  return x * x + y * y <= radiusFor(zone(o.x, o.y)) ** 2;
}
function burn(o) {
  embers.push({ x: o.x, y: o.y, life: 0.58 });
  burst(o, "#ffb245");
  burst(o, "#afffff");
  beep(144, 0.12);
}
function scorch(e) {
  if (e.beast || e.outpost != null || !insideWard(e)) return false;
  if (e.bandit) {
    disarmRoad(e);
    return true;
  }
  burn(e);
  Object.assign(e, { x: e.sx, y: e.sy, hp: e.max, wind: 0, dead: clock() + 5 });
  return true;
}
function wardArt() {
  let a = center(z()),
    x = X(a.x),
    y = Y(a.y),
    r = radiusFor(z()) * T;
  if (Math.abs(x - W / 2) > W / 2 + r || Math.abs(y - H / 2) > H / 2 + r)
    return;
  c.save();
  c.lineWidth = 3;
  c.strokeStyle = "#84fff8ac";
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.stroke();
  for (let j = 1; j <= 6; j++) {
    c.strokeStyle = "rgba(110,250,250," + (0.14 - j * 0.017) + ")";
    c.beginPath();
    c.arc(x, y - j * 6, r - j * 0.25, 0, 7);
    c.stroke();
  }
  for (let j = 0; j < 128; j++) {
    let a = (j * Math.PI) / 64 + t * 0.017,
      u = x + Math.cos(a) * r,
      v = y + Math.sin(a) * r;
    if (u < -20 || u > W + 20 || v < -10 || v > H + 60) continue;
    let h = (j * 29 + t * 16) % 46;
    box(u, v - h, 2, 4, "#aaffff90");
    if (!(j % 4)) {
      glow(u, v - 10, 17, "#52fafaab");
      for (let i = -6; i <= 6; i++)
        box(
          u - (6 - Math.abs(i)) * 0.6,
          v - 10 + i,
          1 + (6 - Math.abs(i)) * 1.2,
          1,
          i < 0 ? "#fbffe2" : "#86eafa",
        );
    }
  }
  c.restore();
}
function fiend(e, x, y) {
  let a = e.kind - 7,
    col = ["#ec4974", "#7cd7ff", "#a8e04b"][a];
  if (a === 1) y -= 10;
  glow(x, y, 23, col + "55");
  for (let d of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      let u = x + d * (8 + j * 2),
        v = y - j * (a === 0 ? 2 : -1) + Math.sin(t * 8 + j) * 3;
      box(u, v, 3, 9, ink);
      box(u, v, 2, 5, col);
    }
    box(x + d * 8, y - 14, 3, 11, col);
  }
  oval(x, y, 12, 11, ink);
  oval(x, y - 2, 10, 8, col);
  box(x - 8, y - 4, 16, 6, ink);
  box(x - 5, y - 3, 3, 3, "#fffbc2");
  box(x + 3, y - 3, 3, 3, "#fffbc2");
  if (a === 2) box(x - 2, y + 4, 5, 7, "#ea5274");
  return true;
}
function ambient() {
  for (let a of embers) {
    let x = X(a.x),
      y = Y(a.y),
      u = 1 - a.life / 0.58;
    glow(x, y - 20, 44, "#ff764477");
    for (let j = 0; j < 16; j++) {
      let h = Math.sin(Math.PI * u) * (18 + rand(j, 2) * 32);
      box(
        x + Math.sin(j * 24 + u * 8) * 14,
        y - h,
        3,
        Math.ceil(h * 0.55),
        ["#ff6c3a", "#ffdf58", "#fff7b5"][j % 3],
      );
    }
  }
  if (!quality) return;
  let night = p.time < 6 || p.time >= 18;
  for (let j = 0; j < (quality === 2 ? 14 : 6); j++) {
    let x =
        ((((rand(j, 2) * W + Math.sin(j + t * 0.5) * 22 - cx * 0.65) %
          (W + 60)) +
          W +
          60) %
          (W + 60)) -
        25,
      y =
        ((((rand(j, 3) * H + Math.cos(j * 2 + t * 0.7) * 12 - cy * 0.65) %
          (H + 60)) +
          H +
          60) %
          (H + 60)) -
        25;
    if (night) {
      glow(x, y, 8, "#dbff786e");
      box(x, y, 2, 2, "#ffffae");
    } else {
      let w = 1 + Math.round(2 * Math.abs(Math.sin(t * 8 + j)));
      for (let d of [-1, 1])
        box(x + d * w, y, 2, 3, j % 2 ? "#ffbad9" : "#fffaaa");
      box(x + 1, y, 1, 3, ink);
    }
  }
}
function park(k, x, y) {
  if (k === "fountain") {
    for (let j = 0; j < 3; j++)
      oval(x, y - j * 4, 17 - j, 6, ["#49426a", "#bebae0", "#59bed9"][j]);
    box(x - 3, y - 24, 6, 17, "#e7d8b6");
    for (let j = 0; j < 16; j++) {
      let u = (j / 16 + t * 0.7) % 1;
      box(
        x + (j % 2 ? 1 : -1) * 12 * u,
        y - 24 - 30 * u + 46 * u * u,
        2,
        3,
        "#cdffff",
      );
    }
    return;
  }
  if (k === "flowers") {
    for (let i = 0; i < 7; i++) {
      let u = x + Math.sin(i * 4) * 13,
        v = y - 6 - rand(i, 9) * 10;
      box(u, v, 2, y - v, "#3a805b");
      oval(u, v, 3, 3, ["#f46d94", "#fff8ed", "#ca8cf2"][i % 3]);
      box(u, v, 2, 2, "#ffee66");
    }
    return;
  }
  for (let d of [-1, 1]) box(x + 14 * d, y - 19, 3, 20, ink);
  for (let i = 0; i < 3; i++) {
    box(x - 19, y - 20 + 6 * i, 38, 5, "#714338");
    box(x - 18, y - 20 + 6 * i, 36, 3, "#de9052");
  }
  if (k === "fence") return;
  box(x - 20, y - 8, 40, 3, "#ffe094");
  if (k === "vista") {
    box(x + 20, y - 40, 2, 41, ink);
    box(x + 12, y - 42, 13, 3, ink);
    box(x + 14, y - 39, 9, 11, "#ffc258");
    glow(x + 18, y - 33, 20, "#ffd05299");
  }
}
