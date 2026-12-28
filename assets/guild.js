// The same calendar drives the town watch, return visits and festivals.
function familyHome() {
  return ld("household") && p.spouse >= 0 && (p.time >= 18 || p.time < 7);
}
function familyPage() {
  const i = p.spouse < 0 ? z() : p.spouse;
  let html =
    '<div class="camp-head">' +
    actor(npcLook(i)) +
    "<div>" +
    tr(names[i]) +
    "　♥ " +
    (p.friend[i] || 0) +
    "<br>" +
    tr(zones[i]) +
    "</div></div>";
  html += btn(dual("ตามหา", "Locate"), "findFriend(" + i + ")", false, 37);
  if (p.spouse < 0)
    html +=
      "<p>" +
      dual(
        "ส่งงานประจำเมืองแล้วเพิ่มความสนิทถึง 6 เพื่อขอแต่งงานกับคนที่คุณเลือก",
        "Finish the local quest, reach six hearts and propose in person.",
      ) +
      "</p>";
  else {
    html += btn(
      dual("จัดโต๊ะครอบครัวบนที่ดินของเรา", "Place family table on our land"),
      "familyTable()",
      true,
      32,
    );
    if (ld("household"))
      html +=
        "<p>" +
        dual(
          "คู่ชีวิตกลับบ้านตั้งแต่ 18.00 ถึง 07.00",
          "Your spouse returns home from 18.00 until 07.00",
        ) +
        "</p>" +
        btn(dual("ไปที่โต๊ะ", "Mark table"), "pinLife('household')", false, 37) +
        (ld("child")
          ? "<p>" +
            dual("ลูกบุญธรรมอยู่ด้วยกันมา ", "Days since adoption ") +
            ld("childDays") +
            "</p>" +
            btn(
              dual("อ่านหนังสือกับลูก", "Read together"),
              "familyVisit(2)",
              false,
              24,
            )
          : btn(
              dual("รับลูกบุญธรรม • 120 ●", "Adopt a child • 120 ●"),
              "familyVisit(1)",
              false,
              32,
            ));
  }
  html += btn(
    dual("ปิกนิกด้วยกัน • อาหาร 1", "Picnic together • 1 food"),
    "familyVisit(0)",
    false,
    8,
  );
  career(6, html);
}
function friendPoint(i) {
  if (i === 5 && tourActive())
    return { ...(escortMali || tourPoints()[ld("guide")]) };
  const a = objects.find((o) => o.type === "npc" && o.i === i) || center(i);
  return (i === p.spouse && familyHome()) ||
    (ld("roommate") === i + 1 && p.time >= 17 && p.time <= 22)
    ? lifeSpot("household")
    : { x: a.x, y: a.y };
}
function findFriend(i) {
  p.pin = trackPoint = friendPoint(i);
  trackName = tr(names[i]);
  resume();
}
function familyTable() {
  if (!plotAt(p.x, p.y))
    return note(dual("ยืนบนแปลงของตนเอง", "Stand on your land"));
  putLife("household");
}
function familyVisit(mode) {
  const i = p.spouse < 0 ? z() : p.spouse,
    a = mode ? lifeSpot("household") : friendPoint(i);
  if (room || dist(p, a) > 2.5)
    return note(dual("เดินเข้าไปใกล้ก่อน", "Come closer first"));
  if (mode === 1) {
    if (ld("child") || !pay(120)) return;
    p.life.child = 1;
  } else {
    if (!mode && !p.inv[8]) return note(dual("ต้องมีอาหาร", "Bring food"));
    if (!dailyTask("together" + mode + i)) return;
    if (!mode) p.inv[8]--;
    p.friend[i] = (p.friend[i] || 0) + 2;
    gainLife("fame");
    xp(12);
    burst(a, "#ffaeae");
  }
  save();
  familyPage();
}
const guildRanks = ["F", "E", "D", "C", "B", "A", "S", "SS", "SSS"];
function guildPoints() {
  return (
    p.kills +
    ld("fame") * 3 +
    p.catches * 4 +
    p.boss.length * 8 +
    p.cleared.length * 8 +
    camps.filter((a) => a.band && p.posts[a.id] & 8).length * 6
  );
}
function guildPage() {
  const q = guildPoints(),
    r =
      [0, 10, 30, 70, 125, 225, 360, 555, 800].filter((n) => n <= q).length - 1,
    i = z();
  let html =
    '<div class="camp-head">' +
    glyph(13) +
    "<div>" +
    dual("ยศ ", "Rank ") +
    guildRanks[r] +
    " • " +
    q +
    " XP<br>" +
    dual("ชนะเงา ", "Echoes defeated ") +
    ld("duels") +
    "</div></div>";
  html +=
    btn(dual("งานสมาคม", "Contracts"), "board()", false, 24) +
    btn(
      dual("หาเขาวงกต • เล่นซ้ำเปลี่ยนเส้นทาง", "Track maze • new routes on replay"),
      "guildPin(false)",
      false,
      37,
    ) +
    btn(
      p.boss.includes(i)
        ? dual("ท้าดวลเงาผู้พิทักษ์", "Challenge guardian echo")
        : dual("ตามหาผู้พิทักษ์", "Locate guardian"),
      "guildPin(true)",
      true,
      13,
    ) +
    btn(dual("โรงตีอาวุธ", "Forge"), "catalogue(0)", false, 15) +
    btn(dual("วิชา", "Techniques"), "catalogue(11)", false, 17);
  if (r > ld("rank"))
    html += btn(
      dual("รับค่าตอบแทน ", "Rank stipend ") + "+" + (r - ld("rank")) * 35 + " ●",
      "stipend(" + r + ")",
      true,
      35,
    );
  career(7, html);
}
function stipend(r) {
  if (r > ld("rank")) {
    p.gold += (r - ld("rank")) * 35;
    p.life.rank = r;
    save();
    guildPage();
  }
}
function guildPin(boss) {
  let i = z(),
    a = boss
      ? units.find((e) => e.i === i && !e.j && !e.beast)
      : objects.find((o) => o.i === i && o.type === "ruin");
  if (!a) return note(dual("ยังไม่พบจุดหมาย", "No landmark here"));
  if (boss && p.boss.includes(i)) {
    p.life.duel = i + 1;
    a.dead = 0;
    a.hp = a.max;
  }
  p.pin = trackPoint = { x: a.x, y: a.y };
  trackName = boss ? tr(guardian[i]) : dual("เขาวงกต", "Maze");
  resume();
}
function realmRadius() {
  return 4 + ld("council") * 1.5;
}
function realmPage() {
  const v = ld("council"),
    i = z();
  let html =
    "<p>" +
    dual(
      "ปักธงบนที่ดินเพื่อก่อตั้งชุมชน • สร้างอาคารให้ผู้คนย้ายมา",
      "Plant a banner on your land. Build facilities to attract settlers.",
    ) +
    "</p>" +
    btn(dual("ที่ดิน", "Land"), "landPage()", false, 31) +
    btn(dual("ปักธงที่นี่", "Raise banner here"), "placeBanner()", true, 23);
  if (ld("flag")) {
    html +=
      "<p>" +
      dual("ประชากร ", "Residents ") +
      v +
      "/4 • " +
      dual("รายได้ต่อวัน ", "Daily income ") +
      v * (ld("levy") + 1) * 3 +
      " ●</p>" +
      btn(dual("ตามหาชุมชน", "Find settlement"), "pinLife('flag')", false, 37) +
      btn(dual("ย้อมธง", "Dye flag"), "civic(0)", false, 27);
    if (v < 4)
      html += btn(
        frontierWords(
          "บ่อน้ำ|โรงครัว|ห้องสมุด|ศาลาผลึก",
          "Well|Kitchen|Library|Crystal hall",
        )[v] +
          " • " +
          (4 + v) +
          " " +
          tr(items[0]) +
          " + 2 " +
          tr(items[1]),
        "civic(1)",
        false,
        31,
      );
    if (!ld("ward"))
      html += btn(
        dual("กางบาเรีย • ผลึก 3", "Build a barrier • 3 crystals"),
        "civic(2)",
        false,
        6,
      );
    if (v)
      html += btn(
        dual("ค่าบำรุง", "Levy") + " " + (ld("levy") + 1) + "/3",
        "civic(3)",
        false,
        35,
      );
    if (v === 4)
      html +=
        btn(
          dual("ทำสัญญาเมืองพี่เมืองน้อง", "Sign a sister city treaty"),
          "treaty()",
          false,
          36,
        ) +
        "<p>" +
        dual("เมืองพันธมิตร ", "Allied towns ") +
        ld("allies") +
        "/36 " +
        (ld("allies") >= 6 ? dual("• อาณาจักร", "• Kingdom") : "") +
        "</p>";
  }
  html += btn(
    dual("จัดงานโคมไฟกลางเมือง • ไม้ 2", "Host a town lantern festival • 2 wood"),
    "festival()",
    false,
    22,
  );
  career(8, html);
}
function placeBanner() {
  if (!plotAt(p.x, p.y))
    return note(dual("ยืนบนที่ดินของคุณ", "Stand on your land"));
  if (ld("flag") && ld("council") > 0)
    return note(dual("ชุมชนตั้งถิ่นฐานแล้ว", "Settlement already established"));
  putLife("flag");
}
function civic(mode) {
  if (!ld("flag")) return;
  let a = p.life;
  if (mode === 0) a.flagColor = (ld("flagColor") + 1) % 20;
  if (
    mode === 1 &&
    ld("council") < 4 &&
    take([
      [0, 4 + ld("council")],
      [1, 2],
    ])
  ) {
    gainLife("council");
    gainLife("fame", 2);
  }
  if (mode === 2 && !ld("ward") && take([[6, 3]])) a.ward = 1;
  if (mode === 3) a.levy = (ld("levy") + 1) % 3;
  save();
  realmPage();
}
function treaty() {
  const i = z();
  if (ld("treaty" + i) || p.quests[i] !== 2 || dist(center(i), p) > 7)
    return note(
      dual(
        "ยืนกลางเมืองใหม่ที่ทำเควสเสร็จ",
        "Visit a new town square after its quest",
      ),
    );
  p.life["treaty" + i] = 1;
  gainLife("allies");
  gainLife("fame", 3);
  p.inv[6]++;
  save();
  realmPage();
}
function festival() {
  const i = z();
  if (ld("festival" + i) !== p.day) {
    if (!take([[0, 2]])) return;
    p.life["festival" + i] = p.day;
  }
  const a = center(i);
  p.pin = { x: a.x, y: a.y + 3 };
  resume();
}
function festivalGame(j) {
  const i = z(),
    key = "festivalWon" + i;
  if (ld(key) === p.day)
    return note(dual("ขอบคุณที่ร่วมงาน", "Thanks for joining!"));
  let n = (p.day + i) % 5;
  if (j === n) {
    p.life[key] = p.day;
    p.gold += 26;
    gainLife("fame", 2);
    burst(p, "#ffc05a");
    save();
    return note(dual("พบโคมนำโชค • +26 ●", "Lucky lantern • +26 gold"));
  }
  note(j < n ? dual("ลองทางขวา", "Look east") : dual("ลองทางซ้าย", "Look west"));
}
function justicePage() {
  let i = z(),
    q = townCase(i);
  career(
    9,
    "<p>" +
      dual("ช่วยจับแล้ว ", "Arrests assisted ") +
      p.catches +
      " • " +
      (q.chase
        ? dual("กำลังไล่จับ", "In pursuit")
        : q.escort
          ? dual("กำลังนำตัวไปขัง", "Under escort")
          : q.jailed
            ? dual("กำลังคุมขัง", "In custody")
            : dual("เดินตรวจตลาด", "On patrol")) +
      "</p><p>" +
      dual(
        "คอยดูคนขายผ้าแถวทางแยก เมื่อเห็นคนคว้าถุงเหรียญให้เข้าใกล้แล้วแตะจับโจร พรานจะมารับตัวไปขังและปล่อยตามกำหนด",
        "Watch the cloth trader near the crossroads. When someone snatches the purse, approach and tap Catch. The tracker will make the arrest and release the suspect after serving time.",
      ) +
      "</p>" +
      btn(dual("ไปตลาด", "Find market"), "guideTo(" + i + ")", true, 37) +
      btn(dual("ตามหาห้องขัง", "Mark cell"), "markCell()", false, 21) +
      (p.fine
        ? btn(dual("จ่ายค่าปรับ", "Settle fines"), "finePage()", false, 35) +
          btn(
            dual("ชดใช้ด้วยงานสาธารณะ • ไม้ 2", "Restitution • 2 wood"),
            "communityWork()",
            false,
            0,
          )
        : ""),
  );
}
function markCell() {
  let a = patrolObjects(z())[0];
  p.pin = { x: a.x, y: a.y };
  resume();
}
function communityWork() {
  if (p.fine && take([[0, 2]])) {
    p.fine = Math.max(0, p.fine - 15);
    save();
    justicePage();
  }
}

