// Regional trades use a separate ledger. Old saves retain the 13 basic stacks
// and their stable indices; recipes never consume a displayed specimen.
function prepareLife(s) {
  s.life ??= {};
  s.life.element ??= Math.floor(Math.random() * 8);
  s.life.attuned = (s.life.attuned || 0) | (1 << s.life.element);
}
const ld = (key) => p.life[key] || 0;
const gainLife = (key, n = 1) => (p.life[key] = Math.max(0, ld(key) + n));
const seasonIndex = () => Math.floor((p.day - 1) / 7) % 4;
const seasonName = () =>
  frontierWords("ฤดูใบไม้ผลิ|ฤดูร้อน|ฤดูฝน|ฤดูหนาว", "Spring|Summer|Monsoon|Winter")[
    seasonIndex()
  ];
const lifeTitles = () =>
  frontierWords(
    "ร้านของฉัน|สวนและผึ้ง|สมุดปลา|ครัวและยา|ฟาร์มคู่หู|คาราวาน|บ้านและครอบครัว|สมาคมนักผจญภัย|ชุมชน|คดีในเมือง|เรื่องประจำถิ่น|เล่นคู่",
    "My market|Gardens & bees|Fisher’s log|Kitchen & tonics|Companion ranch|Caravan|Household|Adventure guild|Settlement|Town watch|Local stories|Co-op",
  );
