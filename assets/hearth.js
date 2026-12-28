// Narrative waypoints advance only by approaching and speaking to Mali. No timed failures.
const villages = [];
let escortMali,
  trailGoal,
  petJoy = 0,
  nightWatch,
  wordAt,
  lastVisit;
function prepareVillages() {
  villages.length = 0;
  for (let i = 0; i < 36; i++) {
    const all = objects.filter((o) => o.i === i),
      mid = center(i),
      place = (type, sub) =>
        all.find((o) => o.type === type && (sub == null || o.sub === sub)),
      front = (o, dx = 0, dy = 1.65) => ({
        x: (o || mid).x + dx,
        y: (o || mid).y + dy,
      });
    const smith = place("venue", 1),
      market = place("shop"),
      inn = place("venue", 0);
    villages.push({
      mid,
      smith: front(smith),
      shop: front(market),
      inn: front(inn),
      home: front(place("venue", 5) || place("house")),
      start: front(place("npc"), 0, 0),
      garden: front(mid, -4, 3.5),
      gate: front(mid, 0, radiusFor(i) - 2),
      table: front(inn, 2.1, 2.1),
    });
  }
  escortMali = null;
  trailGoal = null;
  petJoy = wordAt = 0;
  lastVisit = -1;
  scoutShot = null;
  nightWatch = new Map();
}
const tourActive = () => ld("guide") >= 1 && ld("guide") <= 4;
const tourPoints = () => {
  const v = villages[5];
  return [
    v.start,
    { x: v.smith.x + 1.6, y: v.smith.y },
    { x: v.garden.x + 1.9, y: v.garden.y + 0.52 },
    { x: v.gate.x + 1.42, y: v.gate.y },
    { x: v.table.x - 1.43, y: v.table.y + 0.24 },
  ];
};
const tourTitles = () =>
  frontierWords(
    "ตั๋วเปียกฝน 23:47|ประกายจากเตาหลอม|ว่าวใกล้จัตุรัส|คนกลับจากป่า|ที่นั่งริมโคม|บ้านอีกหลัง",
    "Wet ticket 23:47|Forge sparks|Kites by the square|Returning hunters|A seat by the lamp|A second home",
  );
