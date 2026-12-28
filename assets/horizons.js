const canGlide = () => !p.riding && (wingRace(p.race) || !!p.back);
function featherArt(o) {
  const high = o === p ? wingLift : 0,
    flap = Math.sin(t * (high ? 10 : 3) + (o.beat || 0)),
    wide = high / 11,
    bat = [8, 9].includes(o.race) && !o.back;
  let color = o.back
    ? dyes[o.back - 1]
    : {
        8: "#ee8041",
        9: "#ce4458",
        10: "#fff5d2",
        12: "#8fffcf",
        16: "#7dedfc",
        18: "#56ccec",
        19: "#d4aeff",
      }[o.race];
  for (let side of [-1, 1]) {
    c.save();
    c.translate(4 * side, -14);
    c.scale(side * (1 + wide * 0.38), 1);
    for (let j = 4; j >= 0; j--) {
      let len = 16 - j * 1.7 + wide * 4,
        angle = -0.68 + j * 0.28 + flap * (high ? 0.31 : 0.1);
      for (let n = 0; n < len; n++) {
        let v = Math.round(
            n * angle - Math.sin((n / len) * Math.PI) * (bat ? 5 : 2),
          ),
          h = Math.ceil(3.5 * (1 - n / len)) + 1;
        box(n, v - h, 2, h * 2 + 1, ink);
        box(n, v - h + 1, 1, h * 2 - 1, color);
        box(n, v, 1, h, "#2a1c6848");
        if (!bat) box(n, v - h + 1, 1, 1, "#fff7ef");
      }
    }
    box(4, -2, 5, 4, "#e5ad54");
    box(5, -1, 3, 2, "#fffbdf");
    c.restore();
  }
}
function hornArt(o) {
  for (let s of [-1, 1])
    for (let j = 0; j < 11; j++) {
      let x = s * Math.round(7 + Math.sin(j * 0.22) * 5),
        y = -28 - j,
        w = Math.ceil((11 - j) * 0.27);
      box(x - w - 1, y - 1, 2 * w + 3, 3, ink);
      box(x - w, y, 2 * w + 1, 2, o.race === 8 ? "#ffcf78" : "#bd405d");
      box(x - w, y, 1, 1, "#fff2be");
    }
}
function stoneArt(x, y) {
  box(x - 8, y - 9, 15, 11, ink);
  box(x - 5, y - 12, 10, 15, ink);
  box(x - 7, y - 8, 13, 8, "#73839d");
  box(x - 4, y - 11, 8, 10, "#acbdcb");
  box(x - 5, y - 8, 5, 2, "#e0fcff");
  box(x + 3, y - 6, 3, 6, "#485875");
}
const forageNames = () =>
  frontierWords(
    "แอปเปิล|แก่นไม้|อำพัน|ผลป่า|ควอตซ์|จีโอด|ไพลิน|เศษดาว",
    "Apple|Heartwood|Amber|Wild fruit|Quartz|Geode|Sapphire|Star chip",
  );
