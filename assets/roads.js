branches.push("นักสำรวจ", "ผู้ฝึกสัตว์", "คนสวน");
talents.push(
  "สายตาไกล · เปิดหมอก 14 ช่อง",
  "รู้แหล่งแร่ · แร่เพิ่ม 1",
  "เก็บสมุนไพรเพิ่ม 1",
  "รางวัลจุดชมวิว ×2",
  "ฟื้นเลือดในบาเรีย",
  "ทำลูกดอกได้ 10 ลูก",
  "ขี่เร็วขึ้น 25% ของความเร็วเดิน",
  "ลูบหัวได้ 2 หัวใจ",
  "ร้านสัตว์ลด 20%",
  "หลับนานขึ้น 10 วินาที",
  "พืชโตเร็วขึ้น 1 ชั่วโมง",
  "ซื้อเมล็ดลด 1",
  "เก็บเกี่ยวข้าวเพิ่ม 2",
  "รายได้บ้านเพิ่ม 12",
  "ได้อาหารทุกเช้า",
);
function skillBook(b = 0) {
  let icons = [17, 30, 16, 29, 31, 25, 37, 28, 4, 13, 30, 16, 29, 21, 17];
  page(
    "กลุ่มดาว · " + p.stars + " แต้ม",
    btn(dual("คลาสและธาตุ", "Classes & elements"), "classPage()", false, 29) +
      schoolLink() +
      '<small>ทุกเลเวลรับ 2 แต้ม • เลือกสายแล้วแตะดาวที่ต่อจากดวงก่อน</small><div class="tiles">' +
      branches
        .map((s, j) =>
          card(
            glyph(icons[j]),
            s,
            "skillBook(" + j + ")",
            b === j,
            p.nodes.filter((n) => Math.floor(n / 5) === j).length + " / 5",
          ),
        )
        .join("") +
      "</div><h3>✦ " +
      branches[b] +
      " • " +
      p.nodes.filter((n) => Math.floor(n / 5) === b).length +
      '/5</h3><div class="skyTree">' +
      talents
        .slice(b * 5, b * 5 + 5)
        .map((s, j) => {
          let n = b * 5 + j,
            have = learn(n),
            ready = !j || learn(n - 1);
          return (
            '<div class="' +
            (have ? "known" : ready ? "next" : "locked") +
            '">' +
            card(
              glyph(icons[b]),
              s,
              "unlock(" + n + ")",
              have,
              have ? "เรียนแล้ว" : ready ? "ใช้ 1 แต้ม" : "ต้องเรียนดวงก่อน",
              !ready || have,
            ) +
            "</div>"
          );
        })
        .join("") +
      "</div><h3>เวทที่ใช้งาน</h3>" +
      ["คลื่น", "น้ำแข็ง", "รักษา", "ดาวตก"]
        .map((a, i) => btn(a, "chooseSpell(" + i + ")", p.cast === i, 29))
        .join(""),
  );
}
const roadTales = [
  ["จิ้งจอกคาบถุงยา", "มันวนรอบตอไม้แล้วเงยหน้ามองคุณ", "ขุดใต้ตอไม้", 7],
  ["เสียงก๊อกจากไข่ฟ้า", "เปลือกไข่มีรอยแตกเล็ก ๆ", "ห่มใบไม้ให้", 6],
  ["หมู่ดาวในกาน้ำ", "คนชรารินท้องฟ้าใส่ถ้วยใบจิ๋ว", "ลองจิบ", -1],
  ["เด็กหลงทาง", "เขาถือรูปแม่ไว้แน่น", "ช่วยเปิดทางกลับเมือง", -2],
  ["รอยเท้าเดินกลับหลัง", "ปลายทางมีผ้าแพรคลุมหลุมอยู่", "ดึงผ้าออก", 1],
  ["จดหมายไร้ที่อยู่", "บนซองเขียนว่า ถึงคนที่เดินทางคนเดียว", "อ่านจดหมาย", -3],
  ["วงเห็ดหลับใหล", "ได้ยินเสียงฝนทั้งที่แดดออก", "นั่งฟังฝน", 2],
  ["คาราวานเต่าหิน", "ลังสินค้าตกอยู่กลางทาง", "ช่วยยกขึ้นหลังเต่า", -2],
  ["นกกระเรียนกระดาษ", "ปีกของมันเปียกฝน", "พาไปผึ่งแดด", 9],
  ["เสียงเพลงจากแม่น้ำ", "มีปลาสีเงินว่ายทวนกระแส", "ฮัมตาม", 3],
  ["เด็กขายดอกไม้", "ไม่มีใครจำวันเกิดเธอได้เลย", "อวยพรวันเกิด", 5],
  ["ข้าวห่อชิ้นสุดท้าย", "คนครัวแบ่งเสบียงให้ทุกคนยกเว้นตัวเอง", "ชวนกินด้วยกัน", 8],
  ["นักเขียนแผนที่ตาบอด", "เขาวาดถนนจากเสียงฝีเท้า", "เล่าทางที่เดินมา", -4],
  ["ระฆังใต้ดิน", "พื้นสั่นเบา ๆ ตอนก้าวเท้า", "เคาะตอบสามครั้ง", 6],
  ["คนเฝ้าสะพาน", "เขาเก็บค่าผ่านทางเป็นมุกตลก", "เล่าเรื่องเป็ดเก็บภาษี", -2],
  ["รางรถไฟลอยฟ้า", "มีเสียงประกาศชื่อคุณกลางอากาศ", "โบกมือให้รถไฟ", -4],
  ["ตะเกียงของแม่", "มีคำว่า กลับบ้านดี ๆ บนก้นโคม", "จุดตะเกียง", -1],
  ["ช่างตีเหล็กพเนจร", "เสียงตีเหล็กดังก้องแต่ไม่มีเตา", "ช่วยสูบลม", 1],
  ["นางเงือกกลางป่า", "เธอกำลังตามหาทะเลในเปลือกหอย", "ชี้ทางให้", 9],
  ["บทกวีบนก้อนเมฆ", "วรรคสุดท้ายยังเหลือที่ว่าง", "เขียนคำว่า พรุ่งนี้", -3],
];
function finishTale(i) {
  sceneDone();
  let n = roadTales[i][3],
    msg;
  if (n === -1) {
    p.hp = maxhp();
    p.mp = maxmp();
    msg = "ฟื้น HP และ MP";
  } else if (n === -2) {
    p.gold += 25;
    msg = "รับ 25 เหรียญ";
  } else if (n === -3) {
    p.stars++;
    msg = "แต้มดาว +1";
  } else if (n === -4) {
    reveal(p.x, p.y, 30);
    msg = "เผยแผนที่รอบตัว";
  } else {
    p.inv[n] += 2;
    msg = items[n] + " +2";
  }
  xp(12);
  resume();
  note(msg);
}
function secretBazaar() {
  p.events++;
  page(
    "ร้านลับใต้แสงดาว · " + p.gold + " G",
    '<p>“เจอกันอีกทีตอนหมอกพัดมาทางนี้นะ”</p><div class="tiles">' +
      card(
        petIcon(7),
        species[7],
        "secretBuy(0)",
        false,
        "155 G",
        p.pets.some((a) => a.kind === 7),
      ) +
      (ld("cases")
        ? card(
            glyph(33),
            dual("กล่องหลักฐาน", "Evidence cache"),
            "lostCache()",
            false,
            "20 G",
          )
        : "") +
      card(glyph(25), "เศษดาว +1 แต้ม", "secretBuy(1)", false, "60 G") +
      card(glyph(6), "ผลึก 3 ชิ้น", "secretBuy(2)", false, "30 G") +
      "</div>" +
      btn("เดินต่อ", "resume()"),
  );
}
function secretBuy(i) {
  if (!pay([155, 60, 30][i])) return;
  sceneDone();
  if (!i) addPet(7);
  else if (i === 1) p.stars++;
  else p.inv[6] += 3;
  resume();
  note("ร้านหายไปกับหมอก");
}