const evening = () => p.time >= 17 || p.time < 5;
function ticketMenu() {
  const taken = p.quests[5] === 2,
    g = ld("guide");
  return (
    '<p class="ticket"><b>✦　' +
    tourTitles()[g] +
    "</b><br>" +
    dual(
      "เลขบนตั๋วยังชัดแม้กระดาษจะเปียกฝน รถเที่ยวสุดท้ายพาเธอมาถึงที่ที่ไม่มีใครรู้จักเธอ",
      "Rain blurred everything but the time. The last train brought you somewhere nobody knows your name.",
    ) +
    "</p>" +
    (!taken
      ? btn(dual("ตามหามะลิ", "Find Mali"), "findFriend(5)", true, 37)
      : g === 5
        ? "<p>" +
          dual(
            "ตรงโต๊ะริมโคม มีชามของเธออยู่เสมอ",
            "There is always a bowl for you at the lantern table.",
          ) +
          "</p>"
        : g
          ? btn(dual("กลับไปหามะลิ", "Rejoin Mali"), "findFriend(5)", true, 37) +
            btn(dual("พักการเดินชมเมือง", "Pause walk"), "pauseTour()")
          : btn(
              dual("เดินชมธารมรกตกับมะลิ", "Walk Emerald Brook with Mali"),
              "beginTour()",
              true,
              37,
            )) +
    (taken
      ? btn(
          dual("อ่านจดหมายบนรถไฟ", "Read the train letter"),
          "routePage()",
          false,
          36,
        )
      : "")
  );
}
function ticketPage() {
  page(
    tourTitles()[ld("guide")],
    ticketMenu() + btn(dual("เดินทางต่อ", "Keep exploring"), "resume()"),
  );
}
function beginTour() {
  if (p.quests[5] !== 2 || ld("guide") === 5) return;
  p.life.guide = clamp(ld("heldTour") || 1, 1, 4);
  escortMali = { ...villages[5].start };
  if (z() !== 5) escortMali = { ...tourPoints()[ld("guide")] };
  resume();
  note(dual("มะลิจะรอถ้าเธออยากแวะที่อื่น", "Mali will wait if you take a detour."));
}
function pauseTour() {
  if (!tourActive()) return;
  p.life.heldTour = ld("guide");
  p.life.guide = 0;
  escortMali = null;
  resume();
}
function tourPage() {
  const g = ld("guide");
  if (!tourActive() || !escortMali || dist(escortMali, p) > 1.8) return;
  const arrived = dist(escortMali, tourPoints()[g]) < 0.18;
  const quote = frontierWords(
    "ตามฉันมานะ เราแวะที่อื่นก่อนได้|ฟังสิ เสียงค้อนเหมือนล้อรถไฟเลย ลุงช่างซ่อมระฆังเมืองนี้มาทั้งชีวิต|เด็ก ๆ ใช้เศษผ้าทำว่าว ทุกคนเขียนชื่อไว้ที่หาง เว้นที่หนึ่งไว้ให้เธอด้วย|พรานนับคนที่กลับมาทุกเย็น วันนี้ฉันจะนับเธอด้วยนะ|กลับมาแล้วเหรอ ฉันเก็บที่นั่งไว้ให้เธอด้วยนะ ไม่ต้องเอาอะไรมาให้ฉันหรอก แค่นั่งกินด้วยกันก็พอ|ตอนเย็นมากินข้าวด้วยกันไหม ฉันจะวางชามไว้ข้างโคมไฟ",
    "Follow me. We can stop along the way.|Hear the hammer? Just like train wheels. He has mended our bell all his life.|The children write their names on the kite tails. They left you a space.|The hunters count everyone who comes home each evening. Today I’ll count you too.|You’re back! I saved you a seat. You don’t owe me anything. Just sit with me.|Join us at dusk? I’ll leave a bowl beside the lantern.",
  );
  page(
    tourTitles()[g],
    actor(npcLook(5), "speakerArt") +
      "<p>“" +
      quote[!arrived ? 0 : g === 4 && !evening() ? 5 : g] +
      "”</p>" +
      (arrived
        ? g < 4
          ? btn(dual("ไปด้วยกัน", "Walk on"), "tourNext()", true, 37)
          : evening()
            ? btn(dual("นั่งกินข้าวกับมะลิ", "Share supper"), "tourNext()", true, 8)
            : !party.role
              ? btn(
                  dual("นั่งรอถึง 17:00", "Wait until 17:00"),
                  "waitMeal()",
                  true,
                  8,
                )
              : ""
        : "") +
      btn(dual("ไว้เดี๋ยวมา", "Come back later"), "resume()"),
  );
}
function waitMeal() {
  if (
    !party.role &&
    ld("guide") === 4 &&
    !evening() &&
    !combatLeft &&
    dist(p, tourPoints()[4]) < 1.8
  ) {
    p.time = 17;
    save();
    tourPage();
  }
}
function tourNext() {
  const g = ld("guide");
  if (
    !tourActive() ||
    !escortMali ||
    dist(p, escortMali) > 1.8 ||
    dist(escortMali, tourPoints()[g]) > 0.18 ||
    (g === 4 && !evening())
  )
    return;
  gainLife("guide");
  if (g === 4) {
    p.hp = maxhp();
    p.mp = maxmp();
    p.friend[5] = (p.friend[5] || 0) + 2;
    gainLife("fame", 2);
    escortMali = null;
    burst(p, "#ffc459");
  }
  resume();
  note(
    g === 4
      ? dual("มีคนรอให้กลับบ้านแล้ว • ♥ +2", "Someone is waiting for you now • ♥ +2")
      : tourTitles()[g + 1],
  );
}
function traceDirection(target) {
  const d = dist(p, target);
  return d < 1.65
    ? " ◆"
    : " " +
        ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"][
          (Math.round(
            (Math.atan2(target.y - p.y, target.x - p.x) * 4) / Math.PI,
          ) +
            8) %
            8
        ] +
        " " +
        Math.ceil(d);
}
function updateRibbon() {
  let el = $("thread"),
    message = "",
    goal = null;
  if (!room && !combatLeft && !vista && (!p.pin || tourActive())) {
    if (ld("prize" + z())) {
      goal = prizePoint(z());
      message = dual("มรดกผู้พิทักษ์", "Guardian drop");
    } else if (tourActive()) {
      goal = escortMali || tourPoints()[ld("guide")];
      message = tourTitles()[ld("guide")];
    } else if (z() === 5 && p.quests[5] !== 2) {
      const herbs = p.quests[5] === 1 && p.inv[2] < 3;
      goal = herbs
        ? localObjects(18)
            .filter((o) => o.type === "resource" && o.sub === 2 && active(o))
            .sort((a, b) => dist(p, a) - dist(p, b))[0]
        : friendPoint(5);
      message = herbs
        ? dual("สมุนไพร ", "Herbs ") + p.inv[2] + "/3"
        : p.quests[5]
          ? dual("ส่งสมุนไพร", "Deliver herbs")
          : dual("23:47 · คุยกับมะลิ", "23:47 · Meet Mali");
    }
  }
  if (goal) message += traceDirection(goal);
  el.hidden = !message;
  if (el.textContent !== message) el.textContent = message;
  trailGoal = goal;
}
function walkToward(a, b, d) {
  const n = Math.max(0.001, dist(a, b)),
    k = Math.min(1, d / n);
  a.dir = Math.sign(b.x - a.x) || a.dir || 1;
  a.north = b.y < a.y - 0.05;
  a.moving = n > 0.05;
  a.x += (b.x - a.x) * k;
  a.y += (b.y - a.y) * k;
}
function villageTick(dt) {
  const i = z();
  if (tourActive()) {
    escortMali ??= { ...tourPoints()[ld("guide")] };
    escortMali.moving = false;
    if (i === 5 && !room && dist(p, escortMali) < 5 && !combatLeft)
      walkToward(escortMali, tourPoints()[ld("guide")], dt * 2.35);
  }
  updateRibbon();
  if (room) return;
  if (lastVisit !== i) {
    lastVisit = i;
    wordAt = 0;
  }
  if (t >= wordAt) {
    wordAt = t + 0.5;
    const q = townCase(i);
    const prev = nightWatch.get(i);
    if (prev === q.epoch && !q.caught && q.sec >= 24 && q.sec < 30) {
      p.life["alarm" + i] = p.day;
      nightWatch.delete(i);
    }
    if (q.chase && dist(p, center(i)) < 14) nightWatch.set(i, q.epoch);
  }
  if (!sharedArea() && !combatLeft) {
    const scout = familyPosition(i, 3);
    if (dist(p, scout) < 11)
      for (const e of nearUnits())
        if (
          e.j &&
          !e.beast &&
          !e.bandit &&
          e.outpost == null &&
          alive(e) &&
          dist(e, scout) < 2.7 &&
          e.hp > 1 &&
          t >= (e.arrowWait || 0)
        ) {
          e.hp = Math.max(1, e.hp - 4);
          e.arrowWait = t + 1.2;
          burst(e, "#ffa768");
          scoutShot = { from: scout, to: e, at: t };
          break;
        }
  }
}
let scoutShot = null;
const alarmed = (i) => ld("alarm" + i) === p.day && ld("gift" + i) !== p.day;
const tierOfTown = (i) =>
  Number(p.quests[i] === 2) +
  Number(p.boss.includes(i)) +
  Number(ld("goodwill" + i) >= 2);