function fieldBonus(q, count) {
  let chance = 0.36 + q.tier * 0.11 + (p.job === 2 ? 0.06 : 0);
  if (Math.random() > chance) return;
  let r = Math.random(),
    k = q.job * 4 + (r < 0.42 ? 0 : r < 0.72 ? 1 : r < 0.85 ? 2 : 3);
  gainLife("found" + k);
  burst(q.o, affinityColors[k]);
  note(tr(items[q.job]) + " +" + count + "　✦ " + forageNames()[k] + " +1");
  beep(910);
}
function forageText() {
  return (
    '<div class="trait">' +
    dual(
      "หินทุบติดตัว • ใช้เมื่อไม่มีขวานหรือพลั่ว",
      "Hand stone • auto-equipped without an axe or pick",
    ) +
    "</div>" +
    forageNames()
      .map((s, i) =>
        ld("found" + i)
          ? btn(
              s +
                " ×" +
                ld("found" + i) +
                "　" +
                [
                  "♥ 18",
                  "+3 " + tr(items[0]),
                  "● 32",
                  "◆ 15",
                  "+2 " + tr(items[1]),
                  "✦ +2",
                  "● 46",
                  "✦ +4",
                ][i],
              "refineFind(" + i + ")",
              false,
              i < 4 ? 0 : 1,
            )
          : "",
      )
      .join("")
  );
}
function refineFind(i) {
  if (!ld("found" + i)) return;
  gainLife("found" + i, -1);
  if (i === 0) p.hp = Math.min(maxhp(), p.hp + 18);
  if (i === 3) p.mp = Math.min(maxmp(), p.mp + 15);
  if (i === 1) p.inv[0] += 3;
  if (i === 4) p.inv[1] += 2;
  if (i === 2 || i === 6) p.gold += i === 2 ? 32 : 46;
  if (i === 5 || i === 7) gainLife("shards", i === 5 ? 2 : 4);
  save();
  kitPage();
}
// The float accelerates up under finger pressure and sinks on release.
let angling = null;
function fish() {
  let k = fishHere(),
    rarity = Math.min(4, Math.floor((k % 10) / 2)),
    size = Math.round(11 + Math.random() * 61 + rarity * 12);
  const weight = rarity * 0.14 + size / 190;
  angling = {
    k,
    rarity,
    size,
    elapsed: 0,
    pressure: false,
    y: 0.5,
    v: 0,
    target: 0.5,
    win: 0.32,
    width: 0.18 - weight * 0.073 + Math.min(6, p.rod) * 0.012,
    pace: 1 + weight * 1.1,
  };
  page(
    dual("ตกปลา", "Fishing"),
    '<div class="angling"><canvas id="floatpool" width="126" height="188"></canvas><section><h3>' +
      catalogName(5, k) +
      "</h3><b>" +
      "★".repeat(rarity + 1) +
      " · " +
      size +
      " cm</b><p>" +
      dual(
        "กดค้างให้กรอบลอย ปล่อยให้จม เลี้ยงปลาให้อยู่ในกรอบจนแถบเต็ม",
        "Hold to lift, release to sink. Keep the fish in the net until the gauge fills.",
      ) +
      '</p><button id="pressure" class="gold">' +
      dual("กดค้างเพื่อยกเบ็ด", "Hold to lift") +
      "</button>" +
      btn(dual("สมุดปลาและดำน้ำ", "Log & diving"), "fishBook()", false, 3) +
      "</section></div>",
    false,
    "castPanel",
  );
  const el = $("pressure");
  el.onpointerdown = (e) => {
    el.setPointerCapture?.(e.pointerId);
    angling.pressure = true;
  };
  el.onpointerup =
    el.onpointercancel =
    el.onlostpointercapture =
      () => (angling.pressure = false);
  fishStart = t || 0.001;
  reelTick(0);
}
function reelTick(dt) {
  if (!fishStart || !angling) return;
  const a = angling;
  a.elapsed += dt;
  let u = a.elapsed * a.pace;
  a.target = clamp(
    0.5 +
      0.276 * Math.sin(u) +
      0.108 * Math.sin(u * 1.85) +
      a.rarity * 0.018 * Math.sin(u * 3),
    0.06,
    0.94,
  );
  a.v = clamp(a.v + dt * (a.pressure ? -3.85 : 3.1), -1.2, 1.2);
  a.y += dt * a.v;
  if (a.y > 1 - a.width || a.y < a.width) {
    a.y = clamp(a.y, a.width, 1 - a.width);
    a.v *= -0.27;
  }
  let good = Math.abs(a.y - a.target) <= a.width;
  a.win +=
    dt *
    (good
      ? 0.31 - a.rarity * 0.019
      : a.elapsed < 1
        ? 0
        : -0.13 - a.rarity * 0.02);
  const m = $("floatpool").getContext("2d"),
    rect = (x, y, w, h, col) => {
      m.fillStyle = col;
      m.fillRect(Math.round(x), Math.round(y), w, h);
    };
  for (let j = 0; j < 8; j++)
    rect(
      0,
      j * 24,
      126,
      24,
      [
        "#56c7d1",
        "#3eb2c8",
        "#3299b0",
        "#237eaa",
        "#205f94",
        "#1c4a78",
        "#173e65",
        "#1a3251",
      ][j],
    );
  for (let j = 0; j < 32; j++)
    rect((j * 43) % 115, 180 - ((j * 37 + t * 15) % 178), 2, 2, "#d0fffc99");
  for (let j = 0; j < 17; j++)
    rect(j * 7, 166 + ((j * 5) % 15), 7, 22, "#143454");
  rect(28, 4, 65, 180, "#0e1a3877");
  let v = 9 + a.y * 170,
    h = a.width * 170,
    y = 9 + a.target * 170;
  rect(31, v - h, 59, 2 * h, good ? "#8cffb4cc" : "#ffc87899");
  rect(33, v - h + 2, 55, 2 * h - 4, "#17436477");
  rect(102, 5, 13, 178, ink);
  rect(
    105,
    180 - 172 * clamp(a.win, 0, 1),
    7,
    172 * clamp(a.win, 0, 1),
    "#ffdf6a",
  );
  let col = affinityColors[a.k % 8],
    x = 59 + Math.sin(t * 7) * 4,
    w = Math.round(9 + a.size * 0.046);
  rect(x - w - 8, y - 6, 8, 12, col);
  rect(x - w - 3, y - 3, 6, 6, ink);
  rect(x - w, y - 6, w * 2, 12, ink);
  rect(x - w + 2, y - 5, w * 2 - 4, 10, col);
  rect(x - 6, y + 2, 13, 3, "#fff2c3");
  rect(x + 3, y - 4, 4, 4, "#ffffff");
  rect(x + 5, y - 3, 2, 2, ink);
  rect(x - 5, y - 8, 8, 3, col);
  if (a.win >= 1 || a.win <= 0) {
    angling = null;
    resume();
    if (a.win <= 0) return note(dual("ปลาหลุดไปแล้ว", "The fish slipped away"));
    p.fish = (p.fish || 0) + 1;
    let n = 1 + p.rod;
    p.inv[3] += n;
    catchSpecies(a.k);
    p.life["length" + a.k] = Math.max(a.size, ld("length" + a.k));
    xp(8 + a.rarity * 3);
    if (Math.random() < 0.12 + a.rarity * 0.05) p.inv[9]++;
    save();
    note(catalogName(5, a.k) + " · " + a.size + " cm　+" + n);
    beep(850);
  }
}
const bossLand = (dx, dy) => (dx - 53) ** 2 + (dy - 43) ** 2 <= 49;
function expandDistrict(plan, i) {
  let n = [4, 9, 17, 32][grade(i)],
    r = radiusFor(i) - (grade(i) ? 2 : 1);
  for (let ring = 0; ring < 3 && n; ring++) {
    let d = r - ring * 5,
      slots = Math.floor((2 * Math.PI * d) / 2.6);
    for (let j = 0; j < slots && n; j++) {
      let a = (j / slots + i * 0.127) * Math.PI * 2,
        x = Math.round(Math.cos(a) * d),
        y = Math.round(Math.sin(a) * d);
      if (
        Math.abs(x) < 4 ||
        Math.abs(y) < 5 ||
        plan.some(([u, v]) => Math.abs(u - x) < 5 && Math.abs(v - y) < 5) ||
        objects.some(
          (o) =>
            o.i === i &&
            dist(o, { x: center(i).x + x, y: center(i).y + y }) < 4,
        )
      )
        continue;
      plan.push([x, y, [5, 5, 8, 0, 6, 5, 7, 10, 5, 2, 1, 5, 3][(j + i) % 13]]);
      n--;
    }
  }
}
function districtTrim(o, x, y) {
  let col = dyes[(o.i + o.sub) % 12];
  for (const side of [-1, 1]) {
    let a = x + side * 32;
    box(a - 6, y - 6, 13, 7, ink);
    box(a - 5, y - 5, 11, 5, "#bc7656");
    for (let i = 0; i < 4; i++) {
      box(a - 5 + i * 3, y - 9 - (i % 2) * 2, 3, 5, "#418460");
      box(a - 5 + i * 3, y - 10 - (i % 2) * 2, 2, 2, col);
    }
  }
  if (grade(o.i) > 1) {
    let a = x - 40;
    box(a, y - 56, 2, 56, ink);
    for (let j = 0; j < 13; j++)
      box(a + j, y - 55 + Math.sin(j * 0.4 + t * 3) * 1.4, 1, 10, col);
    box(a, y - 58, 3, 4, "#ffdb80");
  }
}
let trackPoint, trackName;
function extraRoutes() {
  return (
    "<h3>" +
    dual("ตัวนำทาง", "Tracker") +
    "</h3>" +
    schoolLink() +
    btn(dual("ลานบอส", "Boss arena"), "guildPin(true)", false, 13) +
    btn(dual("เขาวงกต", "Maze"), "guildPin(false)", false, 24) +
    ["farm", "portal", "tunnel", "npc", "vista", "chest", "obelisk"]
      .map((s, i) => btn(tr(labels[s]), "followType(" + i + ")", false, 37))
      .join("") +
    campGuide()
  );
}
function followType(i) {
  const type = ["farm", "portal", "tunnel", "npc", "vista", "chest", "obelisk"][
      i
    ],
    a = objects
      .concat(tunnels)
      .filter((o) => o.type === type && active(o))
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
  if (!a) return note(dual("ไม่พบจุดนี้", "Unavailable"));
  p.pin = trackPoint = { x: a.x, y: a.y };
  trackName = placeTitle(a) || tr(labels[type]);
  resume();
}
function pinnedSlot() {
  try {
    let n = +localStorage.getItem("af.pin");
    return slots.includes(n) && load(n) ? n : 0;
  } catch {
    return 0;
  }
}
function toggleSlot(n) {
  try {
    localStorage.setItem("af.pin", pinnedSlot() === n ? "0" : String(n));
    slotScreen(n > 3 ? 1 : 0);
  } catch {
    note(dual("บันทึกไม่ได้", "Unable to save"));
  }
}
function googleEntry() {
  return (
    '<button class="googleChoice" onclick="googleAccount()"><b>G</b> ' +
    dual("เลือกบัญชี Google / ลงชื่อเข้าใช้", "Google · Select account / Sign in") +
    "</button>"
  );
}
function googleAccount() {
  if (window.Backpack?.chooseGoogle) return window.Backpack.chooseGoogle();
  googleChoice(false);
}
function googleChoice(ok) {
  page(
    "",
    "<h2>Google Drive</h2><p>" +
      (ok
        ? dual("เลือกบัญชี Android แล้ว", "Android account selected")
        : dual(
            "เลือกบัญชี Google ได้บน Android ที่รองรับ",
            "Account selection requires a supported Android device",
          )) +
      "</p><p>" +
      dual(
        "สำรองหรือเปิดไฟล์ด้วยตนเอง เลือก Drive และบัญชีที่ต้องการในหน้าต่างเลือกไฟล์ ไม่มีการซิงก์อัตโนมัติ",
        "Back up and load files manually. Choose Drive and the desired account in the file picker. No automatic sync.",
      ) +
      "</p>" +
      btn(dual("สำรองเซฟ", "Backups"), "backupMenu()", true, 33) +
      btn(dual("กลับ", "Back"), "titleScreen()"),
    true,
  );
}