// Field guide: each entry is a base design and its material, region or coat.
const variety = [15, 10, 20, 10, 8, 10, 15, 8, 6, 10, 6, 20, 10],
  counts = variety.map((n, c) => n * (c === 9 ? 25 : c === 10 ? 24 : 10));
const catalogTitles = () =>
  frontierWords(
    "อาวุธ|เกราะ|ชุด|เครื่องประดับ|พืช|ปลา|อาหาร|ยา|อัญมณี|ของแต่ง|คู่หู|วิชา|สมบัติ",
    "Arms|Armour|Clothes|Accessories|Crops|Fish|Dishes|Potions|Gems|Furniture|Companions|Techniques|Treasures",
  );
const catalogIcons = [13, 21, 27, 25, 5, 3, 8, 7, 6, 31, 28, 17, 33];
const designs = [
  [
    "ดาบสั้น|หอกลม|ค้อนหิน|ธนูไผ่|สนับมือ|ดาบโค้ง|ทวนเหล็ก|ค้อนยักษ์|ธนูยาว|ถุงมือ",
    "Dirk|Wind spear|Maul|Bamboo bow|Knuckles|Sabre|Pike|Warhammer|Longbow|Gauntlets",
  ],
  [
    "เกราะหนัง|เกราะเกล็ด|เกราะอ่อน|เกราะเหล็ก|เกราะโซ่|เกราะแผ่น|เกราะศิลา|เกราะซ้อน|เกราะขนนก|เกราะอัศวิน",
    "Hide|Scale|Padded|Iron|Mail|Plate|Stone|Lamellar|Feather|Knight",
  ],
  [
    "นักเดินทาง|พราน|ช่างฝัน|นักดาบ|ชาวสวน|นักบวช|แม่มด|นักรำ|องครักษ์|คนเรือ",
    "Wanderer|Tracker|Dreamer|Fencer|Gardener|Priest|Witch|Dancer|Guard|Sailor",
  ],
  [
    "ผ้าคลุม|ผ้าพันคอ|เข็มกลัด|ริบบิ้น|ขนนก|ดอกไม้|สร้อย|กำไล|ผ้าโพก|หมวก",
    "Cape|Scarf|Brooch|Ribbon|Feather|Corsage|Necklace|Cuff|Wrap|Cap",
  ],
  null,
  [
    "ปลาคาร์ป|ปลากัด|ปลาหางนกยูง|ปลาค้อ|ปลาทอง|ปลากระเบน|ปลาม้า|ปลาดุก|ปลาดาว|ปลาผีเสื้อ",
    "Koi|Betta|Guppy|Loach|Goldfish|Ray|Drum|Catfish|Starfish|Butterflyfish",
  ],
  null,
  [
    "ยาส่องทาง|ยาฝีเท้า|ยารักษา|ยาพลัง|ยาแสง|ยาฟื้น|ยาเกราะ|ยาลม|ยาหยุดเวลา|ยามานา",
    "Sight|Stride|Healing|Power|Glow|Remedy|Guard|Wind|Stasis|Mana",
  ],
  [
    "ทับทิม|มรกต|ไพลิน|อำพัน|หยก|เพทาย|โอปอล|บุษราคัม|เพชร|มุก",
    "Ruby|Emerald|Sapphire|Amber|Jade|Zircon|Opal|Topaz|Diamond|Pearl",
  ],
  null,
  null,
  [
    "ฟันผ่า|แทงทะลุ|ทุบพื้น|เล็งไกล|หมัดต่อเนื่อง|คมดาบ|พายุทวน|แรงสะท้อน|ศรดารา|ฝ่ามือ",
    "Cleave|Pierce|Quake|Long shot|Flurry|Riposte|Whirl|Echo|Starsight|Palm",
  ],
  [
    "ถ้วยทอง|เข็มทิศ|ฟอสซิล|หน้ากาก|เหรียญ|มงกุฎ|โคมโบราณ|ระฆัง|ศิลาจารึก|น้ำหอม",
    "Chalice|Compass|Fossil|Mask|Coin|Crown|Lamp|Bell|Tablet|Perfume",
  ],
];
function decorKind(k) {
  return 1 + (Math.floor(k / 10) % 24);
}
function catalogName(g, k) {
  let n = Math.floor(k / variety[g]),
    s = k % variety[g];
  if (g === 10) return tr(species[n]) + " · " + tr(coatNames[s]);
  let name =
    g === 4
      ? cropsList()[n + 1]
      : g === 6
        ? cookMenu()[n]
        : g === 9
          ? n === 24
            ? dual("แท่นบัลลังก์", "Throne")
            : tr(furnitureNames[n + 1])
          : frontierWords(...designs[g])[n];
  return name + " · " + tr(g === 11 || g === 2 ? peoples[s] : zones[s]);
}
function catalogArt(g, k) {
  let n = Math.floor(k / variety[g]),
    s = k % variety[g];
  if (g === 10) return petIcon(n, s);
  let a =
    g === 9
      ? miniature(decorKind(k))
      : g === 6
        ? miniature(28 + n)
        : g === 2
          ? actor({ ...npcLook(n), race: s, outfit: garment(n) })
          : glyph(
              g === 0
                ? [13, 14, 15, 16, 17][n % 5]
                : g === 12
                  ? 40 + n
                  : catalogIcons[g],
            );
  return '<span style="filter:hue-rotate(' + s * 31 + 'deg)">' + a + "</span>";
}
function catalogCount(g, k) {
  return g === 10
    ? +p.pets.some((a) => a.kind === Math.floor(k / 6) && a.coat === k % 6)
    : ld("collection" + g + "_" + k);
}
function catalogue(g = -1, offset = 0) {
  let body = '<div class="tiles">';
  if (g < 0) {
    for (let i = 0; i < counts.length; i++)
      body += card(
        glyph(catalogIcons[i]),
        catalogTitles()[i],
        "catalogue(" + i + ")",
        false,
        Array.from(
          { length: counts[i] },
          (_, k) => +!!catalogCount(i, k),
        ).reduce((a, b) => a + b, 0) +
          " / " +
          counts[i],
      );
    body += "</div>" + btn(dual("กลับ", "Back"), "lifePage()");
  } else {
    let n = counts[g];
    for (let k = offset; k < Math.min(n, offset + 10); k++)
      body += card(
        catalogArt(g, k),
        catalogName(g, k),
        "catalogItem(" + g + "," + k + ")",
        ld("gear" + g) === k + 1,
        "×" + catalogCount(g, k),
      );
    body +=
      "</div>" +
      btn(
        "◀",
        "catalogue(" +
          g +
          "," +
          ((offset + Math.ceil(n / 10) * 10 - 10) % (Math.ceil(n / 10) * 10)) +
          ")",
        false,
        -1,
      ) +
      " " +
      (offset / 10 + 1) +
      "/" +
      Math.ceil(n / 10) +
      " " +
      btn(
        "▶",
        "catalogue(" + g + "," + (offset + 10 >= n ? 0 : offset + 10) + ")",
        false,
        -1,
      ) +
      btn(dual("คลังของ", "Collection"), "catalogue()", false, 33);
  }
  page(
    g < 0 ? dual("คลังของประจำถิ่น", "Regional collection") : catalogTitles()[g],
    body,
    false,
    "outpost",
  );
}
function garment(n) {
  return [0, 13, 3, 4, 1, 12, 11, 8, 7, 6][n];
}
function gearPower(g, k) {
  return 1 + ((k % variety[g]) % 3) + (g === 0 ? Math.floor(k / 30) : 0);
}
function gearStat(g) {
  const k = ld("gear" + g) - 1;
  if (
    k < 0 ||
    ([0, 11].includes(g) && Math.floor(k / variety[g]) % 5 !== p.weapon)
  )
    return 0;
  return gearPower(g, k);
}
function materials(g, k) {
  let n = Math.floor(k / variety[g]),
    s = k % variety[g];
  let a = [
      1,
      11,
      11,
      6,
      5,
      3,
      [3, 4, 4, 10, 2, 2, 4, 2, 2, 10][n],
      2,
      1,
      0,
      8,
      4,
      6,
    ][g],
    b = [0, 1, 2, 11, 2, 2, 5, 4, 6, 1, 2, 6, 9][g];
  return [
    [a, 1 + (n % 3)],
    [b, 1 + (s % 2)],
  ];
}
function catalogItem(g, k) {
  let n = Math.floor(k / variety[g]),
    has = catalogCount(g, k),
    recipe = materials(g, k),
    cost = recipe.map(([id, q]) => tr(items[id]) + " ×" + q).join(" + "),
    action = "useVariant(" + g + "," + k + ")";
  let html =
    '<div class="camp-head">' +
    catalogArt(g, k) +
    "<div>" +
    catalogName(g, k) +
    " ×" +
    has +
    "<br>● " +
    p.gold +
    "</div></div>";
  if (g === 5 || g === 4) {
    html += btn(
      g === 4 ? dual("ดูสวน", "Garden") : dual("ดูสมุดปลา", "Fish log"),
      g === 4 ? "gardenPage()" : "fishBook()",
      true,
      catalogIcons[g],
    );
    if (g === 5)
      html +=
        "<p>" +
        dual("เขตที่ตกได้ ", "Waters of ") +
        zones
          .filter((_, i) => i % 10 === n)
          .map((v) => tr(v))
          .join(" • ") +
        "</p>";
    if (has)
      html += btn(
        dual("ขายตัวอย่าง ", "Sell specimen ") +
          "+" +
          (3 + (k % variety[g])) +
          " ●",
        action,
        false,
        35,
      );
  } else if (g === 10) {
    html += has
      ? btn(
          dual("เลือกคู่หู", "Manage companion"),
          "petPage(" +
            p.pets.findIndex((a) => a.kind === n && a.coat === k % 6) +
            ")",
          true,
          28,
        )
      : btn(
          dual("รับเลี้ยง ", "Adopt ") + (petPrice(n) + 40) + " ●",
          action,
          true,
          28,
        );
  } else {
    if ([0, 1, 8, 11].includes(g))
      html +=
        "<p>" +
        ([0, 11].includes(g) ? tr(weapons[n % 5]) + " · " : "") +
        (g === 1 ? dual("ป้องกัน", "Defence") : dual("โจมตี", "Attack")) +
        " +" +
        gearPower(g, k) +
        "</p>";
    if ([6, 7].includes(g))
      html +=
        "<p>" +
        cookBenefits()[n] +
        " • " +
        (2 + ((k % variety[g]) % 4)) +
        " h</p>";
    if (!has || [6, 7].includes(g))
      html += btn(
        (g === 12 ? dual("บูรณะ", "Restore") : dual("สร้าง", "Make")) +
          " · " +
          cost,
        "craftVariant(" + g + "," + k + ")",
        false,
        catalogIcons[g],
      );
    if (has)
      html += btn(
        [9, 12].includes(g)
          ? dual("จัดแสดงที่นี่", "Display here")
          : [6, 7].includes(g)
            ? dual("ใช้", "Use")
            : ld("gear" + g) === k + 1
              ? dual("ถอด", "Unequip")
              : dual("สวมใส่", "Equip"),
        action,
        true,
        catalogIcons[g],
      );
    if ([9, 12].includes(g) && ld(g === 9 ? "decor" : "relic"))
      html += btn(
        dual("เก็บของที่จัดแสดง", "Pack display"),
        "clearDisplay(" + g + ")",
        false,
        33,
      );
  }
  page(
    catalogTitles()[g],
    html +
      btn(
        dual("กลับ", "Back"),
        "catalogue(" + g + "," + Math.floor(k / 10) * 10 + ")",
      ),
    false,
    "outpost",
  );
}
function clearDisplay(g) {
  p.life[g === 9 ? "decor" : "relic"] = 0;
  save();
  catalogue(g);
}
function craftVariant(g, k) {
  if (!take(materials(g, k))) return;
  gainLife("collection" + g + "_" + k);
  save();
  catalogItem(g, k);
}
function useVariant(g, k) {
  let n = Math.floor(k / variety[g]),
    s = k % variety[g],
    a = p.life,
    key = "collection" + g + "_" + k,
    b = "gear" + g;
  if (g === 10) {
    if (!catalogCount(g, k) && pay(petPrice(n) + 40)) {
      addPet(n, s);
      save();
      petPage();
    }
    return;
  }
  if (!catalogCount(g, k)) return;
  if (g === 4 || g === 5) {
    gainLife(key, -1);
    p.gold += 3 + s;
  } else if (g === 6 || g === 7) {
    gainLife(key, -1);
    a["buff" + n] = Math.round((clock() + 2 + (s % 4)) * 100);
    if (n === 8) enemyFreeze = t + 6 + (s % 4);
    if (n === 0) reveal(p.x, p.y, 30 + s);
    if (n === 2 || n === 9) p.mp = maxmp();
    p.hp = Math.min(maxhp(), p.hp + (n === 2 || n === 5 ? 100 : 20) + s);
    resume();
    return;
  } else if (g === 9 || g === 12) {
    const id = clearPlace();
    if (!id) return;
    a[g === 9 ? "style" : "display"] = k + 1;
    a[g === 9 ? "decor" : "relic"] = id;
    resume();
    return;
  } else {
    const off = ld(b) === k + 1;
    if (g === 2) {
      if (!ld(b)) a.oldSuit = p.outfit;
      p.outfit = off ? ld("oldSuit") : garment(n);
    }
    if (g === 3) {
      if (!ld(b)) a.oldScarf = p.scarf;
      p.scarf = off ? ld("oldScarf") : 1 + ((s + n) % 12);
    }
    if (g === 0 && !off) {
      p.weapon = n % 5;
      if (!p.unlocked.includes(p.weapon)) p.unlocked.push(p.weapon);
    }
    a[b] = off ? 0 : k + 1;
  }
  save();
  catalogItem(g, k);
}