const lifeIcons = [35, 5, 3, 8, 28, 36, 32, 13, 31, 21, 24, 37];
function lifePage() {
  page(
    dual("ชีวิตและอาชีพ", "Life & trades"),
    '<div class="camp-head">' +
      glyph(39) +
      "<div>" +
      tr(zones[z()]) +
      " · " +
      seasonName() +
      " · " +
      dual("วันที่ ", "Day ") +
      p.day +
      "<br>" +
      dual("ชื่อเสียง ", "Renown ") +
      ld("fame") +
      "　● " +
      p.gold +
      "</div></div>" +
      btn(
        dual("คลังของประจำถิ่น", "Regional collection"),
        "catalogue()",
        true,
        33,
      ) +
      btn(dual("ค้นหาค่าย", "Find camps"), "campList()", false, 23) +
      '<div class="tiles">' +
      lifeTitles()
        .map((s, i) => card(glyph(lifeIcons[i]), s, "lifeOpen(" + i + ")"))
        .join("") +
      "</div>" +
      btn(dual("แผนที่", "Map"), "mapPage()"),
    false,
    "outpost",
  );
}
function lifeOpen(i) {
  [
    stallPage,
    gardenPage,
    fishBook,
    fieldKitchen,
    ranchPage,
    deliveryPage,
    familyPage,
    guildPage,
    realmPage,
    justicePage,
    localStory,
    coopPage,
  ][i]();
}
function career(i, html) {
  page(
    lifeTitles()[i],
    "<small>" +
      tr(zones[z()]) +
      " · " +
      seasonName() +
      "　● " +
      p.gold +
      "</small><hr>" +
      html +
      "<hr>" +
      sideJobs(i) +
      btn(dual("ชีวิตและอาชีพ", "Life & trades"), "lifePage()", false, 18),
    false,
    "outpost",
  );
}
function clearPlace() {
  const id = (p.y | 0) * N + (p.x | 0);
  if (
    room ||
    reservedGround(id) ||
    p.build[id] ||
    cells[id] ||
    tiles[id] !== "grass" ||
    occupiedLife(id)
  ) {
    note(dual("ยืนบนหญ้าว่างนอกอาคาร", "Stand on open grass outdoors"));
    return 0;
  }
  return id + 1;
}
function lifeSpot(key) {
  let id = ld(key) - 1;
  return { x: (id % N) + 0.5, y: Math.floor(id / N) + 0.5 };
}
function pinLife(key) {
  if (!ld(key)) return;
  p.pin = lifeSpot(key);
  resume();
}
function putLife(key) {
  const id = clearPlace();
  if (!id) return;
  p.life[key] = id;
  save();
  resume();
}
function shelfKey(key, idx = ld("shelf")) {
  return key + (idx || "");
}
function activeShelves() {
  return [0, 1, 2].filter((j) => ld(shelfKey("stock", j)));
}
function switchShelf(n) {
  p.life.shelf = n;
  stallPage();
}
function stallPage() {
  const item = ld(shelfKey("ware")),
    n = ld(shelfKey("stock")),
    price = ld(shelfKey("asking")) || 12;
  let body =
    "<p>" +
    dual(
      "แผงพับฟรี • ตั้งบนพื้นหญ้าแล้วเลือกสินค้าจากกระเป๋า ลูกค้าจะมาเลือกซื้อเมื่อคุณอยู่ใกล้หรือจ้างคนเฝ้า",
      "Free folding stall. Place on grass, then stock it. Stay nearby or hire a vendor.",
    ) +
    "</p>";
  if (!ld("stall"))
    return career(
      0,
      body +
        btn(dual("ตั้งแผงตรงนี้", "Open stall here"), "putLife('stall')", true, 35),
    );
  body +=
    btn(dual("ปักหมุดร้าน", "Find shop"), "pinLife('stall')", false, 37) +
    btn(dual("ย้ายมาที่นี่", "Move here"), "putLife('stall')", false, 31) +
    "<p>" +
    dual("ยอดขายสะสม ", "Sales ") +
    ld("sold") +
    " · " +
    dual("ลูกค้าประจำ ", "Regulars ") +
    Math.min(12, Math.floor(ld("sold") / 3)) +
    "</p>";
  body +=
    "<br>" +
    [0, 1, 2]
      .map((j) =>
        btn(
          dual("ชั้น ", "Shelf ") + (j + 1) + " ×" + ld(shelfKey("stock", j)),
          "switchShelf(" + j + ")",
          j === ld("shelf"),
          ld(shelfKey("stock", j)) ? ld(shelfKey("ware", j)) : 33,
        ),
      )
      .join("");
  if (n)
    body +=
      "<p>" +
      glyph(item) +
      tr(items[item]) +
      " ×" +
      n +
      "　" +
      dual("ราคาตลาด ", "Market ") +
      tradeValue(item) +
      "</p>" +
      [-1, 1]
        .map((d) =>
          btn(
            d < 0 ? "−1" : "+1",
            "setAsking(" + Math.max(1, price + d) + ")",
            false,
            -1,
          ),
        )
        .join("") +
      " ● " +
      price +
      btn(dual("เก็บของคืน", "Withdraw"), "restock(-1)", false, 18);
  body +=
    '<div class="tiles">' +
    items
      .map((s, i) =>
        p.inv[i] && (!n || i === item)
          ? card(
              glyph(i),
              tr(s),
              "restock(" + i + ")",
              false,
              dual("วางขาย 1 / ", "List one / ") + p.inv[i],
            )
          : "",
      )
      .join("") +
    "</div>";
  if (!ld("seller"))
    body += btn(
      dual("จ้างคนขาย • 55 ●", "Hire vendor • 55 ●"),
      "hireVendor()",
      false,
      20,
    );
  else body += "<small>" + dual("มีพนักงานประจำร้าน", "Vendor hired") + "</small>";
  career(
    0,
    body + btn(dual("ปิดร้านและรับของคืน", "Pack up"), "restock(-2)", false, 32),
  );
}
function tradeValue(k) {
  const a = lifeSpot("stall"),
    i = zone(a.x, a.y);
  return (
    [5, 8, 7, 12, 9, 3, 26, 15, 18, 48, 13, 18, 28][k] +
    ((p.day + i + k) % 4) +
    Math.min(4, Math.floor(ld("sold") / 10))
  );
}
function setAsking(v) {
  p.life[shelfKey("asking")] = clamp(v, 1, 99);
  save();
  stallPage();
}
function hireVendor() {
  if (!ld("seller") && pay(55)) {
    p.life.seller = 1;
    save();
    stallPage();
  }
}
function restock(i) {
  const s = p.life,
    k = shelfKey("ware"),
    amount = shelfKey("stock");
  if (i < 0) {
    for (const j of i === -2 ? [0, 1, 2] : [ld("shelf")]) {
      p.inv[ld(shelfKey("ware", j))] += ld(shelfKey("stock", j));
      s[shelfKey("stock", j)] = 0;
    }
    if (i === -2) s.stall = 0;
  } else if (p.inv[i] && (!ld(amount) || i === s[k])) {
    if (!ld(amount)) s[shelfKey("asking")] = tradeValue(i);
    s[k] = i;
    p.inv[i]--;
    gainLife(amount);
  }
  save();
  stallPage();
}
function lifeTick(dt) {
  if (
    ld("stall") &&
    (ld("seller") || (!room && dist(p, lifeSpot("stall")) < 14))
  ) {
    const turn = Math.floor((clock() - 0.55) / 0.96);
    if (turn !== ld("saleTurn") && clock() % 0.96 >= 0.55) {
      p.life.saleTurn = turn;
      const active = activeShelves(),
        j = active[turn % active.length];
      if (j != null) {
        const price = ld(shelfKey("asking", j)),
          item = ld(shelfKey("ware", j)),
          market = tradeValue(item);
        const guest = turn % 12,
          bonus = ld("regular" + guest) === item + 1 ? 3 : 0;
        if (price <= market + bonus + Math.floor(rand(turn, ld("stall")) * 4)) {
          p.life["regular" + guest] = item + 1;
          p.gold += price;
          gainLife(shelfKey("stock", j), -1);
          gainLife("sold");
          if (ld("sold") % 3 === 0) gainLife("fame");
          if (!room && dist(p, lifeSpot("stall")) < 10) {
            burst(lifeSpot("stall"), "#ffd559");
            note(
              dual("ขายแล้ว ", "Sale ") + tr(items[item]) + " +" + price + " ●",
            );
          }
          save();
        }
      }
    }
  }
  if (ld("race") && !room) {
    let a = lifeSpot("race");
    if (!p.riding || dist(p, a) > 35) {
      p.life.race = 0;
      return;
    }
    const step = ld("lap");
    const q = racePoint(a, step);
    if (dist(p, q) < 1.3) {
      if (step < 3) {
        gainLife("lap");
        beep(650);
        p.pin = racePoint(a, step + 1);
      } else {
        let score = Math.max(1, Math.round(clock() * 100) - ld("startTime"));
        if (!ld("record") || score < ld("record")) p.life.record = score;
        p.life.race = 0;
        note(dual("ถึงเส้นชัย ", "Finish ") + (score * 0.6).toFixed(1) + "s");
        p.pin = null;
        save();
      }
    }
  }
}
const cropsList = () =>
  frontierWords(
    "ข้าว|ชา|ฟักทอง|สตรอว์เบอร์รี|พริกเพลิง|เห็ดโคม|ดอกแก้ว|มะเขือ|เมลอน|ลาเวนเดอร์|มะเขือเทศ",
    "Rice|Tea|Pumpkin|Strawberry|Fire pepper|Glowcap|Glass lily|Aubergine|Melon|Lavender|Tomato",
  );
