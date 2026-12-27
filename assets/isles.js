// Keep the original sixteen IDs in the northwest so quest and boss flags survive.
const districts = [
  0, 1, 2, 3, 16, 4, 5, 6, 7, 17, 8, 9, 10, 11, 18, 12, 13, 14, 15, 19, 20, 21,
  22, 23, 24,
];
const islands = [
  [
    "ผาเสียงลม",
    "ซึบาเมะ",
    "วิหคสายฟ้า",
    "405678 6996b3 b5ecf7",
    0,
    "ส่งไม้ให้หน่อย ฉันจะซ่อมปีกกังหันที่บอกทางรถไฟลอยฟ้า",
    "ใบพัดหมุนแล้ว ดูสิ ลมเขียนชื่อสถานีถัดไปบนเมฆ",
    "ตารางรถระบุเวลาออกเพียงเที่ยวเดียว 23:47",
  ],
  [
    "สถานีปลายฝน",
    "อาเมะ",
    "นายตรวจเงา",
    "38536c 527f91 85ded0",
    1,
    "ขบวนสุดท้ายค้างอยู่ระหว่างสองโลก ขอแร่ทำสับรางที",
    "เสียงล้อเหล็กกลับมาแล้ว มีที่นั่งว่างข้างคนขับหนึ่งที่",
    "ตั๋วเปียกฝนติดอยู่ในเครื่องเจาะ ปลายทางเขียนว่า บ้าน",
  ],
  [
    "สวนแก้ว",
    "มิรา",
    "กวางผลึก",
    "535487 8785bc cbbaff",
    2,
    "ดอกแก้วบาดมือเด็กเก็บดาว ขอใบยาห้ามเลือดหน่อย",
    "เธอหายแล้ว และฝากดอกไม้ที่ไม่บาดมือมาให้เจ้า",
    "เงาในกลีบดอกแก้วกำลังแกะริบบิ้นกล่องเค้ก",
  ],
  [
    "เกาะโคม",
    "อัน",
    "วาฬโคมไฟ",
    "924954 d48368 ffcf90",
    3,
    "คืนนี้วาฬจะพาโคมออกทะเล ช่วยหาปลาให้มันกินก่อนไปได้ไหม",
    "มันร้องเพลงแล้ว โคมดวงสุดท้ายสว่างจนเห็นอีกฝั่ง",
    "มีคนเขียนใต้โคมว่า กลับดึกแค่ไหนก็จะรอ",
  ],
  [
    "หุบชา",
    "ชะเอม",
    "ภูตหมอกชา",
    "3c6565 79aa72 cce384",
    4,
    "ขอข้าวมาคั่วใส่ชาให้คนเก็บใบชาที่เพิ่งลงเขา",
    "เรานั่งล้อมวงกันแล้ว ที่ตรงนี้เว้นไว้ให้เจ้าด้วยนะ",
    "กลิ่นข้าวคั่วเหมือนเช้าก่อนไปโรงเรียน",
  ],
  [
    "อ่าวจันทร์",
    "ลูน",
    "ปลากระเบนจันทร์",
    "306481 529aaa a7ece3",
    0,
    "น้ำขึ้นจนท่วมสะพาน ช่วยหาไม้ต่อทางไปหอดูดาวที",
    "สะพานเสร็จทันคืนจันทร์เต็มดวงพอดี",
    "บนดวงจันทร์มีเงาอาคารสำนักงานที่ไม่เคยดับไฟ",
  ],
  [
    "นครกระดาษ",
    "คามิ",
    "อัศวินพับ",
    "936d73 d8ac89 ffdfaf",
    2,
    "ตัวอักษรกำลังเลือนหาย ข้าต้องใช้ยางสมุนไพรผสมหมึก",
    "จดหมายที่ไม่เคยส่งเริ่มอ่านได้อีกครั้ง",
    "บรรทัดแรกมีคำว่า ถึงตัวฉันในวันพรุ่งนี้",
  ],
  [
    "ทุ่งสนธยา",
    "ตะวัน",
    "สิงห์ตะวันดับ",
    "844355 c56a64 f5ad75",
    1,
    "หล่อเข็มนาฬิกาให้ข้าที ตะวันค้างขอบฟ้ามาเจ็ดวันแล้ว",
    "ดูสิ นี่คือดาวดวงแรกที่ลูกข้าเคยเห็น",
    "นาฬิกายังเดินอยู่แม้ไม่มีใครมองมัน",
  ],
  [
    "ปราสาทลอย",
    "โนอา",
    "ผู้เฝ้าวันพรุ่ง",
    "554377 8c76a8 efb6de",
    4,
    "เด็กบนปราสาทไม่เคยกินข้าวจากพื้นดิน ขอลองชิมหน่อยได้ไหม",
    "เรากินด้วยกันนะ มื้อนี้ไม่มีใครต้องเป็นคนเลี้ยง",
    "ประตูบานสุดท้ายเปิดออกจากด้านในเสมอ",
  ],
];
function expandWorld() {
  for (const [name, npc, boss, pal, item, quest, end, memory] of islands) {
    zones.push(name);
    names.push(npc);
    guardian.push(boss);
    palettes.push(pal.split(" ").map((v) => "#" + v));
    needs.push(item);
    story.push(quest);
    endings.push(end);
    lore.push(memory);
  }
}
function expandSave(s) {
  if (!s || s.version !== 3) return s;
  const move = (id) => (Number(id) % 640) + Math.floor(id / 640) * N;
  for (const k of ["build", "crops", "loot"])
    s[k] = Object.fromEntries(
      Object.entries(s[k] || {}).map(([id, v]) => [move(id), v]),
    );
  for (let plot of s.plots || [])
    if (plot.home) plot.home = move(plot.home - 1) + 1;
  s.camps = (s.camps || []).map(move);
  s.version = 4;
  return s;
}
// Each stop has a physical objective in the overworld. Progress is also credited retroactively.
const journey = [
  [
    5,
    "quests",
    "ชานชาลาที่ไม่มีฝน",
    "ช่วยมะลิที่ธารมรกต ส่งสมุนไพร 3 ชิ้น",
    "มะลิแบมือออก ตั๋วรถไฟเปียกชื้นติดอยู่บนฝ่ามือ “ไม่มีรถไฟที่นี่ตั้งแต่ระฆังแตก แต่เมื่อคืนฉันได้ยินประกาศเรียกชื่อเธอ”",
  ],
  [
    17,
    "quests",
    "รถด่วน 23:47",
    "ช่วยอาเมะซ่อมรางที่สถานีปลายฝน",
    "ประตูรถเปิด เสียงพิมพ์คีย์บอร์ดไหลออกมาพร้อมกลิ่นกาแฟเย็นชืด ที่นั่งของผมว่างเปล่า มีเพียงกล่องเค้กที่ริบบิ้นยังผูกดี",
  ],
  [
    18,
    "book",
    "ชิ้นที่สาม",
    "ค้นหาหีบในสวนแก้ว",
    "ในหีบมีรูปผมตอนเด็ก เขียนข้างหลังว่า “ปีนี้ซื้อเค้กให้ตัวเองบ้างนะ” ผมเพิ่งนึกได้ว่าวันครบรอบของเราตรงกับวันเกิดผม",
  ],
  [
    19,
    "relics",
    "ฝากไปกับแสง",
    "ปลุกศิลาดาวที่เกาะโคม",
    "ผมเขียนคำอวยพรให้เด็กในรูปเป็นครั้งแรก ลมพาโคมลอยทวนกระแสน้ำไปยังเมืองที่สร้างจากจดหมาย",
  ],
  [
    22,
    "cleared",
    "จดหมายตีกลับ",
    "ผ่านเขาวงกตนครกระดาษ 3 ชั้น",
    "ซองจดหมายวางอยู่บนบันไดขั้นสุดท้าย ลายมือแม่ “แม่ไม่เคยขอให้ลูกเก่งขนาดนั้น ขอแค่ให้มีแรงกลับมากินข้าวด้วยกัน”",
  ],
  [
    23,
    "boss",
    "หนึ่งนาทีก่อนเที่ยงคืน",
    "โค่นสิงห์ตะวันดับที่ทุ่งสนธยา",
    "นาฬิกาเดินต่อ ผมลบข้อความ “ไม่ต้องรอ” ที่พิมพ์ค้างไว้ แล้วพิมพ์ใหม่ “แม่ครับ ผมหิวแล้ว”",
  ],
  [
    24,
    "quests",
    "มื้อเช้าบนฟ้า",
    "ส่งข้าวให้โนอาที่ปราสาทลอย",
    "เมื่อผมมาถึง ทุกคนยังวางช้อนไว้ข้างจาน “รอทำไมครับ เดี๋ยวข้าวก็เย็นหมด” มะลิยิ้ม “ก็อยากกินพร้อมเธอไง”",
  ],
];
const objectiveTypes = {
  quests: "npc",
  book: "chest",
  relics: "obelisk",
  cleared: "ruin",
  boss: "boss",
};
function reached([id, key]) {
  return key === "quests" ? p.quests[id] === 2 : !!p[key]?.includes(id);
}
function trackStop(id, j) {
  let kind = objectiveTypes[journey[j][1]];
  let o =
    kind === "boss"
      ? units.find((e) => !e.j && e.i === id)
      : objects.find((e) => e.i === id && e.type === kind);
  if (!o) return note("ไม่พบตำแหน่ง");
  p.pin = { x: o.sx ?? o.x, y: o.sy ?? o.y };
  room = null;
  resume();
  note("ปักหมุด • " + zones[id]);
}
function passGate(i) {
  if (!p.route || !journey.slice(0, p.route + 1).some((a) => a[0] === i))
    return;
  let o = center(i);
  room = null;
  Object.assign(p, o);
  if (!p.vis.includes(i)) {
    p.vis.push(i);
    xp(22);
  }
  shots = [];
  blink = 2;
  resume();
  note("รถไฟถึง" + zones[i]);
}
function routePage() {
  const j = p.route,
    a = journey[j];
  page(
    "รถด่วนข้ามโลก",
    '<div class="routehero">' +
      glyph(36) +
      "<div><small>สถานีปลายฝน　•　" +
      j +
      " / 7</small><h3>" +
      (a ? a[2] : "ถึงบ้านแล้ว") +
      "</h3></div></div>" +
      (a
        ? "<p>" +
          a[3] +
          "</p>" +
          (reached(a)
            ? btn("อ่านจดหมายและรับรางวัล", "readStop(" + j + ")", true, 36)
            : (j
                ? btn(
                    "ขึ้นรถไป" + zones[a[0]],
                    "passGate(" + a[0] + ")",
                    true,
                    40 + a[0],
                  )
                : "") +
              btn("นำทาง", "trackStop(" + a[0] + "," + j + ")", false, 37))
        : "<p>" + routeEnding() + "</p>") +
      "<h3>สมุดตั๋ว • ครบ 7 ตอนรับชุดอัศวินนภา</h3>" +
      journey
        .map(
          ([id, key, title, goal, story], i) =>
            '<section class="task">' +
            glyph(40 + id) +
            "<b> " +
            (i < j ? "✓ " : "") +
            (i + 1) +
            "　" +
            title +
            "</b>" +
            (i < j ? "<p>" + story + "</p>" : i === j ? "<br>" + goal : "") +
            "</section>",
        )
        .join("") +
      btn("เควส", "journal()", false, 19),
  );
}
function routeEnding() {
  return p.letter === 1
    ? "เช้าวันนั้นแม่พบจดหมายบนโต๊ะ “มื้อนี้ผมมีเพื่อนกินด้วยแล้วนะครับ”"
    : "ผมเก็บซองเปล่าไว้เขียนถึงตัวเองทุกวันเกิด เพื่อจำไว้ว่าผมเองก็สมควรได้กินเค้ก";
}
function readStop(i) {
  if (i !== p.route || !journey[i] || !reached(journey[i])) return;
  const a = journey[i];
  page(
    a[2],
    '<article class="letter">' +
      a[4] +
      "</article><p>+40 เหรียญ　+30 XP</p>" +
      (i === 6
        ? btn("ส่งจดหมายถึงแม่", "stamp(6,1)", true, 36) +
          btn("เขียนถึงตัวเอง", "stamp(6,2)", false, 24)
        : btn("ประทับตรา • เปิดสถานีถัดไป", "stamp(" + i + ")", true, 19)),
  );
}
function stamp(i, choice) {
  if (
    i !== p.route ||
    !journey[i] ||
    !reached(journey[i]) ||
    (i === 6 && ![1, 2].includes(choice))
  )
    return;
  p.route++;
  p.gold += 40;
  xp(30);
  p.pin = null;
  if (choice) {
    p.letter = choice;
    p.outfit = 4;
  }
  save();
  routePage();
}
// The inn posts a different order each game day, payable once.
function order() {
  const k = [0, 1, 2, 3, 4, 8, 10][(p.day - 1) % 7];
  return { k, n: k === 8 ? 1 : 2, coins: 20 + price(k) * 2 };
}
function orderPage() {
  let { k, n, coins } = order();
  page(
    "ครัวรถไฟ • วันที่ " + p.day,
    '<div class="routehero">' +
      glyph(k) +
      "<div><small>วัตถุดิบที่ต้องการ</small><h3>" +
      items[k] +
      "　" +
      p.inv[k] +
      " / " +
      n +
      "</h3></div></div><p>ส่งเสบียงก่อนสิ้นวัน รับ " +
      coins +
      " เหรียญและ 15 XP</p><p>ส่งแล้ว " +
      p.orders +
      " ครั้ง • " +
      (p.orders >= 3 ? "ปลดล็อกชุดซากุระแล้ว" : "ครบ 3 ครั้งรับชุดซากุระ") +
      "</p>" +
      (p.orderDay === p.day
        ? "<p>✓ ส่งแล้ว พบกันพรุ่งนี้</p>"
        : btn("ส่งเสบียง", "fulfilOrder()", true, 36)) +
      btn("เควส", "journal()", false, 19),
  );
}
function fulfilOrder() {
  const { k, n, coins } = order();
  if (p.orderDay === p.day || !take([[k, n]])) return;
  p.orderDay = p.day;
  p.orders++;
  p.gold += coins;
  xp(15);
  save();
  orderPage();
  note("ส่งสำเร็จ +" + coins + " เหรียญ");
}
