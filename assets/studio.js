// Pixel atlas coordinates are shared between menu cards and the overworld.
const hairNames = ["ทอง", "เงิน", "แดง", "ดำ"],
  cutNames = ["ปลายพริ้ว", "หน้าม้า", "มวยคู่", "รวบสูง"],
  skinNames = ["พีช", "น้ำผึ้ง", "โกโก้"],
  outfits = [
    "ลมแดง",
    "ใบชา",
    "ราตรี",
    "ช่างฝัน",
    "อัศวินนภา",
    "ซากุระ",
    "ผู้เดินเรือ",
    "องครักษ์ทมิฬ",
    "นักรำเพลิง",
    "อัศวินหมอก",
    "ช่างหนัง",
    "แม่มดราตรี",
    "นักบวชสุริยัน",
    "พรานพฤกษา",
    "กุหลาบหลวง",
    "ผู้พิทักษ์คราส",
  ],
  jobs = ["นักดาบ", "จอมเวท", "ชาวไร่"];
const jobTips = [
  "อาวุธแรงขึ้น 5 หน่วยเมื่อปลดล็อก",
  "เวทโจมตีรุนแรงขึ้น",
  "เก็บข้าวได้สองเท่า",
];
let designTab = 0;
let look = null,
  facingNorth = false,
  slotPage = 0,
  quality = 1,
  zoom = 1,
  softFlash = false;
