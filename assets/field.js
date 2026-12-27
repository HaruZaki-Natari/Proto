// The golden button starts work on press. One completed action per press, on one pinned target.
const dual = (th, en) => (lang === "th" ? th : en);
const implementsList = ["ขวาน", "พลั่วขุด", "เคียว"];
const toolTiers = ["", "ภาคสนาม", "เหล็ก", "ผลึก"];
let gathering = null,
  fieldPointer = null,
  spentPress = false,
  pickupFX = null;
function fieldJob(o) {
  if (!o) return -1;
  if (o.type === "farm" && p.crops[o.id] && p.crops[o.id] <= clock()) return 3;
  if (o.type !== "resource") return -1;
  return o.sub === 0 && !p.tools[0] ? 4 : o.sub;
}
function toolFor(job) {
  return job === 3 ? 2 : job < 2 ? job : -1;
}
function actionWord(job) {
  return ["โค่น", "ขุด", "เก็บ", "เกี่ยว", "เก็บกิ่ง"][job];
}
const stoneVein = (o) => o.sub === 1 && o.id % 3 === 0;
function jobHint(o, job) {
  if (job === 1 && !p.tools[1])
    return dual("ต้องมีพลั่วขุด · แตะเพื่อดูวิธีทำ", "Pickaxe needed · Tap for recipe");
  if (job === 4 && p.twigs[o.id] > clock())
    return dual(
      "เก็บกิ่งแล้ว · ใช้ขวานโค่นต้นไม้",
      "Branches taken · Use an axe to fell",
    );
  const k = toolFor(job),
    grade = p.tools[k];
  return (
    dual("กดค้าง", "Hold") +
    " · " +
    tr(
      job === 4
        ? "กิ่งไม้"
        : job === 3
          ? "ข้าว"
          : stoneVein(o)
            ? "หินและแร่"
            : items[job],
    ) +
    (grade
      ? "  /  " + tr(implementsList[k]) + " " + ["", "I", "II", "III"][grade]
      : "")
  );
}
function cancelWork() {
  gathering = null;
}
function startWork(o) {
  const job = fieldJob(o);
  if (
    job < 0 ||
    gathering ||
    room ||
    paused ||
    editing ||
    voyage ||
    vista ||
    !active(o) ||
    dist(o, p) >= 1.65
  )
    return;
  if ((job === 1 && !p.tools[1]) || (job === 4 && p.twigs[o.id] > clock()))
    return kitPage(job === 1 ? 1 : 0);
  if (p.riding) return note(dual("ลงจากสัตว์ขี่ก่อน", "Dismount first"));
  if (held || aim || t < dashUntil || arc > 0) return;
  face = Math.sign(o.x - p.x) || face;
  facingNorth = false;
  const tool = toolFor(job),
    tier = p.tools[tool] || 0;
  gathering = {
    o,
    job,
    tier,
    progress: 0,
    beats: job < 2 ? 3 : 1,
    hit: 0,
    seconds: [1.65, 1.9, 0.68, 1.15, 0.78][job] * [1, 0.89, 0.67, 0.48][tier],
  };
}
function bindField() {
  const button = $("use");
  button.onpointerdown = (e) => {
    if (editing || paused || fieldPointer != null || e.button > 0) return;
    spentPress = false;
    if (room || sleeper()) return;
    const o = nearest();
    if (fieldJob(o) < 0) return;
    fieldPointer = e.pointerId;
    spentPress = true;
    button.setPointerCapture?.(e.pointerId);
    startWork(o);
  };
  const release = (e) => {
    if (fieldPointer !== e.pointerId) return;
    fieldPointer = null;
    if (gathering) {
      cancelWork();
      if (e.type === "pointerup")
        note(dual("กดค้างจนแถบเต็ม", "Hold until the bar fills"));
    }
  };
  button.onpointerup =
    button.onlostpointercapture =
    button.onpointercancel =
      release;
  button.onclick = () => {
    if (!spentPress && (room || sleeper() || fieldJob(nearest()) < 0))
      interact();
    spentPress = false;
  };
  button.oncontextmenu = (e) => e.preventDefault();
}
function workTick(dt) {
  if (pickupFX && (pickupFX.age += dt) > 0.66) pickupFX = null;
  if (!gathering) return;
  const q = gathering,
    { o, job } = q;
  if (
    paused ||
    walking ||
    room ||
    held ||
    aim ||
    p.riding ||
    keys.Space ||
    t < dashUntil ||
    !active(o) ||
    dist(p, o) >= 1.65 ||
    fieldJob(o) !== job
  )
    return cancelWork();
  q.progress = Math.min(1, q.progress + dt / q.seconds);
  let beat = Math.floor(q.progress * q.beats + 0.24);
  if (beat > q.hit) {
    q.hit = beat;
    beep([138, 446, 780, 362, 212][job], 0.065);
    for (let j = 0; j < [3, 6, 10][quality]; j++)
      particles.push({
        x: o.x,
        y: o.y,
        vx: Math.random() * 3 - 1.5,
        vy: -1 - Math.random() * 2,
        life: 0.31,
        color: [
          ["#fbbe75", "#ab6442"],
          ["#adf1ff", "#fff2b4"],
          ["#80d8ac", "#ff93b7"],
          ["#ffcb5e", "#f7e39c"],
          ["#ad7c53", "#d89851"],
        ][job][j % 2],
      });
  }
  if (q.progress < 1) return;
  cancelWork();
  let count = 1,
    item = job === 4 ? 0 : job === 3 ? 4 : job;
  if (job === 4) {
    for (const key of Object.keys(p.twigs))
      if (p.twigs[key] <= clock()) delete p.twigs[key];
    p.twigs[o.id] = clock() + 12;
    p.inv[0]++;
    note(dual("กิ่งไม้ +1 · ทำเครื่องมือในกระเป๋า", "Wood +1 · Tools in Bag"));
  } else if (job === 3) {
    delete p.crops[o.id];
    p.rice = (p.rice || 0) + 1;
    count =
      2 * learn(42) +
      learn(22) +
      (p.job === 2 ? 4 : 2) * (p.end === 2 ? 2 : 1) +
      (q.tier >= 2 ? 1 : 0);
    p.inv[4] += count;
    p.inv[5]++;
    xp(10);
    note("เก็บข้าวและเมล็ดแล้ว");
  } else {
    count =
      2 +
      (job < 2 ? learn(20 + job) : 0) +
      (job === 1 ? learn(31) : job === 2 ? learn(32) : 0) +
      (q.tier === 3 ? 1 : 0);
    if (sharedArea())
      sendPacket(party, { type: "collect", hero: publicHero(), id: o.id });
    p.inv[job] += count;
    p.loot[o.id] = clock() + 24;
    if (job === 1) p.stone += stoneVein(o) ? 3 : 1;
    xp(3);
    note(
      tr(items[job]) +
        " +" +
        count +
        (job === 1
          ? " · " + dual("หิน", "Stone") + " +" + (stoneVein(o) ? 3 : 1)
          : ""),
    );
  }
  pickupFX = {
    x: o.x,
    y: o.y,
    item,
    count,
    age: 0,
    job,
    id: o.id,
    i: o.i,
    side: face,
  };
  burst(o, "#ffe080");
  save();
}
function toolArt(k, tier, x, y, angle = 0, size = 1) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.rotate(angle);
  c.scale(size, size);
  const shade = ["", "#576480", "#50689b", "#6d3f9b"][tier || 1],
    blade = ["", "#c2c9c8", "#97deec", "#c88bfa"][tier || 1];
  box(-2, -14, 5, 22, ink);
  box(-1, -12, 3, 19, "#9c5743");
  box(-1, -11, 1, 17, "#ffc068");
  for (let j = 0; j < 3; j++) box(-1, j * 2 + 1, 3, 1, "#703d44");
  if (k === 1) {
    for (let j = -10; j <= 10; j++) {
      let h = Math.round((j * j) / 15) - 16,
        w = 4 - Math.floor(Math.abs(j) / 4);
      box(j - 1, h - 1, 3, w + 2, ink);
      box(j, h, 1, w, shade);
    }
    for (let j = -10; j <= 10; j++) {
      let h = Math.round((j * j) / 15) - 16;
      box(j, h, 1, 2, blade);
      box(j, h, 1, 1, "#ffffec");
    }
  } else if (k === 0) {
    box(-5, -16, 12, 6, ink);
    box(-4, -15, 10, 4, shade);
    for (let j = 0; j < 7; j++) {
      box(3 + j, -16 - Math.floor(j / 3), 2, 7 + j, ink);
      box(3 + j, -15 - Math.floor(j / 3), 1, 5 + j, j > 4 ? blade : shade);
    }
    box(9, -17, 1, 11, "#fffbe0");
  } else {
    for (let j = 0; j < 24; j++) {
      let a = 2.8 + j * 0.16;
      box(6 + Math.cos(a) * 7, -13 + Math.sin(a) * 7, 4, 4, ink);
    }
    for (let j = 0; j < 24; j++) {
      let a = 2.8 + j * 0.16;
      box(
        7 + Math.cos(a) * 7,
        -12 + Math.sin(a) * 7,
        2,
        2,
        j > 16 ? "#fffbe0" : blade,
      );
    }
  }
  box(-2, -15, 5, 4, "#d18749");
  box(-1, -14, 3, 2, "#ffe897");
  c.restore();
}
function jobSwing(job, progress) {
  let v = (progress * (job < 2 ? 3 : 1)) % 1;
  return v < 0.76 ? Math.pow(v / 0.76, 2) : (1 - v) / 0.24;
}
function fieldPose(x, y, q, dir) {
  let k = toolFor(q.job),
    swing = jobSwing(q.job, q.progress);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir, 1);
  const u = 7 + Math.round(swing * 6),
    v = -17 + Math.round(swing * 12);
  box(5, v - 2, u - 2, 7, ink);
  box(6, v - 1, u - 4, 5, "#6f83aa");
  if (k >= 0 && q.tier) toolArt(k, q.tier, u, v, -0.72 + swing * 2.1, 1.18);
  else if (q.progress > 0.73)
    worldIcon(q.job === 4 ? 0 : q.job === 3 ? 4 : 2, u + 3, v - 3, 12);
  box(u - 2, v - 2, 5, 6, ink);
  box(u - 1, v - 1, 4, 4, "#ffce9a");
  box(u, v, 3, 1, "#fff0bb");
  c.restore();
}
function aftermath() {
  let fx = pickupFX;
  if (!fx || fx.job > 1) return;
  const x = X(fx.x),
    y = Y(fx.y) - elevation(fx.x, fx.y),
    v = Math.min(1, fx.age / 0.51);
  if (!fx.job) {
    box(x - 5, y - 9, 10, 9, "#814134");
    box(x - 4, y - 9, 7, 8, "#b2764e");
    oval(x, y - 8, 5, 2, "#ffda91");
    c.save();
    c.translate(x, y - 5);
    c.rotate(fx.side * 1.48 * (v * v));
    c.globalAlpha = 1 - Math.max(0, (v - 0.65) / 0.35);
    tree(0, 0, fx.i, fx.id);
    c.restore();
  }
  for (let j = 0; j < (quality ? 13 : 4); j++) {
    let u = (rand(fx.id, j) - 0.5) * v * 58,
      lift = Math.sin(v * Math.PI) * (5 + rand(j, fx.id) * 19);
    box(
      x + u,
      y - lift - 4,
      4,
      3,
      fx.job ? ["#848c9d", "#c3e1e6"][j % 2] : ["#8fcb62", "#eebe7a"][j % 2],
    );
  }
}
function fieldFX(x, y) {
  if (pickupFX) {
    let fx = pickupFX,
      v = fx.age / 0.66;
    let px = X(fx.x) * (1 - v) + x * v,
      py = Y(fx.y) * (1 - v) + (y - 12) * v - 46 * Math.sin(v * Math.PI);
    worldIcon(fx.item, px, py, 19);
    c.fillStyle = "#fff4b6";
    c.font = "bold 10px sans-serif";
    c.fillText("+" + fx.count, px + 9, py);
  }
  if (!gathering) return;
  const q = gathering,
    u = X(q.o.x),
    v = Y(q.o.y) - elevation(q.o.x, q.o.y);
  fieldPose(x, y, q, face);
  ring(u, v, 14, "#fff3aa");
  if (q.job === 1)
    for (let j = 0; j < q.hit; j++)
      for (let d = 0; d < 9; d++)
        box(u - 9 + 6 * j + Math.round(Math.sin(d)), v - 10 + d, 2, 1, ink);
  const top = Math.max(4, y - 57 * pScale());
  box(x - 25, top, 50, 8, ink);
  box(x - 24, top + 1, 48, 6, "#3b435a");
  box(x - 23, top + 2, 46 * q.progress, 4, "#ffd784");
  box(x - 23, top + 2, 46 * q.progress, 1, "#fff5b2");
  for (let j = 1; j < q.beats; j++)
    box(x - 23 + (46 * j) / q.beats, top + 1, 1, 6, ink);
}
function pScale() {
  return Math.max(1, proportions(p)[1]);
}