// Follow-ups in geographic order. Each completed choice remains on the map.
const talesMap = [
  ["ย่างปลากับมังกร", "Dragon grill", "ย่างเกรียม|นึ่งควัน", "Char|Smoke", 3, 8],
  [
    "เสียงใต้หิมะ",
    "Snowfall knocks",
    "ส่องโคม|ขุดทางออก",
    "Shine a lamp|Dig a way out",
    0,
    22,
  ],
  [
    "เชือกจากฟ้า",
    "Airship line",
    "ดึงพัสดุ|ซ่อมกว้าน",
    "Haul parcel|Repair winch",
    1,
    33,
  ],
  ["บ่อดาวฝัน", "Dream well", "คืนดาว|ทอแสง", "Return star|Weave light", 2, 25],
  [
    "เงากังหัน",
    "Windmill shadows",
    "หันรับลม|ต่อปีก",
    "Face the wind|Extend blades",
    0,
    36,
  ],
  [
    "ทางกวางน้อย",
    "Fawn trail",
    "วางอาหาร|จุดโคม",
    "Scatter food|Light lanterns",
    4,
    28,
  ],
  ["ไผ่ขับลม", "Bamboo wind", "ทำรั้วไผ่|ทำขลุ่ย", "Build fence|Carve flute", 0, 0],
  [
    "ประตูแห่งความจำ",
    "Door of memory",
    "แขวนกระดิ่ง|ปลูกสมุนไพร",
    "Hang a bell|Plant herbs",
    2,
    32,
  ],
  [
    "ข้าวกล่องข้ามคลอง",
    "Canal lunches",
    "ถ่อแพ|เปิดประตูน้ำ",
    "Pole a raft|Open sluice",
    4,
    8,
  ],
  ["นาทีที่หายไป", "Lost minute", "เดินหน้า|ย้อนเวลา", "Advance|Rewind", 1, 36],
  ["ตู้รถหลงทาง", "Lost carriage", "ตู้สวน|ตู้ครัว", "Garden car|Dining car", 0, 36],
  [
    "ดาวตกย้อนฟ้า",
    "Rising meteor",
    "ตั้งกล้อง|ขัดเลนส์",
    "Set scope|Polish lens",
    0,
    25,
  ],
  [
    "ไฟประภาคาร",
    "Beacon sweep",
    "ส่องไปที่เรือ|ค้นซากเรือ",
    "Signal boats|Search wreck",
    0,
    22,
  ],
  [
    "เห็ดร้องเพลง",
    "Choir of caps",
    "ก้าวเบา|เคาะจังหวะ",
    "Step softly|Tap a rhythm",
    4,
    2,
  ],
  ["เงาดาบ", "Sword shadow", "ปักดาบ|สลักชื่อ", "Plant blade|Engrave name", 1, 13],
  ["น้ำถังแรก", "First bucket", "ปลูกอินทผลัม|เติมบ่อ", "Plant dates|Fill well", 5, 9],
  [
    "ทางกลีบแก้ว",
    "Petal path",
    "ปลูกดอกไม้|ทำทางเดิน",
    "Plant flowers|Lay path",
    5,
    5,
  ],
  ["ปีกนกเค้า", "Owl flight", "ตั้งคอน|ผูกว่าว", "Set perch|Fly kite", 0, 28],
  [
    "คืนลูกเต่า",
    "Hatchling moon",
    "ย้ายโคม|กั้นแนวทราย",
    "Move lamps|Shield nests",
    2,
    28,
  ],
  [
    "แผนที่ครึ่งใบ",
    "Half a map",
    "ซ้อนแผนที่|ส่องหน้าต่าง",
    "Layer sheets|Look through",
    0,
    37,
  ],
  [
    "กระดิ่งเตือนภัย",
    "Fault bells",
    "ติดกระดิ่ง|วางเครื่องวัด",
    "Hang bells|Set gauge",
    1,
    21,
  ],
  [
    "อรุณในเหว",
    "Chasm sunrise",
    "หันกระจก|ปลูกดอกไม้",
    "Turn mirrors|Plant blooms",
    1,
    25,
  ],
  [
    "ข้อความบนโคม",
    "Lantern letters",
    "ฝากคำขอบคุณ|ฝากคำสัญญา",
    "Send thanks|Send promise",
    0,
    22,
  ],
  [
    "ซ่อนหอย",
    "Otter shells",
    "ซ่อนในทราย|ซ่อนในน้ำ",
    "Hide in sand|Hide in water",
    3,
    9,
  ],
  ["ชิมชาข้าวคั่ว", "Roast tea", "คั่วอ่อน|คั่วเข้ม", "Light roast|Dark roast", 4, 8],
  [
    "หน้าต่างจันทร์",
    "Moon windows",
    "ส่องสะพาน|ส่องหน้าต่าง",
    "Scan bridge|Scan windows",
    1,
    25,
  ],
  ["ไปรษณีย์กระดาษ", "Folded mail", "พับนก|พับปลา", "Fold bird|Fold fish", 0, 24],
  ["ดาวดวงที่สอง", "Second star", "หรี่โคม|ตั้งกล้อง", "Dim lamps|Mount scope", 0, 25],
  ["รวงข้าวบนเมฆ", "Cloud harvest", "วางถาด|หว่านข้าว", "Set tray|Sow rice", 4, 4],
  [
    "ชามข้าวในหมอก",
    "Bowl in fog",
    "นั่งรอเรือ|เติมข้าวต้ม",
    "Wait for boat|Serve porridge",
    4,
    8,
  ],
  [
    "ฝูงผึ้งย้ายบ้าน",
    "Moving hive",
    "วางกระถาง|ตั้งรัง",
    "Set flowers|Build hive",
    5,
    5,
  ],
  ["พัดเปิดทาง", "Fan garden", "กางพัด|พับพัด", "Open fan|Fold fan", 0, 37],
  ["แข่งว่าว", "Kite race", "ไต่เพดาน|เกี่ยวกล่อง", "Fly high|Hook parcel", 0, 33],
  [
    "เรือทวนน้ำ",
    "Against the tide",
    "เปิดประตู|ปล่อยเรือ",
    "Open gate|Launch boat",
    0,
    36,
  ],
  ["หินอุ่น", "Warm stones", "ย่างข้าว|ปูทางบ่อ", "Grill rice|Pave path", 4, 8],
  [
    "ตั๋วสายรุ้ง",
    "Rainbow ticket",
    "ชวนเพื่อน|ชวนครอบครัว",
    "Invite friend|Invite family",
    0,
    24,
  ],
];
const taleAt = (i) => talesMap[districts.indexOf(i)],
  storyTitle = (i) => dual(...taleAt(i).slice(0, 2));