try {
  let config = JSON.parse(localStorage.getItem("af.video") || "{}");
  if ([0, 1, 2].includes(config.quality)) quality = config.quality;
  if (config.zoom >= 0.67 && config.zoom <= 1.55) zoom = config.zoom;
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
function npcLook(i) {
  return {
    hair: i % 4,
    cut: (i + Math.floor(i / 4)) % 4,
    skin: Math.floor(i / 3) % 3,
    outfit: (i + 2) % 6,
  };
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
function create(n, h) {
  designTab = 0;
  look = {
    race: 0,
    height: 0,
    shape: 0,
    slot: n,
    hair: h,
    skin: 0,
    cut: 0,
    outfit: 0,
    job: 0,
    name: "",
  };
  atelier(false);
}
function wardrobe() {
  designTab = 1;
  look = { ...p };
  atelier(true);
}
function ownsLook(i) {
  return (
    i < 4 ||
    (i === 4 && p.route === journey.length) ||
    (i === 5 && p.orders >= 3) ||
    (i >= 6 && p.suits.includes(i))
  );
}
function chooseLook(key, value, edit) {
  if (edit && ["race", "height", "shape"].includes(key)) return;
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
  let name = $("heroName").value.trim() || tr("ฮารุ");
  if (edit) {
    Object.assign(p, {
      name,
      hat: o.hat,
      scarf: o.scarf,
      back: o.back,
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
            : "กระเป๋าว่าง • เดินไปหากอสมุนไพรขวาบนของมะลิ แล้วกดค้างเพื่อเก็บ") +
          "</p>"
        : `<div class="detail">${glyph(current)}<div><b>${items[current]} × ${p.inv[current]}</b><small>${itemHelp[current]}</small></div>${current === 7 || current === 8 ? btn("ใช้", "consume(" + current + ")", true, -1) : btn(current === 6 ? "คลัง" : "คราฟต์", current === 6 ? "armory()" : "craft()", false, -1)}</div>`;
    if (!p.tools[0] || !p.tools[1])
      body +=
        '<div class="trait">' +
        dual(
          "หินทุบติดตัว • ยืนข้างต้นไม้หรือหินแล้วกดปุ่มทองค้างไว้",
          "Hand stone • hold the gold button beside a tree or rock",
        ) +
        "</div>";
    body += tiles([
      [15, "คราฟต์", "craft()"],
      [
        31,
        "เครื่องมือ",
        "kitPage()",
        p.tools.filter(Boolean).length +
          "/3 · " +
          dual("หิน", "Stone") +
          " " +
          p.stone,
      ],
      [18, "ช่องลัด", "slotBar(0)"],
      [13 + p.weapon, "อาวุธ", "armory()", weapons[p.weapon]],
      [20, "แต่งตัว", "wardrobe()"],
    ]);
  } else if (tab === 1) {
    body =
      tiles([
        [28, "เพื่อนสัตว์", "petPage()", p.pets.length + " ตัว"],
        [20, "แต่งตัว", "wardrobe()", outfits[p.outfit]],
        [13 + p.weapon, "อาวุธ", "armory()", weapons[p.weapon]],
        [
          29,
          dual("คลาสและธาตุ", "Classes & elements"),
          "classPage()",
          classTitle() + " · " + affinityNames()[ld("element")],
        ],
        [25, "ผังทักษะ", "skillBook()", p.stars + " แต้มดาว"],
      ]) +
      raceText(p.race) +
      `<h3>พัฒนาตัวละคร · ${p.points} แต้ม</h3>` +
      tiles(
        ["พลังชีวิต", "เวทมนตร์", "โจมตี"].map((a, i) => [
          [28, 29, 13][i],
          a,
          "train(" + i + ")",
          "+" + p.skill[i] + " · +" + [18, 14, 4][i],
        ]),
      ) +
      `<div class="detail">${glyph(21)} เกราะ +${p.armor}　${glyph(22)} เบ็ด +${p.rod}　${glyph(13)} อาวุธ +${p.sword}</div><small>${jobs[p.job]} • ${jobTips[p.job]}</small>`;
  } else if (tab === 2) {
    body =
      tiles([
        [35, dual("ชีวิตและอาชีพ", "Life & trades"), "lifePage()"],
        [36, "รถด่วน", "routePage()", p.route + "/7 ตอน"],
        [8, "ครัวรถไฟ", "orderPage()"],
        [19, "งานเสริม", "board()"],
        [37, "แผนที่", "mapPage()", p.vis.length + "/36 เขต"],
        [24, "ความทรงจำ", "archive()", p.book.length + "/36 หีบ"],
        [31, "ที่ดิน", "landPage()"],
        ...(room && !room.site ? [[32, "แต่งบ้าน", "decorate()"]] : []),
        [
          32,
          room ? "ออกบ้าน" : "ก่อสร้าง",
          room ? "exitBuilding()" : "buildPage()",
        ],
        [39, "เควส", "journal()"],
        [23, "ค่ายพัก", "campList()", (p.camps?.length || 0) + "/324"],
      ]) +
      `<p>กำจัด ${p.kills}　ผู้พิทักษ์ ${p.boss.length}/36　ถ้ำ ${p.cleared.length}/36</p>`;
  } else
    body = tiles([
      [36, "ชวนเพื่อน", "partyPage()", party.role ? "เชื่อมต่อ" : "เล่นคู่"],
      [27, "กราฟิก", "videoPage()", levels[quality]],
      [26, "จัดปุ่ม", "setupPad()"],
      [39, "เสียง", "p.sound=!p.sound;save();menu(3)", p.sound ? "เปิด" : "ปิด"],
      [
        39,
        dual("ดนตรี", "Music"),
        "p.life.quiet=1-ld('quiet');save();menu(3)",
        ld("quiet") ? "ปิด" : "เปิด",
      ],
      [
        27,
        dual("กล้องสั่น", "Shake"),
        "p.life.stillCam=1-ld('stillCam');save();menu(3)",
        ld("stillCam") ? "ปิด" : "เปิด",
      ],
      [34, "บันทึก", "save(true)"],
      [37, "ภาษา", "languagePage()", languageName()],
      [24, "วิธีเล่น", "help()"],
      [32, "หน้าหลัก", "save();titleScreen()"],
    ]);
  page(
    "",
    `<div class="bag"><aside>${stage(p)}<div class="who"><b>${named(p.name)}</b>　Lv.${p.level}<div>${glyph(35)} ${p.gold}</div></div>${stats}</aside><section><nav>${nav}</nav>${body}</section></div>`,
    false,
    "backpack tab" + tab,
  );
}
function campList() {
  let known = new Set(p.camps);
  page(
    "ค่ายพัก • " + known.size + "/324",
    campGuide() +
      '<p>แตะค่ายที่ค้นพบเพื่อเดินทางฟรี</p><div class="tiles">' +
      camps
        .filter((a) => known.has(a.id))
        .map((a) =>
          card(
            glyph(23),
            campName(a),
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
  if (hostileCamp(a)) return trackCamp(a.id);
  takeFlight(a, "ค่าย • " + zones[a.i]);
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
      btn("กลับ", playing ? "menu(3)" : "titleScreen()"),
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
  if (playing) draw();
  videoPage();
}
function marketSprite(x, y, i) {
  const sheet = $("markets"),
    n = i < 16 ? 0 : 1 + ((i - 16) % 9);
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
  if (o.type === "venue") return;
  const x = X(o.x),
    y = Y(o.y) - elevation(o.x, o.y);
  if (Math.abs(x - W / 2) > W * 0.46 || Math.abs(y - H / 2) > H * 0.45) return;
  const id = {
    vista: 25,
    bench: 23,
    resource: o.sub,
    house: 32,
    camp: 23,
    shop: 35,
    portal: 37,
    chest: 33,
    ruin: 24,
    fish: 3,
    farm: 4,
    venue: siteIcons[o.sub],
    obelisk: 25,
  }[o.type];
  if (id == null) return;
  let v = Math.max(
    15,
    y -
      (o.type === "house" || o.type === "shop" || o.type === "venue"
        ? 70
        : o.type === "resource" && !o.sub
          ? 58
          : 36),
  );
  const headroom = p.riding ? mountLift(p.pets[p.buddy].kind) : 0;
  if (
    Math.abs(x - W / 2) < (headroom ? 50 : 29) &&
    v > H / 2 - 60 - headroom &&
    v < H / 2 + 14
  ) {
    v = H / 2 - 72 - headroom;
    if (v < 13) return;
  }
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
      bar.innerHTML = tr(html);
      bar._last = html;
    }
  }
}

function nearbyRoutes() {
  return (
    extraRoutes() +
    '<h3>ค้นหาจุดใกล้ตัว</h3><div class="tiles">' +
    [
      "ไม้",
      "แร่",
      "สมุนไพร",
      "ท่าปลา",
      "ตลาด",
      "บ้าน",
      ...siteNames.slice(0, 9),
      siteNames[10],
    ]
      .map((v, i) =>
        card(
          glyph(
            [0, 1, 2, 3, 35, 32, ...siteIcons.slice(0, 9), siteIcons[10]][i],
          ),
          v,
          "findNearby(" + i + ")",
          false,
          i >= 6
            ? serviceInfo(i === 15 ? 10 : i - 6)
            : i === 4
              ? serviceInfo(9)
              : "",
        ),
      )
      .join("") +
    "</div>"
  );
}
function findNearby(index) {
  let best,
    distance = Infinity;
  for (const o of objects.concat(localObjects(20))) {
    if (
      index < 3
        ? o.type !== "resource" || o.sub !== index
        : index >= 6
          ? o.type !== "venue" || o.sub !== (index === 15 ? 10 : index - 6)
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
    trackName =
      placeTitle(best) ||
      tr(best.type === "resource" ? items[best.sub] : labels[best.type]);
    trackPoint = p.pin;
    if (room?.order && !room.order.paid) return exitBuilding();
    resume();
    note(
      lang === "th"
        ? "ปักหมุด " + Math.round(Math.sqrt(distance)) + " ช่อง"
        : "Pinned · " + Math.round(Math.sqrt(distance)) + " tiles",
    );
  } else note("ยังไม่มีจุดนี้ในพื้นที่ที่เปิดแล้ว");
}