const toolPrices = [16, 49, 112];
function toolRecipe(tier) {
  return [
    [
      [0, 2],
      [2, 1],
    ],
    [
      [0, 3],
      [1, 3],
    ],
    [
      [0, 5],
      [1, 5],
      [6, 1],
    ],
  ][tier];
}
function toolTitle(k, n) {
  return tr(implementsList[k]) + " · " + tr(toolTiers[n]);
}
function kitPage(selected = 1) {
  const store = room?.site?.sub === 10;
  let k = selected,
    tier = p.tools[k],
    next = Math.min(3, tier + 1),
    stone = tier * 2;
  const materials =
    toolRecipe(tier)
      ?.map(([a, n]) => glyph(a) + tr(items[a]) + " " + p.inv[a] + "/" + n)
      .join("　") || "";
  page(
    dual("เครื่องมือ", "Tools") + " · " + p.gold + " ●",
    '<div class="tiles">' +
      implementsList
        .map((s, i) =>
          card(
            toolIcon(i, Math.max(p.tools[i], 1)),
            s,
            "kitPage(" + i + ")",
            k === i,
            p.tools[i] ? "Lv. " + p.tools[i] : "—",
          ),
        )
        .join("") +
      "</div>" +
      '<div class="outfitting">' +
      toolIcon(k, next) +
      "<div><b>" +
      toolTitle(k, next) +
      "</b><br>" +
      [
        dual("ตัดต้นไม้เพื่อเก็บท่อนไม้", "Fell trees for lumber"),
        dual("ขุดก้อนหินและสายแร่", "Break rocks and mine veins"),
        dual("เกี่ยวข้าวได้เร็วขึ้น", "Reap rice faster"),
      ][k] +
      " · " +
      dual("เวลา", "Time") +
      " × " +
      [0, 0.89, 0.67, 0.48][next] +
      "</div></div>" +
      (tier < 3
        ? "<small>" +
          materials +
          (stone
            ? "　" + dual("หิน", "Stone") + " " + p.stone + "/" + stone
            : "") +
          "</small><br>" +
          btn(dual("ทำเอง", "Craft"), "getTool(" + k + ",false)", true, 31) +
          (store
            ? btn(
                dual("ซื้อ", "Buy") + " " + toolPrices[tier] + " ●",
                "getTool(" + k + ",true)",
                false,
                35,
              )
            : btn(
                dual("นำทางไปร้านช่าง", "Find tool shop"),
                "locateStall(10)",
                false,
                37,
              ))
        : "<p>" + dual("เต็มระดับแล้ว", "Fully upgraded") + "</p>") +
      "<p>" +
      dual(
        "เก็บกิ่งไม้จากต้นไม้สองต้น แล้วเก็บสมุนไพรเพื่อทำเครื่องมือชิ้นแรก เครื่องมือจะหยิบใช้อัตโนมัติเมื่อกดค้าง",
        "Gather branches from two trees and pick herbs to craft your first tool. Hold the gold button to use tools automatically.",
      ) +
      "</p><small>" +
      dual("หินสะสม", "Stone") +
      " × " +
      p.stone +
      "</small>",
  );
}
function getTool(k, buy) {
  const tier = p.tools[k];
  if (tier >= 3) return;
  if (buy) {
    if (room?.site?.sub !== 10 || !pay(toolPrices[tier])) return;
  } else {
    if (p.stone < tier * 2) return note(dual("หินไม่พอ", "Need more stone"));
    if (!take(toolRecipe(tier))) return;
    p.stone -= tier * 2;
    p.made = (p.made || 0) + 1;
  }
  p.tools[k]++;
  beep(730);
  save();
  kitPage(k);
}
function locateStall(sub) {
  if (room) return note(dual("ออกจากร้านก่อน", "Go outside first"));
  const o = objects.find(
    (a) => a.i === z() && a.type === "venue" && a.sub === sub && active(a),
  );
  if (!o) return note(dual("ไม่พบร้านใกล้เคียง", "No nearby shop"));
  p.pin = { x: o.x, y: o.y };
  resume();
  note(tr(siteNames[sub]) + " · ⚑");
}
function toolIcon(k, tier) {
  return (
    '<i class="fieldIcon" style="background-position:' +
    k * 50 +
    "% " +
    (tier - 1) * 50 +
    '%"></i>'
  );
}