function storyPoint(i) {
  const a = center(i),
    j = districts.indexOf(i);
  if ([3, 8, 12, 18, 22, 23, 25, 29, 33].includes(j)) {
    const [x, y] = piers[i];
    return { x: a.x + x + 1, y: a.y + y };
  }
  return { x: a.x + (j % 2 ? -1 : 1) * (5 + (j % 5)), y: a.y + 1.25 };
}
function localStory() {
  let i = z(),
    a = taleAt(i),
    s = ld("local" + i);
  let html =
    '<div class="camp-head">' +
    actor(npcLook(i)) +
    "<div>" +
    tr(names[i]) +
    "<br>" +
    storyTitle(i) +
    " • " +
    ld("stories") +
    "/36</div></div><p>" +
    tr(endings[i]) +
    "</p>";
  if (p.quests[i] !== 2)
    html = btn(
      dual("ทำเควสเดิมก่อน • ตามหา", "Finish the first quest • Track") +
        " " +
        tr(names[i]),
      "findFriend(" + i + ")",
      true,
      37,
    );
  else {
    html +=
      "<p>" +
      frontierWords(a[2], a[3]).join(" / ") +
      "　• " +
      tr(items[a[4]]) +
      " ×1</p>";
    if (s > 1) html += "<p>✓ " + frontierWords(a[2], a[3])[s - 2] + "</p>";
    html += btn(
      dual("ตามไปที่จุดนัด", "Mark the meeting place"),
      "trackStory(" + i + ")",
      true,
      37,
    );
    if (!room && s && dist(p, storyPoint(i)) <= 1.8)
      html += btn(
        dual("ลงมือ", "Participate"),
        "storyAction(" + i + ")",
        false,
        24,
      );
  }
  career(10, html);
}
function trackStory(i) {
  if (p.quests[i] !== 2) return;
  if (!ld("local" + i)) p.life["local" + i] = 1;
  p.pin = storyPoint(i);
  resume();
}
function storyAction(i) {
  const a = taleAt(i),
    s = ld("local" + i);
  if (!s || room || dist(p, storyPoint(i)) > 1.8) return;
  if (s > 1) {
    if (!dailyTask("souvenir" + i)) return;
    let item = s === 2 ? 5 : 2;
    p.inv[item]++;
    save();
    return note(tr(items[item]) + " +1");
  }
  const opts = frontierWords(a[2], a[3]);
  career(
    10,
    '<div class="camp-head">' +
      glyph(a[5]) +
      "<div>" +
      storyTitle(i) +
      "<br>" +
      tr(items[a[4]]) +
      " ×1</div></div>" +
      opts
        .map((name, n) =>
          btn(
            name + " • " + (n ? "30 ●" : "30 XP"),
            "finishStory(" + i + "," + n + ")",
            true,
            a[5],
          ),
        )
        .join(""),
  );
}
function finishStory(i, n) {
  const a = taleAt(i);
  if (
    ld("local" + i) !== 1 ||
    dist(p, storyPoint(i)) > 1.8 ||
    !take([[a[4], 1]])
  )
    return;
  p.life["local" + i] = 2 + n;
  gainLife("stories");
  gainLife("fame", 2);
  gainLife("collection12_" + (i * 2 + n));
  if (n) p.gold += 30;
  else xp(30);
  p.friend[i] = (p.friend[i] || 0) + 2;
  p.pin = null;
  burst(p, "#ffe597");
  resume();
  note("✓ " + storyTitle(i));
}
function storyArt(o, x, y) {
  let a = taleAt(o.i),
    j = districts.indexOf(o.i),
    s = o.v;
  if (s === 1) {
    post(x, y, 30);
    worldIcon(a[5], x, y - 26, 22);
    alertGem(x, y - 50, 1);
    return;
  }
  if ([0, 5, 17, 23].includes(j))
    spritePet(
      { 0: 7, 5: 1, 17: 8, 23: 6 }[j],
      x,
      y,
      false,
      s === 2,
      false,
      0,
      true,
    );
  else if ([4, 9, 10, 11, 12, 15, 19, 20, 21, 25, 27, 30, 32].includes(j)) {
    post(x, y, 42);
    pennant(x + 2, y - 41, fabrics[(j + s) % 20], j, true);
    campLight(x, y - 22);
    if (j === 4 || j === 9) {
      c.save();
      c.translate(x, y - 33);
      c.rotate(t * (s === 2 ? 1 : -1));
      for (let d = 0; d < 4; d++) {
        c.rotate(Math.PI * 0.5);
        box(-3, 0, 6, 16, "#ffdc9c");
      }
      c.restore();
    }
  } else
    prop(
      [
        17, 15, 6, 11, 14, 8, 9, 14, 28, 22, 4, 24, 15, 8, 13, 11, 7, 9, 15, 4,
        22, 24, 15, 6, 3, 11, 4, 15, 8, 28, 7, 21, 14, 10, 17, 2,
      ][j],
      x,
      y,
    );
  worldIcon(a[5], x + 17, y - 12, 15);
  if (s === 2) prop(7, x - 15, y, 0.68);
  else campLight(x - 19, y);
}

