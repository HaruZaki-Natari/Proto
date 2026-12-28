const wonderPads = new Set(),
  clearingAt = [],
  mysteries = [];
const wonderNames = () =>
  frontierWords(
    "หมู่บ้านวิญญาณ|ถ้ำหลังน้ำตก|ตลาดเที่ยงคืน|สวนเหนือเมฆ|ป่าหลงทิศ|นครใต้ธาร|กระท่อมแม่มด|เกวียนเร่|มังกรหลับ|คมดาบในบึง|ประตูสายฝน|เทศกาลโคมลอย",
    "Hollow village|Veilwater cave|Midnight market|Cloud garden|Wandering grove|Drowned city|Witch’s cottage|Peddler’s cart|Sleeping dragon|Blade in the lake|Rain gate|Festival of lights",
  );
const wonderHints = () =>
  frontierWords(
    "รอให้ดวงอาทิตย์ลับฟ้า|เดินลอดม่านน้ำ|มาช่วง 23:00–02:00|ใช้ปีกหรือเครื่องร่อน|ตามหาผีเสื้อสีทองสามตัว|ดำน้ำเก็บไข่มุก|แลกสมุนไพรสองใบ|เกวียนจะผ่านตอนกลางวัน|หยุดนิ่งข้างมังกร 3 วินาที|ใช้ผลึก 1 ก้อนคลายผนึก|ฝนเท่านั้นที่เปิดประตู|เย็นวันที่ 3, 6, 9 …",
    "Wait until dusk|Step under the falling water|Visit 23:00–02:00|Wings or a glider required|Find three golden moths|Dive for pearls|Bring two herbs|Passes through by day|Stand still beside the dragon for 3 seconds|Offer a crystal to release the blade|Only rain can open this gate|Evenings on days 3, 6, 9 …",
  );
const wonderStory = () =>
  frontierWords(
    "แสงหน้าต่างติดทีละดวง ชาวบ้านที่ถูกลืมยื่นจดหมายถึงคนรุ่นหลัง|ละอองเย็นบนแก้ม ใต้ซุ้มหินมีหีบที่ปิดมานาน|คนขายผ้าคลุมยอมรับเหรียญที่ใช้ได้เฉพาะหลังเที่ยงคืน|เหนือลมหนาว กลีบดอกไม้ลอยขึ้นสู่ดวงดาว|ป่าเผยรอยเท้าของคนที่เดินทางมาก่อน|หอระฆังใต้น้ำยังส่งเสียงแผ่ว ๆ|แม่มดวางขวดยาอุ่นลงในมือ|พ่อค้าเร่แบ่งเสบียงก้นเกวียน|ลมหายใจอุ่น ๆ พัดเกล็ดสีทองมาที่เท้า|น้ำแยกออกจากกัน คมดาบรับแสงจันทร์อีกครั้ง|หลังบานประตู ฝนกลายเป็นเศษแก้ว|ชาวเมืองเขียนคำอธิษฐานของคุณลงบนโคมใบสุดท้าย",
    "Lights bloom behind the shutters. A ghost passes you a letter.|A sealed chest glimmers under the falls.|The hooded vendor nods as the stalls open.|Petals float upward into the stars.|The trees reveal the tracks of an earlier traveller.|A submerged bell still rings softly.|The witch presses a warm vial into your hands.|The peddler shares the last provisions.|A golden scale falls on your boot.|Water parts. The blade catches moonlight again.|Behind the gate each drop turns to glass.|A neighbour adds your wish to the last lantern.",
  );
