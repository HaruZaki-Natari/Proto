// Interiors use tile coordinates. The same props drive drawing, selection and the radar.
const dishes =
  "สตูว์ เนื้อย่าง พาย ซุปเห็ด ข้าวอบ ปลานึ่ง ขนมปัง ราเมน ชา เค้ก พุดดิ้ง ซาชิมิ ข้าวปั้น ไข่ม้วน เกี๊ยว ไก่ทอด ซี่โครง พาสต้า แกงหวาน วาฟเฟิล".split(
    " ",
  );
const finishes = [
    "#b86f49",
    "#626291",
    "#447978",
    "#865165",
    "#587493",
    "#99714a",
  ],
  timbers = ["#f4ba76", "#b2b5ef", "#72dfbe", "#f48aa4", "#8fd3ff", "#ffd96c"];
function enterSite(o, allowed = false) {
  if (o.sub === 4 && !allowed && !p.favors[o.id])
    return page(
      "ปราสาท · " + zones[o.i],
      "<p>แสดงตราภารกิจประจำเมือง</p>" +
        btn("ขออนุญาตเข้า", "permit(" + o.id + ")", true, 34) +
        btn("ภารกิจประจำเมือง", "talk(" + o.i + ")"),
    );
  room = { site: o, key: o.id, w: 14, h: 10, x: 7, y: 8, level: 0 };
  shots = [];
  resume();
  note(placeTitle(o));
}
function permit(id) {
  let o = cells[id];
  if (!o || dist(o, p) > 2) return;
  if (p.quests[o.i] !== 2) return note("ทำภารกิจประจำเมืองก่อน");
  p.favors[id] = 1;
  enterSite(o, true);
}
function exitBuilding() {
  if (room?.order && !room.order.paid)
    return page(
      "ยังไม่ได้จ่ายเงิน",
      btn("กลับไปจ่าย", "resume()", true, 35) + btn("วิ่งหนี", "flee()", false, 30),
    );
  room = null;
  blink = 1;
  resume();
}
function flee() {
  let q = room.order;
  if (!q || q.paid) return;
  if (q.arm) keepWeapon(q.n, q.rack);
  p.bill = 0;
  p.fine += q.price + 18;
  p.life.fineTown = z() + 1;
  room = null;
  guard = null;
  resume();
  note("ยามกำลังตามมา");
}
function chase(dt) {
  if (!p.fine || (ld("fineTown") && ld("fineTown") !== z() + 1)) {
    guard = null;
    return;
  }
  if (!guard || dist(guard, p) > 25)
    guard = {
      x: p.x + 3,
      y: p.y + 2,
      guard: true,
      type: "citizen",
      j: 0,
      i: z(),
      id: -3,
    };
  let d = dist(p, guard);
  guard.idle = d < 0.68;
  if (d < 0.68) {
    if (t > (guard.next || 0)) {
      guard.next = t + 3;
      let n = Math.min(p.gold, p.fine, 10);
      p.fine -= n;
      p.gold -= n;
      note("ค่าปรับ · " + p.fine + " ●");
    }
    return;
  }
  guard.dir = Math.sign(p.x - guard.x) || 1;
  guard.x += ((p.x - guard.x) * dt * 3.5) / d;
  guard.y += ((p.y - guard.y) * dt * 3.5) / d;
}
function finePage() {
  page(
    "ค่าปรับ",
    btn(
      (ld("fineTown") ? tr(zones[ld("fineTown") - 1]) + " · " : "") +
        "จ่ายเงิน · " +
        p.fine +
        " ●",
      "if(pay(p.fine)){p.fine=0;guard=null;resume()}",
      true,
      35,
    ),
  );
}
function roomProps() {
  const { site, level } = room,
    sub = site.sub,
    i = site.i,
    flip = (i + site.id) % 2,
    props = [];
  function put(x, y, type, k, n = 0) {
    props.push({ x: flip ? 14 - x : x, y, k, type, n });
  }
  if (!level) put(7, 9.4, "ออก", "exit");
  if ([4, 5].includes(sub))
    put(12.6, 1.5, level ? "ลงบันได" : "ขึ้นบันได", "stairs");
  if (level || sub === 4 || sub === 5) {
    const layout = (site.id + level + site.i) % 3;
    put([3, 4.7, 2][layout], [2, 3, 5][layout], "นั่ง", "seat");
    put([3, 2, 4][layout], [4, 2, 4][layout], "อ่าน", "story");
    put(10, [5, 4, 5.5][layout], "คุย", "owner");
    put([2, 4, 3][layout], [7, 8, 7][layout], "นั่ง", "seat");
    put([11, 9, 12][layout], 7, "อ่าน", "story");
    return props;
  }
  put(
    3,
    2.5,
    [
      "สั่งอาหาร",
      "จ่ายเงิน",
      "เครื่องประดับ",
      "เรียนวิชา",
      "",
      "",
      "ร้านสัตว์",
      "ร้านยา",
      "ยุ้งฉาง",
      "ตลาด",
      "ร้านช่าง",
    ][sub],
    "counter",
  );
  if (!sub) {
    put(5.25, 2.5, "โหลทิป", "tip");
    put(10.6, 2.5, "จ่ายเงิน", "checkout");
    for (let x of [3 - (i % 3) * 0.17, 10.5 + (i % 4) * 0.12])
      for (let y of [5.4 + (i % 3) * 0.15, 7.9 + (i % 2) * 0.2])
        put(x, y, "นั่ง", "seat");
  } else if (sub === 10) {
    for (let j = 0; j < 6; j++)
      put(
        [2.4, 4.8, 10.6][j % 3],
        j < 3 ? 5.1 : 7.75,
        implementsList[j % 3],
        "tool",
        j,
      );
  } else if (sub === 1) {
    for (let j = 0; j < 8; j++)
      put([1.5, 4.6, 9.4, 12.5][j % 4], j < 4 ? 5 : 7.7, "หยิบ", "rack", j);
  } else if (sub === 2) {
    for (let j = 0; j < 8; j++)
      put(
        [1.65, 4.6, 9.4, 12.35][j % 4],
        j < 4 ? 5 : 7.65,
        j < 4 ? "ลองชุด" : "เครื่องประดับ",
        j < 4 ? "suit" : "style",
        j % 4,
      );
  } else
    for (let j = 0; j < 4; j++)
      put(
        j % 2 ? 10 : 3,
        j < 2 ? 5.3 : 7.8,
        ["", "", "", "เรียนวิชา", "", "", "ร้านสัตว์", "ร้านยา", "ยุ้งฉาง", "ตลาด"][
          sub
        ],
        "counter",
        j,
      );
  return props;
}
function venueAction(a) {
  if (!a) return note("เดินเข้าใกล้สินค้า");
  let o = room.site,
    i = o.i,
    sub = o.sub;
  switch (a.k) {
    case "exit":
      return exitBuilding();
    case "stairs":
      room.level = 1 - room.level;
      room.y = 2.5;
      return resume();
    case "seat":
      return sit(a);
    case "story":
      return page(zones[i], "<p>" + lore[i] + "</p>");
    case "owner":
      return talk(i);
    case "tip":
      return page(
        "โหลทิป",
        [1, 5, 10]
          .map((n) => btn(n + " ●", "tip(" + n + ")", false, 35))
          .join(""),
      );
    case "checkout":
      return checkout();
    case "rack":
      return inspectRack(a.n);
    case "tool":
      return kitPage(a.n % 3);
    case "suit":
      return trySuit(a.n);
    case "style":
      return styles(a.n);
    case "counter":
      return [
        menuFood,
        checkout,
        styles,
        school,
        null,
        null,
        petShop,
        () => stock(7),
        () => stock(5),
        shop,
        kitPage,
      ][sub]();
  }
}
function tip(n) {
  if (pay(n)) {
    p.friend[z()] = (p.friend[z()] || 0) + 1;
    beep(860);
    resume();
  }
}
function sit(a) {
  room.sitting = a;
  facingNorth = false;
  if (room.site?.sub === 0) face = a.x < 7 ? 1 : -1;
  room.origin = { x: room.x, y: room.y };
  room.x = a.x;
  room.y = a.y;
  walking = false;
  resetInput();
  if (room.order && !room.order.arm && !room.order.eaten) room.eatAt = t + 1.65;
  beep(330);
}
function getUp() {
  if (room.eatAt) return note("กำลังกิน");
  Object.assign(room, room.origin);
  room.sitting = null;
  if (room.order?.eaten && room.order.paid) room.order = null;
}
function dining() {
  if (room.eatAt && t >= room.eatAt) {
    let q = room.order;
    room.eatAt = 0;
    q.eaten = true;
    p.life["learned" + q.n] = 1;
    p.hp = Math.min(maxhp(), p.hp + q.hp);
    p.mp = Math.min(maxmp(), p.mp + q.mp);
    note("อิ่มแล้ว · +" + q.hp + " HP · +" + q.mp + " MP");
    save();
  }
}
function dish(n) {
  const o = room.site,
    j = (o.i * 7 + n * 3 + (o.id % 7)) % 20;
  return {
    n: j,
    name: dishes[j] + " · " + zones[o.i],
    hp: 18 + (j % 6) * 9,
    mp: 6 + (j % 5) * 6,
    price: 6 + (j % 8) + n,
    icon: [8, 10, 4, 3, 2, 9][n],
  };
}
function menuFood() {
  if (room.order) return checkout();
  page(
    "โรงเตี๊ยม · " + zones[z()],
    '<small>สั่งแล้วเดินไปนั่งที่โต๊ะ</small><div class="tiles">' +
      Array.from({ length: 6 }, (_, n) => {
        let q = dish(n);
        return card(
          miniature(28 + q.n),
          q.name,
          "orderMeal(" + n + ")",
          false,
          q.price + " ● · +" + q.hp + " HP · +" + q.mp + " MP",
        );
      }).join("") +
      "</div>",
  );
}
function orderMeal(n) {
  if (room.order) return;
  room.order = dish(n);
  p.bill = room.order.price;
  resume();
}
function weaponAt(j) {
  let n = (j + room.site.i) % 4;
  return {
    arm: true,
    rack: j,
    n,
    icon: 13 + n,
    name: weapons[n] + (j >= 4 ? " +1" : "") + " · " + zones[z()],
    price: 15 + n * 4 + (j >= 4 ? 10 : 0),
  };
}
function inspectRack(j) {
  let q = weaponAt(j);
  if (room.order) {
    if (room.order.rack !== j) return note("คืนของที่ชั้นเดิมก่อน");
    return page(q.name, btn("วางคืน", "room.order=null;resume()", true, q.icon));
  }
  page(
    q.name,
    btn("หยิบ · " + q.price + " ●", "holdArm(" + j + ")", true, q.icon) +
      "<p>จ่ายที่เคาน์เตอร์หรือวางคืนที่ชั้นเดิม</p>",
  );
}
function holdArm(j) {
  if (room.order) return;
  room.order = weaponAt(j);
  resume();
}
function keepWeapon(n, rack) {
  if (!p.unlocked.includes(n)) p.unlocked.push(n);
  else if (p.sword < 10) p.sword++;
  if (rack >= 4 && p.sword < 10) p.sword++;
  p.weapon = n;
  p.dartMode = false;
}
function checkout() {
  let q = room.order;
  if (!q || q.paid) return note("ไม่มีรายการค้างจ่าย");
  page(q.name, btn("จ่ายเงิน · " + q.price + " ●", "settle()", true, q.icon));
}
function settle() {
  let q = room.order;
  if (!q || q.paid || !pay(q.price)) return;
  q.paid = true;
  p.bill = 0;
  if (q.arm) keepWeapon(q.n, q.rack);
  if (q.arm || q.eaten) room.order = null;
  resume();
}
function suitAt(j) {
  return 6 + ((room.site.i * 3 + j * 7) % 10);
}
function suitPrice(n) {
  return 26 + (n - 6) * 4;
}
function trySuit(j) {
  const n = suitAt(j),
    owned = ownsLook(n);
  page(
    tr(siteNames[2]) + " · " + p.gold + " ●",
    '<div class="fitting">' +
      stage({ ...p, outfit: n }) +
      "</div>" +
      "<p>" +
      tr(zones[room.site.i]) +
      " · " +
      tr(outfits[n]) +
      "</p>" +
      btn(
        owned
          ? "สวมใส่"
          : dual("ซื้อแล้วสวม", "Buy & wear") + " · " + suitPrice(n) + " ●",
        "purchaseSuit(" + j + ",true)",
        true,
        27,
      ) +
      (owned
        ? ""
        : btn(
            dual("ซื้อเก็บ", "Buy for wardrobe"),
            "purchaseSuit(" + j + ",false)",
            false,
            18,
          )) +
      btn("กลับ", "resume()", false, 30),
  );
}
function purchaseSuit(j, wear) {
  if (room?.site?.sub !== 2 || !Number.isInteger(j) || j < 0 || j > 3) return;
  const n = suitAt(j);
  if (!ownsLook(n)) {
    if (!pay(suitPrice(n))) return;
    p.suits.push(n);
  }
  if (wear) p.outfit = n;
  beep(758);
  resume();
  note(tr(outfits[n]) + " ✓");
}
function styleID(j) {
  return 1 + (j % 3) * 12 + ((room.site.i + Math.floor(j / 3) * 5) % 12);
}
function styles(j = 0) {
  let id = styleID(j);
  page(
    siteNames[2],
    '<div class="tiles">' +
      Array.from({ length: 6 }, (_, m) => {
        let v = styleID(m);
        return card(
          actor({
            ...p,
            [["hat", "scarf", "back"][m % 3]]: ((v - 1) % 12) + 1,
          }),
          adornNames[m % 3] + " №" + (((v - 1) % 12) + 1),
          "styles(" + m + ")",
          m === j,
        );
      }).join("") +
      "</div>" +
      btn(
        p.closet.includes(id) ? "สวมใส่" : "ซื้อ · 24 ●",
        "wearStyle(" + j + ")",
        true,
        27,
      ),
  );
}
function wearStyle(j) {
  let id = styleID(j);
  if (!p.closet.includes(id)) {
    if (!pay(24)) return;
    p.closet.push(id);
  }
  p[["hat", "scarf", "back"][j % 3]] = ((id - 1) % 12) + 1;
  resume();
}
function stock(k) {
  page(
    siteNames[room.site.sub],
    [k, k === 7 ? 2 : 4, k === 7 ? 6 : 8]
      .map((n) =>
        btn(
          items[n] + " · " + price(n) + " ●",
          "if(pay(price(" + n + "))){p.inv[" + n + "]++;resume()}",
          false,
          n,
        ),
      )
      .join(""),
  );
}
function roomHint() {
  let q = room.order;
  return room.sitting
    ? room.eatAt
      ? "กำลังกิน"
      : "ลุกขึ้น"
    : q
      ? (q.eaten ? "จ่ายเงิน" : q.name) + " · " + (q.paid ? "✓" : q.price + " ●")
      : room.site
        ? placeTitle(room.site)
        : "บ้าน Lv." + p.house + " · " + (room.level + 1) + "F";
}
function school() {
  page(
    "สำนักฝึก",
    btn(
      dual("เรียนธาตุและวิวัฒนาการ", "Elements & evolution"),
      "classPage()",
      true,
      29,
    ) +
      '<small>ซื้อวิชาแรกแล้วใช้แต้มดาวเรียนขั้นต่อไป</small><div class="tiles">' +
      branches
        .slice(9)
        .map((s, j) =>
          card(
            glyph([13, 30, 16, 29, 21, 17][j]),
            s,
            "lesson(" + (j + 9) + ")",
            p.lessons.includes(j + 9),
            p.lessons.includes(j + 9) ? "ผังทักษะ" : "30 ●",
          ),
        )
        .join("") +
      "</div>",
  );
}
function lesson(i) {
  if (!p.lessons.includes(i)) {
    if (!pay(30)) return;
    p.lessons.push(i);
    if (!learn(i * 5)) p.nodes.push(i * 5);
    save();
  }
  skillBook(i);
}
// Per-address blueprints. Offset 100 is the upper floor. Reserve the central aisle and door landings.
const furnitureNames =
    "รื้อ เก้าอี้ โซฟา โต๊ะชา ชั้นหนังสือ ตู้เสื้อผ้า ตู้เก็บของ แจกัน กระถาง ต้นสน ตู้ปลา น้ำพุ พรมแดง พรมคราม โคมทอง โคมดาว เตาผิง เตาอบ เตียง โต๊ะช่าง เปียโน ฉากกั้น นาฬิกา หุ่นซ้อม แท่นผลึก".split(
      " ",
    ),
  furnitureIcons = [
    30, 23, 23, 8, 24, 27, 33, 2, 2, 0, 3, 9, 19, 37, 22, 25, 23, 8, 32, 31, 39,
    0, 36, 17, 6,
  ];