// Street cross sections use the same outer edge for artwork and movement.
const eastWest = (x, y) => Math.abs((y % 160) - 80) <= 1;
function slideAtRail(from, next, side) {
  if ((next - from) * side <= 0) return next;
  const edge = Math.floor(from) + 0.5 + side * 0.23;
  return (
    from +
    side * Math.max(0, Math.min((next - from) * side, (edge - from) * side))
  );
}
function railSide(x, y) {
  const k = tiles[y * N + x];
  if (k !== "path" && k !== "bridge") return 0;
  const horizontal = eastWest(x, y),
    lane = ((horizontal ? y : x) % 160) - 80;
  if (!lane) return 0;
  return k === "bridge" ||
    tiles[y * N + x + lane * (horizontal ? N : 1)] === "water"
    ? lane
    : 0;
}
function travelStep(dx, dy) {
  // Even a mounted dodge at the slowest frame rate must visit every rail.
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 4);
  for (let j = 0; j < steps; j++) {
    const x = Math.floor(p.x),
      y = Math.floor(p.y),
      side = railSide(x, y);
    let nx = clamp(p.x + dx / steps, 0.4, N - 0.4),
      ny = clamp(p.y + dy / steps, 0.4, N - 0.4);
    if (side) {
      if (eastWest(x, y)) ny = slideAtRail(p.y, ny, side);
      else nx = slideAtRail(p.x, nx, side);
    }
    // At the end of a rail a diagonal step can otherwise cut straight from
    // the unguarded approach into the first water tile beside the bridge.
    if (
      tiles[y * N + x] === "path" &&
      tiles[Math.floor(ny) * N + Math.floor(nx)] === "water"
    ) {
      if (eastWest(x, y)) ny = p.y;
      else nx = p.x;
    }
    if (duelZone) {
      const a = duelZone,
        d = Math.hypot(nx - a.x, ny - a.y);
      if (d > a.r) {
        nx = a.x + ((nx - a.x) * a.r) / d;
        ny = a.y + ((ny - a.y) * a.r) / d;
      }
      if (insideWard({ x: nx, y: ny }) && !insideWard(p)) continue;
    }
    p.x = nx;
    p.y = ny;
  }
}