const siteTile = (a) => (a.y | 0) * N + (a.x | 0);
function seedWonders() {
  wonderPads.clear();
  mysteries.length = clearingAt.length = 0;
  for (let i = 0; i < 36; i++) {
    const a = center(i),
      j = [8, 1, 3, 2, 4, 10, 11, 7, 9, 6, 0, 5][i % 12],
      aquatic = j === 9 || j === 5;
    const boss = units.find(
      (e) => e.i === i && !e.j && !e.beast && e.outpost == null && !e.bandit,
    );
    clearingAt[i] = boss && { x: boss.sx, y: boss.sy };
    let place = null;
    for (let k = 0; k < 700; k++) {
      let theta = 2 * Math.PI * rand(i, k, 997),
        r = radiusFor(i) + 8 + rand(i, k, 63) * 22;
      let x = a.x + Math.round(r * Math.cos(theta)),
        y = a.y + Math.round(r * Math.sin(theta));
      if (aquatic && k < 16) {
        const [u, v] = piers[i];
        x = a.x + u + Math.sign(u) * (1 + (k % 3));
        y = a.y + v + (Math.floor(k / 3) % 3) - 1;
      }
      if (j === 11 && k < 60) {
        x = a.x - 6 - (k % 8);
        y = a.y + 5 + Math.floor(k / 8);
      }
      if (
        Math.abs(x - a.x) < 3 ||
        Math.abs(y - a.y) < 3 ||
        bossLand(x - a.x, y - a.y) ||
        naturalWater(x | 0, y | 0) !== aquatic ||
        companies[i].some((b) => dist({ x, y }, b) < 7)
      )
        continue;
      const ids = [];
      for (let h = -2; h <= 1; h++)
        for (let g = -1; g <= 1; g++)
          ids.push(siteTile({ x: x + g, y: y + h }));
      if (
        ids.some(
          (n) =>
            (permanent.has(n) && cells[n]?.type !== "resource") ||
            reservedGround(n) ||
            p.build[n] ||
            plotAt((n % N) + 0.5, Math.floor(n / N) + 0.5) ||
            tradeSites.some((k) => ld(k) === n + 1),
        )
      )
        continue;
      place = { i, j, x, y };
      ids.forEach((n) => wonderPads.add(n));
      break;
    }
    mysteries[i] = place;
  }
}
const festivalOn = () => p.day % 3 === 0 && p.time >= 17;
function sitePosition(o) {
  if (o.j === 7) return { ...o, x: o.x + Math.sin(streetTime * 0.24) * 2.5 };
  return o;
}
function mothAt(o) {
  const j = ld("moth" + o.i),
    a = j * 2.34 + o.i;
  return { x: o.x + Math.cos(a) * 2.7, y: o.y + Math.sin(a) * 2.7 };
}
function prizePoint(i) {
  const n = ld("prize" + i) - 1;
  return { x: (n % N) + 0.5, y: Math.floor(n / N) + 0.5 };
}
function discoveries(r, visual) {
  const out = [],
    i = z(),
    a = mysteries[i];
  if (a && Math.abs(a.x - p.x) < r + 7 && Math.abs(a.y - p.y) < r + 7) {
    const { j } = a;
    const o = {
      ...sitePosition(a),
      kind: "secret",
      type: "wonder",
      label: wonderNames()[j],
      id: -100 - i,
      action: dual("สำรวจ", "Explore"),
    };
    if (j === 4 && !ld("found" + i)) {
      if (visual) out.push({ ...o, kind: "grove" });
      Object.assign(o, mothAt(a));
      o.action = dual("แตะ", "Touch");
    }
    out.push(o);
  }
  if (ld("prize" + i))
    out.push({
      ...prizePoint(i),
      id: -200 - i,
      i,
      j: i % 8,
      type: "wonder",
      kind: "prize",
      label: legendNames()[i % 8],
      action: dual("เก็บ", "Claim"),
    });
  return out;
}
function wonderBook() {
  const a = mysteries[z()],
    j = a?.j,
    seen = mysteries.filter((o) => o && ld("found" + o.i));
  const line = (o) =>
    "<p>✦ " +
    tr(zones[o.i]) +
    "　" +
    wonderNames()[o.j] +
    "</p>" +
    btn(dual("ปักหมุด", "Track"), "pinDiscovery(" + o.i + ")", false, 37);
  page(
    dual("สมุดปริศนา", "Field notes") + " · " + seen.length + "/36",
    (a && !ld("found" + a.i)
      ? '<p class="ticket">' +
        tr(zones[a.i]) +
        " · " +
        dual("คำเล่าลือ", "Rumour") +
        " " +
        traceDirection(a) +
        "<br>" +
        wonderHints()[j] +
        "</p>"
      : "") +
      seen.map(line).join("") +
      btn(dual("กลับ", "Back"), "journal()"),
  );
}
function pinDiscovery(i) {
  const a = mysteries[i];
  if (!a || !ld("found" + i)) return;
  p.pin = trackPoint = { x: a.x, y: a.y };
  trackName = wonderNames()[a.j];
  resume();
}
function awardRelic(j) {
  const old = ld("keepsakes") & (1 << j);
  p.life.keepsakes = ld("keepsakes") | (1 << j);
  if (old) gainLife("shards", 8);
  burst(p, heirloomTint[j]);
  beep(970, 0.38);
  return legendNames()[j] + (old ? dual(" · เศษธาตุ +8", " · Shards +8") : "");
}
function acceptOffer(i) {
  const o = discoveries(2, false).find((a) => a.i === i && a.kind === "secret");
  if (o) exploreSite(o, true);
}
function exploreSite(o, confirmed = false) {
  if (!o || dist(p, o) > 1.66) return;
  const { kind, j, i } = o;
  if (kind === "courier")
    return page(
      tr(names[o.from]),
      actor(npcLook(o.from + 3)) +
        "<p>" +
        dual("จดหมายจาก ", "A letter from ") +
        tr(zones[o.from]) +
        " → " +
        tr(zones[o.to]) +
        "</p>" +
        btn(
          dual("ดูเส้นทาง", "Track destination"),
          "p.pin=center(" + o.to + ");resume()",
          true,
          37,
        ),
    );
  if (kind === "mali") return tourPage();
  if (kind === "family") return familyPageAt(o);
  if (kind === "meal") {
    if (ld("guide") === 4)
      return dist(p, escortMali || tourPoints()[4]) < 1.8
        ? tourPage()
        : note(dual("มะลิรออยู่ทางซ้ายของโต๊ะ", "Mali is to the left of the table"));
    if (evening() && ld("supper") !== p.day) {
      p.life.supper = p.day;
      p.hp = maxhp();
      p.mp = maxmp();
      save();
      return note(dual("ข้าวเย็นอุ่น ๆ • ฟื้นเต็ม", "Hot supper • Fully restored"));
    }
    return note(dual("เจอกันตอนเย็นนะ", "See you at dusk"));
  }
  if (kind === "statue")
    return page(
      tr(zones[i]),
      actor(p) +
        "<p>" +
        dual("ขอบคุณที่คุ้มครองเมืองของเรา ", "For watching over our town, ") +
        named(p.name) +
        "</p>" +
        btn(dual("ประลองอีกครั้ง", "Challenge again"), "guildPin(true)", true, 13),
    );
  if (kind === "prize" && ld("prize" + i)) {
    p.life["prize" + i] = 0;
    const name = awardRelic(j);
    save();
    note(name);
    return legendPage();
  }
  if (kind !== "secret") return;
  const done = ld("found" + i);
  if (done && j !== 2 && j !== 7 && j !== 6) return note(wonderStory()[j]);
  const ready = [
    evening(),
    true,
    p.time >= 23 || p.time < 2,
    canGlide(),
    true,
    true,
    true,
    p.time >= 6 && p.time < 19,
    !walking && t - idleFrom >= 3,
    true,
    p.weather === 1,
    festivalOn(),
  ][j];
  if (!ready) return note(wonderHints()[j]);
  if (done && ld("deal" + i) === p.day)
    return note(dual("กลับมาพรุ่งนี้", "Return tomorrow"));
  const offer =
    j === 6
      ? tr(items[2]) + " ×2 → " + tr(items[7]) + " ×2"
      : j === 9
        ? tr(items[6]) + " ×1 → " + legendNames()[0]
        : done
          ? "15 ● → " + tr(items[j === 2 ? 9 : 8]) + " ×" + (j === 2 ? 1 : 3)
          : "";
  if (offer && !confirmed)
    return page(
      wonderNames()[j],
      "<p>" +
        offer +
        "</p>" +
        btn(dual("แลกของ", "Exchange"), "acceptOffer(" + i + ")", true, 35) +
        btn(dual("ไว้ก่อน", "Later"), "resume()"),
    );
  if (j === 4 && gainLife("moth" + i) < 3) {
    burst(o, "#fff598");
    save();
    return note(wonderHints()[j] + " " + ld("moth" + i) + "/3");
  }
  if (
    (j === 6 && !take([[2, 2]])) ||
    (j === 9 && !take([[6, 1]])) ||
    (done && j !== 6 && !pay(15))
  )
    return;
  let reward = "";
  if (j === 9) reward = awardRelic(0);
  else {
    const k = [8, 6, 9, 6, 2, 9, 7, 8, 6, 6, 6, 8][j],
      n = [3, 2, 1, 2, 5, 3, 2, 3, 3, 1, 2, 4][j];
    p.inv[k] += n;
    reward = tr(items[k]) + " +" + n;
  }
  if (!done) {
    gainLife("fame");
    xp(18);
  }
  p.life["found" + i] = 1;
  p.life["deal" + i] = p.day;
  burst(o, "#ffce70");
  save();
  beep(733, 0.32);
  page(
    wonderNames()[j],
    '<p class="ticket">' +
      wonderStory()[j] +
      "</p><p>✦ " +
      reward +
      (done ? "" : "　+18 XP") +
      "</p>" +
      btn(dual("เดินทางต่อ", "Continue"), "resume()", true, 37) +
      btn(dual("สมุดปริศนา", "Field notes"), "wonderBook()"),
  );
}

