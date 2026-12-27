// Pixel atlas coordinates are shared between menu cards and the overworld.
const hairNames = ["ทอง", "เงิน", "แดง", "ดำ"],
  cutNames = ["ปลายพริ้ว", "หน้าม้า", "มวยคู่", "รวบสูง"],
  skinNames = ["พีช", "น้ำผึ้ง", "โกโก้"],
  outfits = ["ลมแดง", "ใบชา", "ราตรี", "ช่างฝัน", "อัศวินนภา", "ซากุระ"],
  jobs = ["นักดาบ", "จอมเวท", "ชาวไร่"];
const jobTips = [
  "อาวุธแรงขึ้น 5 หน่วยเมื่อปลดล็อก",
  "เวทโจมตีรุนแรงขึ้น",
  "เก็บข้าวได้สองเท่า",
];
let look = null,
  facingNorth = false,
  slotPage = 0,
  quality = 1,
  zoom = 1,
  softFlash = false;
try {
  let config = JSON.parse(localStorage.getItem("af.video") || "{}");
  if ([0, 1, 2].includes(config.quality)) quality = config.quality;
  if ([0.85, 1, 1.15].includes(config.zoom)) zoom = config.zoom;
  softFlash = !!config.softFlash;
} catch {}
function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
function glyph(i) {
  return i < 0
    ? ""
    : `<i aria-hidden="true" class="glyph" style="background-position:${((i % 10) / 9) * 100}% ${(Math.floor(i / 10) / 6) * 100}%"></i>`;
}
const headCol = (o) => o.hair + 4 * (o.cut || 0) + 16 * (o.skin || 0);
function actor(o, cls = "") {
  return `<i aria-hidden="true" class="actor ${cls}" style="background-position:${(headCol(o) / 47) * 100}% ${(((o.outfit || 0) * 6) / 35) * 100}%"></i>`;
}
function npcLook(i) {
  return {
    hair: i % 4,
    cut: (i + Math.floor(i / 4)) % 4,
    skin: Math.floor(i / 3) % 3,
    outfit: (i + 2) % 6,
  };
}
function person(x, y, h, coat, walk = false) {
  const self = coat === "#df3e3a" || coat === "#68ffff",
    who = self ? p : npcLook(h),
    sheet = $("actors"),
    pose =
      (self && facingNorth ? 3 : 0) +
      (walk ? [0, 1, 0, 2][Math.floor(t * 9) % 4] : 0);
  if (!sheet.naturalWidth && !sheet.width) return;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (self && face < 0) c.scale(-1, 1);
  c.drawImage(
    sheet,
    headCol(who) * 32,
    (who.outfit * 6 + pose) * 40,
    32,
    40,
    -16,
    -37,
    32,
    40,
  );
  c.restore();
}
function worldIcon(i, x, y, size = 18) {
  const sheet = $("glyphs");
  if (sheet.naturalWidth || sheet.width)
    c.drawImage(
      sheet,
      (i % 10) * 24,
      Math.floor(i / 10) * 24,
      24,
      24,
      Math.round(x - size / 2),
      Math.round(y - size / 2),
      size,
      size,
    );
}
const actionIcons = [
  [/save|บันทึก/, 34],
  [/สมุนไพร/, 2],
  [/farm|ไร่|ข้าว/, 4],
  [/fish|ปลา|เบ็ด/, 22],
  [/plot|ที่ดิน|land|pin|แผนที่|วาร์ป/, 37],
  [/home|house|บ้าน|กระท่อม|carpenter/, 32],
  [/trade|ขาย|เหรียญ|ซื้อ/, 35],
  [/จดหมาย|event/, 36],
  [/ของ|chest|หีบ|รางวัล/, 33],
  [/ให้|แต่งงาน|ฟื้น|นอน/, 28],
  [/armory|ดาบ|อาวุธ|โจมตี/, 13],
  [/เวท|spell/, 29],
  [/กระเป๋า|menu/, 18],
  [/craft|build|สร้าง|ช่าง|รื้อ/, 15],
  [/ตั้ง|ปุ่ม|ปรับ|setup|ลาก|เลือก|รูปแบบ|เล็ง/, 26],
  [/เดินทาง|เดิน|หลบ|ผ่าน|กลับ/, 30],
  [/เควส|รับงาน|อ่าน/, 19],
  [/skill|ดาว|ศิลา/, 25],
  [/ระฆัง|เสียง/, 39],
];
function badge(s, fn) {
  if (fn.startsWith("stepMaze")) return -1;
  return actionIcons.find(([test]) => test.test(s + " " + fn))?.[1] ?? 24;
}
function card(preview, name, fn, selected = false, sub = "", disabled = false) {
  return `<button class="card ${selected ? "chosen" : ""}" aria-pressed="${selected}" onclick="${fn}" ${disabled ? "disabled" : ""}>${preview}<span>${name}${sub ? "<small>" + sub + "</small>" : ""}</span></button>`;
}
function titleScreen(second = slotPage) {
  slotPage = second;
  room = null;
  playing = false;
  look = null;
  $("hud").hidden = true;
  page(
    "",
    `<div class="brand"><div class="kicker">✦　THE SHATTERED BELL　✦</div><h1>AETHERFALL</h1><p>เศษเสียงแห่งระฆัง　·　0.0.5</p>${btn(second ? "ช่อง 1 – 3" : "ช่อง 4 – 6", "titleScreen(" + (second ? 0 : 1) + ")", false, 24)}</div><div class="slots">${(second
      ? [4, 5, 6]
      : [1, 2, 3]
    )
      .map((n) => {
        let s = load(n);
        return card(
          s ? actor(s) : glyph([23, 36, 39][(n - 1) % 3]),
          s ? esc(s.name || "ฮารุ") : "เริ่มการเดินทาง",
          s ? "start(" + n + ")" : "create(" + n + ",0)",
          false,
          "ช่อง " +
            n +
            (s
              ? "　" + zones[zone(s.x, s.y)] + " · Lv." + s.level
              : "　สร้างตัวละคร"),
        );
      })
      .join("")}</div>`,
    true,
    "saves",
  );
}
function create(n, h) {
  look = { slot: n, hair: h, skin: 0, cut: 0, outfit: 0, job: 0, name: "" };
  atelier(false);
}
function wardrobe() {
  look = { ...p };
  atelier(true);
}
function ownsLook(i) {
  return (
    i < 4 ||
    (i === 4 && p.route === journey.length) ||
    (i === 5 && p.orders >= 3)
  );
}
function chooseLook(key, value, edit) {
  if (key === "outfit" && value >= 4 && (!edit || !ownsLook(value))) return;
  const scroll = $("panel").scrollTop,
    old = $("options").scrollTop;
  look.name = $("heroName").value;
  look[key] = value;
  atelier(edit);
  $("panel").scrollTop = scroll;
  $("options").scrollTop = old;
}
function confirmLook(edit) {
  let o = look;
  if (!o) return;
  let name = $("heroName").value.trim() || "ฮารุ";
  if (edit) {
    Object.assign(p, {
      name,
      hair: o.hair,
      cut: o.cut,
      skin: o.skin,
      outfit: o.outfit,
    });
    look = null;
    save();
    menu(1);
  } else start(o.slot, o.hair, o.job);
}
function stage(o) {
  return `<div class="stage">${actor(o, "model")}<div class="caption">${outfits[o.outfit]}　·　${jobs[o.job]}</div></div>`;
}
function atelier(edit) {
  const o = look;
  function choices(title, key, list) {
    return `<h3>${title}</h3><div class="picks size${list.length}">${list
      .map((name, i) => {
        let locked = key === "outfit" && i >= 4 && (!edit || !ownsLook(i));
        return card(
          key === "job" ? glyph([13, 29, 4][i]) : actor({ ...o, [key]: i }),
          name,
          `chooseLook('${key}',${i},${edit})`,
          o[key] === i,
          locked ? (i === 4 ? "รถด่วน 7 ตอน" : "ครัวรถไฟ 3 วัน") : "",
          locked,
        );
      })
      .join("")}</div>`;
  }
  page(
    "",
    `<div class="studio"><aside>${stage(o)}<input id="heroName" maxlength="18" aria-label="ชื่อตัวละคร" placeholder="ชื่อตัวละคร • ฮารุ" autocomplete="off"></aside><section id="options"><div class="kicker">${edit ? "WARDROBE　/　ห้องแต่งตัว" : "NEW JOURNEY　/　ช่อง " + o.slot}</div>${choices("ทรงผม", "cut", cutNames) + choices("สีผม", "hair", hairNames) + choices("สีผิว", "skin", skinNames) + choices("ชุดเดินทาง", "outfit", edit ? outfits : outfits.slice(0, 4))}${edit ? "" : choices("พรสวรรค์", "job", jobs) + '<p class="talent">' + jobTips[o.job] + " • เริ่มด้วยมือเปล่า</p>"}</section></div><footer>${btn("กลับ", edit ? "look=null;menu(1)" : "titleScreen()", false, 30)}${btn(edit ? "บันทึกชุด" : "เริ่มการเดินทาง", "confirmLook(" + edit + ")", true, edit ? 34 : 25)}</footer>`,
    true,
    "atelier",
  );
  $("heroName").value = o.name;
}
function stat(label, value, max, cls) {
  return `<div class="stat ${cls}"><small>${label}</small> ${Math.floor(value)} / ${max}<div><i style="width:${(100 * value) / max}%"></i></div></div>`;
}
const itemHelp = [
  "ใช้สร้างที่พัก เบ็ดและอาวุธ",
  "ตีอาวุธและเกราะที่โต๊ะช่าง",
  "นำไปปรุงยา หรือมอบให้ชาวเมือง",
  "ทำปลาย่างที่โต๊ะช่าง",
  "ทำข้าวห่อหรือส่งให้ชาวเมือง",
  "ยืนใกล้แปลงแล้วแตะทำไร่",
  "แลกอาวุธใหม่ที่คลังอาวุธ",
  "ฟื้น HP 55",
  "ฟื้น HP 90 และ MP เต็ม",
  "สมบัติจากท่าน้ำ ขายได้ราคาดี",
  "ย่างสเต๊กที่โต๊ะช่าง",
  "เย็บเกราะหนังหรือสร้างกระท่อม",
  "ทำเกราะหนังหรือผลึกอสูร",
];
function menu(tab = 0, filter = 0, chosen = -1) {
  const nav = ["สัมภาระ", "ตัวละคร", "ผจญภัย", "ระบบ"]
    .map((a, i) =>
      card(glyph([18, 20, 37, 26][i]), a, "menu(" + i + ")", tab === i),
    )
    .join("");
  const stats = `<div class="vitals">${stat("HP", p.hp, maxhp(), "life") + stat("MP", p.mp, maxmp(), "mana") + stat("XP", p.xp, p.level * 45, "xp")}</div>`;
  const tiles = (arr) =>
    '<div class="tiles">' +
    arr
      .map(([icon, title, action, sub]) =>
        card(glyph(icon), title, action, false, sub),
      )
      .join("") +
    "</div>";
  let body = "";
  if (tab === 0) {
    let ids = items
      .map((_, i) => i)
      .filter(
        (i) =>
          p.inv[i] && (filter === 0 || ([7, 8].includes(i) ? 2 : 1) === filter),
      );
    let current = ids.includes(chosen) ? chosen : ids[0];
    body = `<div class="filters">${["ทั้งหมด", "วัตถุดิบ", "ของใช้"].map((a, i) => btn(a, "menu(0," + i + ")", i === filter, -1)).join("")}</div><div class="pack">${Array.from(
      { length: Math.max(12, ids.length) },
      (_, j) => {
        let i = ids[j];
        return i == null
          ? '<i class="empty"></i>'
          : `<button class="item ${current === i ? "chosen" : ""}" onclick="menu(0,${filter},${i})">${glyph(i)}<span>${items[i]}</span><em>${p.inv[i]}</em></button>`;
      },
    ).join("")}</div>`;
    body +=
      current == null
        ? '<p class="bagTip">' +
          (filter
            ? "ไม่มีของในหมวดนี้"
            : "กระเป๋าว่าง • เดินไปหากอสมุนไพรขวาบนของมะลิ แล้วแตะเก็บ") +
          "</p>"
        : `<div class="detail">${glyph(current)}<div><b>${items[current]} × ${p.inv[current]}</b><small>${itemHelp[current]}</small></div>${current === 7 || current === 8 ? btn("ใช้", "consume(" + current + ")", true, -1) : btn(current === 6 ? "คลัง" : "คราฟต์", current === 6 ? "armory()" : "craft()", false, -1)}</div>`;
    body += tiles([
      [15, "คราฟต์", "craft()"],
      [13 + p.weapon, "อาวุธ", "armory()", weapons[p.weapon]],
      [20, "แต่งตัว", "wardrobe()"],
    ]);
  } else if (tab === 1) {
    body =
      tiles([
        [20, "แต่งตัว", "wardrobe()", outfits[p.outfit]],
        [13 + p.weapon, "อาวุธ", "armory()", weapons[p.weapon]],
        [25, "ผังทักษะ", "skillBook()", p.stars + " แต้มดาว"],
      ]) +
      `<h3>พัฒนาตัวละคร · ${p.points} แต้ม</h3>` +
      tiles(
        ["พลังชีวิต", "เวทมนตร์", "โจมตี"].map((a, i) => [
          [28, 29, 13][i],
          a,
          "train(" + i + ")",
          "+" + p.skill[i],
        ]),
      ) +
      `<div class="detail">${glyph(21)} เกราะ +${p.armor}　${glyph(22)} เบ็ด +${p.rod}　${glyph(13)} อาวุธ +${p.sword}</div><small>${jobs[p.job]} • ${jobTips[p.job]}</small>`;
  } else if (tab === 2) {
    body =
      tiles([
        [36, "รถด่วน", "routePage()", p.route + "/7 ตอน"],
        [8, "ครัวรถไฟ", "orderPage()"],
        [19, "งานเสริม", "board()"],
        [37, "แผนที่", "mapPage()", p.vis.length + "/25 เขต"],
        [24, "ความทรงจำ", "archive()", p.book.length + "/25 หีบ"],
        [31, "ที่ดิน", "landPage()"],
        [
          32,
          room ? "ออกบ้าน" : "ก่อสร้าง",
          room ? "room=null;resume()" : "buildPage()",
        ],
        [39, "เควส", "journal()"],
        [23, "ค่ายพัก", "campList()", (p.camps?.length || 0) + "/225"],
      ]) +
      `<p>กำจัด ${p.kills}　ผู้พิทักษ์ ${p.boss.length}/25　ถ้ำ ${p.cleared.length}/25</p>`;
  } else
    body = tiles([
      [27, "กราฟิก", "videoPage()", levels[quality]],
      [26, "จัดปุ่ม", "setupPad()"],
      [39, "เสียง", "p.sound=!p.sound;save();menu(3)", p.sound ? "เปิด" : "ปิด"],
      [34, "บันทึก", "save(true)"],
      [24, "วิธีเล่น", "help()"],
      [32, "หน้าหลัก", "save();titleScreen()"],
    ]);
  page(
    "กระเป๋า",
    `<div class="bag"><aside>${stage(p)}<div class="who"><b>${esc(p.name)}</b>　Lv.${p.level}<div>${glyph(35)} ${p.gold}</div></div>${stats}</aside><section><nav>${nav}</nav>${body}</section></div>`,
    false,
    "backpack",
  );
}
function campList() {
  let known = new Set(p.camps);
  page(
    "ค่ายพัก • " + known.size + "/225",
    '<p>แตะค่ายที่ค้นพบเพื่อเดินทางฟรี</p><div class="tiles">' +
      camps
        .filter((a) => known.has(a.id))
        .map((a) =>
          card(
            glyph(23),
            zones[a.i],
            "campTrip(" + a.id + ")",
            false,
            Math.floor(a.x) + " · " + Math.floor(a.y),
          ),
        )
        .join("") +
      "</div>" +
      btn("กลับ", "menu(2)"),
  );
}
function campTrip(id) {
  let a = camps.find((a) => a.id === id);
  if (!a || !p.camps?.includes(id)) return;
  room = null;
  p.x = a.x;
  p.y = a.y;
  shots = [];
  blink = 2;
  resume();
}
const levels = ["ประหยัด", "สมดุล", "ละเอียด"];
function videoPage() {
  page(
    "กราฟิกและการแสดงผล",
    '<h3>คุณภาพภาพ</h3><div class="tiles">' +
      levels
        .map((a, i) =>
          card(
            glyph([2, 27, 25][i]),
            a,
            "configure(" + i + "," + zoom + "," + softFlash + ")",
            quality === i,
            ["30 FPS • ลดเอฟเฟกต์", "60 FPS • มาตรฐาน", "60 FPS • แสงและอนุภาค"][
              i
            ],
          ),
        )
        .join("") +
      "</div><h3>ระยะกล้อง</h3>" +
      [0.85, 1, 1.15]
        .map((v, i) =>
          btn(
            ["มุมกว้าง", "ปกติ", "ระยะใกล้"][i],
            "configure(" + quality + "," + v + "," + softFlash + ")",
            zoom === v,
            37,
          ),
        )
        .join("") +
      "<h3>ความสบายตา</h3>" +
      btn(
        "ลดแสงวาบ " + (softFlash ? "เปิด" : "ปิด"),
        "configure(" + quality + "," + zoom + "," + !softFlash + ")",
        softFlash,
        27,
      ) +
      "<p>เฟรมเรตเป็นค่าเป้าหมาย ขึ้นกับอุปกรณ์และอัตรารีเฟรชหน้าจอ</p>" +
      btn("กลับ", "menu(3)"),
  );
}
function configure(q, v, flash) {
  quality = q;
  zoom = v;
  softFlash = flash;
  try {
    localStorage.setItem(
      "af.video",
      JSON.stringify({ quality, zoom, softFlash }),
    );
  } catch {
    note("บันทึกการตั้งค่าไม่ได้");
  }
  resize();
  draw();
  videoPage();
}
function marketSprite(x, y, i) {
  const sheet = $("markets"),
    n = i < 16 ? 0 : i - 15;
  if (sheet.naturalWidth || sheet.width) {
    oval(x, y - 1, 32, 6, "#11223d4f");
    c.drawImage(
      sheet,
      (n % 5) * 96,
      Math.floor(n / 5) * 96,
      96,
      96,
      x - 48,
      y - 82,
      96,
      96,
    );
    if (n === 2)
      for (let j = 0; j < 4; j++) {
        let v = (t * 12 + j * 8) % 32;
        oval(
          x + 29 - v * 0.3,
          y - 57 - v,
          2 + v * 0.15,
          2 + v * 0.12,
          "#fff0d680",
        );
      }
    if (n === 4 || n === 6 || n === 9)
      for (let d of [-1, 1]) glow(x + d * 29, y - 18, 17, "#ff984b7a");
  }
}
let hitNumbers = [];
function impact(unit, value) {
  if (quality === 0) return;
  hitNumbers.push({
    x: unit.x,
    y: unit.y,
    life: 0.65,
    value: Math.round(value),
  });
  if (hitNumbers.length > 18) hitNumbers.shift();
}
function battleInfo() {
  c.save();
  c.textAlign = "center";
  c.font = "bold 11px sans-serif";
  c.lineWidth = 3;
  c.strokeStyle = "#211931";
  c.fillStyle = "#ffe898";
  for (const a of hitNumbers) {
    const x = X(a.x),
      y = Y(a.y) - elevation(a.x, a.y) - 28 - Math.round((0.65 - a.life) * 32);
    c.globalAlpha = Math.min(1, a.life * 4);
    c.strokeText(a.value, x, y);
    c.fillText(a.value, x, y);
  }
  c.restore();
}
// Landmark lights and local weather stay inside the camera bounds.
function motes() {
  const zoneId = z();
  if (!quality || p.weather === 1) return;
  for (let i = 0; i < (quality === 2 ? 24 : 10); i++) {
    const x = (rand(i, 2) * W + t * ((i % 5) + 7)) % W,
      y = (rand(i, 9) * H + t * ((i % 4) + 8)) % H;
    if ([4, 18, 24].includes(zoneId)) {
      box(x, y, 4, 2, "#ffc3d5");
      box(x + 1, y + 1, 2, 2, "#ef87ac");
    } else if ([1, 16].includes(zoneId)) box(x, y, 2, 2, "#e8fcffd9");
    else if (zoneId === 19 && i % 3 === 0) {
      let v = H - y;
      box(x, v, 6, 8, "#ff7553");
      box(x + 1, v, 4, 7, "#ffdc82");
      glow(x + 3, v + 4, 15, "#ff94366b");
    } else if (zoneId === 22) {
      box(x, y, 6, 4, "#fff1bd");
      box(x + 1, y + 1, 4, 1, "#be7e68");
    } else if (zoneId === 23) {
      box(x, H - y, 2, 3, "#ffcf75");
      if (i % 3 === 0) glow(x, H - y, 9, "#ff84365c");
    }
  }
}
function marker(o) {
  const x = X(o.x),
    y = Y(o.y) - elevation(o.x, o.y);
  if (Math.abs(x - W / 2) > W * 0.46 || Math.abs(y - H / 2) > H * 0.45) return;
  const id = {
    resource: o.sub,
    house: 32,
    camp: 23,
    shop: 35,
    portal: 37,
    chest: 33,
    ruin: 24,
    fish: 3,
    farm: 4,
    obelisk: 25,
  }[o.type];
  if (id == null) return;
  let v = Math.max(
    15,
    y -
      (o.type === "house" || o.type === "shop"
        ? 70
        : o.type === "resource" && !o.sub
          ? 58
          : 36),
  );
  oval(x, v, 11, 11, "#132239df");
  ring(x, v, 11, "#ffdf90");
  worldIcon(id, x, v, 17);
}
function bossHUD(visible) {
  const enemy = visible.find((e) => e.max && !e.j && dist(p, e) < 5.3);
  let bar = $("boss");
  bar.hidden = !enemy;
  if (enemy) {
    const html = `<b>${guardian[enemy.i]}</b>　${Math.ceil(enemy.hp)}/${enemy.max}<div><i style="width:${(100 * enemy.hp) / enemy.max}%"></i></div>`;
    if (html !== bar._last) {
      bar.innerHTML = html;
      bar._last = html;
    }
  }
}

function nearbyRoutes() {
  return (
    '<h3>ค้นหาจุดใกล้ตัว</h3><div class="tiles">' +
    ["ไม้", "แร่", "สมุนไพร", "ท่าปลา", "ตลาด", "บ้าน"]
      .map((v, i) =>
        card(glyph([0, 1, 2, 3, 35, 32][i]), v, "findNearby(" + i + ")"),
      )
      .join("") +
    "</div>"
  );
}
function findNearby(index) {
  let best,
    distance = Infinity;
  for (const o of objects) {
    if (
      index < 3
        ? o.type !== "resource" || o.sub !== index
        : o.type !== ["fish", "shop", "house"][index - 3]
    )
      continue;
    const d = (o.x - p.x) ** 2 + (o.y - p.y) ** 2;
    if (d < distance && active(o)) {
      best = o;
      distance = d;
    }
  }
  if (best) {
    p.pin = { x: best.x, y: best.y };
    room = null;
    resume();
    note("ปักหมุด " + Math.round(Math.sqrt(distance)) + " ช่อง");
  }
}