// Offers are ephemeral. No inventory is moved while one player is deciding.
function coopPage() {
  const a = party;
  if (!a.accepted)
    return career(
      11,
      btn(
        dual("เปิดห้องหรือเข้าร่วม", "Create or join room"),
        "partyPage()",
        true,
        37,
      ),
    );
  let body =
    btn(dual("นัดพบตรงนี้", "Send meeting point"), "signalHere()", true, 37) +
    (a.rally
      ? btn(
          dual("ตามหมุดเพื่อน", "Track meeting"),
          "p.pin=party.rally;resume()",
          false,
          37,
        )
      : "") +
    btn(
      dual("แบ่งมื้ออาหาร • อาหาร 1", "Share supper • 1 food"),
      "shareFeast()",
      false,
      8,
    );
  const show = (k) => (k == null ? "—" : tr(items[k]) + " ×1");
  body +=
    "<p>" +
    dual("ให้ ", "Give ") +
    show(a.offer) +
    " ↔ " +
    dual("รับ ", "Receive ") +
    show(a.wanted) +
    "</p>";
  if (a.offer != null && a.wanted != null)
    body += btn(
      a.ready ? dual("รอเพื่อน", "Waiting") : dual("ยืนยันการแลก", "Confirm trade"),
      "readyTrade()",
      true,
      35,
    );
  if (a.offer != null) body += btn(dual("ยกเลิก", "Withdraw"), "offerTrade(-1)");
  body +=
    '<div class="tiles">' +
    items
      .map((s, i) =>
        p.inv[i]
          ? card(
              glyph(i),
              tr(s),
              "offerTrade(" + i + ")",
              a.offer === i,
              "×" + p.inv[i],
            )
          : "",
      )
      .join("") +
    "</div>" +
    btn(dual("รีเฟรช", "Refresh"), "coopPage()");
  career(11, body);
}
function refreshTrade(a) {
  if (paused && $("panel").dataset?.title === lifeTitles()[11]) coopPage();
}
function signalHere() {
  if (!party.accepted) return;
  sendPacket(party, { type: "meetHere", pos: [p.x, p.y] });
  resume();
}
function shareFeast() {
  if (!party.accepted || dist(p, party.friend) > 5 || !take([[8, 1]])) return;
  sendPacket(party, { type: "feast" });
  p.hp = maxhp();
  p.mp = maxmp();
  resume();
}
function clearOffers(a) {
  a.ready = a.otherReady = false;
  a.offer = a.wanted = null;
}
function offerTrade(k) {
  const a = party;
  if (!a.accepted || !a.conn?.open || (k >= 0 && !p.inv[k])) return;
  a.offer = k < 0 ? null : k;
  a.ready = a.otherReady = false;
  a.serial = (a.serial || 0) + 1;
  sendPacket(a, { type: "trade", k, id: a.serial });
  refreshTrade(a);
}
function tradePacket(a, type) {
  return {
    type,
    give: a.offer,
    get: a.wanted,
    id: a.serial,
    other: a.peerSerial,
  };
}
function matchesTrade(a, m) {
  return (
    a.offer != null &&
    a.wanted != null &&
    a.offer === m.get &&
    a.wanted === m.give &&
    m.id === a.peerSerial &&
    m.other === a.serial
  );
}
function readyTrade() {
  const a = party;
  if (
    !a.accepted ||
    a.ready ||
    a.offer == null ||
    a.wanted == null ||
    !p.inv[a.offer] ||
    dist(p, a.friend) > 5
  )
    return note(
      dual("เข้าใกล้เพื่อนและตรวจของ", "Stand near your friend and check stock"),
    );
  a.ready = true;
  sendPacket(a, tradePacket(a, "tradeReady"));
  if (a.role === "host" && a.otherReady) finishTrade(a);
  refreshTrade(a);
}
function finishTrade(a) {
  if (!a.ready || !a.otherReady || !a.conn?.open) return;
  if (!p.inv[a.offer]) return offerTrade(-1);
  if (a.role === "host") {
    if (dist(p, a.friend) > 5) return offerTrade(-1);
    sendPacket(a, tradePacket(a, "tradeDone"));
    if (party !== a) return;
  }
  p.inv[a.offer]--;
  p.inv[a.wanted]++;
  clearOffers(a);
  gainLife("trades");
  save();
  refreshTrade(a);
  note(dual("แลกของสำเร็จ", "Trade complete"));
}
function receiveTrade(a, m) {
  if (!a.accepted || !a.friend) return;
  if (
    m.type === "meetHere" &&
    tuple(m.pos, 2) &&
    m.pos.every((v) => v >= 0 && v < N)
  ) {
    a.rally = { x: m.pos[0], y: m.pos[1] };
    note(dual("เพื่อนส่งจุดนัดพบ", "Meeting point received"));
    return refreshTrade(a);
  }
  if (m.type === "feast" && dist(p, a.friend) < 6) {
    p.hp = maxhp();
    p.mp = maxmp();
    save();
    note(dual("เพื่อนแบ่งอาหารให้", "Supper shared"));
    return;
  }
  if (
    m.type === "trade" &&
    Number.isSafeInteger(m.id) &&
    m.id > (a.peerSerial || 0) &&
    Number.isInteger(m.k) &&
    m.k >= -1 &&
    m.k < items.length
  ) {
    a.peerSerial = m.id;
    a.wanted = m.k < 0 ? null : m.k;
    a.ready = a.otherReady = false;
    note(dual("เพื่อนอัปเดตข้อเสนอ", "Trade offer changed"));
    return refreshTrade(a);
  }
  if (!matchesTrade(a, m)) return;
  if (m.type === "tradeReady") {
    a.otherReady = true;
    if (a.role === "host") finishTrade(a);
    refreshTrade(a);
  } else if (m.type === "tradeDone" && a.role === "guest") finishTrade(a);
}