function paintWagon(x, y, dark) {
  oval(x, y + 2, 36, 9, "#11233265");
  box(x - 31, y - 29, 62, 24, ink);
  box(x - 29, y - 26, 58, 18, "#8c4939");
  for (let k = 0; k < 3; k++) box(x - 27, y - 24 + k * 6, 54, 3, "#ce8152");
  for (let s of [-1, 1]) {
    oval(x + 19 * s, y - 4, 10, 10, ink);
    oval(x + 19 * s, y - 4, 7, 7, "#ad6843");
    oval(x + 19 * s, y - 4, 5, 5, "#493342");
    box(x + 19 * s - 2, y - 6, 4, 4, "#f9bb56");
    post(x + s * 27, y - 18, 30);
  }
  for (let k = 0; k < 7; k++) {
    let u = x - 35 + k * 10;
    box(u, y - 53, 10, 17, ink);
    box(u, y - 51, 10, 12, k % 2 ? (dark ? "#9c66bd" : "#d45046") : "#ffc375");
    box(u + 1, y - 41, 8, 5, k % 2 ? "#783953" : "#ee9b54");
  }
  for (let j = -1; j <= 1; j++)
    worldIcon([8, 6, 2][j + 1], x + j * 15, y - 30, 14);
  campLight(x + 29, y - 26, dark ? "#e295ff" : "#ffba64");
}
function paintSite(o, x, y) {
  const { kind, j, i } = o;
  if (kind === "prize") {
    const col = heirloomTint[j];
    y += Math.sin(t * 3) * 4;
    oval(x, y, 20, 5, "#16233977");
    glow(x, y - 18, 52, col + "bb");
    box(x - 5, y - 67, 10, 65, col + "38");
    box(x - 1, y - 62, 2, 58, "#fffbb799");
    for (let n = 0; n < 12; n++) {
      let d = (n * 7 + t * 27) % 48;
      box(x + 14 * Math.sin(n * 11 + t), y - d, 2, 4, col);
    }
    worldIcon(13 + heirloomTypes[j], x, y - 21, 29);
    smallCaption(x, y - 68, legendNames()[j], col);
    return;
  }
  if (kind !== "grove" && kind !== "secret") return villageArt(o, x, y);
  const visible = [
      evening(),
      true,
      p.time >= 23 || p.time < 2,
      true,
      true,
      true,
      true,
      p.time >= 6 && p.time < 19,
      true,
      true,
      p.weather === 1,
      festivalOn(),
    ][j],
    color = [
      "#97ffdd",
      "#8addfe",
      "#da99ff",
      "#fff0a3",
      "#c0ff65",
      "#87feff",
      "#fca2ff",
      "#ffd583",
      "#ff8550",
      "#abddff",
      "#84f8de",
      "#ffba60",
    ][j];
  oval(x, y + 3, 39, 10, "#14233756");
  if (visible && quality) glow(x, y - 24, 67, color + "42");
  switch (j) {
    case 0:
    case 6: {
      const ghost = j === 0;
      for (let s of ghost ? [-1, 1, 0] : [0]) {
        let u = x + s * 33,
          h = y - Math.abs(s) * 14;
        box(u - 20, h - 38, 40, 39, ink);
        box(u - 17, h - 36, 34, 34, ghost ? "#456568" : "#99505b");
        box(u + 9, h - 62, 8, 27, ink);
        box(u + 10, h - 61, 5, 22, "#885450");
        for (let n = 0; n < 10; n++) {
          const w = 27 - n * 2.6,
            b = h - 36 - 3 * n;
          box(u - w, b, 2 * w, 5, ink);
          box(
            u - w + 2,
            b,
            2 * w - 4,
            3,
            ghost
              ? n % 2
                ? "#3a525c"
                : "#486673"
              : n % 2
                ? "#88458c"
                : "#bd6294",
          );
        }
        box(u - 6, h - 21, 12, 21, ink);
        for (let n of [-1, 1])
          box(u + n * 12 - 3, h - 26, 6, 9, visible ? color : "#24354a");
        if (visible && s !== 1) {
          glow(u, h - 18, 23, color + "97");
          let a = u + 8 * Math.sin(t + s),
            b = h - 7 + 4 * Math.cos(t * 3 + s);
          oval(a, b, 7, 9, color);
          box(a - 7, b, 14, 8, color);
          for (let k of [-1, 1]) box(a + k * 3, b - 1, 2, 3, ink);
        }
      }
      if (!ghost) {
        figure({ ...npcLook(i), outfit: 11, hat: 6 }, x + 24, y + 2);
        worldIcon(7, x + 15, y - 17, 14);
      }
      break;
    }
    case 1:
    case 10:
    case 5: {
      let fall = j === 1,
        sunken = j === 5;
      if (fall) {
        for (let k = 0; k < 10; k++) {
          let w = 54 - k * 2;
          box(x - w, y - 9 * k - 10, w * 2, 11, k % 2 ? "#36435a" : "#424e62");
          for (let s of [-1, 1])
            box(x + s * w * 0.8 - 6, y - 9 * k - 9, 12, 6, "#677888");
        }
        box(x - 34, y - 94, 68, 8, "#74a65c");
      }
      for (let s of [-1, 1]) {
        let u = x + s * 24,
          b = y + (sunken && s === 1 ? 16 : 0);
        for (let k = 0; k < 6; k++) {
          box(u - 8, b - 10 - k * 10, 16, 11, ink);
          box(u - 6, b - 9 - k * 10, 12, 8, "#60738a");
          box(u - 5, b - 8 - k * 10, 4, 7, "#a1b4b7");
          box(u + 2, b - 7 - k * 10, 2, 4, visible ? color : ink);
        }
        box(u - 11, b - 62, 22, 8, "#b2a28a");
      }
      if (!sunken) {
        box(x - 32, y - 70, 64, 11, ink);
        box(x - 30, y - 68, 60, 6, "#98a7af");
        worldIcon(6, x, y - 66, 24);
      }
      oval(x, y - 3, 42, 9, "#477ea5ab");
      if (visible) {
        glow(x, y - 26, 49, color + "a2");
        for (let n = 0; n < 14; n++) {
          let u = x - 20 + n * 3,
            b = y - ((n * 27 - t * 64 + 100000) % 60);
          box(u, b, 2, 9, color);
          if (fall) {
            box(u, y - 88, 3, 84, n % 2 ? "#5ebbe884" : "#aff1ff84");
            oval(u, y - 3 + Math.sin(n + t * 4) * 3, 6, 4, "#d1faffb5");
          }
        }
      }
      break;
    }
    case 2:
    case 7:
      if (visible) {
        paintWagon(x, y, j === 2);
        figure(
          { ...npcLook(i), outfit: j === 2 ? 7 : 6, race: townRace(i) },
          x - 36,
          y + 1,
          true,
        );
      } else {
        post(x, y, 32);
        box(x - 17, y - 32, 33, 16, ink);
        worldIcon(j === 2 ? 35 : 36, x, y - 25, 14);
      }
      break;
    case 3: {
      let h = y - 47 + Math.sin(t * 2) * 5;
      for (let k = 0; k < 10; k++) {
        const w = 39 - k * 3.5;
        box(x - w, h + k * 3, 2 * w, 5, k % 2 ? "#69496b" : "#876089");
      }
      oval(x, h, 42, 9, "#68ae8b");
      oval(x, h - 3, 38, 7, "#abe47e");
      post(x, h, 34);
      for (let n = -1; n <= 1; n++) {
        oval(x + 12 * n, h - 37 + n * n * 9, 15, 13, "#d6829d");
        oval(x + 12 * n, h - 42 + n * n * 9, 14, 11, "#ffbfd1");
      }
      for (let n = 0; n < 12; n++) {
        const u = x + Math.sin(t + n) * 43;
        box(u, h - ((n * 7 + t * 8) % 36), 4, 3, "#ffefc9");
      }
      worldIcon(6, x, y - 6, 17);
      break;
    }
    case 4:
      if (kind === "grove" || ld("found" + i)) {
        for (let n = 0; n < 5; n++) {
          let a = n * 1.257 + p.day * 0.8;
          let u = x + Math.cos(a) * 57,
            b = y + Math.sin(a) * 29;
          post(u, b, 39);
          for (let k = 0; k < 5; k++)
            oval(
              u,
              b - 28 - k * 8,
              21 - k * 3,
              12,
              ["#173f50", "#235961", "#33816e", "#56af70", "#9acf77"][k],
            );
        }
      } else {
        let b = y - 17 + Math.sin(t * 5) * 5;
        glow(x, b, 32, "#ffee5599");
        for (let s of [-1, 1])
          oval(x + s * 5, b - 2, 4, 5 + Math.sin(13 * t) * 3, "#ffda51");
        box(x - 1, b - 5, 3, 9, ink);
      }
      break;
    case 8:
      dragonRest(x, y);
      break;
    case 9:
      for (let n = 0; n < 3; n++) {
        oval(x, y, 29 - 7 * n, 8 - n * 2, n % 2 ? "#7ce9ff" : "#3c6894");
      }
      box(x - 5, y - 42, 10, 43, ink);
      box(x - 3, y - 40, 6, 39, "#81bdff");
      box(x - 2, y - 36, 2, 34, "#fffee1");
      box(x - 17, y - 43, 34, 7, ink);
      box(x - 15, y - 42, 30, 4, "#ffce6c");
      box(x - 2, y - 58, 5, 16, "#773a4d");
      worldIcon(6, x, y - 43, 17);
      break;
    case 11:
      for (let n of [-1, 1]) post(x + n * 58, y, 72);
      for (let k = -58; k <= 58; k++)
        box(x + k, y - 55 - (k * k) / 200, 2, 2, ink);
      if (visible)
        for (let k = -3; k <= 3; k++) {
          let u = x + k * 17,
            b = y - 45 - k * k * 1.4;
          campLight(u, b, k % 2 ? "#ff7650" : "#ffcc72");
          campLight(
            u + Math.sin(k + t) * 8,
            y - 76 - ((t * 9 + k * 24 + 200) % 42),
          );
          if (k % 2)
            figure(
              { ...npcLook(i + k + 5), outfit: 5 + Math.abs(k) },
              u,
              y + Math.cos(k + t * 3) * 5,
              true,
            );
        }
      break;
  }
  if (visible && dist(p, o) < 4 && !ld("found" + i) && !combatLeft)
    smallCaption(x, y - 94, wonderNames()[j], color);
}
function dragonRest(x, y) {
  const b = y - 12 + Math.round(Math.sin(t * 1.56) * 2);
  oval(x, y, 61, 11, "#24183366");
  for (let j = 0; j < 17; j++) {
    let u = x + 26 + j * 2,
      h = y - 21 + j * 2 - j * j * 0.07;
    oval(u, h, 14 - j * 0.7, 9 - j * 0.4, "#81374a");
    box(u, h - 10, 3, 5, "#ffbc6c");
  }
  oval(x, b - 7, 43, 24, ink);
  oval(x, b - 7, 40, 21, "#a7424d");
  oval(x - 5, b - 2, 35, 16, "#eb7848");
  for (let k = 0; k < 10; k++) {
    const u = x - 32 + k * 6,
      h = b - 19 - 12 * Math.sin(k * 0.36);
    box(u, h - 5, 6, 8, "#ffab59");
    box(u + 2, h - 8, 2, 3, "#fff0b3");
  }
  for (let j = 0; j < 16; j++) {
    let u = x - 13 + j * 3;
    box(u, b - 31 + j * 0.9, 4, 20 - j * 0.64, "#632d49");
    box(u, b - 29 + j * 0.9, 3, 14 - j * 0.71, j % 4 ? "#d45b51" : "#ffb25c");
  }
  for (let k = 0; k < 12; k++)
    box(x - 34 + k, b - 27 - k, 7 - k * 0.4, 5, "#ffe199");
  oval(x - 32, b - 5, 20, 16, ink);
  oval(x - 32, b - 5, 18, 14, "#da5a46");
  oval(x - 46, b + 2, 14, 8, "#f99c5e");
  box(x - 55, b, 3, 3, ink);
  box(x - 42, b - 5, 10, 2, ink);
  box(x - 30, b + 4, 5, 3, "#ffac87");
  for (let s of [-1, 1]) oval(x + s * 16, y - 1, 12, 6, "#ff9463");
  smallCaption(x - 44, b - 37, "z Z", "#ffd38b");
}