const produceColors = [
  "#ffe879",
  "#9acc77",
  "#ffa341",
  "#f84761",
  "#d43537",
  "#81f4f5",
  "#ffe7f8",
  "#9954c2",
  "#b8d65e",
  "#ccacf9",
  "#ff6258",
];
function gardenPage() {
  let body =
    "<p>" +
    dual(
      "เลือกเมล็ด แล้วแตะแปลงว่าง ใช้เมล็ดธรรมดา 1 ชิ้น • เคียวเก็บเกี่ยวทุกชนิด",
      "Select a crop, then plant on a vacant farm with one regular seed. Harvest with a sickle.",
    ) +
    '</p><div class="tiles">' +
    cropsList()
      .map((s, i) =>
        card(
          '<i class="seed-dot" style="background:' +
            produceColors[i] +
            '"></i>',
          s,
          "selectCrop(" + i + ")",
          ld("crop") === i,
          "×" + (i ? ld("veg" + i) : p.inv[4]),
        ),
      )
      .join("") +
    "</div>" +
    btn(dual("ซื้อเมล็ด • 3 ●", "Buy seed • 3 ●"), "seedBuy()", false, 5) +
    btn(dual("แปลงปลูก", "Garden bed"), "buildPage()", false, 4);
  if (!ld("hive"))
    body += btn(
      dual("วางรังผึ้ง • ไม้ 4", "Place hive • 4 wood"),
      "hiveBuild()",
      false,
      0,
    );
  else
    body +=
      btn(dual("ปักหมุดรังผึ้ง", "Find hive"), "pinLife('hive')", false, 37) +
      btn(dual("เก็บน้ำผึ้ง", "Harvest honey"), "honey()", false, 8);
  if (!ld("rainbarrel"))
    body += btn(
      dual("สร้างถังเก็บน้ำ • ไม้ 6 แร่ 2", "Build irrigation • 6 wood, 2 ore"),
      "irrigate()",
      false,
      31,
    );
  career(
    1,
    body +
      seedBankText() +
      btn(dual("เข้าครัว", "Cook"), "fieldKitchen()", false, 8),
  );
}
function selectCrop(i) {
  p.life.crop = i;
  save();
  gardenPage();
}
function seedBuy() {
  if (pay(3)) {
    p.inv[5]++;
    save();
    gardenPage();
  }
}
function irrigate() {
  if (
    !ld("rainbarrel") &&
    take([
      [0, 6],
      [1, 2],
    ])
  ) {
    p.life.rainbarrel = 1;
    save();
    gardenPage();
  }
}
function hiveBuild() {
  const id = clearPlace();
  if (!id || !take([[0, 4]])) return;
  p.life.hive = id;
  p.life.honeyDay = p.day;
  resume();
}
function honey() {
  const a = lifeSpot("hive");
  if (room || dist(p, a) > 2)
    return note(dual("เข้าใกล้รังผึ้ง", "Approach your hive"));
  if (p.day <= ld("honeyDay"))
    return note(dual("กลับมาพรุ่งนี้", "Return tomorrow"));
  const bloom = Object.keys(p.crops).some(
    (id) =>
      ld("plant" + id) &&
      dist(a, { x: (id % N) + 0.5, y: Math.floor(id / N) + 0.5 }) < 6,
  );
  gainLife("honey", bloom ? 3 : 1);
  p.life.honeyDay = p.day;
  resume();
  note(dual("น้ำผึ้ง +", "Honey +") + (bloom ? 3 : 1));
}
function prepareCrop(id) {
  p.life["plant" + id] = ld("crop");
  p.crops[id] =
    clock() +
    Math.max(
      1,
      (p.weather === 1 ? 2 : 4) -
        learn(40) -
        ld("rainbarrel") +
        (ld("crop") % 3),
    );
}
function reapCrop(id, count) {
  const k = ld("plant" + id);
  delete p.life["plant" + id];
  if (!k) return false;
  if ((k - 1) % 4 === seasonIndex()) count++;
  gainLife("veg" + k, count);
  p.inv[5]++;
  p.rice--;
  gainLife("harvest");
  gainLife("collection4_" + ((k - 1) * 8 + (z() % 8)), count);
  xp(12);
  note(cropsList()[k] + " +" + count);
  return true;
}
const cookMenu = () =>
  frontierWords(
    "ปลาชุบชา|พายฟักทอง|แยมเบอร์รี|แกงเพลิง|ซุปเห็ดโคม|ยาบุปผา|ข้าวอบมะเขือ|น้ำเมลอน|ถุงหอม|สตูว์แดง|ชาน้ำผึ้ง|ข้าวปั้น",
    "Tea fish|Pumpkin pie|Berry jam|Fire curry|Lantern soup|Floral tonic|Baked rice|Melon juice|Sachet|Red stew|Honey tea|Rice balls",
  );
const cookBenefits = () =>
  frontierWords(
    "เผยแผนที่|ขี่เร็ว|ฟื้นเต็ม|โจมตีแรง|แสงกลางคืน|ฟื้นเลือด|เกราะแข็ง|วิ่งเร็ว|ล่าช้าลง|ฟื้นมานา|เก็บเกี่ยวเพิ่ม|ฟื้นแรง",
    "Scout area|Ride faster|Full recovery|Attack boost|Night light|Restore HP|Shield|Run faster|Slow foes|Restore MP|Extra crops|Restore health",
  );
