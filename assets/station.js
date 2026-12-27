let frontHero,
  boot = true;
const slots = [1, 2, 3, 4, 5, 6];
function titleScreen() {
  if (party.role) disconnectParty();
  resetJourney();
  room = null;
  playing = false;
  look = null;
  fishStart = 0;
  $("hud").hidden = true;
  let last = 1;
  try {
    last = Number(localStorage.getItem("af.last"));
  } catch {}
  last = slots.includes(last) && load(last) ? last : slots.find((i) => load(i));
  frontHero = last ? load(last) : null;
  let open = slots.find((i) => !load(i));
  page(
    "",
    '<div class="brand"><div class="kicker">✦　THE SHATTERED BELL　✦</div><h1>AETHERFALL</h1><p>เศษเสียงแห่งระฆัง　·　0.0.6</p></div><div class="homeActions">' +
      (frontHero
        ? card(
            actor(frontHero),
            "เล่นต่อ · " + esc(frontHero.slotName || frontHero.name),
            "start(" + last + ")",
            true,
            zones[zone(frontHero.x, frontHero.y)] + " • Lv." + frontHero.level,
          )
        : "") +
      (open
        ? card(
            glyph(25),
            "เริ่มการเดินทาง",
            "create(" + open + ",0)",
            !last,
            "สร้างตัวละคร · ช่อง " + open,
          )
        : "") +
      '<div class="twins">' +
      btn("เลือกเซฟ", "slotScreen(0)", false, 34) +
      btn("เล่นกับเพื่อน", "onlineInfo()", false, 36) +
      btn("สำรองเซฟ", "backupMenu()", false, 33) +
      btn("ตั้งค่า", "videoPage()", false, 26) +
      "</div><small>เล่นคนเดียวได้แบบออฟไลน์</small></div>",
    true,
    "startScreen",
  );
  if (boot) {
    boot = false;
    $("splash").hidden = false;
    window.setTimeout?.(() => {
      $("splash").hidden = true;
    }, 2450);
  }
}
function onlineInfo() {
  page(
    "",
    "<h2>ชวนเพื่อนมาที่โลกของคุณ</h2><p>เลือกตัวละครแล้วเปิด กระเป๋า → ระบบ → ชวนเพื่อน</p><p>เจ้าบ้านเปิดห้อง ส่งรหัสให้เพื่อน จากนั้นเพื่อนใส่รหัสและเจ้าบ้านกดยอมรับ</p><small>เล่นคู่ผ่านอินเทอร์เน็ต • ความคืบหน้าในโลกที่ไปเยือนจะอยู่กับเจ้าบ้าน</small><br>" +
      btn("เลือกเซฟ", "slotScreen(0)", true) +
      btn("กลับ", "titleScreen()"),
    true,
  );
}
function slotScreen(second = slotPage) {
  slotPage = second;
  look = null;
  page(
    "",
    '<div class="brand"><h2>สมุดการเดินทาง</h2>' +
      btn(
        second ? "ช่อง 1 – 3" : "ช่อง 4 – 6",
        "slotScreen(" + (second ? 0 : 1) + ")",
        false,
        24,
      ) +
      btn("หน้าหลัก", "titleScreen()") +
      '</div><div class="slots">' +
      slots
        .slice(second * 3, second * 3 + 3)
        .map((n) => {
          let s = load(n),
            trash = deleted(n);
          return (
            '<div class="saveRow">' +
            card(
              s ? actor(s) : glyph(23),
              s ? esc(s.slotName || s.name) : "เริ่มการเดินทาง",
              s ? "start(" + n + ")" : "create(" + n + ",0)",
              false,
              "ช่อง " +
                n +
                (s
                  ? "　" +
                    zones[zone(s.x, s.y)] +
                    " · Lv." +
                    s.level +
                    " · วันที่ " +
                    s.day
                  : "　สร้างตัวละคร"),
            ) +
            (s
              ? btn("จัดการ", "slotTools(" + n + ")", false, -1)
              : trash
                ? btn("กู้คืน", "restoreSlot(" + n + ")", false, -1)
                : "") +
            "</div>"
          );
        })
        .join("") +
      "</div>",
    true,
    "saves",
  );
}
function slotTools(n, ask = false) {
  let s = load(n);
  if (!s) return slotScreen();
  page(
    "",
    "<h2>ช่อง " +
      n +
      " · " +
      esc(s.name) +
      "</h2>" +
      actor(s) +
      "<p>" +
      (ask
        ? "ย้ายเซฟนี้ไปถังขยะหรือไม่? กู้ได้ภายใน 7 วัน ถ้าใช้ช่องนี้แล้วลบอีก เซฟในถังขยะจะถูกแทนที่"
        : "ชื่อเซฟจะแยกจากชื่อตัวละคร") +
      "</p>" +
      (ask
        ? btn("ยืนยันลบเซฟ", "eraseSlot(" + n + ")", true, 33)
        : '<input id="slotName" class="paper" maxlength="24" aria-label="ชื่อเซฟ">' +
          btn("บันทึกชื่อ", "renameSlot(" + n + ")", true, 34) +
          btn("คัดลอกไปช่องว่าง", "copySlot(" + n + ")", false, 36) +
          btn("ลบเซฟ", "slotTools(" + n + ",true)", false, 33)) +
      btn("กลับ", "slotScreen()"),
    true,
  );
  if (!ask) $("slotName").value = s.slotName || s.name;
}
function storeSlot(n, s) {
  try {
    localStorage.setItem(key + n, JSON.stringify({ ...s, slot: n }));
    return true;
  } catch {
    note("พื้นที่จัดเก็บไม่พอ");
    return false;
  }
}
function renameSlot(n) {
  let s = load(n);
  s.slotName = $("slotName").value.trim().slice(0, 24) || s.name;
  if (storeSlot(n, s)) slotScreen();
}
function copySlot(n) {
  let id = slots.find((i) => !load(i));
  if (!id) return note("ใช้ครบหกช่องแล้ว");
  let s = load(n);
  s.slotName = (s.slotName || s.name).slice(0, 16) + " · สำเนา";
  if (storeSlot(id, s)) slotScreen(id > 3 ? 1 : 0);
}
function deleted(n) {
  try {
    let d = JSON.parse(localStorage.getItem("af.trash" + n));
    if (d?.until > Date.now()) return d.data;
    if (d) localStorage.removeItem("af.trash" + n);
  } catch {}
  return null;
}
function eraseSlot(n) {
  let s = load(n);
  if (!s) return;
  try {
    localStorage.setItem(
      "af.trash" + n,
      JSON.stringify({ until: Date.now() + 604800000, data: s }),
    );
    localStorage.removeItem(key + n);
    slotScreen();
  } catch {
    note("ย้ายไปถังขยะไม่ได้");
  }
}
function restoreSlot(n) {
  let s = deleted(n);
  if (s && !load(n) && storeSlot(n, s)) {
    localStorage.removeItem("af.trash" + n);
    slotScreen();
  }
}
function backupMenu() {
  page(
    "",
    '<h2>สำรองการเดินทาง</h2><p>เลือกช่องเพื่อส่งออกไฟล์ให้ Android จัดเก็บ เลือก Google Drive ได้เมื่อมีในตัวเลือกไฟล์</p><small>สำรองด้วยตัวเองทุกครั้งที่ต้องการเก็บความคืบหน้า • นำเข้าไปยังช่องว่างเท่านั้น</small><div class="tiles">' +
      slots
        .filter((n) => load(n))
        .map((n) =>
          card(
            actor(load(n)),
            "ช่อง " + n,
            "exportSlot(" + n + ")",
            false,
            esc(load(n).slotName || load(n).name),
          ),
        )
        .join("") +
      "</div>" +
      btn("นำเข้าเซฟ", "importSlot()", true, 33) +
      btn("กลับ", "titleScreen()"),
    true,
  );
}
function exportSlot(n) {
  let data = JSON.stringify(load(n));
  if (window.Backpack) return window.Backpack.write(data);
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  a.download = "Aetherfall-" + n + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function importSlot() {
  if (!slots.some((i) => !load(i))) return note("ต้องมีช่องว่างก่อน");
  if (window.Backpack) return window.Backpack.read();
  let el = document.createElement("input");
  el.type = "file";
  el.accept = ".json";
  el.onchange = async () => {
    let f = el.files[0];
    if (!f) return;
    if (f.size > 1500000) return note("ไฟล์ใหญ่เกินไป");
    try {
      importText(await f.text());
    } catch {
      note("อ่านไฟล์นี้ไม่ได้");
    }
  };
  el.click();
}
// Validate before migration or writing to an empty slot. Names are plain text.
function readBackup(data) {
  const check = (ok) => {
    if (!ok) throw new Error("Invalid save");
  };
  check(typeof data === "string" && data.length <= 1500000);
  const s = JSON.parse(data, (k, v) => {
    check(
      !["__proto__", "prototype", "constructor"].includes(k) &&
        /^[a-zA-Z0-9_.-]*$/.test(k),
    );
    if (typeof v === "string")
      check(["name", "slotName"].includes(k) && v.length <= 80);
    if (typeof v === "number")
      check(Number.isFinite(v) && Math.abs(v) <= Number.MAX_SAFE_INTEGER);
    return v;
  });
  const int = (n, max, min = 0) => Number.isInteger(n) && n >= min && n <= max;
  const width = s.version === 4 ? 800 : N;
  const point = (o) =>
    o && [o.x, o.y].every((v) => Number.isFinite(v) && v >= 0 && v < width);
  check(
    [4, 5].includes(s.version) &&
      point(s) &&
      typeof s.name === "string" &&
      (s.slotName == null || typeof s.slotName === "string"),
  );
  if (s.pin != null) check(point(s.pin));
  for (const [k, v] of Object.entries(fresh(1, 0, 0))) {
    if (typeof v === "number") check(Number.isFinite(s[k]));
    if (Array.isArray(v)) check(Array.isArray(s[k]));
  }
  for (const [k, max] of Object.entries({
    job: 2,
    hair: 3,
    cut: 3,
    skin: 2,
    outfit: 5,
    weapon: 4,
    weather: 2,
    route: 7,
    cast: 3,
  }))
    if (k in s) check(int(s[k], max));
  check(
    s.level >= 1 &&
      s.day >= 1 &&
      s.hot.length === 4 &&
      s.hot.every((n) => n === null || [0, 1, 2, 3, 4, 7, 8].includes(n)) &&
      s.skill.length === 3 &&
      s.inv.length > 0,
  );
  for (const [k, max] of Object.entries({
    vis: 35,
    book: 35,
    boss: 35,
    cleared: 35,
    gates: 35,
    relics: 35,
    unlocked: 4,
    nodes: 44,
    tales: 19,
    camps: width * width - 1,
    views: width * width - 1,
    inv: Number.MAX_SAFE_INTEGER,
    chest: Number.MAX_SAFE_INTEGER,
    skill: Number.MAX_SAFE_INTEGER,
  })) {
    if (k in s) check(Array.isArray(s[k]) && s[k].every((n) => int(n, max)));
  }
  for (const k of [
    "build",
    "quests",
    "friend",
    "crops",
    "loot",
    "jobs",
    "chart",
  ]) {
    if (["jobs", "chart"].includes(k) && !(k in s)) continue;
    check(
      s[k] &&
        typeof s[k] === "object" &&
        !Array.isArray(s[k]) &&
        Object.entries(s[k]).every(
          ([id, v]) =>
            int(+id, width * width - 1) &&
            Number.isFinite(v) &&
            (k !== "build" || int(v, 8, 1)),
        ),
    );
  }
  if ("plots" in s)
    check(
      Array.isArray(s.plots) &&
        s.plots.every(
          (o) =>
            point(o) &&
            int(o.w, 32, 1) &&
            int(o.h, 32, 1) &&
            (!o.home || int(o.home, width * width)),
        ),
    );
  if ("pets" in s) {
    check(
      Array.isArray(s.pets) &&
        s.pets.length <= species.length &&
        s.pets.every(
          (a) =>
            a &&
            int(a.kind, species.length - 1) &&
            typeof a.name === "string" &&
            int(a.bond, 10),
        ),
    );
    check(
      int(s.buddy, s.pets.length - 1, -1) &&
        (!s.riding || mounts.includes(s.pets[s.buddy]?.kind)),
    );
  }
  return prepare(expandSave(s));
}
function importText(data) {
  if (playing) return;
  try {
    const n = slots.find((i) => !load(i));
    if (!n) return note("ต้องมีช่องว่างก่อน");
    const s = readBackup(data);
    if (storeSlot(n, s)) {
      slotScreen(n > 3 ? 1 : 0);
      note("นำเข้าแล้ว • ช่อง " + n);
    }
  } catch {
    note("อ่านเซฟไม่ได้ • เลือกไฟล์ Aetherfall ที่ถูกต้อง");
  }
}
function titleArt() {
  skyline();
  trainSky(5, false);
  cloudCastle(W * 0.58, H * 0.46 + Math.sin(t) * 3, Math.min(1.2, W / 280), 4);
  railway();
  if (frontHero) {
    let x = W * 0.86,
      y = H * 0.94;
    box(x - 38, y, 76, 12, "#26223c");
    if ($("actors").naturalWidth)
      c.drawImage(
        $("actors"),
        headCol(frontHero) * 32,
        (frontHero.outfit || 0) * 240,
        32,
        40,
        x - 16,
        y - 37,
        32,
        40,
      );
    let a = frontHero.pets?.[frontHero.buddy];
    if (a) spritePet(a.kind, x - 27, y, false);
  }
}
// The lakeside is seen from the last train, scenic stops, and the title screen.
function cloudCastle(x, y, scale, theme) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(scale, scale);
  let roof = ["#91375c", "#31738c", "#7a4984"][theme % 3],
    light = ["#ff8a67", "#8ce5de", "#ff9add"][theme % 3];
  // The stone under the castle breaks into hanging ridges and falls.
  for (let j = 0; j < 44; j += 2) {
    let u = j - 22,
      depth =
        5 + Math.floor((1 - Math.abs(u) / 22) * (9 + rand(j, theme) * 14));
    box(u, 0, 2, depth, "#271f48");
    box(u, 0, 1, depth * 0.74, "#504470");
  }
  for (let j of [-17, 10]) {
    for (let d = 0; d < 34; d++)
      box(j, d, 2, d % 3 ? 1 : 2, "rgba(145,233,255," + (0.75 - d / 48) + ")");
    box(j, Math.floor(t * 15 + j + 40) % 26, 1, 6, "#dcffff");
  }
  box(-23, -3, 46, 4, "#29606e");
  box(-21, -4, 42, 2, "#72ae95");
  for (let [u, v, w] of [
    [-14, 14, 6],
    [12, 21, 5],
    [-5, 32, 9],
    [4, 17, 10],
    [-8, 10, 8],
  ]) {
    box(u - w / 2, -v, w, v - 3, "#46375f");
    box(u - w / 2 + 1, -v, Math.ceil(w * 0.55), v - 3, "#d49b85");
    box(u - w / 2 + 1, -v, 2, v - 3, "#ffe7af");
    for (let j = 0; j <= w + 3; j++) {
      box(u - j * 0.54, -v - w - 3 + j, 1 + j, 1, roof);
      box(u - j * 0.54, -v - w - 3 + j, 1 + j * 0.23, 1, light);
    }
    for (let j = 3; j < v - 4; j += 6) box(u, -v + j, 2, 3, "#ffe680");
    box(u, -v - w - 9, 1, 7, ink);
    box(u + 1, -v - w - 9, 5, 3, "#ed7376");
    box(u + 6, -v - w - 9 + Math.round(Math.sin(t * 3)), 2, 2, "#ffd36f");
  }
  for (let j = -3; j <= 3; j++) {
    let u = j * 5,
      v = -3 - rand(j, theme) * 4;
    box(u, v, 4, 4, "#243557");
    box(u + 1, v - 2, 4, 3, j % 2 ? "#5eaa90" : "#925b98");
  }
  c.restore();
}
function trainSky(theme, night) {
  let x = W * 0.78,
    y = H * 0.32;
  if (night) {
    box(0, 0, W, H, "#0d1149b5");
    oval(x, y, H * 0.095, H * 0.095, "#ffecbb");
    glow(x, y, H * 0.25, "#fff2c672");
  }
  for (let j = 0; j < (night ? 105 : 45); j++) {
    let a = rand(j, theme + 21) * W,
      b = rand(j, 9) * H * 0.48,
      d = Math.sin(j * 3 + t * 2);
    box(a, b, 1, 1, "#fff6dd");
    if (d > 0.76) {
      box(a - 1, b, 3, 1, "#fffacc");
      box(a, b - 1, 1, 3, "#fffacc");
    }
  }
  for (let j = 0; j < 12; j++) {
    let a = ((rand(j, 16) * (W + 140) + t * (1 + (j % 4))) % (W + 140)) - 70,
      b = H * (0.24 + rand(j, 3) * 0.28);
    for (let k = 0; k < 6; k++)
      box(
        a + k * 5,
        b - rand(j, k) * 4,
        6 + rand(k, j) * 24,
        1 + Math.floor(rand(k, 2) * 3),
        night ? "#998cf02b" : "#ffeaae4d",
      );
  }
  for (let j = 0; j < 100; j++) {
    let u = rand(j, 8) * W,
      v = H * (0.68 + rand(j, 41) * 0.05);
    box(u, v, 2, 1, j % 2 ? "#fec77b" : "#ff9494");
    if (j % 7 === 0) glow(u, v, 6, "#ff986684");
  }
  for (let j = 0; j < 45; j++) {
    let u = rand(j, 8) * W,
      v = H * (0.76 + rand(j, 41) * 0.2);
    box(u + Math.sin(t + j) * 3, v, 3 + (j % 5), 1, "#eebd8d90");
  }
  let star = t % 11;
  if (star < 1.45) {
    for (let n = 0; n < 25; n++)
      box(
        W * 0.68 - 92 * star + 2 * n,
        H * 0.09 + 48 * star - n,
        2,
        1,
        "rgba(254,255,229," + (1 - n / 25) * (1 - star / 1.45) + ")",
      );
  }
}
function railway() {
  let y = Math.floor(H * 0.76);
  box(0, y, W, 5, "#1b1b38");
  box(0, y, W, 1, "#dd977e");
  for (let j = 0; j < W; j += 39) {
    box(j, y + 3, 6, H, "#242440");
    for (let v = 0; v < 8; v++)
      box(j - 9 + v, y + 5 + v, 24 - 2 * v, 1, "#242440");
    box(j + 1, y + 9, 1, H, "#41325b");
  }
  for (let i = 0; i < 6; i++) {
    let x = Math.floor((t * 32 + W * 0.64) % (W + 380)) - i * 49;
    box(x, y - 17, 47, 15, "#352242");
    box(x + 1, y - 18, 44, 2, "#ffc988");
    box(x + 1, y - 5, 46, 2, "#dc6264");
    for (let j = 0; j < 6; j++) {
      box(x + 3 + 7 * j, y - 14, 5, 6, j % 2 ? "#fbbe76" : "#fff4b3");
      if ((i + j) % 3 === 1) {
        box(x + 5 + 7 * j, y - 12, 2, 3, "#945460");
        box(x + 4 + 7 * j, y - 10, 4, 2, "#945460");
      }
    }
    for (let j of [5, 34]) box(x + j, y - 2, 8, 3, ink);
    if (!i) {
      box(x + 42, y - 12, 7, 9, "#854958");
      glow(x + 46, y - 7, 20, "#fff4b3ad");
      box(x + 46, y - 9, 3, 4, "#fffad1");
      box(x + 28, y - 23, 4, 6, ink);
      for (let j = 0; j < 9; j++) {
        let f = (t * 1.3 + j / 9) % 1;
        oval(
          x + 30 - f * 46,
          y - 23 - f * 17,
          2 + f * 6,
          2 + f * 3,
          "rgba(246,218,205," + 0.6 * (1 - f) + ")",
        );
      }
    }
  }
}
function panorama() {
  let i = z(),
    theme = (i + Math.floor(vista.x) + Math.floor(vista.y) * 2) % 6,
    night = p.time >= 18 || p.time < 6,
    x = Math.floor(W * 0.51),
    y = Math.floor(H * 0.84);
  skyline();
  box(0, 0, W, H, palettes[i][1] + "2c");
  trainSky(i, night);
  if (theme % 3 !== 1) {
    cloudCastle(
      W * 0.35,
      H * 0.46 + Math.sin(t) * 2,
      Math.min(1.45, W / 260),
      i,
    );
    cloudCastle(W * 0.57, H * 0.32 + Math.cos(t) * 3, 0.58, i + 1);
  }
  if (theme === 1 || theme === 4) {
    for (let j = 0; j < 6; j++) {
      let u = W * (0.25 + 0.1 * j),
        v = H * 0.73;
      for (let k = 0; k < 4 + (j % 3); k++) {
        box(u - 7, v - k * 10 - 12, 14, 11, "#472c57");
        box(u - 4, v - k * 10 - 9, 3, 4, "#ffcd6d");
        box(u + 2, v - k * 10 - 9, 3, 4, "#ff9770");
        for (let l = 0; l < 5; l++)
          box(
            u - 4 - 2 * l,
            v - k * 10 - 17 + l,
            8 + l * 4,
            1,
            l === 4 ? "#de7860" : "#372848",
          );
      }
    }
  }
  if (theme % 2 === 0) railway();
  if (theme === 3 || theme === 5) {
    for (let j = 0; j < 26; j++) {
      let u = rand(j, 77) * W,
        v = H * 0.81 - ((rand(j, 19) * H + t * 5) % (H * 0.8));
      glow(u, v, 11, "#ff8f42b5");
      box(u - 2, v - 4, 5, 7, "#ff935d");
      box(u - 1, v - 2, 3, 4, "#ffeca1");
      box(u - 2, v + 3, 5, 1, "#5f365b");
    }
  }
  for (let j = -8; j <= 8; j++) {
    let u = x + j * 18;
    box(u - 9, y, 18, H, "#281e37");
    box(u - 8, y + 3, 16, 9, "#663444");
    box(u - 9, y, 18, 3, "#dc8961");
    box(u - 7, y + 3, 14, 1, "#ab5160");
    box(u - 8, y + 12, 17, 2, "#462439");
    if (!(j % 3)) {
      box(u - 6, y + 14, 12, H, "#241f39");
      box(u - 5, y + 14, 2, H, "#4a3350");
    }
  }
  for (let d of [-1, 1]) {
    let u = x + d * 79;
    box(u - 3, y - 48, 6, 50, "#211937");
    box(u - 1, y - 48, 2, 47, "#b96a55");
    box(u - 13, y - 49, 26, 4, "#3b2242");
    box(u - 9, y - 52, 18, 3, "#db735e");
    for (let k = 0; k < 4; k++) {
      let a = u + d * (k + 1) * 17;
      box(a - 5, y - 25, 10, 26, "#2b1d39");
      box(a - 5, y - 25, 10, 3, "#bd6254");
    }
    box(u - 9, y - 41, 18, 4, "#271832");
    box(u - 7, y - 37, 14, 15, "#ff7854");
    box(u - 4, y - 36, 8, 13, "#ffdd80");
    box(u - 9, y - 22, 18, 3, "#321938");
    glow(u, y - 30, 32, "#ff94268c");
  }
  park("vista", x, y);
  let a = p.pets[p.buddy];
  if (a) spritePet(a.kind, x - 32, y, false);
  c.save();
  c.translate(x, y - 7);
  if ($("actors").naturalWidth || $("actors").width)
    c.drawImage(
      $("actors"),
      headCol(p) * 32,
      (p.outfit * 6 + 3) * 40,
      32,
      37,
      -16,
      -33,
      32,
      34,
    );
  c.restore();
  if (party.friend) friendArt(party.friend, x + 39, y);
  for (let j = 0; j < 32; j++) {
    let u = rand(j, i) * W,
      v = H * (0.61 + rand(i, j) * 0.35) + Math.sin(t + j) * 9;
    glow(u, v, 6, "#fff871aa");
    box(u, v, 1, 2, "#fffada");
  }
}
function windForm(a, x, y) {
  const col = ["#ffd06c", "#d797ff", "#8affbb"][a];
  glow(x, y, 49, col + "88");
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (a === 0) {
    // Crane with layered flight feathers, a curved neck and trailing legs.
    for (let d of [-1, 1]) {
      for (let j = 0; j < 12; j++) {
        let u = j / 11,
          h = 13 + u * 15 + Math.sin(t * 10) * 10;
        for (let k = 1; k < h; k++) {
          let v = k / h;
          box(
            6 - j - v * (12 + u * 5),
            d * k,
            3,
            2,
            v > 0.77 ? "#ffa852" : j % 3 ? "#ffe892" : "#fffbd8",
          );
        }
      }
      box(-24, d * 2, 22, 1, col);
    }
    oval(0, 0, 15, 5, "#fffbe8");
    for (let j = 0; j < 14; j++) box(8 + j, -j * 0.55, 3, 3, "#fffce1");
    box(20, -10, 7, 6, "#fffee1");
    box(21, -11, 5, 2, "#f47252");
    box(27, -8, 8, 2, col);
    box(24, -9, 1, 1, ink);
  } else if (a === 1) {
    for (let d of [-1, 1]) {
      let q = 0.74 + 0.23 * Math.sin(t * 13);
      for (let j = 0; j < 29; j++) {
        let w = 1 + Math.round(Math.sin((Math.PI * j) / 29) * 12),
          b = 1 + Math.round(Math.sin((Math.PI * j) / 26) * 8);
        box(2 + j * 0.43 - w, d * j * q * 1.3, w * 2, 2, "#e3a1ff");
        if (w > 4)
          box(
            2 + j * 0.43 - w + 2,
            d * j * q * 1.3,
            w * 2 - 4,
            2,
            j % 7 ? "#9255e3" : "#e2baff",
          );
        if (j < 26)
          box(
            -5 - j * 0.52 - b,
            d * j * q,
            b * 2,
            2,
            j % 6 ? "#bd8dfb" : "#eadfff",
          );
      }
      oval(12, d * 20 * q, 4, 4, "#ffe0ff");
      oval(12, d * 20 * q, 2, 2, "#68d9ff");
      oval(-14, d * 13 * q, 2, 2, "#fff4af");
      for (let j = 0; j < 10; j++) box(5 + j, j * d * 0.8, 2, 1, "#ffeac1");
    }
    oval(0, 0, 10, 3, "#6f388d");
    box(-8, -1, 16, 2, "#ffefae");
  } else {
    for (let j = -25; j <= 25; j++) {
      let h = Math.floor(Math.sin(((25 + j) * Math.PI) / 50) * 13);
      box(j, -h - j * 0.34, 1, h, col);
      box(j, -j * 0.34, 1, h, "#319b76");
      box(j, -j * 0.34, 1, 2, "#e3ffa8");
      if (j % 7 === 0)
        for (let d of [-1, 1])
          for (let k = 0; k < h; k++)
            box(j + k * 0.52, -j * 0.34 + k * d, 1, 1, "#d9f99d");
    }
    for (let j = 1; j <= 10; j++) box(-24 - j, 8 + j * 0.45, 2, 2, "#e6b479");
  }
  c.restore();
}
function travelArt() {
  let u = clamp((t - voyage.at) / (softFlash ? 0.65 : 1.75), 0, 1);
  if (u >= 1) return endFlight();
  let a = p.job,
    col = ["#ffce61", "#bd9eff", "#6bfac4"][a],
    x = W * (0.1 + u * 0.8),
    y = H * (0.61 - 0.28 * Math.sin(u * 3.14));
  skyline();
  box(0, 0, W, H, "#0e14487d");
  for (let i = 0; i < (quality === 0 ? 16 : 52); i++) {
    let v = (rand(i, 3) + u * 2) % 1;
    box(W * (1 - v), rand(i, 5) * H, 5 + rand(i, 1) * 38, 1, "#fff3dc6b");
  }
  for (let j = 1; j < 48; j++) {
    let v = u - j * 0.007;
    for (let d of [-1, 1])
      box(
        W * (0.1 + v * 0.8),
        H * (0.61 - 0.28 * Math.sin(v * 3.14)) +
          Math.sin(j * 0.27 + 14 * t) * j * 0.22 * d,
        2,
        2,
        d === 1 ? col : "#fff8de",
      );
  }
  windForm(a, x, y);
}
function restView(o) {
  if (!p.views.includes(o.id)) {
    p.views.push(o.id);
    xp(10 * (1 + learn(33)));
    save();
  }
  vista = o;
  resetInput();
  paused = true;
  $("hud").hidden = $("shade").hidden = true;
  $("returnView").hidden = false;
  $("returnView").textContent = "ลุกขึ้น";
  $("journeyLabel").textContent =
    zones[z()] +
    "　✦　" +
    (p.time >= 18 || p.time < 6 ? "ใต้ดาวดวงเดียวกัน" : "พักสักครู่");
  $("journeyLabel").hidden = false;
  panorama();
}
function endView() {
  vista = null;
  $("returnView").hidden = $("journeyLabel").hidden = true;
  resume();
}