function familyPosition(i, j) {
  const v = villages[i],
    a = v.home,
    w = [v.smith, v.shop, v.garden, v.gate][j],
    u = v.inn;
  const dx = (j % 2 ? 1 : -1) * (j < 2 ? 0.46 : 1.38),
    park = p.weather === 1 && j === 2 ? v.inn : w;
  const point = (time, o, x = 0, y = 0) => [time, o.x + x, o.y + y];
  let outing = j === 3 ? { x: w.x, y: w.y + 10 } : park;
  const route = [
    point(0, a, dx),
    point(6, a, dx),
    point(6.65, park),
    point(10, park),
    point(10.55, outing),
    point(11.2, outing),
    point(12, u, dx),
    point(13, u, dx),
    point(13.7, park),
    point(15, park),
    point(15.65, outing),
    point(16.3, outing),
    point(17, park),
    point(18.05, u, dx),
    point(20, u, dx),
    point(21, a, dx),
    point(24, a, dx),
  ];
  const q = routeWalk(route, p.time);
  if (j === 2 && !q.moving && park === w && dist(q, park) < 0.2) {
    q.x += Math.sin(t * 1.7) * 1.18;
    q.dir = Math.sign(Math.cos(t * 1.7));
    q.moving = true;
    q.kite = true;
  }
  return q;
}
const familyNames = (i, j) => tr(names[(i * 5 + j + 7) % 36]);
const rolesAtHome = () =>
  frontierWords(
    "พ่อ • ช่างตีเหล็ก|แม่ • แม่ค้า|ลูก • นักทำว่าว|ลูก • พรานฝึกหัด",
    "Father • Smith|Mother • Vendor|Child • Kite maker|Son • Apprentice hunter",
  );