function fieldKitchen() {
  career(
    3,
    pantryText() +
      "<p>" +
      dual(
        "อาหารแต่ละจานเก็บแยกในครัว • ผลเสริม 3 ชั่วโมงในเกม",
        "Meals stay in your pantry • Timed effects last 3 game hours",
      ) +
      "</p>" +
      cookMenu()
        .map((s, i) => {
          const sub =
            i < 10
              ? cropsList()[i + 1] + " ×1 (" + ld("veg" + (i + 1)) + ")"
              : i === 10
                ? dual("น้ำผึ้ง", "Honey") + " ×1 (" + ld("honey") + ")"
                : tr(items[4]) + " ×2";
          return (
            '<div class="tradeLine">' +
            miniature(28 + i) +
            "<div><b>" +
            s +
            " ×" +
            ld("meal" + i) +
            "</b><br><small>" +
            sub +
            ([0, 3, 5, 6, 9].includes(i)
              ? " + " + tr(items[[3, 0, 0, 10, 0, 2, 4, 0, 0, 10][i]])
              : "") +
            " · " +
            cookBenefits()[i] +
            "</small></div>" +
            btn(dual("ทำ", "Make"), "cookMeal(" + i + ")", false, -1) +
            (ld("meal" + i)
              ? btn(dual("ใช้", "Use"), "eatMeal(" + i + ")", true, -1)
              : "") +
            "</div>"
          );
        })
        .join("") +
      btn(dual("สวน", "Garden"), "gardenPage()", false, 5) +
      btn(dual("โต๊ะช่าง", "Craft"), "craft()", false, 15),
  );
}
function cookMeal(i) {
  const k = i === 10 ? "honey" : "veg" + (i + 1);
  if (i !== 11 && !ld(k)) return note(dual("วัตถุดิบไม่พอ", "Missing ingredients"));
  const a = [3, -1, -1, 10, -1, 2, 4, -1, -1, 10, -1, 4][i];
  if (a >= 0 && !take([[a, i === 11 ? 2 : 1]])) return;
  if (i !== 11) gainLife(k, -1);
  gainLife("meal" + i);
  gainLife("kitchen");
  if (i < 10) gainLife("collection6_" + (i * 15 + (z() % 15)));
  save();
  fieldKitchen();
}
function fed(i) {
  return ld("buff" + i) > clock() * 100;
}
function eatMeal(i) {
  if (!ld("meal" + i)) return;
  gainLife("meal" + i, -1);
  p.life["buff" + i] = Math.round((clock() + 3) * 100);
  p.hp = Math.min(maxhp(), p.hp + ([2, 5].includes(i) ? maxhp() : 30));
  if (i === 0) reveal(p.x, p.y, 38);
  if (i === 2 || i === 9) p.mp = maxmp();
  if (i === 8) enemyFreeze = t + 9;
  resume();
  note(cookBenefits()[i]);
}
function fishHere() {
  return (
    (z() % 10) * 10 +
    ((Math.floor(p.time / 6) +
      p.weather * 3 +
      ld("bait") +
      (p.rod > 3 ? 1 : 0)) %
      10)
  );
}
function catchSpecies(k = fishHere()) {
  gainLife("collection5_" + k);
  p.life.lastFish = k + 1;
  gainLife("angler");
  return k;
}
function fishBook() {
  let keys = Array.from({ length: 100 }, (_, k) => k).filter(
    (k) => ld("collection5_" + k) || ld("tank" + k) || ld("release" + k),
  );
  let body =
    "<p>" +
    dual("ชนิดที่บันทึก ", "Logged species ") +
    keys.length +
    "/100 · " +
    dual("ตัวอย่างเก็บแยกจากปลาทั่วไป", "Specimens are separate from regular fish") +
    "</p>" +
    btn(dual("นำทางไปท่า", "Nearest pier"), "markPier()", false, 37) +
    btn(
      dual("เปลี่ยนเหยื่อ", "Cycle bait") + " " + (ld("bait") + 1) + "/10",
      "cycleBait()",
      false,
      22,
    ) +
    btn(dual("ดำน้ำ", "Dive"), "diving()", false, 9);
  body += ld("boat")
    ? "<p>" +
      dual(
        "เรือพับพร้อมใช้ • ลงน้ำโดยไม่ขี่สัตว์",
        "Folding boat ready • walk into water on foot",
      ) +
      "</p>"
    : btn(
        dual("เรือพับ • ไม้ 8 หนัง 2", "Folding boat • 8 wood, 2 hide"),
        "boatBuild()",
        false,
        36,
      );
  body += trapText();
  for (const k of keys)
    body +=
      '<div class="tradeLine">' +
      catalogArt(5, k) +
      "<div>" +
      catalogName(5, k) +
      " ×" +
      ld("collection5_" + k) +
      "<br><small>" +
      dual("ในตู้ ", "In tank ") +
      ld("tank" + k) +
      (ld("length" + k) ? " • " + ld("length" + k) + " cm" : "") +
      "</small></div>" +
      (ld("collection5_" + k)
        ? btn(dual("เลี้ยง", "Keep"), "fishChoice(" + k + ",0)", false, -1) +
          btn(dual("ปล่อย", "Release"), "fishChoice(" + k + ",1)", false, -1)
        : "") +
      (ld("tank" + k)
        ? btn(dual("นำออก", "Take"), "fishChoice(" + k + ",2)", false, -1)
        : "") +
      "</div>";
  career(2, body);
}
function cycleBait() {
  p.life.bait = (ld("bait") + 1) % 10;
  save();
  fishBook();
}
function markPier() {
  const o = objects.find((o) => o.type === "fish" && o.i === z());
  p.pin = { x: o.x, y: o.y };
  resume();
}
function fishChoice(k, mode) {
  let key = "collection5_" + k,
    tank = "tank" + k;
  if (mode === 2) {
    if (!ld(tank)) return;
    gainLife(tank, -1);
    gainLife(key);
  } else {
    if (!ld(key)) return;
    gainLife(key, -1);
    if (mode) {
      gainLife("release" + k);
      reveal(p.x, p.y, 27);
      xp(7);
    } else gainLife(tank);
  }
  save();
  fishBook();
}
function aquariumArt(x, y) {
  let n = 0;
  for (let j = 0; j < 100 && n < 5; j++)
    if (ld("tank" + j)) {
      let u = x + Math.sin(t * 1.2 + j) * 10,
        v = y - 20 + n * 3;
      box(u, v, 5, 2, produceColors[j % 11]);
      box(u + (Math.cos(t * 1.2 + j) < 0 ? 5 : -2), v - 1, 2, 4, "#fedeb3");
      n++;
    }
}
function diving() {
  if (room || !objects.some((o) => o.type === "fish" && dist(p, o) < 2.1))
    return note(dual("ลงน้ำจากท่าตกปลา", "Dive from a pier"));
  const i = z(),
    v = ld("dive" + i);
  let html = '<div class="dive">';
  for (let j = 0; j < 12; j++)
    html += btn(
      v & (1 << j) ? "·" : "≈",
      "diveFind(" + j + ")",
      false,
      v & (1 << j) ? -1 : j % 2 ? 3 : 9,
    );
  career(
    2,
    "<p>" +
      dual("งมสมบัติ • ฟองอากาศใต้ท่า", "Salvage the bubbles below the pier") +
      "</p>" +
      html +
      "</div>",
  );
}
function diveFind(j) {
  const i = z(),
    v = ld("dive" + i);
  if (v & (1 << j)) return;
  p.life["dive" + i] = v | (1 << j);
  if (j === (i * 7 + 1) % 12) {
    p.inv[9]++;
    gainLife("collection12_" + (i * 2 + 1));
    note(dual("พบไข่มุกและสมบัติ", "Pearl and relic found!"));
  } else {
    p.gold += 2;
    note("+2 ●");
  }
  save();
  diving();
}