// Decorative paving follows each shop's front door to a public street.
const paving = new Map();
function connectStreets() {
  paving.clear();
  for (const o of objects) {
    if (!["house", "shop", "venue"].includes(o.type) || !active(o)) continue;
    const a = center(o.i),
      x = o.x | 0,
      y = (o.y | 0) + 1,
      cx = a.x | 0,
      cy = a.y | 0;
    const add = (u, v, mask) => {
      if (Math.abs(u - cx) < 2 || Math.abs(v - cy) < 2) return;
      let id = v * N + u;
      paving.set(id, (paving.get(id) || 0) | mask);
    };
    if (Math.abs(cx - x) < Math.abs(cy - y))
      for (let u = x; u !== cx; u += Math.sign(cx - x)) add(u, y, 1);
    else for (let v = y; v !== cy; v += Math.sign(cy - y)) add(x, v, 2);
  }
}
function pavingArt(x, y, u, v, i) {
  let mask = paving.get(y * N + x);
  if (!mask) return;
  let col = grade(i) < 2 ? "#c59663" : i % 2 ? "#b29e98" : "#9b97a8";
  for (let r = 0; r < 4; r++)
    for (let j = 0; j < 4; j++)
      if ((mask & 1 && r > 0 && r < 3) || (mask & 2 && j > 0 && j < 3)) {
        let a = u + j * 8,
          b = v + r * 8;
        box(a, b, 8, 8, "#594b5266");
        box(a, b, 7, 7, col);
        box(a, b, 7, 1, "#ffefc47f");
        if ((x + y + r + j) % 4 === 0) box(a, b + 1, 7, 6, "#5d414a23");
      }
}
function serviceInfo(i) {
  return frontierWords(
    "สั่งอาหาร • นั่งกิน • จ่ายเงิน|เลือกอาวุธจากชั้น • ทดลอง|ลองชุดและซื้อเสื้อผ้า|เรียนวิชา • เปลี่ยนธาตุ • วิวัฒนาการ|ทำภารกิจประจำเมืองก่อนเข้า|บ้านพักคนในเมือง|ซื้อคู่หูและดูแลสัตว์|ยาและของฟื้นฟู|เสบียงและวัตถุดิบ|ขายทรัพยากร • ซื้อวัตถุดิบ|ขวาน • พลั่วขุด • เคียว",
    "Order food • sit • pay|Browse weapon racks|Try on and buy outfits|Lessons • elements • evolution|Complete the local quest first|Local residence|Adopt companions|Healing supplies|Food and ingredients|Sell resources • buy supplies|Axes • picks • sickles",
  )[i];
}