let brush = 1,
  category = 0;
function planFor(o = room) {
  let k = o.key;
  return (p.homes[k] ??= { theme: k % 6, roof: k % 6, plan: 0, decor: {} });
}
function reserved(n) {
  let u = n % 10,
    v = Math.floor(n / 10);
  return (
    u === 4 ||
    u === 5 ||
    v === 2 ||
    v === 0 ||
    (v === 1 && u === 7) ||
    (v === 4 && (u < 2 || u > 7))
  );
}
function decorate(group = category) {
  if (room?.sitting) return note("ลุกขึ้น");
  if (!room || room.site) return note("เข้าบ้านของคุณก่อน");
  category = group;
  let h = planFor(),
    base = room.level * 100;
  let html =
    '<nav class="design">' +
    ["ห้อง", "สวน", "แสง", "งาน", "แบบบ้าน"]
      .map((s, j) => btn(s, "decorate(" + j + ")", j === group, -1))
      .join("") +
    "</nav>";
  if (group === 4) {
    html +=
      ["พื้น", "หลังคา", "ผังบ้าน"]
        .map(
          (s, i) =>
            "<h3>" +
            s +
            '</h3><div class="range">' +
            Array.from({ length: i === 2 ? 3 : 6 }, (_, j) =>
              btn(
                i === 2
                  ? ["ห้องโถง", "ห้องคู่", "สองชั้น"][j]
                  : '<i style="background:' +
                      (i ? timbers : finishes)[j] +
                      ';width:22px;height:22px;border-radius:5px"></i>',
                "finishHouse(" + i + "," + j + ")",
                h[["theme", "roof", "plan"][i]] === j,
                -1,
              ),
            ).join("") +
            "</div>",
        )
        .join("") +
      "<h3>" +
      (lang === "th"
        ? "จัดห้องอัตโนมัติ · ดูผังก่อนสร้าง"
        : "Room presets · Preview changes") +
      '</h3><div class="tiles">' +
      ["ห้องโถง", "สวน", "โต๊ะช่าง"]
        .map((s, j) => card(miniature([2, 9, 19][j]), s, "furnish(" + j + ")"))
        .join("") +
      "</div>" +
      btn("จ้างช่าง", "carpenter()", false, 31);
  } else {
    html +=
      '<div class="tiles">' +
      Array.from({ length: 6 }, (_, j) => j + 1 + group * 6)
        .map((n) =>
          card(
            miniature(n),
            furnitureNames[n],
            "brush=" + n + ";decorate()",
            brush === n,
          ),
        )
        .join("") +
      "</div><small>" +
      furnitureNames[brush] +
      " · " +
      items[brush >= 14 ? 1 : 0] +
      " × 1 · " +
      (room.level + 1) +
      'F</small><div class="floorPlan">' +
      Array.from(
        { length: 50 },
        (_, j) =>
          "<button " +
          (reserved(j) ? "disabled" : "") +
          ' aria-label="' +
          (j + 1) +
          '" onclick="paintHome(' +
          j +
          ')">' +
          (h.decor[base + j]
            ? miniature(h.decor[base + j])
            : reserved(j)
              ? ""
              : "＋") +
          "</button>",
      ).join("") +
      "</div>" +
      btn("รื้อ · คืนวัสดุ", "brush=0;decorate()", !brush, 30);
  }
  page("แต่งบ้าน", html + btn("เสร็จ", "resume()", true, 34));
}
function paintHome(n) {
  if (reserved(n) || n < 0 || n >= 50) return;
  let h = planFor(),
    id = room.level * 100 + n,
    old = h.decor[id];
  if (old === brush) return;
  if (!old || !brush || old >= 14 !== brush >= 14) {
    if (brush && !take([[brush >= 14 ? 1 : 0, 1]])) return;
    if (old) p.inv[old >= 14 ? 1 : 0]++;
  }
  if (brush) h.decor[id] = brush;
  else delete h.decor[id];
  save();
  decorate();
}
function finishHouse(i, n) {
  let h = planFor();
  if (i === 2 && n !== 2 && room.level) return note("ลงบันได");
  h[["theme", "roof", "plan"][i]] = n;
  save();
  decorate();
}
function homeProps() {
  let h = planFor(),
    w = room.w,
    out = [{ x: 4.5, y: 1.6, k: "editor", type: "แต่งบ้าน" }];
  if (h.plan === 2)
    out.push({
      x: w - 3.5,
      y: 3.1,
      k: "stairs",
      type: room.level ? "ลงบันได" : "ขึ้นบันได",
    });
  for (let [id, n] of Object.entries(h.decor)) {
    if (Math.floor(id / 100) !== room.level) continue;
    let u = id % 10,
      v = Math.floor((id % 100) / 10);
    out.push({
      x: 1.2 + (u * (w - 2.4)) / 9,
      y: 2.55 + (v * (room.h - 4.8)) / 4,
      n,
      k: "placed",
      type: furnitureNames[n],
    });
  }
  return out;
}
function homeAction(a) {
  let n = a.n;
  if (a.k === "editor") return decorate();
  if (a.k === "stairs") {
    room.level = 1 - room.level;
    return resume();
  }
  if (n <= 2) return sit(a);
  if (n === 4) return archive();
  if (n === 5) return wardrobe();
  if (n === 6) return storagePage();
  if (n === 17) return fieldKitchen();
  if (n === 10) return fishBook();
  if (n === 19) return craft();
  if (n === 18) return home();
  if (n === 20) {
    beep(260 + (Math.floor(t * 2) % 6) * 45, 0.5);
    return;
  }
  if (n === 22) return note(Math.floor(p.time) + "h");
  if (n === 23) return skillBook();
  if ([3, 11, 16, 24].includes(n)) {
    p.mp = maxmp();
    return note("ฟื้นมานาแล้ว");
  }
  return decorate(Math.floor((n - 1) / 6));
}
function stairs(x, y) {
  for (let j = 0; j < 6; j++) {
    box(x - 18, y - 6 * j, 36, 7, ink);
    box(x - 17, y - 6 * j, 34, 4, "#e6ab64");
    box(x - 16, y - 6 * j, 32, 1, "#fff4c6");
  }
}
function decorArt(a) {
  const x = X(a.x),
    y = Y(a.y),
    n = a.n;
  if (a.k === "stairs") return stairs(x, y);
  if (a.k === "editor") {
    box(x - 10, y - 22, 20, 23, ink);
    box(x - 8, y - 20, 16, 18, "#3e7096");
    worldIcon(32, x, y - 11, 16);
    return;
  }
  if (a.k === "seat") return prop(1, x, y);
  if (n === 11) return park("fountain", x, y);
  if (n === 12 || n === 13) {
    box(x - 16, y - 8, 32, 18, "#ffd081");
    box(x - 14, y - 6, 28, 14, n === 12 ? "#b34560" : "#395795");
    return;
  }
  oval(x, y, 14, 5, "#1e162455");
  prop(n, x, y);
  if (quality && [14, 15, 16, 24].includes(n))
    glow(x, y - 18, 42, n === 15 ? "#83daff72" : "#ffcb6277");
  if (n === 10) aquariumArt(x, y);
}
function homeDetails() {
  let h = planFor();
  if (room.level) {
    let id = room.key;
    for (let j = 1; j < room.w; j += 3)
      prop([25, 4, 9, 18, 15][(id + j) % 5], X(j), Y(0.87));
  }
  if (h.plan === 1)
    for (let x of [room.w * 0.32, room.w * 0.68])
      for (let j = 0; j < 3; j++) {
        box(X(x), Y(room.h / 2) - 25 + j * 10, 7, 12, ink);
        box(X(x) + 1, Y(room.h / 2) - 25 + j * 10, 5, 11, timbers[h.roof]);
      }
  drawPartner();
}
function drawDish(x, y, n) {
  prop(28 + (Math.floor(n) % 20), x, y + 3, 0.65);
  for (let i = 0; i < 3; i++)
    box(x + i * 3 - 3, y - 9 - ((t * 9 + i * 4) % 11), 2, 4, "#ffffff66");
}
function renderSite() {
  let { site: o, level: l } = room,
    i = (o.i + o.sub + o.id + l) % 6,
    base = finishes[i],
    trim = timbers[i],
    sub = o.sub;
  cx = Math.round(room.x * T - W / 2);
  cy = Math.round(room.y * T - H / 2);
  courtyard();
  let x = X(0),
    y = Y(0);
  box(x - 7, y - 62, 462, 390, "#38213d");
  for (let j = 0; j < 14; j++) {
    let u = x + j * 32;
    box(u, y - 57, 31, 57, base);
    box(u, y - 55, 31, 3, trim);
    box(u, y - 8, 31, 6, "#542f3c");
    if ((j + i) % 3 === 0) {
      box(u + 2, y - 47, 26, 33, ink);
      box(u + 5, y - 44, 20, 27, skyFrame.window);
      box(u + 14, y - 45, 2, 29, ink);
      box(u + 3, y - 35, 22, 2, ink);
      for (let s of [2, 23]) box(u + s, y - 48, 6, 34, trim);
    } else if (sub === 1) worldIcon(13 + (j % 4), u + 15, y - 29, 26);
    else {
      box(u + 5, y - 44, 21, 28, "#3e2937");
      for (let b = 0; b < 5; b++)
        box(u + 7 + b * 4, y - 38 + (b % 3), 3, 15, dyes[(i + j + b) % 12]);
      box(u + 3, y - 22, 26, 3, trim);
    }
    for (let k = 0; k < 20; k++) {
      let v = y + k * 16;
      box(u, v, 32, 16, base);
      box(u, v, 31, 15, rand(j, k, i) > 0.5 ? "#180d3533" : "#ffe0aa19");
      box(u, v, 31, 1, "#ffd39153");
      box(u + 3, v + 6, 12, 1, "#2a122b44");
    }
  }
  windowBeams(14, i);
  for (let k = 0; k < 3; k++)
    box(
      x + 182 + k * 4,
      y + 7 + k * 4,
      84 - k * 8,
      308 - k * 8,
      [ink, trim, ["#743249", "#374276", "#235356"][i % 3]][k],
    );
  for (let j = 0; j < 10; j++)
    for (let d of [-1, 1]) box(x + 222 + d * 26, y + 18 + j * 31, 4, 5, trim);
  shopDetails(o, i);
  if (sub === 10) {
    for (let n = 0; n < 5; n++) {
      const xx = X(7.75 + n * 1.15),
        yy = Y(0);
      box(xx - 11, yy - 43, 22, 39, ink);
      box(xx - 10, yy - 42, 20, 37, "#784736");
      box(xx - 9, yy - 41, 18, 2, trim);
      toolArt(
        (n + i) % 3,
        1 + (n % 3),
        xx,
        yy - 19,
        n % 2 ? 0.36 : -0.36,
        0.82,
      );
    }
    let sx = X(7),
      sy = Y(1);
    prop(16, sx, sy, 1.38);
    if (quality) glow(sx, sy - 16, 44 + Math.sin(t * 10) * 4, "#f5973777");
    for (let j = 0; j < 8; j++) {
      let time = (t * 0.7 + j * 0.22) % 1;
      box(
        sx + Math.sin(j * 26 + time) * 11,
        sy - 20 - time * 28,
        2,
        2,
        "#ffd478",
      );
    }
  }
  if ([4, 5].includes(sub)) {
    decorArt({ x: 9, y: 2, n: l ? 18 : 20 });
    decorArt({ x: 5, y: 7, n: l ? 10 : 4 });
    decorArt({ x: 4.8, y: 5.6, n: sub === 4 ? 24 : 3 });
  }
  for (let a of furniture().sort((a, b) => a.y - b.y)) {
    let u = X(a.x),
      v = Y(a.y);
    if (a.k === "stairs") {
      stairs(u, v);
      continue;
    }
    if (a.k === "exit") {
      box(u - 25, v - 2, 50, 19, trim);
      worldIcon(30, u, v + 5);
      continue;
    }
    if (a.k === "seat") {
      if (!sub) {
        let d = a.x < 7 ? 1 : -1;
        box(u + d * 34 - 20, v - 20, 40, 26, ink);
        box(u + d * 34 - 18, v - 18, 36, 19, "#b5744c");
        box(u + d * 34 - 17, v - 17, 34, 12, trim);
        drawDish(u + d * 34, v - 13, (a.y + o.i) | 0);
      }
      decorArt(a);
      continue;
    }
    if (a.k === "tool") {
      prop(19, u, v, 1.15);
      toolArt(a.n % 3, a.n < 3 ? 1 : 3, u, v - 26, -0.55);
      continue;
    }
    if (a.k === "suit") {
      const n = suitAt(a.n);
      oval(u, v + 2, 21, 6, ink);
      box(u - 16, v - 2, 32, 5, "#95553f");
      box(u - 16, v - 2, 32, 2, trim);
      figure(
        { ...npcLook(o.i + a.n), race: 0, outfit: n, mannequin: true },
        u,
        v - 3,
      );
      box(u - 11, v + 2, 23, 10, ink);
      c.fillStyle = ownsLook(n) ? "#88ffce" : "#ffdd96";
      c.font = "bold 8px sans-serif";
      c.fillText(ownsLook(n) ? "✓" : suitPrice(n) + "G", u - 8, v + 10);
      continue;
    }
    if (a.k === "style") {
      figure(
        {
          ...npcLook(o.i + a.n),
          mannequin: true,
          race: townRace(o.i),
          [["hat", "scarf", "back"][a.n % 3]]: ((styleID(a.n) - 1) % 12) + 1,
        },
        u,
        v,
      );
      continue;
    }
    if (a.k === "owner" || (a.k === "counter" && !a.n && a.y < 3))
      figure(
        { ...npcLook(o.i + 5), race: townRace(o.i), hat: (o.i % 12) + 1 },
        u,
        v - 17,
      );
    if (sub === 6 && a.y > 4) {
      let k = fauna(o.i)[a.n];
      spritePet(k, u, v, false, false, false, penCoat(k), true);
      continue;
    }
    oval(u, v + 2, 21, 5, "#130c244f");
    prop(a.k === "rack" ? 27 : sub === 8 ? 26 : 6, u, v, 1.2);
    if (a.k === "rack") {
      if (room.order?.rack !== a.n)
        worldIcon(weaponAt(a.n).icon, u, v - 25, 30);
    } else if (a.k === "counter" && !sub) drawDish(u, v - 18, o.i);
    else
      worldIcon(
        a.k === "tip"
          ? 9
          : a.k === "story"
            ? 24
            : a.k === "checkout"
              ? 35
              : siteIcons[sub],
        u,
        v - 21,
        21,
      );
  }
  drawPartner();
  let px = X(room.x),
    py = Y(room.y);
  person(px, py, p.hair, "#df3e3a", walking);
  let q = room.order;
  if (q && !q.eaten) {
    if (q.arm) worldIcon(q.icon, px + face * 14, py - 16, 25);
    else
      drawDish(
        px + face * 10,
        py - (room.eatAt ? 20 + Math.sin(t * 9) * 4 : 12),
        q.n,
      );
  }
  if (quality) for (let d of [2, 12]) glow(X(d), Y(2), 112, "#ffce791f");
}
function miniature(n) {
  return [11, 12, 13].includes(n)
    ? glyph(furnitureIcons[n])
    : '<i aria-hidden="true" class="miniature" style="background-position:' +
        ((n % 8) / 7) * 100 +
        "% " +
        Math.floor(n / 8) * 20 +
        '%"></i>';
}
function prop(n, x, y, scale = 1) {
  const a = $("interiors");
  if (!a.width && !a.naturalWidth) return;
  c.drawImage(
    a,
    (n % 8) * 40,
    Math.floor(n / 8) * 48,
    40,
    48,
    Math.round(x - 20 * scale),
    Math.round(y - 42 * scale),
    Math.round(40 * scale),
    Math.round(48 * scale),
  );
}
function shopDetails(o, i) {
  let sub = o.sub,
    seed = o.id + o.i,
    trim = timbers[i];
  for (let d of [0, 1]) {
    let x = X(d ? 13.45 : 0.55);
    for (let y of [Y(1.2), Y(3.9), Y(6.7), Y(9.2)]) {
      let k = [
        4, 5, 6, 8, 9, 10, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26,
      ][Math.floor(rand(seed, y + cy, d) * 18)];
      prop(k, x, y);
      if (quality && [14, 15, 16].includes(k)) glow(x, y - 20, 52, "#ffb43f63");
    }
  }
  for (let j = 1; j <= 12; j++) {
    let x = X(j + 0.45),
      y = Y(0.66);
    if (j === 6 || j === 7) continue;
    if (sub === 1) {
      box(x - 16, y - 40, 32, 45, "#492636");
      box(x - 16, y - 39, 32, 3, trim);
      box(x - 16, y + 3, 32, 3, trim);
      worldIcon(13 + (j % 4), x, y - 18, 31);
    } else if (j !== 2 && j !== 10)
      prop(
        [j % 3 === 0 ? 17 : j % 2 ? 26 : 4, 19, 5, 24, 21, 4, 9, 4, 26, 27][
          sub
        ],
        x,
        y,
      );
  }
  if (sub === 0) {
    for (let j of [2, 4, 9, 11]) {
      let x = X(j + 0.5),
        y = Y(3.35);
      for (let a = -14; a <= 14; a += 7) box(x + a, y - 4, 6, 3, trim);
      prop(j % 2 ? 25 : 14, x, y, 0.82);
      if (quality) glow(x, y - 16, 39, "#ffa64352");
    }
    let a = roomProps().filter((a) => a.k === "seat");
    for (let j of [0, 3]) {
      let q = a[j];
      let x = X(q.x) + (q.x < 7 ? 2 : -2) * 34,
        y = Y(q.y);
      prop(1, x, y);
      figure(
        { ...npcLook(o.i + j), race: townRace(o.i + j) },
        x,
        y,
        false,
        j ? 1 : -1,
        false,
        true,
      );
      if (quality) glow(x, y - 15, 34, "#ee845028");
    }
  } else if ([1, 2, 3].includes(sub))
    for (let d of [0, 1]) {
      let y = Y(3.15),
        x = X(5 + d * 4);
      prop(sub === 1 ? 19 : sub === 2 ? 5 : 23, x, y);
      prop(15, x + (d ? 44 : -44), y);
      if (quality) glow(x, y - 25, 58, "#fdb34b48");
    }
  for (let j = 1; j <= 8; j++) {
    let y = Y(1.05 + j * 0.87);
    for (let d of [-1, 1]) {
      let x = X(7) + d * 34;
      box(x - 2, y - 2, 4, 4, trim);
      box(x - 1, y - 4, 2, 8, trim);
      box(x - 4, y - 1, 8, 2, trim);
    }
    if (j % 2 !== 1) continue;
    let x = X(7);
    for (let h = -8; h <= 8; h++) {
      let w = 9 - Math.abs(h);
      box(x - w, y + h, 2 * w, 1, trim);
      if (w > 2) box(x - w + 2, y + h, 2 * w - 4, 1, "#442d42");
    }
  }
}
// Slide along furniture. An object placed under the player can always be walked away from.
function walkRoom(dx, dy) {
  if (!dx && !dy) return;
  let props = furniture();
  if (room.site?.sub === 0) {
    for (let a of props.slice())
      if (a.k === "seat")
        props.push({ x: a.x + (a.x < 7 ? 1 : -1) * 1.06, y: a.y, k: "table" });
  }
  function free(x, y) {
    return !props.some((a) => {
      if (
        a.k === "stairs" ||
        a.k === "exit" ||
        a.type === "ออกบ้าน" ||
        (a.k === "placed" && [12, 13].includes(a.n))
      )
        return false;
      let d = Math.hypot(x - a.x, (y - a.y) * 1.35),
        before = Math.hypot(room.x - a.x, (room.y - a.y) * 1.35);
      return (
        d <
          (a.k === "table" || a.k === "rack" || a.k === "counter"
            ? 0.86
            : 0.61) && d < before
      );
    });
  }
  let x = clamp(room.x + dx, 0.45, room.w - 0.45),
    y = clamp(room.y + dy, 0.55, room.h - 0.45);
  if (free(x, room.y)) room.x = x;
  if (free(room.x, y)) room.y = y;
}
const blueprints = [
  [
    [10, 2],
    [11, 3],
    [13, 7],
    [16, 14],
    [19, 4],
    [30, 8],
    [32, 12],
    [37, 20],
    [39, 15],
  ],
  [
    [10, 9],
    [12, 8],
    [13, 7],
    [16, 15],
    [18, 10],
    [19, 8],
    [31, 1],
    [32, 11],
    [37, 3],
    [38, 1],
    [39, 9],
  ],
  [
    [10, 5],
    [11, 6],
    [13, 14],
    [16, 23],
    [18, 21],
    [19, 19],
    [30, 17],
    [32, 3],
    [36, 15],
    [38, 22],
    [39, 24],
  ],
];
function furnish(j, confirmPlan = false) {
  const h = planFor(),
    base = room.level * 100,
    delta = [0, 0],
    template = blueprints[j],
    name = ["ห้องโถง", "สวน", "โต๊ะช่าง"][j];
  let result = { ...h.decor };
  for (let [slot, n] of template) {
    let id = base + slot,
      old = result[id];
    if (old) delta[+(old >= 14)]--;
    delta[+(n >= 14)]++;
    result[id] = n;
  }
  if (!confirmPlan)
    return page(
      name,
      "<p>" +
        ["ไม้", "แร่"]
          .map(
            (s, i) => s + " " + (delta[i] > 0 ? "−" : "+") + Math.abs(delta[i]),
          )
          .join(" · ") +
        '</p><div class="floorPlan">' +
        Array.from(
          { length: 50 },
          (_, id) =>
            "<button disabled>" +
            (result[base + id] ? miniature(result[base + id]) : "") +
            "</button>",
        ).join("") +
        "</div>" +
        btn("กลับ", "decorate(4)") +
        btn("สร้าง", "furnish(" + j + ",true)", true, 32),
    );
  if (delta.some((n, i) => n > p.inv[i])) return note("วัตถุดิบไม่พอ");
  delta.forEach((n, i) => (p.inv[i] -= n));
  h.decor = result;
  save();
  resume();
}