const tradeSites = [
  "stall",
  "hive",
  "ranch",
  "flag",
  "relic",
  "household",
  "decor",
  "orchard",
];
function occupiedLife(id) {
  return tradeSites.some((k) => ld(k) === id + 1);
}
function onBoat() {
  return (
    !room &&
    !p.riding &&
    ld("boat") &&
    tiles[(p.y | 0) * N + (p.x | 0)] === "water"
  );
}
function boatSpeed() {
  return onBoat() ? 5.5 : 1.8;
}
function boatBuild() {
  if (
    !ld("boat") &&
    take([
      [0, 8],
      [11, 2],
    ])
  ) {
    p.life.boat = 1;
    save();
    fishBook();
  }
}
function boatArt(x, y) {
  oval(x, y + 2, 30, 10, "#7ddfec75");
  for (let j = 0; j < 6; j++) {
    box(x - 27 + j, y - 5 + j * 2, 54 - j * 2, 3, ink);
    box(
      x - 24 + j,
      y - 4 + j * 2,
      48 - j * 2,
      2,
      j % 2 ? "#844330" : "#d17841",
    );
  }
  box(x - 26, y - 5, 52, 2, "#ffdb94");
  post(x - 20, y - 5, 47);
  pennant(x - 18, y - 51, fabrics[p.race], 1);
  box(x + 14, y - 23, 4, 27, "#bc7748");
  box(x + 11, y, 10, 9, "#e5b277");
}
function lifeObjects(radius, visual) {
  const out = [],
    i = z();
  let serial = 1400000;
  const put = (a, k, label, tag, v = 0, dx = 0, dy = 0) => {
    let x = a.x + dx,
      y = a.y + dy;
    if (Math.abs(x - p.x) > radius + 1 || Math.abs(y - p.y) > radius + 1)
      return;
    out.push({
      x,
      y,
      id: serial++,
      type: "life",
      k,
      i,
      label,
      action: dual("ดู", "Visit"),
      tag,
      v,
    });
  };
  const labels = lifeTitles();
  for (const key of tradeSites) {
    if (!ld(key)) continue;
    const a = lifeSpot(key);
    if (dist(p, a) > radius * 1.5 + 5) continue;
    const k = [0, 1, 4, 8, 10, 6, 9, 1][tradeSites.indexOf(key)];
    put(
      a,
      k,
      key === "decor" ? catalogName(9, ld("style") - 1) : labels[k],
      key,
    );
    if (key === "stall" && visual) {
      if (ld("fairDay") === p.day)
        for (let j = 0; j < 3; j++)
          put(a, k, labels[k], "fair", j, 2.4 * (j - 1), 2.6);
      if (ld("seller")) put(a, k, labels[k], "merchant", i, -0.48, -0.4);
      if (activeShelves().length) {
        let f = (clock() % 0.96) - 0.55;
        put(
          a,
          k,
          labels[k],
          "buyer",
          Math.floor(clock() / 0.96) % 36,
          Math.abs(f) * 6,
          0.85 + Math.abs(f) * 2,
        );
      }
    }
    if (key === "ranch") {
      let n = 0;
      for (let j = 0; j < p.pets.length && n < 6; j++)
        if (j !== p.buddy) {
          let f = streetTime * 0.32 + j * 2;
          put(
            a,
            k,
            labels[k],
            "graze",
            j,
            ((n % 3) - 1) * 1.65 + Math.sin(f) * 0.55,
            1 + Math.floor(n / 3) * 1.35 + Math.cos(f) * 0.5,
          );
          n++;
        }
    }
    if (key === "flag") {
      for (let j = 0; j < ld("council"); j++) {
        const f = streetTime * 0.39 + j * 1.6;
        put(
          a,
          k,
          labels[k],
          "resident",
          i + j,
          Math.sin(f) * 2.75,
          Math.cos(f) * 1.6,
        );
        if (visual)
          put(
            a,
            k,
            labels[k],
            "public",
            j,
            [2, -2, 0, 3][j],
            [-1, -1, -2, 1.8][j],
          );
      }
    }
    if (key === "household" && ld("roommate") && p.time >= 17 && p.time <= 22)
      put(
        a,
        6,
        tr(names[ld("roommate") - 1]),
        "visitor",
        ld("roommate") - 1,
        1.4,
        0.7,
      );
    if (key === "household" && p.spouse >= 0) {
      if (familyHome())
        put(
          a,
          k,
          tr(names[p.spouse]),
          "spouse",
          p.spouse,
          Math.sin(streetTime * 0.38),
          0.52,
        );
      if (ld("child"))
        put(
          a,
          k,
          labels[k],
          "child",
          p.spouse + 1,
          Math.cos(streetTime) * 1.55,
          1.42,
        );
    }
  }
  if (ld("race")) {
    const a = lifeSpot("race");
    for (let j = 0; j < 4; j++)
      if (j >= ld("lap")) put(racePoint(a, j), 4, labels[4], "race", j);
  }
  if (ld("local" + i)) {
    const a = storyPoint(i);
    put(a, 10, storyTitle(i), "story", ld("local" + i));
  }
  if (ld("festival" + i) === p.day) {
    const a = center(i);
    for (let j = 0; j < 5; j++)
      put(a, 8, labels[8], "festival", j, -4 + j * 2, 3 + Math.sin(j) * 0.5);
  }
  if (ld("parcel") === i + 1 || ld("investigate") === i + 1) {
    const a = center(i);
    if (ld("parcel") === i + 1)
      put(a, 5, dual("ตู้จดหมาย", "Post box"), "postbox", i, -1.5, 4.5);
    if (ld("investigate") === i + 1 && ld("clue") < 3)
      put(clueSite(i), 9, dual("หลักฐาน", "Evidence"), "evidence", ld("clue"));
  }
  if (ld("cargo") && !room && visual)
    put(p, 5, labels[5], "cargo", 0, -face * 1.14, 0.16);
  return out;
}
function visitLife(o) {
  if (o.tag === "postbox") return mailRun();
  if (o.tag === "evidence") return investigate();
  if (o.tag === "orchard") return fruitTree();
  if (o.tag === "decor") return catalogItem(9, ld("style") - 1);
  if (o.tag === "graze") return petPage(o.v);
  if (o.tag === "story") return storyAction(o.i);
  if (o.tag === "relic") return catalogue(12);
  if (o.tag === "festival") return festivalGame(o.v);
  lifeOpen(o.k);
}
function lifeArt(o, x, y) {
  const j = o.v,
    colors = fabrics[(o.i + 3) % 20];
  oval(x, y, 18, 5, "#17213655");
  switch (o.tag) {
    case "postbox":
      post(x, y, 32);
      box(x - 14, y - 38, 28, 21, ink);
      box(x - 12, y - 36, 24, 17, "#cf5043");
      box(x - 9, y - 32, 18, 3, ink);
      worldIcon(24, x, y - 45, 18);
      return;
    case "evidence":
      supplyBox(x, y);
      worldIcon([24, 0, 9][j], x, y - 29, 17);
      alertGem(x, y - 50, 1);
      return;
    case "orchard":
      post(x, y, 37);
      for (let n = -1; n <= 1; n++) {
        let u = x + n * 14,
          v = y - 41 + Math.abs(n) * 8;
        oval(u, v, 18, 16, "#2a674d");
        oval(u, v - 4, 16, 13, "#74aa44");
        if (ld("fruitDay") < p.day)
          for (let k = -1; k <= 1; k++) {
            oval(
              u + k * 7,
              v + (k ? 3 : -6),
              4,
              5,
              produceColors[ld("fruit" + (n + 1)) || 3],
            );
            box(u + k * 7 - 2, v + (k ? 1 : -8), 2, 2, "#ffffcb");
          }
      }
      return;
    case "fair":
      figure({ ...npcLook(j + 12), race: (j + o.i) % 20 }, x, y - 8);
      supplyBox(x, y);
      worldIcon([5, 15, 9][j], x, y - 18, 18);
      campLight(x + 16, y);
      return;
    case "stall":
      for (let d of [-1, 1]) post(x + 24 * d, y, 48);
      box(x - 29, y - 20, 58, 18, ink);
      box(x - 27, y - 18, 54, 15, "#905337");
      for (let u = -26; u <= 26; u += 6) box(x + u, y - 16, 3, 13, "#c0854e");
      for (let n = 0; n < 7; n++) {
        let b = x + n * 9 - 31;
        for (let v = 0; v < 5; v++)
          box(b, y - 54 + v * 3, 9, 4, n % 2 ? colors[1] : "#ffedbe");
        box(b + 1, y - 39, 7, 4, n % 2 ? colors[0] : "#e1c885");
      }
      for (const d of activeShelves())
        worldIcon(ld(shelfKey("ware", d)), x + 14 * (d - 1), y - 23, 15);
      campLight(x + 27, y - 25);
      return;
    case "hive":
      post(x - 9, y, 15);
      post(x + 9, y, 15);
      for (let n = 0; n < 4; n++) {
        box(x - 15, y - 14 - 6 * n, 30, 6, "#6a402b");
        box(x - 13, y - 13 - 6 * n, 26, 4, "#ffc759");
      }
      box(x - 5, y - 17, 10, 4, ink);
      box(x - 18, y - 35, 36, 5, "#8a4937");
      for (let d = 0; d < 5; d++) {
        let a = x + Math.cos(t * 2 + d * 1.2) * 24,
          b = y - 28 + Math.sin(t * 4 + d * 1.7) * 14;
        box(a, b, 5, 3, ink);
        box(a, b, 2, 3, "#ffc53f");
        box(a, b - 2, 3, 2, "#d6efff");
      }
      return;
    case "ranch":
      fortFence(x, y, 5, false);
      prop(8, x - 28, y);
      worldIcon(28, x, y - 27, 24);
      return;
    case "graze": {
      const a = p.pets[j];
      spritePet(
        a.kind,
        x,
        y,
        true,
        Math.cos(streetTime * 0.32 + j * 2) < 0,
        false,
        a.coat,
        true,
      );
      return;
    }
    case "flag":
    case "race":
      post(x, y, 53);
      pennant(
        x + 2,
        y - 52,
        o.tag === "flag"
          ? fabrics[ld("flagColor")]
          : j === ld("lap")
            ? fabrics[6]
            : colors,
        j,
        true,
      );
      if (o.tag === "flag" && ld("ward"))
        ring(x, y, realmRadius() * 32, "#8feeffa1");
      return;
    case "public":
      prop([11, 17, 4, 24][j], x, y);
      return;
    case "household":
      prop(3, x, y);
      campLight(x - 17, y - 20);
      return;
    case "decor": {
      const n = ld("style") - 1;
      box(x - 18, y - 4, 36, 6, fabrics[n % 10][1]);
      prop(decorKind(n), x, y);
      return;
    }
    case "relic":
      prop(24, x, y);
      worldIcon(
        40 + Math.floor((ld("display") - 1) / 10),
        x,
        y - 32 + Math.sin(t * 2) * 2,
        19,
      );
      return;
    case "story":
      return storyArt(o, x, y);
    case "cargo":
      supplyBox(x, y - 5);
      for (let d of [-1, 1]) {
        oval(x + 8 * d, y, 5, 5, ink);
        oval(x + 8 * d, y, 3, 3, "#dda66b");
      }
      return;
    case "festival":
      post(x, y, 59);
      campLight(x, y - 59, produceColors[j + 1]);
      pennant(x + 3, y - 51, fabrics[j], j);
      prop(28 + j, x, y);
      return;
    default: {
      const kid = o.tag === "child";
      c.save();
      c.translate(x, y);
      if (kid) c.scale(0.74, 0.74);
      figure(
        { ...npcLook(j % 36), local: true },
        0,
        0,
        o.tag !== "merchant",
        o.tag === "buyer"
          ? clock() % 0.96 > 0.55
            ? 1
            : -1
          : Math.sign(Math.cos(streetTime * 0.39 + j)) || 1,
      );
      c.restore();
      if (o.tag === "buyer" && ld("sold") && clock() % 0.96 > 0.55) {
        worldIcon(8, x - 9, y - 15, 12);
        if (dist(o, p) < 5)
          smallCaption(x, y - 46, dual("ของร้านนี้ดีจริง", "I’ll be back!"));
      }
    }
  }
}
function lifeDawn() {
  if (ld("grant") === 1) xp(5);
  if (ld("grant") === 2) p.inv[8]++;
  if (ld("grant") === 3) p.inv[7]++;
  if (ld("council")) p.gold += ld("council") * (ld("levy") + 1) * 3;
  if (ld("child")) gainLife("childDays");
  if (ld("banks")) gainLife("seeds", ld("banks"));
}
function dailyTask(key) {
  if (ld(key) === p.day) {
    note(dual("กลับมาพรุ่งนี้", "Return tomorrow"));
    return false;
  }
  p.life[key] = p.day;
  return true;
}
function racePoint(a, n) {
  return {
    x: a.x + [6, 6, 0, 0][n] * (a.x < N - 8 ? 1 : -1),
    y: a.y + [0, 5, 5, 0][n] * (a.y < N - 8 ? 1 : -1),
  };
}
function raceStart() {
  if (room || !p.riding)
    return note(dual("ขึ้นขี่คู่หูก่อน", "Mount a companion outdoors"));
  p.life.race = (p.y | 0) * N + (p.x | 0) + 1;
  p.life.lap = 0;
  p.life.startTime = Math.round(clock() * 100);
  p.pin = racePoint(lifeSpot("race"), 0);
  resume();
}
function ranchPage() {
  const pet = p.pets[p.buddy];
  career(
    4,
    "<p>" +
      dual(
        "คู่หูที่พักอยู่จะเดินเล่นรอบรั้ว • ตั้งรั้วบนพื้นหญ้า",
        "Resting companions graze near your fence. Place it on grass.",
      ) +
      "</p>" +
      btn(dual("ตั้งรั้วที่นี่", "Set fence here"), "putLife('ranch')", true, 31) +
      (ld("ranch")
        ? btn(dual("ไปที่รั้ว", "Track fence"), "pinLife('ranch')", false, 37)
        : "") +
      btn(dual("คู่หู", "Companions"), "petPage()", false, 28) +
      btn(dual("บ้านอุ้งเท้า", "Pet shop"), "petShop()", false, 28) +
      (pet
        ? btn(
            dual("ช่วยหา", "Forage") + " · " + tr(items[petWork(pet)]),
            "forage()",
            false,
            2,
          )
        : "") +
      btn(dual("แข่งขี่ผ่านธง 4 จุด", "Four-flag race"), "raceStart()", true, 23) +
      (ld("record")
        ? "<small>" +
          dual("ดีที่สุด ", "Best ") +
          (ld("record") * 0.6).toFixed(1) +
          "s</small>"
        : "") +
      btn(dual("สมุดลายขน", "Coat book"), "catalogue(10)", false, 28),
  );
}
function petWork(a) {
  return [
    5, 2, 0, 10, 4, 11, 3, 6, 2, 5, 1, 2, 10, 3, 8, 11, 1, 6, 2, 1, 11, 6, 8, 9,
  ][a.kind];
}
function forage() {
  let a = p.pets[p.buddy];
  if (!a || !dailyTask("work" + a.kind)) return;
  let n = 1 + Math.floor(a.bond / 5);
  p.inv[petWork(a)] += n;
  resume();
  note(tr(items[petWork(a)]) + " +" + n);
}
function cargoTarget() {
  const a = tunnels[ld("cargo") - 1];
  return ld("passed") ? center(tunnelExit(a).i) : a;
}
function deliveryPage() {
  const i = z(),
    gate = tunnels.slice().sort((a, b) => dist(a, p) - dist(b, p))[0];
  let body =
    "<p>" +
    dual(
      "ขนสินค้าผ่านอุโมงค์แล้วส่งที่กลางเมืองปลายทาง",
      "Take freight through the marked tunnel and deliver it in town.",
    ) +
    "</p>";
  if (!ld("cargo")) {
    const item = needs[gate.i];
    body +=
      "<p>" +
      tr(zones[gate.i]) +
      " → " +
      tr(zones[tunnelExit(gate).i]) +
      "</p>" +
      [1, 3, 5]
        .map((n) =>
          btn(
            tr(items[item]) +
              " ×" +
              n +
              "　+" +
              (40 + price(item) * n * 2) +
              " ●",
            "takeCargo(" + tunnels.indexOf(gate) + "," + n + ")",
            false,
            item,
          ),
        )
        .join("");
  } else
    body +=
      btn(
        dual("ตามเส้นทาง", "Track") +
          " · " +
          tr(
            zones[
              ld("passed")
                ? tunnelExit(tunnels[ld("cargo") - 1]).i
                : tunnels[ld("cargo") - 1].i
            ],
          ),
        "markCargo()",
        true,
        37,
      ) +
      btn(dual("ส่งของ", "Deliver"), "unload(false)", false, 33) +
      btn(dual("ยกเลิกและรับของคืน", "Return cargo"), "unload(true)");
  career(
    5,
    body +
      "<p>" +
      dual("ส่งสำเร็จ ", "Deliveries ") +
      ld("deliveries") +
      "</p>" +
      btn(dual("ตลาด", "Market"), "shop()", false, 35),
  );
}
function markCargo() {
  const { x, y } = cargoTarget();
  p.pin = { x, y };
  resume();
}
function takeCargo(k, n) {
  let item = needs[tunnels[k].i];
  if (ld("cargo") || !take([[item, n]])) return;
  Object.assign(p.life, {
    cargo: k + 1,
    load: n,
    passed: 0,
    fee: 40 + price(item) * n * 2,
  });
  markCargo();
}
function unload(cancel) {
  if (!ld("cargo")) return;
  if (cancel) p.inv[needs[tunnels[ld("cargo") - 1].i]] += ld("load");
  else {
    if (!ld("passed") || room || dist(p, cargoTarget()) > 6)
      return note(dual("ตามหมุดไปส่งกลางเมือง", "Follow the marker into town"));
    p.gold += ld("fee");
    gainLife("deliveries");
    gainLife("fame", 2);
    note("+" + ld("fee") + " ●");
  }
  p.life.cargo = 0;
  p.pin = null;
  resume();
}