function familyPageAt(o) {
  const { i, j } = o,
    key = "errand" + i + "_" + j,
    done = ld(key),
    item = [1, 2, 0, 2][j],
    v = villages[i];
  const speech = done
    ? dual(
        "ของที่ให้มาคราวก่อนช่วยได้มาก ฉันยังจำได้",
        "I remember what you brought us. It made such a difference.",
      )
    : p.weather === 1
      ? dual(
          "ฝนตกแล้ว มาหลบตรงชายคาก่อน",
          "Come under the eaves until it clears.",
        )
      : p.time >= 18 && p.time < 20
        ? dual(
            "วันนี้เราคืนดีกันแล้ว มากินข้าวด้วยกันสิ",
            "We made up over dinner. Join us!",
          )
        : familyLine(o);
  page(
    familyNames(i, j) +
      " · " +
      ([46, 44, 10, 21][j] + (i % 3)) +
      " " +
      dual("ปี", "yrs"),
    actor({ ...npcLook(i + j + 7), race: townRace(i) }) +
      "<p>" +
      rolesAtHome()[j] +
      " · " +
      tr(zones[i]) +
      "<br>“" +
      speech +
      "”</p><p>" +
      [
        dual("ช่วยหาแร่ซ่อมทั่ง", "Ore for a new anvil"),
        dual("สมุนไพรไว้ต้มชา", "Herbs for tea"),
        dual("ขอไม้ทำว่าว", "Wood for a kite"),
        dual("ขอยาพันแผล", "Herbs for dressings"),
      ][j] +
      "</p>" +
      (!done
        ? btn(
            tr(items[item]) + " × 1 • +12",
            "helpFamily(" + i + "," + j + ")",
            true,
            item,
          )
        : "♥ " + ld("goodwill" + i)) +
      btn(
        dual("บ้านของครอบครัว", "Family home"),
        "pinFamily(" + i + ")",
        false,
        37,
      ) +
      (ld("fame") >= 5 && p.boss.includes(i)
        ? btn(
            dual("รับคำท้าประลอง", "Accept rematch"),
            "guildPin(true)",
            false,
            13,
          )
        : ""),
  );
}
function pinFamily(i) {
  p.pin = trackPoint = { ...villages[i].home };
  trackName = familyNames(i, 0);
  resume();
}
function helpFamily(i, j) {
  const key = "errand" + i + "_" + j;
  if (
    ld(key) ||
    dist(p, familyPosition(i, j)) > 2 ||
    !take([[[1, 2, 0, 2][j], 1]])
  )
    return;
  p.life[key] = 1;
  gainLife("goodwill" + i);
  gainLife("fame");
  p.gold += 12;
  resume();
  burst(p, "#ffbe85");
  note(dual("บ้านนี้จะจดจำคุณ", "This family will remember you"));
}
function familyLine(o) {
  const { i, j } = o;
  if (ld("errand" + i + "_" + j))
    return dual("ขอบคุณที่ช่วยบ้านเรานะ", "Thanks for helping us!");
  if (p.time >= 12 && p.time < 13)
    return frontierWords(
      "ใครเอาค้อนไปอีกแล้ว|เบา ๆ สิ ลูกแค่ยืมเอง|อย่าทะเลาะกันนะ|ผมเอง… จะคืนเดี๋ยวนี้",
      "Who took my hammer?|Easy, he borrowed it!|Please don’t fight.|Sorry, I took it.",
    )[j];
  if (p.time >= 18 && p.time < 20)
    return frontierWords(
      "พ่อขอโทษ มากินกันเถอะ|ดีกันแล้วนะ|เย้!|พรุ่งนี้ผมจะบอกก่อน",
      "Sorry, son. Let’s eat.|All settled then?|Hooray!|I’ll ask next time.",
    )[j];
  if (p.time < 6 || p.time >= 21) return "z Z";
  return frontierWords(
    "ฟังเสียงเหล็กสิ|แวะชิมชาไหม|ว่าวสูงแล้ว!|กลับมาครบทุกคน",
    "Hear the steel sing!|Tea for the road?|Fly higher!|Everyone’s back.",
  )[j];
}