// Extra errands share familiar items, settlement locations, pets and calendar.
function sideJobs(i) {
  const name = frontierWords(
    "จัดตลาดในสวน|สวนผลไม้|ตามปลายักษ์|ตู้เสบียงรถไฟ|ตีสนิทสัตว์ป่า|ไปรษณีย์|ชวนเพื่อนมาอยู่ด้วย|เปลี่ยนด้ามอาวุธ|ทุนพัฒนาชุมชน|คดีพัสดุ|สำรวจทางลับ|รถไฟเที่ยวสุดท้าย",
    "Garden market|Orchard|Giant fish|Dining car|Befriend wildlife|Post route|Invite a housemate|Weapon grips|Community grants|Parcel case|Hidden passage|Last train",
  )[i];
  return btn(name, "sideQuest(" + i + ")", false, lifeIcons[i]);
}
function sideQuest(i) {
  [
    gardenFair,
    fruitTree,
    giantFish,
    trainMeal,
    feedWild,
    mailRun,
    housemate,
    gripPage,
    grantPage,
    investigate,
    passage,
    lastTrain,
  ][i]();
}
function gardenFair() {
  if (!ld("stall")) return note(dual("ตั้งแผงก่อน", "Set up a stall first"));
  if (!plotAt(lifeSpot("stall").x, lifeSpot("stall").y))
    return note(
      dual("ย้ายร้านไปบนที่ดินตัวเองก่อน", "Move your stall onto your land first"),
    );
  if (!dailyTask("fairDay")) return;
  gainLife("fame", 1 + Math.min(3, p.rescued));
  pinLife("stall");
}
function fruitTree() {
  if (!ld("orchard"))
    return career(
      1,
      btn(
        dual("ปลูกที่นี่ • เมล็ด 3", "Plant here • 3 seeds"),
        "plantTree()",
        true,
        5,
      ),
    );
  let html =
    "<p>" +
    dual(
      "เก็บได้ทุกเช้า • นำพืชที่ปลูกไว้มาต่อกิ่ง",
      "Harvest every morning. Graft crops on three branches.",
    ) +
    "</p>" +
    btn(dual("ไปที่สวน", "Find tree"), "pinLife('orchard')", false, 37) +
    btn(dual("เก็บผลไม้", "Pick fruit"), "fruitPick()", true, 5);
  for (let k = 1; k <= 10; k++)
    if (ld("veg" + k))
      html += btn(cropsList()[k] + " ×1", "graft(" + k + ")", false, 5);
  career(1, html);
}
function plantTree() {
  const id = clearPlace();
  if (!id || !take([[5, 3]])) return;
  Object.assign(p.life, { orchard: id, fruitDay: p.day });
  resume();
}
function fruitPick() {
  if (room || dist(p, lifeSpot("orchard")) > 2)
    return note(dual("เข้าใกล้ต้นไม้", "Approach the tree"));
  if (!dailyTask("fruitDay")) return;
  for (let j = 0; j < 3; j++) {
    let k = ld("fruit" + j);
    if (k) gainLife("veg" + k);
    else p.inv[8]++;
  }
  resume();
  note(dual("เก็บผลไม้แล้ว", "Fruit picked"));
}
function graft(k) {
  if (!ld("veg" + k)) return;
  gainLife("veg" + k, -1);
  p.life["fruit" + ld("branch")] = k;
  p.life.branch = (ld("branch") + 1) % 3;
  save();
  fruitTree();
}
function giantFish() {
  const i = z();
  if (room || !objects.some((o) => o.type === "fish" && dist(p, o) < 2.1))
    return markPier();
  let n = ld("giant" + i);
  career(
    2,
    "<p>" +
      dual(
        "เงาใต้ท่า • ให้อาหาร 3 ครั้งเพื่อหาโพรงลับ หรือเสี่ยงใช้เหยื่อที่เข้ากับน้ำวันนี้",
        "Under the pier • Feed three times to find the hollow, or match today’s bait.",
      ) +
      " " +
      n +
      "/3</p>" +
      btn(dual("ให้ข้าว 1", "Feed 1 rice"), "lureGiant(false)", false, 4) +
      btn(
        dual("ใช้เหยื่อ ", "Try bait ") + (ld("bait") + 1),
        "lureGiant(true)",
        true,
        3,
      ) +
      btn(dual("เปลี่ยนเหยื่อ", "Cycle bait"), "cycleBait()", false, 3),
  );
}
function lureGiant(bait) {
  const i = z(),
    key = "giant" + i;
  if (ld("giantDay" + i) === p.day)
    return note(dual("มันหลับอยู่", "It is sleeping"));
  if (bait && ld("bait") !== (i + p.day) % 10)
    return note(dual("ลองเบอร์ ", "Try number ") + (((i + p.day) % 10) + 1));
  if (!bait && !take([[4, 1]])) return;
  if (!bait && gainLife(key) < 3) {
    save();
    return giantFish();
  }
  p.life[key] = 0;
  p.life["giantDay" + i] = p.day;
  gainLife("collection12_" + 64 + i);
  p.inv[9]++;
  reveal(p.x, p.y, 45);
  resume();
  note(dual("พบโพรงลับ • ไข่มุก +1", "Found the hollow • pearl +1"));
}
function trainMeal() {
  const i = (p.day + p.route) % 12;
  if (!ld("meal" + i))
    return note(dual("ผู้โดยสารอยากกิน ", "Passenger requests ") + cookMenu()[i]);
  if (!dailyTask("diningCar")) return;
  gainLife("meal" + i, -1);
  p.gold += 30;
  gainLife("fame");
  resume();
  note("+30 ●");
}
function feedWild() {
  const e = nearUnits()
    .filter((e) => e.beast && alive(e) && dist(p, e) < 4)
    .sort((a, b) => dist(p, a) - dist(p, b))[0];
  if (!e || room)
    return note(
      dual(
        "เข้าใกล้สัตว์ป่าในระยะ 4 ช่อง • ใช้อาหาร 1",
        "Find wildlife within four tiles • 1 food",
      ),
    );
  if (p.pets.some((a) => a.kind === e.kind && a.coat === e.coat))
    return note(dual("มีลายนี้แล้ว", "Coat already owned"));
  if (!take([[8, 1]])) return;
  const key = "trust" + e.kind + "_" + e.coat;
  let n = gainLife(key);
  if (n >= 3) {
    addPet(e.kind, e.coat);
    e.dead = clock() + 36;
    p.life[key] = 0;
    resume();
    note(tr(species[e.kind]) + " ♥");
  } else {
    burst(e, "#ff94a5");
    resume();
    note(tr(species[e.kind]) + " ♥ " + n + "/3");
  }
}
function mailRun() {
  const i = z();
  if (!ld("parcel")) p.life.parcel = ((i + 1 + ((p.day * 7) % 35)) % 36) + 1;
  const k = ld("parcel") - 1,
    a = center(k),
    b = { x: a.x - 1.5, y: a.y + 4.5 };
  if (room || dist(p, b) > 1.8) {
    p.pin = b;
    resume();
    return note(
      dual("ส่งถึง ", "Letter for ") + tr(names[k]) + " · " + tr(zones[k]),
    );
  }
  p.life.parcel = 0;
  gainLife("letters");
  p.friend[k] = (p.friend[k] || 0) + 1;
  p.gold += 24;
  resume();
  note("+24 ●");
}
function housemate() {
  let i = z();
  if (!ld("household") || i === p.spouse || (p.friend[i] || 0) < 4)
    return note(
      dual(
        "ต้องมีโต๊ะครอบครัวและเพื่อนในเมืองที่สนิท 4 ดวง",
        "Set a family table and make a local friend with four hearts",
      ),
    );
  p.life.roommate = ld("roommate") === i + 1 ? 0 : i + 1;
  save();
  resume();
  note(dual("มื้อเย็นที่โต๊ะครอบครัว", "Supper at the family table"));
}
function gripPage() {
  career(
    7,
    "<p>" +
      dual(
        "เลือกด้ามอาวุธ • เปลี่ยนได้ทุกเวลา",
        "Choose a grip • change at any time",
      ) +
      "</p>" +
      frontierWords(
        "สมดุล|ด้ามยาว • เอื้อมไกลขึ้น เหวี่ยงช้าลง|ด้ามเบา • เร็วขึ้น พลังลด 2",
        "Balanced|Long • extra reach, slower swing|Light • faster, power −2",
      )
        .map((s, i) => btn(s, "chooseGrip(" + i + ")", ld("handle") === i, 15))
        .join(""),
  );
}
function chooseGrip(i) {
  p.life.handle = i;
  save();
  gripPage();
}
function grantPage() {
  if (!ld("council"))
    return note(dual("สร้างชุมชนก่อน", "Found a settlement first"));
  career(
    8,
    "<p>" +
      dual(
        "ตั้งงบ 25 เหรียญ • เลือกสวัสดิการยามเช้า",
        "Set a 25 gold budget for daily services",
      ) +
      "</p>" +
      frontierWords(
        "ห้องสมุด • 5 XP|โรงครัว • อาหาร|โรงพยาบาล • ยา",
        "Library • 5 XP|Kitchen • food|Clinic • medicine",
      )
        .map((s, i) => btn(s, "fund(" + i + ")", ld("grant") === i + 1, 24))
        .join(""),
  );
}
function fund(i) {
  if (ld("grant") !== i + 1 && pay(25)) {
    p.life.grant = i + 1;
    save();
    grantPage();
  }
}
function clueSite(i) {
  const a = center(i),
    n = ld("clue");
  return { x: a.x + [-6.5, 0.8, 6.5][n], y: a.y + [1, -5, 1][n] };
}
function investigate() {
  if (!ld("investigate")) p.life.investigate = z() + 1;
  const i = ld("investigate") - 1,
    n = ld("clue"),
    a = clueSite(i);
  if (n < 3) {
    if (room || dist(p, a) > 1.75) {
      p.pin = a;
      resume();
      return note(dual("ตามหลักฐาน • ", "Evidence • ") + (n + 1) + "/3");
    }
    gainLife("clue");
    p.pin = n === 2 ? null : clueSite(i);
    resume();
    note(
      frontierWords(
        "ตราร้านค้า|รอยล้อ|คราบมุก",
        "Merchant seal|Wheel marks|Pearl dust",
      )[n],
    );
    if (n < 2) return;
  }
  career(
    9,
    "<p>" +
      dual(
        "พบตราร้านค้า รอยล้อ และผงมุก • ใครเป็นเจ้าของหีบ",
        "A shop seal, wheel tracks and pearl dust. Who owns this chest?",
      ) +
      "</p>" +
      frontierWords(
        "คนเก็บสมุนไพร|พ่อค้ามุกพเนจร|ช่างตีเหล็ก",
        "Herbalist|Travelling pearl merchant|Smith",
      )
        .map((s, k) => btn(s, "closeCase(" + k + ")", false, 33))
        .join(""),
  );
}
function closeCase(k) {
  if (ld("clue") !== 3) return;
  if (k !== 1)
    return note(dual("ลองพิจารณารอยล้ออีกครั้ง", "Consider the wheel marks"));
  gainLife("cases");
  gainLife("fame", 3);
  p.gold += 50;
  p.life.clue = p.life.investigate = 0;
  resume();
  note("+50 ●");
}
function lostCache() {
  if (ld("cases") && pay(20)) {
    gainLife("collection12_" + ((p.day + z()) % 100));
    sceneDone();
    resume();
  }
}
function passage() {
  const gate = tunnels.find((o) => dist(o, p) < 3);
  if (!gate) {
    let a = tunnels.slice().sort((a, b) => dist(a, p) - dist(b, p))[0];
    p.pin = { x: a.x, y: a.y };
    resume();
    return;
  }
  const k = tunnels.indexOf(gate);
  if (!dailyTask("passage" + k)) return;
  gainLife("collection12_" + ((k * 3 + p.weather) % 100));
  if (p.time >= 18 || p.time < 6) p.inv[6]++;
  else p.inv[1] += 2;
  save();
  career(
    10,
    btn(
      dual("ไปอีกฝั่ง", "Exit opposite side"),
      "crossTunnel(tunnels[" + k + "])",
      true,
      36,
    ) + btn(dual("กลับทางเดิม", "Return"), "resume()"),
  );
}
function lastTrain() {
  if (p.route < 7) return routePage();
  let i = (p.day + 5) % 36;
  career(
    11,
    "<p>23.47 • " +
      tr(routeEnding()) +
      "</p>" +
      btn(
        dual("รอรถไฟไป ", "Wait for train to ") + tr(zones[i]),
        "lateRide(" + i + ")",
        true,
        36,
      ),
  );
}
function lateRide(i) {
  if (room || guestMode())
    return note(dual("ออกมากลางแจ้งในโลกตัวเอง", "Go outside in your own world"));
  if (p.time > 23 + 47 / 60) morning();
  p.time = 23 + 47 / 60;
  takeFlight(center(i), zones[i]);
}