function seedBankText() {
  let i = z(),
    fav = cropsList().filter((_, k) => k && (k - 1) % 4 === seasonIndex());
  return (
    "<p>" +
    dual("ผลผลิตตามฤดู +1 • ", "Seasonal yield +1 • ") +
    fav.join(" / ") +
    "</p>" +
    (!ld("bank" + i)
      ? btn(
          dual("ฝากธนาคารหมู่บ้าน • เมล็ด 3", "Village seed bank • 3 seeds"),
          "depositSeeds()",
          false,
          5,
        )
      : "<small>" +
        dual(
          "มีแปลงเพาะที่บ้านผู้นำ • เมล็ด +1 ต่อวัน",
          "Nursery at the village leader • +1 seed daily",
        ) +
        "</small>") +
    (ld("seeds")
      ? btn(
          dual("รับเมล็ด ", "Collect seeds ") + ld("seeds"),
          "claimSeeds()",
          true,
          5,
        )
      : "")
  );
}
function depositSeeds() {
  if (ld("bank" + z()) || !take([[5, 3]])) return;
  gainLife("bank" + z());
  gainLife("banks");
  save();
  gardenPage();
}
function claimSeeds() {
  p.inv[5] += ld("seeds");
  p.life.seeds = 0;
  save();
  gardenPage();
}
function trapText() {
  let key = "trap" + z();
  return (
    "<p>" +
    dual("ฝูงปลาช่วงนี้ • ", "Current catch • ") +
    catalogName(5, fishHere()) +
    "</p>" +
    btn(
      ld(key)
        ? ld(key) > clock() * 100
          ? dual("ลอบปู • รอ 4 ชั่วโมง", "Crab pot • soak for 4h")
          : dual("เก็บลอบ", "Pull pot")
        : dual(
            "วางลอบที่ท่า • ไม้ 2 ข้าว 1",
            "Set a pot at the pier • 2 wood, 1 rice",
          ),
      "useTrap()",
      false,
      3,
    )
  );
}
function useTrap() {
  let key = "trap" + z();
  if (room || !objects.some((o) => o.type === "fish" && dist(p, o) < 2.1))
    return note(dual("ไปที่ท่าตกปลา", "Head to a pier"));
  if (ld(key)) {
    if (ld(key) > clock() * 100) return note(dual("รอก่อน", "Still soaking"));
    p.life[key] = 0;
    p.inv[3] += 2;
    catchSpecies();
    if ((z() + p.day) % 3 === 0) p.inv[9]++;
    note(dual("เก็บลอบแล้ว • ปลา +2", "Pot collected • fish +2"));
  } else if (
    take([
      [0, 2],
      [4, 1],
    ])
  )
    p.life[key] = Math.round((clock() + 4) * 100);
  save();
  fishBook();
}
function drawTrap(o, x, y) {
  let k = ld("trap" + o.i);
  if (k) {
    let u = x + Math.sign(piers[o.i][0]) * 28,
      v = y + 9 + Math.sin(t * 2) * 2;
    oval(u, v + 2, 11, 4, "#84ebff");
    box(u - 7, v - 9, 14, 11, ink);
    for (let j = -5; j <= 5; j += 3) box(u + j, v - 8, 2, 9, "#cf8652");
    box(u - 7, v - 7, 14, 2, "#ffcf7e");
    if (k <= clock() * 100) alertGem(u, v - 21, 1);
  }
  const f = fishHere();
  for (let j = 0; j < 3; j++) {
    const dx = x + Math.sin(t * 0.86 + j * 0.47) * 19,
      dy = y + 19 + Math.cos(t + j * 1.2) * 4;
    oval(dx, dy, 5, 1.8, "#17365486");
    box(dx, dy, 3, 1, produceColors[(f + 2) % 11]);
  }
}
function pantryText() {
  const learned = Array.from({ length: 20 }, (_, i) => i).filter((i) =>
    ld("learned" + i),
  );
  let html =
    btn(dual("ตำรับยา", "Brew potions"), "catalogue(7)", false, 7) +
    btn(dual("สูตรประจำถิ่น", "Regional dishes"), "catalogue(6)", false, 8);
  html += ld("ferment")
    ? btn(
        dual("เปิดไหหมัก • ", "Open jar • ") +
          (clock() * 100 - ld("ferment") >= 600
            ? dual("บ่มเต็มที่", "Mature")
            : dual("รสอ่อน", "Mild")),
        "brewJar()",
        false,
        4,
      )
    : btn(
        dual("หมักข้าวและน้ำผึ้ง • ข้าว 2 น้ำผึ้ง 1", "Ferment • 2 rice, 1 honey"),
        "brewJar()",
        false,
        4,
      );
  html +=
    "<p>" +
    dual("กินที่โรงเตี๊ยมเพื่อจดสูตร • ", "Dine at inns to learn recipes • ") +
    learned.length +
    "/20</p>";
  for (const k of learned)
    html += btn(
      tr(dishes[k]) + " • " + tr(items[k % 2 ? 3 : 4]) + " + " + tr(items[2]),
      "repeatDish(" + k + ")",
      false,
      8,
    );
  return html;
}
function repeatDish(k) {
  if (
    !ld("learned" + k) ||
    !take([
      [k % 2 ? 3 : 4, 1],
      [2, 1],
    ])
  )
    return;
  gainLife("meal" + (k % 12));
  gainLife("kitchen");
  save();
  fieldKitchen();
  note(cookMenu()[k % 12] + " +1");
}
function brewJar() {
  if (ld("ferment")) {
    let ripe = clock() * 100 - ld("ferment") >= 600;
    gainLife(ripe ? "meal2" : "meal10", ripe ? 2 : 1);
    p.life.ferment = 0;
  } else {
    if (!ld("honey")) return note(dual("ต้องใช้น้ำผึ้ง", "Honey required"));
    if (!take([[4, 2]])) return;
    gainLife("honey", -1);
    p.life.ferment = Math.round(clock() * 100);
  }
  save();
  fieldKitchen();
}