function smallCaption(x, y, label, col = "#fff4ce") {
  if (!label || x < 0 || x > W || y < 0 || y > H) return;
  c.save();
  c.font = "bold 11px sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  const w = Math.min(
    W - 14,
    Math.ceil(c.measureText(label)?.width || label.length * 6) + 14,
  );
  x = clamp(Math.round(x), w / 2 + 3, W - w / 2 - 3);
  y = Math.round(y);
  box(x - w / 2 - 1, y - 7, w + 2, 15, "#141934df");
  box(x - w / 2 + 2, y - 9, w - 4, 2, "#141934df");
  box(x - w / 2 + 2, y + 8, w - 4, 2, "#141934df");
  box(x - 2, y + 9, 5, 3, "#141934df");
  box(x - w / 2 + 2, y - 8, w - 4, 1, col + "91");
  c.fillStyle = col;
  c.fillText(label, x, y + 1, w - 6);
  c.restore();
}
function villageScenes(r, visual) {
  const out = [],
    i = z(),
    v = villages[i];
  if (!v) return out;
  const put = (a, kind, j, label, action = dual("คุย", "Talk")) => {
    if (Math.abs(p.x - a.x) < r + 1 && Math.abs(p.y - a.y) < r + 1)
      out.push({
        ...a,
        type: "wonder",
        kind,
        j,
        label,
        action,
        i,
        id: -1000 - out.length,
      });
  };
  if (i === 5 && (tourActive() || ld("guide") === 5)) {
    if (tourActive())
      put(escortMali || tourPoints()[ld("guide")], "mali", 0, tr(names[5]));
    if (ld("guide") >= 4)
      put(v.table, "meal", 0, dual("ที่นั่งของฉัน", "My seat"), dual("นั่ง", "Sit"));
  }
  if (dist(p, v.mid) < radiusFor(i) + r + 14) {
    for (let j = 0; j < 4; j++)
      put(
        familyPosition(i, j),
        "family",
        j,
        familyNames(i, j) + " · " + rolesAtHome()[j],
      );
    if (tierOfTown(i) === 3)
      put(
        { x: v.mid.x + 3.5, y: v.mid.y - 4.5 },
        "statue",
        0,
        dual("อนุสรณ์ผู้พิทักษ์", "Guardian memorial"),
        dual("อ่าน", "Read"),
      );
    if (visual && alarmed(i))
      put({ ...v.shop, x: v.shop.x + Math.sin(t * 0.6) * 1.7 }, "watch", 0, "");
  }
  // Travellers stay on the east-west carriageway, passing district boundaries continuously.
  const col = (p.x / 160) | 0,
    row = (p.y / 160) | 0;
  for (let road = Math.max(0, col - 1); road <= Math.min(4, col); road++) {
    let f = ((clock() * 60 + road * 47 + row * 87) % 220) / 110,
      dir = f < 1 ? 1 : -1;
    const from = districts[6 * row + road + (dir < 0 ? 1 : 0)],
      to = districts[6 * row + road + (dir > 0 ? 1 : 0)];
    put(
      {
        x: road * 160 + 80.5 + 160 * (1 - Math.abs(1 - f)),
        y: row * 160 + 79.73,
        dir,
        from,
        to,
      },
      "courier",
      road,
      tr(names[from]) + " → " + tr(zones[to]),
    );
  }
  if (
    visual &&
    ld("household") &&
    p.time > 14 &&
    p.time < 17 &&
    ld("fame") > 1
  ) {
    const a = lifeSpot("household");
    put({ x: a.x + Math.cos(t * 0.7), y: a.y + 1.55 }, "guest", p.day % 36, "");
  }
  if (visual && p.time > 7 && p.time < 19)
    for (const a of companies[i])
      if (a.band && !hostileCamp(a)) {
        const q = (streetTime % 120) / 60,
          f = 1 - Math.abs(q - 1);
        put(
          {
            x: a.x + (v.gate.x - a.x) * f,
            y: a.y + (v.gate.y - a.y) * f,
            dir: Math.sign((v.gate.x - a.x) * (1 - q)) || 1,
          },
          "cart",
          0,
          "",
        );
      }
  return out;
}
function villageArt(o, x, y) {
  let { kind, j, i } = o;
  if (kind === "statue") {
    oval(x, y, 20, 6, "#111d3560");
    box(x - 15, y - 11, 30, 13, ink);
    box(x - 13, y - 10, 26, 8, "#837983");
    box(x - 15, y - 14, 30, 5, "#e0c188");
    box(x - 5, y - 8, 10, 5, "#ffd95d");
    c.save();
    c.filter = "sepia(1)";
    figure(p, x, y - 14);
    c.restore();
    worldIcon(6, x, y - 57, 13);
    return;
  }
  if (kind === "meal") {
    oval(x, y + 6, 43, 12, "#15172e55");
    for (let s of [-1, 1]) {
      box(x + s * 23 - 4, y - 17, 8, 21, "#532f34");
      box(x + s * 23 - 2, y - 15, 3, 17, "#914739");
    }
    post(x + 32, y, 64);
    campLight(x + 32, y - 59);
    box(x - 33, y - 20, 66, 10, ink);
    box(x - 31, y - 23, 62, 10, "#ab5c40");
    box(x - 31, y - 23, 62, 3, "#ffc378");
    box(x - 12, y - 23, 24, 13, "#a53848");
    box(x - 9, y - 12, 18, 2, "#ffbc6d");
    for (let h of [-17, 17]) {
      oval(x + h, y - 22, 8, 4, "#ffeece");
      oval(x + h, y - 23, 6, 2, "#f5924f");
      for (let n = 0; n < 3; n++) {
        let q = (t * 13 + n * 7) % 20;
        box(x + h + Math.sin(q * 0.4) * 3, y - 26 - q, 3, 4, "#fff2d688");
      }
    }
    if (evening()) glow(x + 27, y - 49, 57, "#ffb65466");
    return;
  }
  if (kind === "courier") {
    figure(
      {
        ...npcLook(o.from + 3),
        local: true,
        outfit: 6,
        race: townRace(o.from),
        hat: 1,
      },
      x,
      y,
      true,
      o.dir,
    );
    worldIcon(19, x - o.dir * 10, y - 14, 13);
    if (dist(p, o) < 2.3) smallCaption(x, y - 47, "→ " + tr(zones[o.to]));
    return;
  }
  if (kind === "cart") {
    paintWagon(x, y, false);
    figure(
      { ...npcLook(i), race: townRace(i), local: true },
      x + o.dir * 38,
      y + 3,
      true,
      o.dir,
    );
    return;
  }
  const fam = kind === "family",
    mali = kind === "mali",
    kid = fam && j === 2;
  c.save();
  c.translate(x, y);
  if (kid) c.scale(0.76, 0.76);
  const look = mali
    ? npcLook(5)
    : {
        ...npcLook(fam ? i + j + 7 : j),
        race: townRace(i),
        outfit: kind === "watch" ? 13 : [10, 5, 3, 7][j % 4],
      };
  figure(
    { ...look, local: true },
    0,
    0,
    o.moving || kind === "watch",
    o.moving ? o.dir : Math.sign(p.x - o.x) || 1,
    o.north,
    !o.moving &&
      fam &&
      ((p.time >= 18 && p.time < 20) || (p.time >= 12 && p.time < 13)),
  );
  c.restore();
  if (mali) {
    if (!o.moving) alertGem(x, y - 47, 1);
    else worldIcon(2, x + 9, y - 11, 12);
    return;
  }
  if (fam && ((p.time >= 12 && p.time < 13) || (p.time >= 18 && p.time < 20)))
    worldIcon(8, x + 8, y - 13 + Math.sin(t * 4) * 3, 12);
  if (fam && ld("errand" + i + "_" + j) && dist(o, p) < 2.5)
    worldIcon(39, x + 13, y - 30 + Math.sin(t * 3) * 2, 10);
  if (o.kite) {
    const u = x + 26 + 8 * Math.sin(t * 1.9),
      b = y - 74 + 6 * Math.cos(t * 1.7);
    for (let n = 0; n < 32; n++)
      box(
        x + 5 + ((u - x - 5) * n) / 32,
        y - 13 + ((b - y + 13) * n) / 32 + 7 * Math.sin(n / 10),
        1,
        2,
        "#fff4bd",
      );
    for (let n = -9; n <= 9; n++) {
      let w = 9 - Math.abs(n);
      box(u - w, b + n, 2 * w, 1, n < 0 ? "#ffba51" : "#ff605e");
      box(u, b + n, 2, 1, "#fff3b5");
    }
    for (let n = 0; n < 6; n++)
      box(
        u + Math.cos(n + t * 5) * 3,
        b + 10 + n * 3,
        4,
        3,
        n % 2 ? "#ffbe51" : "#e76443",
      );
  }
  if (fam && !j && dist(o, villages[i].smith) < 0.35) {
    const lift = Math.sin(t * 6);
    box(x + 10, y - 8, 16, 7, ink);
    box(x + 8, y - 11, 20, 5, "#d8e1eb");
    worldIcon(15, x + 13, y - 21 - lift * 8, 16);
    if (lift < -0.55)
      for (let h = 0; h < 6; h++)
        box(
          x + 15 + Math.sin(h * 8 + t * 3) * 10,
          y - 11 - ((h + t * 38) % 16),
          2,
          3,
          "#ffcd6e",
        );
  }
  if (fam && j === 3) worldIcon(16, x - 10, y - 13, 16);
  if (
    (kind === "guest" || (fam && Math.floor(t / 3) % 4 === j)) &&
    dist(o, p) < 4 &&
    !combatLeft
  )
    smallCaption(
      x,
      y - 48,
      kind === "guest" ? dual("แวะมาเยี่ยม!", "Just visiting!") : familyLine(o),
    );
}
function collectCoat(i) {
  if (!ld("gift" + i) || ld("gift" + i) >= p.day || ld("coat" + i) || z() !== i)
    return;
  let n = 6 + (i % (outfits.length - 6));
  p.life["coat" + i] = 1;
  if (!p.suits.includes(n)) p.suits.push(n);
  p.outfit = n;
  resume();
  note(dual("เสื้อเย็บมือ • ", "Handmade • ") + tr(outfits[n]));
}
function playBuddy() {
  if (!p.pets[p.buddy] || p.riding || !follower || dist(p, follower) > 3)
    return note(dual("เข้าใกล้คู่หูก่อน", "Come closer to your companion"));
  petJoy = t + 2.2;
  resume();
  burst(follower, "#ff98b0");
  beep(825);
}
function personalArt(x, y) {
  if (vista) return;
  let q = t - idleFrom;
  if (!aim && !walking && !combatLeft && q > 4 && q % 10 < 1.9) {
    const a = q % 10;
    for (let s of [-1, 1]) {
      let u = x + s * 10,
        b = y - 15 - Math.sin(a * 1.65) * 13;
      box(u - 3, b - 2, 6, 9, ink);
      box(u - 2, b - 1, 4, 6, "#ffbf90");
    }
    if (a > 0.7) box(x + face * 4, y - 21, 3, 3, ink);
  }
  if (p.weather === 1)
    for (let j = 0; j < 5; j++) {
      let h = (34 * t + j * 13) % 28;
      box(x - 10 + j * 5 + Math.sin(t + j), y - 29 + h, 1, 4, "#abedff93");
    }
  if (z() === 1 || seasonIndex() === 3)
    for (let j = 0; j < 4; j++) {
      let h = (t * 12 + j * 2) % 28;
      if (h < 14)
        oval(x + face * (8 + h), y - 21 - h * 0.7, 2 + h / 5, 2, "#edfeff80");
    }
  if (follower && petJoy > t)
    for (let j = 0; j < 3; j++)
      worldIcon(
        39,
        X(follower.x) - 12 + j * 12,
        Y(follower.y) - 26 - ((t * 18 + 9 * j) % 17),
        12,
      );
  if (scoutShot && t - scoutShot.at < 0.23) {
    let { from, to, at } = scoutShot,
      f = (t - at) / 0.23;
    worldIcon(
      16,
      X(from.x + (to.x - from.x) * f),
      Y(from.y + (to.y - from.y) * f) - 18,
      12,
    );
  }
  if (
    !combatLeft &&
    trailGoal &&
    dist(p, trailGoal) > 2.25 &&
    dist(p, trailGoal) < 13
  ) {
    let a = Math.atan2(trailGoal.y - p.y, trailGoal.x - p.x);
    for (let j = 0; j < 3; j++) {
      let r = 40 + ((t * 22 + j * 13) % 39);
      box(x + Math.cos(a) * r, y + Math.sin(a) * r, 4 - j, 4 - j, "#ffde86");
    }
  }
}
function trailArt(list) {
  for (let a of tracks) {
    let age = t - a.at;
    if (age > 2.7) continue;
    let x = X(a.x),
      y = Y(a.y) - elevation(a.x, a.y);
    if (a.kind === "water" && age < 0.8) {
      for (let n = 0; n < 16; n++)
        box(
          x + Math.sin(n * 0.39) * (5 + age * 24),
          y + Math.cos(n * 0.39) * (2 + age * 10),
          3,
          1,
          "#b5faff98",
        );
    } else if (a.kind === "grass") {
      if ([1, 11].includes(zone(a.x, a.y)) || seasonIndex() === 3) {
        box(x + a.side * 3, y, 4, 6, "#77544765");
        box(x + a.side * 3, y + 7, 4, 2, "#7c615559");
      } else if (age < 0.48)
        for (let s of [-1, 1])
          box(
            x + s * (4 + age * 28),
            y - 11 * Math.sin(age * 6),
            3,
            4,
            "#c6e477",
          );
    }
  }
  const i = z(),
    v = villages[i];
  if (!v) return;
  if (tierOfTown(i))
    for (const o of list)
      if ((o.type === "venue" || o.type === "shop") && o.i === i) {
        const x = X(o.x),
          y = Y(o.y) - elevation(o.x, o.y);
        for (let s of [-1, 1]) {
          let u = x + s * 43;
          box(u - 6, y, 13, 7, "#954844");
          for (let j = 0; j < 5; j++) {
            box(u - 6 + j * 3, y - 5 - (j % 2) * 4, 3, 7, "#48884c");
            box(
              u - 6 + j * 3,
              y - 8 - (j % 2) * 4,
              4,
              4,
              j % 2 ? "#ffc85f" : "#ff8291",
            );
          }
          if (tierOfTown(i) > 1) {
            post(u, y, 44);
            campLight(u, y - 43, "#ffb856");
          }
        }
      }
  const boss = clearingAt[i];
  if (boss && p.boss.includes(i) && dist(p, boss) < 18) {
    for (let j = 0; j < 68; j++) {
      const a = boss.x + rand(i, j, 1) * 11 - 5.5,
        b = boss.y + rand(j, i, 8) * 10 - 5,
        x = X(a),
        y = Y(b);
      box(x, y - 5, 2, 6, "#468451");
      box(x - 2, y - 6, 6, 4, ["#ffdf75", "#ff92ae", "#d3eeff"][j % 3]);
      if (j < 6) {
        let u = x + 12 * Math.sin(t + j),
          h = y - 16 + 8 * Math.cos(t * 2 + j);
        box(u, h, 2, 4, ink);
        box(u - 3, h, 7, 2 + Math.sin(t * 14) * 2, "#fff5a3");
      }
    }
  }
}