// Draw along the direction of travel, transposing the deck for north/south.
// The upright posts and lanterns are painted after all neighboring terrain.
const roadPosts = [];
function drawRoad(x, y, a, b, i, deck) {
  const horizontal = eastWest(x, y),
    along = horizontal ? x : y,
    lane = ((horizontal ? y : x) % 160) - 80,
    junction = Math.abs((along % 160) - 80) <= 1,
    side = railSide(x, y),
    stone = i >= 16 || junction;
  c.save();
  c.translate(a, b);
  if (!horizontal) c.transform(0, 1, 1, 0, 0, 0);
  if (deck) {
    box(0, 0, 32, 32, "#553641");
    for (let j = 0; j < 4; j++) {
      const u = j * 8,
        r = rand(along, j, i),
        v = (13 * along + 7 * j) % 21;
      box(u, 0, 7, 32, r < 0.27 ? "#aa6343" : r < 0.72 ? "#bc784d" : "#c88956");
      box(u, 0, 1, 32, "#f2b672");
      box(u + 6, 0, 1, 32, "#8b4f3b");
      if (quality) {
        box(u + 2, v, 1, 9, "#763d3848");
        box(u + 4, 21 - v, 1, 7, "#ffd8876b");
        if (r > 0.7) box(u + 2, v + 5, 3, 2, "#8b4f3b");
      }
      if (lane) {
        const bolt = lane < 0 ? 9 : 21;
        box(u + 3, bolt, 2, 2, ink);
        box(u + 3, bolt, 1, 1, "#fff1b6");
      }
    }
    if (lane) box(0, lane < 0 ? 0 : 25, 32, 7, "#4e2e4077");
    if (quality && p.weather === 1) {
      const shine = Math.round(3 * Math.sin(t * 2 + along));
      box(8 + shine, 6, 2, 12, "#cceeff52");
      box(12 + shine, 13, 1, 9, "#d4f8ff70");
    }
  } else if (stone) {
    const cold = i % 3 === 1;
    box(0, 0, 32, 32, cold ? "#6d7986" : "#a47b62");
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 2; k++) {
        const u = k * 16,
          v = j * 8,
          light = rand(x, y, j * 2 + k) > 0.5;
        box(
          u,
          v,
          15,
          7,
          cold
            ? light
              ? "#b9bdba"
              : "#a9b2b5"
            : light
              ? "#dfbb89"
              : "#d6aa7a",
        );
        box(u, v, 15, 1, "#fff2c975");
      }
  } else {
    box(0, 0, 32, 32, "#d9a86b");
    if (lane) {
      box(0, lane < 0 ? 0 : 22, 32, 10, "#bf885052");
      box(0, lane < 0 ? 25 : 5, 32, 2, "#aa623333");
    }
    for (let j = 0; j < [5, 9, 13][quality]; j++) {
      const u = rand(x, y, j) * 29,
        v = rand(y, x, j + 8) * 30;
      box(u, v, (j % 3) + 1, 1 + (j % 2), j % 2 ? "#c89158" : "#efc27c");
    }
  }
  if (!deck && !junction && lane) {
    const top = lane < 0 ? 0 : 28;
    box(0, top, 32, 4, stone ? "#775857" : "#aa764d");
    for (let j = 0; j < 4; j++)
      box(j * 8, top + 1, 7, 2, stone ? "#edce97" : "#ffcf83");
  }
  if (side) {
    const v = side < 0 ? 0 : 26;
    box(0, v, 32, 6, ink);
    box(0, v + 1, 32, 4, "#794439");
    box(0, v + 1, 32, 2, "#e59b54");
    const id = y * N + x,
      stride = horizontal ? 1 : N;
    const end =
      !along ||
      along === N - 1 ||
      tiles[id - stride] !== "bridge" ||
      tiles[id + stride] !== "bridge";
    roadPosts.push([
      a + (horizontal ? 16 : v + 3),
      b + (horizontal ? v + 3 : 16),
      deck && (end || along % 4 === 0),
    ]);
  }
  c.restore();
}
function drawRoadPosts() {
  for (const [x, y, lamp] of roadPosts) {
    oval(x + 2, y + 2, 6, 3, "#19294460");
    box(x - 4, y - 8, 8, 12, ink);
    box(x - 3, y - 7, 6, 9, "#9b5742");
    box(x - 2, y - 7, 2, 9, "#da8b4d");
    box(x - 4, y - 8, 8, 3, "#ffcb75");
    if (!lamp) continue;
    const lit = p.time >= 17 || p.time < 7 || p.weather === 1;
    box(x - 2, y - 17, 4, 9, ink);
    box(x - 5, y - 24, 10, 13, ink);
    box(x - 4, y - 22, 8, 9, lit ? "#ff9b48" : "#c77444");
    box(x - 2, y - 22, 4, 8, lit ? "#fff7aa" : "#f6c673");
    box(x - 6, y - 25, 12, 3, ink);
    box(x - 4, y - 27, 8, 2, "#326567");
    box(x - 1, y - 29, 2, 2, "#ffc462");
    if (lit && quality)
      glow(x, y - 18, 27 + Math.sin(4 * t + x) * 1.5, "#ffc34d99");
  }
}
