"use strict";
const $ = (id) => document.getElementById(id),
  cv = $("world"),
  c = cv.getContext("2d"),
  T = 32,
  N = 960,
  key = "aetherfall.001";
let previousHud = "",
  W,
  H,
  t = 0,
  last = 0,
  p,
  playing = false,
  paused = true,
  keys = {},
  ax = 0,
  ay = 0,
  face = 1,
  walking = false,
  held = false,
  cd = 0,
  blink = 0,
  magic = 0,
  roll = 0,
  arc = 0,
  wave = 0,
  toastTime = 0,
  fishStart = 0,
  audio,
  particles = [];
const zones =
  "ยอดมังกร เหมันต์ เกาะเมฆ แดนดารา ป่าไผ่ ธารมรกต นครสุริยัน เนินสนิม อ่าวคราม ป่าเห็ด บึงเงา ทะเลทราย หมู่เกาะ ซากนคร ภูผาเพลิง ห้วงลึก".split(
    " ",
  );
const names =
  "หลง ยูริ เมฆา ไอริ เร็น มะลิ อรุณ เฟือง ลิน โมก นิล ซาฟี มุก ศิลา อัคนี ราตรี".split(" ");
const story = [
  "มังกรตัวสุดท้ายไม่ยอมกินอะไรเลย ข้าจะลองย่างปลาด้วยไฟของมัน",
  "น้องสาวติดอยู่หลังหิมะถล่ม ข้าต้องทำด้ามพลั่วเพิ่ม",
  "เรือเหาะของพ่อยังวนอยู่บนฟ้า ช่วยทำสมอให้ข้าที",
  "ดาวที่หล่นลงบ่อน้ำทำให้คนฝันร้าย ข้าจะต้มยาล้างคำสาป",
  "ต้นไผ่ออกดอกครั้งแรกในร้อยปี ช่วยข้าหาเสบียงให้คนงาน",
  "คืนที่ระฆังแตก ทุกคนลืมชื่อคนที่รัก ข้าต้องการยาช่วยให้จำได้อีกครั้ง",
  "ทหารปิดประตูเมือง ข้าจะทำข้าวกล่องส่งเข้าไปทางคลอง",
  "หอนาฬิกาหยุดตรงนาทีที่แม่หายไป ข้าจะซ่อมมัน",
  "ประภาคารดับไปสามคืนแล้ว ข้าต้องต่อบันไดขึ้นไป",
  "เห็ดร้องเพลงเบาลงทุกวัน ช่วยข้าบำรุงดินที",
  "ข้าสัญญาว่าจะฝังดาบของพี่ไว้ที่นี่ ขอแร่ทำป้ายให้เขา",
  "คาราวานสุดท้ายกำลังจะออก ข้าต้องหาเสบียงไปแลกน้ำ",
  "เต่าทะเลบาดเจ็บอยู่ที่หาด ข้าจะทำยาให้มัน",
  "ห้องสมุดยังเหลือหนังสืออยู่บ้าง ข้าจะทำชั้นใหม่",
  "กระดิ่งเตือนภัยละลายไปแล้ว ต้องหล่อใหม่ก่อนภูเขาตื่น",
  "ข้าคือเงาของคนเฝ้าประตู ขอชิมอาหารของโลกเบื้องบนสักครั้ง",
];
const endings = [
  "เสียงคำรามเงียบลงแล้ว มันหลับอยู่บนตักข้า",
  "เราได้ยินเสียงเคาะตอบกลับมาจากใต้หิมะ!",
  "มองขึ้นไปสิ เขากำลังหย่อนเชือกลงมา",
  "เมื่อคืนเด็กทั้งเมืองฝันถึงทะเล",
  "ปีหน้าเราจะมีป่าไผ่ใหม่",
  "ข้าจำได้แล้ว คนตีระฆังคือเจ้าเอง",
  "พรุ่งนี้ประตูจะเปิดอีกครั้ง",
  "เข็มแรกที่เดินทำให้ข้าได้ยินเสียงแม่",
  "เรือลำแรกกลับเข้าฝั่งอย่างปลอดภัย",
  "ได้ยินไหม ป่าทั้งป่ากำลังฮัมเพลง",
  "ในที่สุดเขาก็ได้กลับบ้าน",
  "น้ำถังแรกเป็นของเจ้า",
  "มันกลับลงทะเลแล้ว ขอบใจนะ",
  "ข้าพบแผนที่ของเมืองที่สูญหาย",
  "คราวนี้เราจะอพยพได้ทัน",
  "แปลกจัง ข้าจำแสงอาทิตย์ได้แล้ว",
];
const needs = [3, 0, 1, 2, 4, 2, 3, 1, 0, 4, 1, 4, 2, 0, 1, 3],
  items = [
    "ไม้",
    "แร่",
    "สมุนไพร",
    "ปลา",
    "ข้าว",
    "เมล็ด",
    "ผลึก",
    "ยา",
    "อาหาร",
    "ไข่มุก",
    "เนื้อ",
    "หนัง",
    "เขี้ยว",
  ];
const palettes = [
  "556167 859397 d3c494",
  "a1c8cf d4edef ffffff",
  "749c92 a2d6bb e5f7be",
  "5a5282 9578b1 e6a3d6",
  "688248 b0bc5b fce29b",
  "418762 74b65e b0d966",
  "829052 b4be62 ffe997",
  "976049 c88c54 f6bd66",
  "498d7b 71bc88 b9e29c",
  "476078 638896 84cdac",
  "38575b 547677 83b18a",
  "c8844b e9b66b ffe496",
  "609871 a5cf78 efe99b",
  "68637d 8b8194 cdbda0",
  "593846 8c4e50 e78b54",
  "363450 574778 a26a9c",
].map((a) => a.split(" ").map((v) => "#" + v));
const clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
  rand = (x, y, s = 0) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + s * 1376312589;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  },
  zone = (x, y) => districts[Math.floor(x / 160) + 6 * Math.floor(y / 160)],
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  center = (i) => ({
    x: (districts.indexOf(i) % 6) * 160 + 80.5,
    y: Math.floor(districts.indexOf(i) / 6) * 160 + 80.5,
  });
const objects = [],
  units = [],
  tiles = {};
function populate() {
  if (objects.length) {
    arrangeStreets();
    for (let i = units.length - 1; i >= 0; i--)
      if (units[i].bandit) units.splice(i, 1);
    for (let e of units)
      Object.assign(e, {
        x: e.sx,
        y: e.sy,
        hp: e.max,
        dead: 0,
        delay: 0,
        wind: 0,
        fireAt: 0,
        alert: 0,
        turn: 0,
        lunge: 0,
        pulse: 0,
        nextPulse: 0,
        arrowWait: 0,
        nap: 0,
      });
    return;
  }
  seedWorld();
  seedTunnels();
  planStreets();
  arrangeStreets();
  for (let a of camps) {
    for (let j = 1; j <= 3; j++) {
      let x = a.x + Math.round(rand(a.id, j) * 16) - 8,
        y = a.y + 6 + j * 2,
        hp = 25 + a.i * 2;
      units.push({
        x,
        y,
        sx: x,
        sy: y,
        i: a.i,
        j,
        hp,
        max: hp,
        delay: 0,
        wind: 0,
        dead: 0,
      });
    }
  }
  for (let i = 0; i < zones.length; i++) {
    let o = center(i);
    for (let j = 0; j < 7; j++) {
      let x = o.x + [53, -13, 10, 14, -6, 1, 13][j],
        y = o.y + [43, 10, -12, -3, 13, -14, 6][j],
        hp = j ? 30 + i * 2 : 108 + i * 9;
      units.push({
        x,
        y,
        sx: x,
        sy: y,
        i,
        j,
        hp,
        max: hp,
        delay: 0,
        wind: 0,
        dead: 0,
      });
    }
  }
  for (const e of units) {
    const a = center(e.i),
      d = dist(e, a),
      k = (radiusFor(e.i) + 3) / (d || 1);
    if (k > 1) {
      e.sx = e.x = a.x + (e.x - a.x) * k;
      e.sy = e.y = a.y + (e.y - a.y) * k;
    }
  }
  wildlife();
  enlistOutposts();
}
function fresh(slot, hair, job) {
  return {
    slot,
    version: 5,
    hair,
    job,
    ...center(5),
    hp: 100,
    mp: 60,
    gold: 0,
    level: 1,
    xp: 0,
    day: 1,
    time: 8,
    inv: items.map(() => 0),
    hot: [4, null, null, null],
    quests: {},
    vis: [5],
    boss: [],
    loot: {},
    crops: {},
    sword: 0,
    armor: 0,
    rod: 0,
    pet: false,
    house: 0,
    friend: {},
    kills: 0,
    end: 0,
    sound: true,
    magicLocked: true,
    weather: 0,
    contract: 0,
    points: 0,
    skill: [0, 0, 0],
    spouse: -1,
    build: {},
    book: [],
    weapon: 4,
    unlocked: [4],
    cleared: [],
    auto: 0,
  };
}
function load(n) {
  try {
    return expandSave(
      newRegion(migrate(JSON.parse(localStorage.getItem(key + n)))),
    );
  } catch {
    return null;
  }
}
function save(show = false) {
  try {
    p.savedAt = Date.now();
    localStorage.setItem(
      key + p.slot,
      JSON.stringify(guestMode() ? guestSave() : p),
    );
    localStorage.setItem("af.last", String(p.slot));
    if (show) note("บันทึกช่อง " + p.slot + " แล้ว");
  } catch {
    note("บันทึกไม่ได้ • พื้นที่จัดเก็บไม่พร้อม");
  }
}
function note(s) {
  $("toast").textContent = tr(s);
  $("toast").hidden = false;
  toastTime = t + 2.4;
}
function beep(f = 520, d = 0.09) {
  if (!p.sound) return;
  try {
    audio ??= new AudioContext();
    let o = audio.createOscillator(),
      g = audio.createGain();
    o.type = "triangle";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.07, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + d);
    o.connect(g);
    g.connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + d);
  } catch {}
}
const btn = (s, fn, g = false, icon = badge(s, fn)) =>
    `<button ${g ? 'class="gold"' : ""} onclick="${fn}">${glyph(icon)}<span>${s}</span></button>`,
  z = () => zone(p.x, p.y),
  maxhp = () =>
    Math.round(
      (100 + p.level * 5 + p.skill[0] * 18 + 10 * learn(65) + 25 * learn(69)) *
        traitRate(0) *
        (1 + pathBonus(1) * 0.09),
    ),
  maxmp = () =>
    Math.round(
      (60 + p.skill[1] * 14 + 15 * learn(67)) *
        traitRate(1) *
        (1 + pathBonus(3) * 0.1),
    ),
  clock = () => p.day * 24 + p.time;
function page(title, html, intro = false, type = "") {
  paused = true;
  fishStart = 0;
  resetInput();
  $("shade").hidden = false;
  const panel = $("panel"),
    same =
      !intro &&
      title &&
      panel.dataset?.title === title &&
      panel.dataset?.open === "1",
    scroll = same ? panel.scrollTop : 0;
  if (panel.dataset) {
    panel.dataset.title = title;
    panel.dataset.open = "1";
  }
  panel.className = (intro ? "intro " : "") + type;
  $("panel").innerHTML =
    (intro ? "" : btnClose()) + (title ? `<h2>${title}</h2>` : "") + html;
  translatePanel(panel);
  $("panel").scrollTop = scroll;
}
function btnClose() {
  return '<button id="close" onclick="resume()">✕</button>';
}
function resume() {
  if (!playing) return titleScreen();
  wakeSound();
  if (voyage || vista || film) return;
  if ($("panel").dataset) $("panel").dataset.open = "0";
  draw();
  paused = false;
  fishStart = 0;
  $("shade").hidden = true;
  $("hud").hidden = false;
  hotbar();
  updateOrders();
  arrange();
  save();
}
function start(n, h, j) {
  resetJourney();
  setRun(false);
  room = guard = null;
  p = h === undefined ? load(n) : fresh(n, h, j);
  if (h !== undefined) {
    p.name = $("heroName")?.value?.trim() || tr("ฮารุ");
    if (look && look.slot === n) {
      for (const k of ["race", "height", "shape"]) p[k] = look[k] || 0;
      p.skin = look.skin;
      p.cut = look.cut;
      p.outfit = look.outfit;
    }
  }
  facingNorth = false;
  face = 1;
  look = null;
  previousHud = hotState = "";
  lastMini = -1;
  walking = false;
  combo = 0;
  lastSwing = -9;
  prepare(p);
  resetField();
  combatLeft = wingLift = 0;
  duelZone = null;
  p.hp = h === undefined ? Math.min(maxhp(), p.hp) : maxhp();
  p.mp = h === undefined ? Math.min(maxmp(), p.mp) : maxmp();
  if (p.bill) {
    p.fine += p.bill + 18;
    p.life.fineTown = z() + 1;
    p.bill = 0;
  }
  walked = 0;
  encounter = null;
  trail = [];
  dashUntil = enemyFreeze = 0;
  populate();
  initOutposts();
  resetLegends();
  prepareVillages();
  seedWonders();
  nextScene = 86;
  scenery = null;
  follower = null;
  ensureView();
  discover();
  playing = true;
  cd = magic = blink = arc = wave = roll = 0;
  particles = [];
  hitNumbers = [];
  shots = [];
  if (h !== undefined) {
    save();
    playFilm();
  } else {
    resume();
    beep();
  }
}
const finished = () => Object.values(p.quests).filter((v) => v === 2).length;
function mission() {
  return p.end
    ? "ตามหาเรื่องราวที่เหลือ"
    : !finished()
      ? p.quests[5] === 1
        ? p.inv[2] >= 3
          ? "กลับไปส่งสมุนไพรให้มะลิ"
          : "สมุนไพร ↗ " + p.inv[2] + "/3"
        : "คุยกับมะลิ ↗"
      : p.boss.length < 4
        ? `พิชิตผู้พิทักษ์ ${p.boss.length}/4 ↘`
        : p.vis.length < 8
          ? `สำรวจดินแดน ${p.vis.length}/8`
          : finished() < 6
            ? `ช่วยชาวเมือง ${finished()}/6`
            : "กลับไปหาระฆังที่ธารมรกต";
}
function journal() {
  page(
    "บันทึกการเดินทาง",
    btn(tourTitles()[ld("guide")], "ticketPage()", true, 36) +
      btn(dual("สมุดปริศนา", "Field notes"), "wonderBook()", false, 24) +
      btn(dual("มรดก", "Relics"), "legendPage()", false, 13) +
      btn(dual("ชีวิตและอาชีพ", "Life & trades"), "lifePage()", true, 35) +
      btn(dual("ค่ายและธง", "Camps & flags"), "campList()", false, 23) +
      btn("รถด่วนข้ามโลก " + p.route + "/7", "routePage()", true, 36) +
      btn("ครัวรถไฟ", "orderPage()", false, 8) +
      btn("จดหมายและงานเสริม", "board()", false, 19) +
      "<br>" +
      `<b>${mission()}</b><p>ช่วยชาวเมือง 6 คน สำรวจ 8 เขต และชนะผู้พิทักษ์ 4 ตน จากนั้นใช้เสาหินที่ธารมรกตเพื่อตัดสินชะตาของระฆัง</p><small>ผู้พิทักษ์อยู่ทางตะวันออกเฉียงใต้ของทางแยกทุกเขต • หีบอยู่ทางตะวันออกเฉียงเหนือ</small><p>รับงานล่ารายวัน • กำจัดศัตรู ${Math.min(Math.max(0, p.contract), 5)}/5</p>` +
      (p.claimed === p.day
        ? "รับรางวัลแล้ว"
        : p.contract >= 5
          ? btn(
              "รับ 35 เหรียญ",
              `p.contract=0;p.claimed=p.day;p.gold+=35;journal()`,
            )
          : "") +
      "<hr>" +
      zones
        .map(
          (a, i) =>
            `<p class="entry">${actor(npcLook(i))}${p.quests[i] === 2 ? "✓" : p.quests[i] ? "◆" : "◇"} ${a} • ${names[i]}<br><small>${p.quests[i] === 2 ? endings[i] : p.quests[i] ? items[needs[i]] + " " + p.inv[needs[i]] + "/3" : "ยังไม่ได้รับเควส"}</small></p>` +
            btn(
              dual("ตามหา ", "Track ") + tr(names[i]),
              "findFriend(" + i + ")",
              false,
              37,
            ),
        )
        .join(""),
  );
}
function talk(i) {
  let q = p.quests[i],
    k = needs[i],
    f = p.friend[i] || 0;
  page(
    names[i] + " • " + zones[i],
    actor(npcLook(i), "speakerArt") +
      (i === 5 && q === 2 ? ticketMenu() : "") +
      `<p>“${q === 2 ? endings[i] : story[i]}”</p><small>ความสนิท ♥ ${f} ${p.spouse === i ? "• คู่ชีวิต" : ""}</small><br>` +
      (q === 2
        ? btn(dual("เรื่องต่อประจำถิ่น", "Local story"), "localStory()", true, 24)
        : q
          ? btn(`ส่ง${items[k]} ${p.inv[k]}/3`, `deliver(${i})`, true, k)
          : btn(
              "รับเควส • " + items[k] + " 3",
              `p.quests[${i}]=1;save();talk(${i})`,
              true,
              k,
            )) +
      btn("ให้สมุนไพร 1", `gift(${i})`, false, 2) +
      (q === 2 && f >= 6 && p.spouse < 0
        ? btn("ขอแต่งงาน • 100 เหรียญ", `marry(${i})`)
        : "") +
      (i === 5 && q !== 2
        ? "<p>เก็บสมุนไพรสองกอทางขวาบนของมะลิ แล้วส่งเควสเพื่อเปิดเส้นทางรถไฟในหน้าเควส</p>" +
          btn("รถด่วนข้ามโลก", "routePage()", false, 36)
        : "") +
      "<p>ไม้และแร่หาได้ตามป่า • ตกปลาที่ท่าน้ำทางซ้าย • ปลูกข้าวที่แปลงทางขวาล่าง</p>",
  );
}
function marry(i) {
  if (pay(100)) {
    p.spouse = i;
    save();
    talk(i);
    note("คู่ชีวิตจะส่งอาหารให้ทุกเช้า");
  }
}
function gift(i) {
  if (take([[2, 1]])) {
    p.friend[i] = (p.friend[i] || 0) + 1;
    save();
    talk(i);
  }
}
function deliver(i) {
  if (p.quests[i] !== 1 || !take([[needs[i], 3]])) return;
  p.quests[i] = 2;
  p.magicLocked = false;
  p.gold += 45;
  p.friend[i] = (p.friend[i] || 0) + 3;
  xp(30);
  save();
  talk(i);
  note("เควสสำเร็จ +45 เหรียญ • +30 XP" + (i === 5 ? " • เวทพร้อมใช้แล้ว" : ""));
}
function shrine(i) {
  if (
    i !== 5 ||
    p.end ||
    p.boss.length < 4 ||
    p.vis.length < 8 ||
    finished() < 6
  )
    return mapPage();
  page(
    "บทสุดท้าย • ผู้ตีระฆัง",
    `<p>เจ้าคือคนที่ทำลายระฆัง เพื่อให้ผู้คนลืมความสูญเสียจากสงคราม แต่ความทรงจำที่งดงามก็หายไปด้วย เจ้าจะเลือกอะไร?</p>` +
      ["ตีระฆังคืนความทรงจำ", "หลอมระฆังเป็นเมล็ดพันธุ์", "แบ่งเสียงให้ทุกหมู่บ้าน"]
        .map((v, j) => btn(v, `finish(${j + 1})`))
        .join(""),
  );
}
function finish(k) {
  p.end = k;
  save();
  page(
    "AETHERFALL • " + k,
    `<p>${["", "เมื่อเสียงแรกดังก้อง มะลิจำชื่อเจ้าได้อีกครั้ง ทุกเมืองจุดโคมรับคนที่เคยลืม • ได้ค่าตอบแทนจากการขายเพิ่ม", "รากไม้สีทองแผ่จากซากระฆังเข้าสู่ไร่นา ไม่มีใครต้องหิวอีก • ผลผลิตเพิ่มสองเท่า", "ไม่มีใครครอบครองความทรงจำได้อีก ผู้พิทักษ์ฝากพลังไว้กับเจ้า • ดาบแรงขึ้น"][k]}</p><p>จบเรื่องหลักแล้ว โลกยังดำเนินต่อไป</p>` +
      btn("เดินทางต่อ", "resume()", true),
  );
}
function pay(n) {
  if (p.gold < n) {
    note("เหรียญไม่พอ");
    return false;
  }
  p.gold -= n;
  return true;
}
function take(list) {
  if (list.some(([k, n]) => p.inv[k] < n)) {
    note("วัตถุดิบไม่พอ");
    return false;
  }
  for (let [k, n] of list) p.inv[k] -= n;
  return true;
}
function price(i) {
  return (
    [4, 6, 5, 9, 7, 2, 20, 12, 14, 40, 9, 14, 22][i] +
    ((z() + p.day + i) % 4) -
    (i === 5 ? learn(41) : 0) +
    (p.weather === 1 && i === 4 ? 4 : 0)
  );
}
function shop() {
  page(
    "ตลาด • " + p.gold + " เหรียญ",
    btn("ร้านสัตว์และลูกดอก", "petShop()", true, 28) +
      "<br><small>ราคาเปลี่ยนไปตามเมือง วัน และฝน</small><br>" +
      items
        .map(
          (a, i) =>
            `<div class="trade">${glyph(i)}<span>${a} ×${p.inv[i]}</span>${btn("ซื้อ " + price(i), `trade(${i},1)`, false, -1)}${btn("ขาย " + sale(i), `trade(${i},-1)`, false, -1)}</div>`,
        )
        .join(""),
  );
}
function sale(i) {
  return Math.floor(price(i) * (p.end === 1 ? 0.95 : 0.65));
}
function trade(i, n) {
  if (n > 0) {
    if (!pay(price(i))) return;
  } else {
    if (!p.inv[i]) return note("ไม่มีของชิ้นนี้");
    p.gold += sale(i) + learn(26);
  }
  p.inv[i] += n;
  beep();
  shop();
}
const recipes = [
  ["ยาฟื้นเลือด ×2", [[2, 2]], 7],
  [
    "ปลาย่าง",
    [
      [3, 1],
      [0, 1],
    ],
    8,
  ],
  ["ข้าวห่อ", [[4, 2]], 8],
  [
    "ดาบ",
    [
      [0, 2],
      [1, 3],
    ],
    "sword",
  ],
  [
    "เกราะ",
    [
      [1, 4],
      [2, 1],
    ],
    "armor",
  ],
  [
    "เบ็ด",
    [
      [0, 4],
      [1, 1],
    ],
    "rod",
  ],
  [
    "สเต๊ก ×1",
    [
      [10, 1],
      [0, 1],
    ],
    8,
  ],
  [
    "เกราะหนัง",
    [
      [11, 2],
      [12, 1],
    ],
    "armor",
  ],
  [
    "ผลึกอสูร",
    [
      [12, 2],
      [1, 1],
    ],
    6,
  ],
];
function craft() {
  page(
    "โต๊ะช่าง",
    btn("เครื่องมือ", "kitPage()", false, 31) +
      '<div class="recipes">' +
      recipes
        .map(([name, cost, k], i) =>
          card(
            glyph([7, 8, 8, 13, 21, 22, 8, 21, 6][i]),
            name + (typeof k === "string" ? " +" + Math.min(8, p[k] + 1) : ""),
            "make(" + i + ")",
            false,
            cost
              .map(
                ([a, b]) =>
                  `<span class="${p.inv[a] >= b ? "enough" : "need"}">${glyph(a)}${items[a]} ${p.inv[a]}/${b}</span>`,
              )
              .join(" "),
          ),
        )
        .join("") +
      "</div>" +
      btn("กระเป๋า", "menu()"),
  );
}
function make(i) {
  let [, cost, k] = recipes[i];
  if (typeof k === "string" && p[k] >= 8) return note("เต็มระดับแล้ว");
  if (!take(cost)) return;
  if (typeof k === "string") {
    p[k]++;
    if (k === "sword" && !p.unlocked.includes(0)) {
      p.unlocked.push(0);
      p.hot[1] = 0;
    }
  } else p.inv[k] += k === 7 ? 2 : 1;
  p.made = (p.made || 0) + 1;
  beep(800);
  craft();
  note("สร้างสำเร็จ");
}
function consume(i) {
  if (!take([[i, 1]])) return;
  p.hp = Math.min(maxhp(), p.hp + (i === 7 ? 55 : 90));
  if (i === 8) p.mp = maxmp();
  menu();
}
function help() {
  page(
    "วิธีเล่น",
    "<p>" +
      dual(
        "กดค้างปุ่มทองหรือ E เพื่อเก็บของ ปล่อยหรือขยับเพื่อยกเลิก • ดูสูตรในกระเป๋า → เครื่องมือ",
        "Hold gold or E to gather. Release or move to cancel. Recipes in Bag → Tools.",
      ) +
      "</p>" +
      "<p>" +
      dual(
        "แตะวิ่งหรือกด F เพื่อเปิด–ปิดวิ่งกลางแจ้งเมื่อเดินเท้า • Shift ใช้หลบ • ท่าตกปลาอยู่ริมแหล่งน้ำนอกเมือง",
        "Tap Run or press F to toggle running outdoors on foot. Shift dodges. Fishing piers are on the water outside town.",
      ) +
      "</p>" +
      "<p>" +
      dual(
        "เดินไปสุดถนนแล้วแตะสำรวจที่อุโมงค์เพื่อข้ามไปอีกฝั่งของโลกได้ทันที แม้ยังไม่เคยไป",
        "At the end of a road, tap Explore at the tunnel to cross to the opposite edge, even before discovering it.",
      ) +
      "</p>" +
      "<p>ลากจอยเพื่อเดิน แตะปุ่มสีทองใกล้สิ่งของ ลากปุ่มโจมตีขวาเพื่อเล็งและปล่อยเพื่อโจมตี หลบเมื่อเห็นวงแดง เวทใช้ 20 MP และฟื้นเอง</p><p>เดินเข้ากลางหมู่บ้านเพื่อปลดวาร์ป • คราฟต์ปืนกล่อมฝันในเมนูตัวละคร → เพื่อนสัตว์ • ชวนเพื่อนผ่านเมนูระบบ หากพ่ายแพ้จะกลับทางแยกและเสียไม่เกิน 8 เหรียญ</p><p>คีย์บอร์ด WASD / ลูกศร • E สำรวจ • Space ฟัน • Q เวท • Shift หลบ • I กระเป๋า • M แผนที่ • Esc ปิด</p><small>เซฟอัตโนมัติทุก 10 วินาทีและเมื่อปิดเมนู</small>",
  );
}
function train(i) {
  if (!p.points) return note("เลื่อนเลเวลเพื่อรับแต้ม");
  p.points--;
  p.skill[i]++;
  menu(1);
}
function buildPage() {
  if (room) return decorate();
  page(
    "สร้างที่จุดยืน",
    btn("ที่ดิน", "landPage()", false, 31) +
      btn("กระท่อม • ไม้ 12 แร่ 5 หนัง 1", "cabin()") +
      btn("กองไฟฟื้นเลือด • ไม้ 4", "build(1)") +
      btn("แปลงข้าว • ไม้ 2", "build(2)") +
      btn("โคมไฟ • แร่ 2", "build(3)") +
      ["ม้านั่ง", "ดอกไม้", "น้ำพุ", "รั้ว"]
        .map((s, j) =>
          btn(
            s + " • " + (j === 2 ? "แร่ 2" : "ไม้ 2"),
            "build(" + (j + 5) + ")",
            false,
            [23, 2, 9, 0][j],
          ),
        )
        .join("") +
      btn("รื้อสิ่งปลูกสร้าง", "build(0)"),
  );
}
function build(k) {
  let x = Math.floor(p.x),
    y = Math.floor(p.y),
    id = y * N + x;
  if (!k) {
    if (p.build[id] === 4) return note("กระท่อมถาวร");
    if (!p.build[id]) return note("ไม่มีสิ่งปลูกสร้าง");
    delete p.build[id];
    delete p.crops[id];
    delete p.life["plant" + id];
  } else {
    if (
      (k === 5 && !canPlaceSeat(x, y)) ||
      reservedGround(id) ||
      occupiedLife(id) ||
      tiles[id] !== "grass" ||
      (cells[id] && !(cells[id].type === "resource" && plotAt(x, y))) ||
      p.build[id]
    )
      return note("เลือกพื้นหญ้าว่าง");
    if (!take([[k === 3 || k === 7 ? 1 : 0, k === 1 ? 4 : 2]])) return;
    p.build[id] = k;
  }
  resume();
}
function home() {
  page(
    "บ้านพัก",
    `<p>บ้านระดับ ${p.house} • รายได้ ${p.house * (8 + 12 * learn(43))} ต่อวัน</p>` +
      btn(
        "นอนถึงเช้า ฟื้น HP และ MP",
        "morning();p.time=7;p.hp=maxhp();p.mp=maxmp();resume()",
        true,
      ) +
      btn("โต๊ะช่าง", "craft()"),
  );
}
function morning() {
  p.day++;
  lifeDawn();
  p.weather = Math.floor(rand(p.day, 7) * 3);
  p.gold +=
    p.house * (8 + 12 * learn(43)) +
    p.plots.reduce(
      (sum, a) => sum + Math.ceil((a.w * a.h) / 15) * (1 + learn(24)),
      0,
    );
  p.contract = 0;
  p.inv[8] += learn(44);
  if (p.spouse >= 0) p.inv[8]++;
  note("รุ่งเช้าวันที่ " + p.day);
}
function xp(n) {
  p.xp += Math.ceil(n * (1 + 0.25 * learn(29)));
  while (p.xp >= 45 * p.level) {
    p.xp -= 45 * p.level;
    p.level++;
    p.magicLocked = false;
    p.points++;
    p.stars += 2;
    p.hp = maxhp();
    note("เลเวล " + p.level + " • ได้แต้มทักษะ!");
  }
}
const labels = {
  road: "สำรวจ",
  tunnel: "สำรวจ",
  citizen: "คุย",
  venue: "เข้า",
  vista: "นั่ง",
  bench: "นั่ง",
  flowers: "ดอกไม้",
  fountain: "น้ำพุ",
  fence: "รั้ว",
  obelisk: "ศิลาดาว",
  resource: "เก็บ",
  house: "เข้าบ้าน",
  camp: "ค่าย",
  farm: "ทำไร่",
  fish: "ตกปลา",
  npc: "คุย",
  portal: "เสาหิน",
  shop: "ซื้อขาย",
  chest: "เปิดหีบ",
  fire: "ผิงไฟ",
  lamp: "โคม",
  ruin: "สำรวจถ้ำ",
};
function active(o) {
  return (
    !(
      o.type === "npc" &&
      ((o.i === 5 && tourActive()) ||
        (o.i === p.spouse && familyHome()) ||
        (ld("roommate") === o.i + 1 && p.time >= 17 && p.time <= 22))
    ) &&
    !(o.type === "resource" && reservedGround(o.id)) &&
    !(
      (o.type === "venue" || o.type === "vista") &&
      (p.build[o.id] || plotAt(o.x, o.y))
    ) &&
    !(o.type === "resource" && party.worldLoot?.[o.id] > clock()) &&
    !(p.loot[o.id] > clock()) &&
    !(["resource", "vista"].includes(o.type) && p.build[o.id])
  );
}
function built() {
  return Object.entries(
    guestMode() ? { ...party.worldBuild, ...p.build } : p.build,
  ).map(([id, k]) => ({
    id: +id,
    i: zone(id % N, Math.floor(id / N)),
    x: (id % N) + 0.5,
    y: Math.floor(id / N) + 0.5,
    type: [
      "",
      "fire",
      "farm",
      "lamp",
      "house",
      "bench",
      "flowers",
      "fountain",
      "fence",
    ][k],
  }));
}
function nearest() {
  if (scenery && !scenery.done && dist(p, scenery) < 1.65) return scenery;
  let target,
    d = 1.65;
  for (let o of localObjects(2).concat(built(), locals(), frontierObjects(2))) {
    if (
      o.type === "patrol" &&
      o.role === 1 &&
      o.scene.chase &&
      dist(o, p) < 1.65
    )
      return o;
    if (
      o.type === "wonder" &&
      ["prize", "mali"].includes(o.kind) &&
      dist(o, p) < 1.65
    )
      return o;
    if (Math.abs(o.x - p.x) > d || !active(o)) continue;
    let l = dist(o, p);
    if (l < d) {
      d = l;
      target = o;
    }
  }
  return target;
}
function interact() {
  if (duelZone)
    return note(dual("เอาชนะศัตรูก่อนออกจากเขต", "Defeat your opponent to leave"));
  if (paused) return;
  if (room) return indoorAction();

  if (sleeper()) return adoptSleeping();
  let o = nearest();
  if (!o) return note("เข้าใกล้ต้นไม้ แร่ แปลงผัก หรือชาวเมือง");
  if (fieldJob(o) >= 0) return startWork(o);
  let { type, id, i, sub } = o;
  if (type === "wonder") return exploreSite(o);
  beep(440);
  switch (type) {
    case "venue":
      return enterSite(o);
    case "citizen":
      return citizenAction(o);
    case "tunnel":
      return crossTunnel(o);
    case "road":
      return participate();
    case "bench":
    case "vista":
      return restView(o);
    case "flowers":
    case "fountain":
    case "fence":
      return note("ของแต่งสวน • รื้อได้ในเมนูก่อสร้าง");
    case "obelisk":
      return visitShrine(i);
    case "ruin":
      return ruins(i);
    case "npc":
      return talk(i);
    case "shop":
      if (alarmed(i) && p.time >= 18 && p.time < 22)
        return note(
          dual(
            "มีการล้วงกระเป๋า • ปิดก่อนเวลา เปิดอีกครั้ง 22:00",
            "Pickpockets • Closed early. Reopens at 22:00",
          ),
        );
      return enterSite({ ...o, type: "venue", sub: 9 });
    case "house":
      return enterHome(o);
    case "camp":
      return campPage(o.id);
    case "station":
      return campPage(o.camp.id, o.part);
    case "patrol":
      return visitPatrol(o);
    case "life":
      return visitLife(o);
    case "fish":
      return fish();
    case "portal":
      return shrine(i);
    case "fire":
      p.hp = maxhp();
      return note("ฟื้นพลังแล้ว");
    case "lamp":
      return note("โคมไฟของนักเดินทาง");
    case "farm":
      if (!p.crops[id]) {
        if (!p.inv[5]) return note("ซื้อเมล็ดที่ตลาด • ขายของป่าหรือปลาเพื่อหาเหรียญ");
        p.inv[5]--;
        prepareCrop(id);
        save();
        note("หว่านเมล็ดแล้ว");
      } else if (p.crops[id] > clock())
        note("รออีก " + Math.ceil(p.crops[id] - clock()) + " ชั่วโมงในเกม");
      break;
    case "chest":
      p.loot[id] = 1e10;
      p.gold += 40;
      p.inv[6]++;
      p.book.push(i);
      note("หีบโบราณ • 40 เหรียญ + ผลึก");
      xp(20);
      break;
  }
  burst(o, "#ffe080");
  save();
}
function burst(o, color) {
  for (let j = 0; j < [4, 10, 16][quality]; j++)
    particles.push({
      x: o.x,
      y: o.y,
      vx: Math.random() * 4 - 2,
      vy: -Math.random() * 4,
      life: 0.45,
      color,
    });
}
function alive(e) {
  if (e.bandit && e.disarmed) return false;
  if (e.outpost != null) return !campSurrendered(e);
  return (
    e.dead <= clock() &&
    (e.j || !p.boss.includes(e.i) || ld("duel") === e.i + 1)
  );
}
function strike(
  r,
  damage,
  origin = p,
  angle = null,
  remote = null,
  move = null,
) {
  if (sharedArea()) sendHit(r, damage, origin, angle, move);
  for (let e of dist(origin, p) > 20 ? units : combatUnits())
    if (
      Math.abs(e.x - origin.x) < r &&
      Math.abs(e.y - origin.y) < r &&
      alive(e) &&
      dist(e, origin) < r
    ) {
      if (
        angle !== null &&
        dist(e, origin) > 0.65 &&
        Math.cos(Math.atan2(e.y - origin.y, e.x - origin.x) - angle) < 0.35
      )
        continue;
      const monsterHit = !e.beast && !e.bandit && e.outpost == null;
      if (!remote && monsterHit) engage(e);
      const power = remote
        ? remote.power
        : traitRate(2) * (1 + pathBonus(0) * 0.07);
      const scale = monsterHit
        ? affinityScale(remote ? remote.element : ld("element"), foeElement(e))
        : 1;
      let hit = Math.max(
        1,
        Math.round(
          damage *
            power *
            scale *
            (monsterHit ? 0.76 : 1) *
            (e.kind === 2 && !e.beast && e.wind > 0 ? 0.63 : 1),
        ),
      );
      if (move && monsterHit) hit = weaponImpact(e, hit, move, origin, remote);
      impact(e, hit);
      e.hp -= hit;
      if (monsterHit) e.alert = 5;
      burst(e, "#ffb577");
      if (e.hp <= 0) {
        if (e.outpost != null) {
          surrender(e);
          continue;
        }
        if (e.bandit) {
          disarmRoad(e);
          continue;
        }
        if (duelZone?.target === e) duelZone = null;
        if (monsterHit && !e.j) {
          const tile = (e.y | 0) * N + (e.x | 0) + 1;
          if (!ld("prize" + e.i)) p.life["prize" + e.i] = tile;
          if (
            party.role === "host" &&
            party.accepted &&
            party.friend &&
            !party.friend.inside &&
            dist(party.friend, e) < 14
          )
            sendPacket(party, { type: "relicDrop", i: e.i, tile });
        }
        pressure.delete(e);
        e.pulse = e.nextPulse = 0;
        e.alert = e.lunge = 0;
        if (monsterHit) gainLife("shards", e.j ? 1 : 3);
        e.nap = 0;
        e.hp = e.max;
        e.dead = clock() + (e.beast ? 5 : 2);
        e.x = e.sx;
        e.y = e.sy;
        e.wind = 0;
        if (learn(3)) p.hp = Math.min(maxhp(), p.hp + 5);
        if (e.beast) {
          p.hunted++;
          p.inv[10] += 1 + learn(12);
          p.inv[11]++;
          xp(9);
          note("ล่าได้เนื้อและหนัง");
          continue;
        }
        if (e.j && Math.random() < 0.35) p.inv[12]++;
        p.gold += learn(27) * 3;
        p.kills++;
        if (p.claimed !== p.day) p.contract++;
        p.gold += e.j ? 6 : 55;
        xp(e.j ? 12 : 65);
        if (!e.j) {
          if (!p.boss.includes(e.i)) p.boss.push(e.i);
          else {
            p.life.duel = 0;
            gainLife("duels");
            gainLife("fame", 3);
          }
          p.inv[6] += 3;
          note("ชนะผู้พิทักษ์แห่ง" + zones[e.i]);
          save();
        } else p.inv[2]++;
      }
    }
}
function spell() {
  castMagic();
}
// Toggled per session. The travel mode never stacks with a mount or a dodge.
let runEnabled = false,
  runAngle = null;
function setRun(on) {
  runEnabled = on;
  if (!on) runAngle = null;
  $("runBtn").setAttribute?.("aria-pressed", String(on));
}
function toggleRun() {
  if (!paused && !editing) setRun(!runEnabled);
}
function runFX(x, y, angle, ground) {
  if (angle == null) return;
  const wet = p.weather === 1,
    wood = ground === "bridge" || ground === "dock",
    dust = wet
      ? "#a2e6f7"
      : wood
        ? "#ffe6a7"
        : ground === "grass"
          ? "#deed85"
          : "#ffdfae";
  c.save();
  c.translate(x, y - 1);
  c.rotate(angle);
  for (let j = 0; j < [3, 6, 9][quality]; j++) {
    const phase = (t * 2.9 + j * 0.37) % 1,
      side = j % 2 ? -1 : 1,
      u = -5 - phase * (24 + 6 * (j % 3)),
      v = side * (4 + phase * (4 + (j % 5))),
      size = Math.ceil((1 - phase) * 3);
    c.globalAlpha = (1 - phase) * 0.86;
    box(u, v, size + 1, size, dust);
    if (quality && j < 3) {
      c.globalAlpha = Math.sin(phase * Math.PI) * 0.7;
      box(u - 10, v * 1.45, 8 + size * 2, 1, "#fffae1");
      box(u - 15, v * 1.45 + side * 2, 3, 1, "#76edd9");
    }
  }
  c.restore();
}
function dash() {
  evade();
}
let stickID = null,
  dodgeX = 1,
  dodgeY = 0;
function motionInput() {
  return [
    ax +
      (keys.KeyD || keys.ArrowRight ? 1 : 0) -
      (keys.KeyA || keys.ArrowLeft ? 1 : 0),
    ay +
      (keys.KeyS || keys.ArrowDown ? 1 : 0) -
      (keys.KeyW || keys.ArrowUp ? 1 : 0),
  ];
}
function resetInput() {
  stickID = null;
  runAngle = null;
  walking = false;
  cancelWork();
  fieldPointer = null;
  closeOrders();
  cancelAim();
  ax = ay = 0;
  keys = {};
  held = false;
  $("knob").style.transform = "";
}
function takeHit(e, multiplier = 1) {
  if (!e.beast && parry(e)) return false;
  if (!e.beast) {
    combatLeft = 4;
    e.alert = 5;
  }
  cancelWork();
  p.hp -= Math.ceil(
    multiplier *
      (2 - traitRate(3)) *
      (1 - pathBonus(1) * 0.04) *
      (wardUntil > t && !p.stay ? 0.45 : 1) *
      Math.max(
        2,
        (e.j ? 9 : 22) +
          Math.floor(e.i / 3) -
          2 * p.armor -
          2 * learn(66) -
          3 * learn(68) -
          gearStat(1) -
          3 * Number(fed(6)),
      ),
  );
  blink = 0.48;
  beep(88);
  burst(p, "#f67f63");
  if (p.hp > 0) return false;
  duelZone = null;
  combatLeft = 0;
  shots = [];
  p.gold = Math.max(0, p.gold - 8);
  p.hp = maxhp();
  respawn();
  note("ฟื้นที่ทางแยก • เสียเหรียญสูงสุด 8");
  return true;
}
function visitZone() {
  if (!p.vis.includes(z())) {
    p.vis.push(z());
    xp(22);
    note("ค้นพบ " + zones[z()]);
    save();
  }
}
function update(dt) {
  if (hitNumbers.length)
    hitNumbers = hitNumbers.filter((n) => (n.life -= dt) > 0);
  if (!room) {
    ensureView();
    followPet(dt);
    chase(dt);
    projectiles(dt);
  }
  livingTick(dt);
  overworldTick(dt);
  villageTick(dt);
  for (let e of particles) {
    e.life -= dt;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.vy += 8 * dt;
  }
  particles = particles.filter((e) => e.life > 0);
  cd -= dt;
  blink -= dt;
  magic -= dt;
  roll -= dt;
  const cooling = roll > 0 ? Math.ceil(roll * 10) / 10 : 0;
  if ($("rollBtn").dataset && +$("rollBtn").dataset.wait !== cooling)
    $("rollBtn").dataset.wait = cooling || "";
  wave -= dt;
  arc = Math.max(0, arc - dt);
  streetTime += dt;
  if (!guestMode()) p.time += dt / 60;
  if (p.time >= 24 && !guestMode()) {
    p.time -= 24;
    morning();
  }
  combatTick(dt);
  p.mp = Math.min(
    maxmp(),
    p.mp +
      dt *
        (1.85 + learn(28) + learn(61) * 1.4) *
        traitRate(5) *
        (1 + pathBonus(2) * 0.12) *
        (combatLeft ? 0.55 : 1),
  );
  let [dx, dy] = motionInput();
  if (!room && t < dashUntil) {
    dx = dodgeX;
    dy = dodgeY;
  }
  const l = Math.hypot(dx, dy);
  walking = l > 0.1;
  workTick(dt);
  ranchTick(dt);
  if (!room?.sitting && Math.abs(dx) > 0.1) face = Math.sign(dx);
  if (walking && !room?.sitting)
    facingNorth = dy < -0.2 && Math.abs(dy) > Math.abs(dx);

  const water =
      !room && tiles[Math.floor(p.y) * N + Math.floor(p.x)] === "water",
    fly = water && canGlide(),
    sprint =
      runEnabled && !room && !p.riding && (!water || fly) && t >= dashUntil,
    pace =
      t < dashUntil
        ? 13
        : water && !fly
          ? boatSpeed()
          : ((sprint ? 7 : 4) + learn(25) + Number(fed(7))) *
            traitRate(4) *
            (1 + pathBonus(2) * 0.05),
    speed = (pace * dt * (room ? 1 : rideSpeed())) / Math.max(l, 1);
  wingLift += clamp((fly ? 11 : 0) - wingLift, -dt * 33, dt * 41);
  runAngle = null;
  if (room) {
    dining();
    if (room.sitting) {
      walking = false;
      dx = dy = 0;
    }
    walkRoom(dx * speed, dy * speed);
  } else {
    const prevX = p.x,
      prevY = p.y;
    travelStep(dx * speed, dy * speed);
    const traveled = Math.hypot(p.x - prevX, p.y - prevY);
    if (traveled < 0.00001) walking = false;
    if (sprint && walking) runAngle = Math.atan2(p.y - prevY, p.x - prevX);
    visitZone();
    discover();
    footfall(traveled);
    roadEvents(dt, traveled, p.x - prevX, p.y - prevY);
    if (paused) return;
    if (held || keys.Space) attack();
    if (sharedArea() && blink <= 0 && !insideWard(p))
      for (let e of party.mobs) {
        if (
          !e.beast &&
          e.wind > 0 &&
          e.wind < 0.15 &&
          dist(p, e) < (e.j ? 1.2 : 2.2)
        ) {
          takeHit(e);
          break;
        }
      }
    for (let e of nearUnits()) {
      if (sharedArea() && !e.bandit) continue;
      if (Math.abs(e.x - p.x) > 11 || Math.abs(e.y - p.y) > 11 || !alive(e))
        continue;
      let d = dist(e, p),
        r = e.j ? 1.2 : 2.2;
      if (e.beast) {
        if (d < 10 && !(e.nap > t)) wander(e, d, dt);
        continue;
      }
      if (e.outpost != null && outpostMove(e, d, dt)) continue;
      if (scorch(e) || t < enemyFreeze) continue;
      if (enemyTurn(e, d, dt)) return;
      if (duelZone?.target === e) {
        const a = duelZone,
          span = dist(e, a);
        if (span > a.r - 0.32) {
          e.x = a.x + ((e.x - a.x) * (a.r - 0.32)) / span;
          e.y = a.y + ((e.y - a.y) * (a.r - 0.32)) / span;
        }
      }
    }
  }
  hotbar();
  radar();
  let o = room ? null : nearest();
  let action = o ? labels[o.type] : "สำรวจ";
  if (o?.type === "station" || o?.type === "camp") action = campVerb(o);
  if (o?.type === "patrol" || o?.type === "life" || o?.type === "wonder")
    action = o.action;
  if (o?.type === "tunnel") action = dual("สำรวจ", "Explore");
  if (!room && sleeper()) action = "รับเลี้ยง";
  if (room) action = room.sitting ? "ลุกขึ้น" : roomTarget()?.type || "สำรวจ";
  let job = fieldJob(o);
  if (job >= 0 && !sleeper())
    action = gathering
      ? Math.floor(gathering.progress * 100) + "%"
      : job < 2 && !p.tools[job]
        ? dual("ทุบ", "Smash")
        : tr(actionWord(job));
  action = tr(action);
  if ($("context").textContent !== action) $("context").textContent = action;
  let hint =
    placeTitle(o) ||
    (o
      ? (o.type === "resource"
          ? items[o.sub]
          : o.type === "npc"
            ? names[o.i]
            : labels[o.type]) + ""
      : room
        ? roomHint()
        : direction());
  if (job >= 0) hint = jobHint(o, job);
  if (!room) {
    if (!o && !p.pin) hint = frontierHint() || hint;
    else if (
      !p.pin &&
      o.type !== "patrol" &&
      job < 0 &&
      dist(p, center(z())) < 10
    )
      hint = patrolHint() || hint;
  }
  if (!room && o?.type !== "tunnel") hint = fieldHint(hint);

  if (party.accepted && party.friend && !guestMode() && !p.pin) {
    const apart = dist(p, party.friend);
    if (!o && !room && apart > 5)
      hint =
        lang === "th"
          ? "เพื่อนอยู่ห่าง " + Math.round(apart) + " ช่อง"
          : "Friend · " + Math.round(apart) + " tiles";
  }
  if (!room && p.pin && o) {
    const next = direction();
    if (p.pin) hint = next + " · " + hint;
  }
  hint = tr(hint);
  if ($("hint").textContent !== hint) $("hint").textContent = hint;
  let hudText = `${actor(p, "avatar")}<b>${zones[z()]}</b>　${Math.floor(p.time)}:${String(Math.floor((p.time % 1) * 60)).padStart(2, "0")}　${["แดด", "ฝน", "หมอก"][p.weather]}　วัน ${p.day}<br>♥ ${Math.ceil(p.hp)}/${maxhp()}　<small>◆ ${Math.floor(p.mp)}/${maxmp()}</small>　Lv.${p.level}　<b>● ${p.gold}</b><br><span class="bar"><i style="width:${(100 * p.hp) / maxhp()}%"></i></span><span class="bar"><i style="width:${(100 * p.mp) / maxmp()}%"></i></span>`;
  if (combatLeft)
    hudText +=
      '<span class="fightBadge">' +
      (duelZone ? "⚔ " : "") +
      dual("กำลังต่อสู้", "IN COMBAT") +
      "</span>";
  if (hudText !== previousHud) {
    previousHud = hudText;
    $("top").innerHTML = tr(hudText);
  }
  p.auto += dt;
  if (p.auto >= 10) {
    p.auto = 0;
    save();
  }
}
function controls() {
  const stick = $("stick");
  function move(e) {
    if (e.pointerId !== stickID) return;
    let b = stick.getBoundingClientRect(),
      x = e.clientX - b.x - b.width / 2,
      y = e.clientY - b.y - b.height / 2,
      l = Math.max(b.width * 0.28, Math.hypot(x, y));
    ax = x / l;
    ay = y / l;
    $("knob").style.transform =
      `translate(${ax * b.width * 0.28}px,${ay * b.width * 0.28}px)`;
  }
  stick.onpointerdown = (e) => {
    if (paused || editing || stickID != null || e.button > 0) return;
    stickID = e.pointerId;
    stick.setPointerCapture?.(stickID);
    move(e);
  };
  stick.onpointermove = move;
  stick.onpointerup =
    stick.onpointercancel =
    stick.onlostpointercapture =
      (e) => {
        if (e.pointerId !== stickID) return;
        stickID = null;
        ax = ay = 0;
        $("knob").style.transform = "";
      };
  // A second touch in Android WebView may never generate a compatibility click.
  const dodge = $("rollBtn");
  dodge.onpointerdown = (e) => {
    if (paused || editing || e.button > 0 || e.pointerId === stickID) return;
    e.preventDefault?.();
    dash();
  };
  dodge.onclick = (e) => {
    if (!editing && e.detail === 0 && !e.pointerType) dash();
  };
  aimControls();
  bindField();
  window.onkeydown = (e) => {
    if (e.code === "Escape") {
      gameBack();
      return;
    }
    if (
      paused &&
      fishStart === 0 &&
      !$("shade").hidden &&
      $("panel").innerHTML.includes('id="maze"')
    ) {
      let v = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      }[e.code];
      if (v) {
        e.preventDefault();
        stepMaze(...v);
      }
      return;
    }
    if (paused || e.repeat) return;
    if (e.code === "Space") guardStart = t;
    if (e.code === "KeyR") return ranchCommand(4);
    if (e.code === "KeyC") return ordersToggle();
    if (/^Digit[0-9]$/.test(e.code)) quick((+e.code.slice(-1) + 9) % 10);
    keys[e.code] = true;
    ({
      KeyF: toggleRun,
      KeyE: interact,
      KeyQ: spell,
      KeyM: mapPage,
      KeyI: menu,
      ShiftLeft: dash,
      ShiftRight: dash,
    })[e.code]?.();
  };
  window.onkeyup = (e) => {
    delete keys[e.code];
    if (e.code === "KeyE") cancelWork();
  };
  window.onblur = () => {
    resetInput();
    if (playing) save();
  };
  document.onvisibilitychange = () => {
    if (film) film.sound?.visibility(document.hidden);
    if (document.hidden && playing) {
      save();
      if (!paused) menu();
    }
  };
}
// Pixel art at logical resolution. All world coordinates are measured in tiles.
let cx, cy;
const X = (x) => Math.round(x * T - cx),
  Y = (y) => Math.round(y * T - cy),
  ink = "#202239";
function box(x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(Math.floor(x), Math.floor(y), w, h);
}
function oval(x, y, w, h, col) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
function glow(x, y, r, col) {
  let a = c.createRadialGradient(x, y, 0, x, y, r);
  a.addColorStop(0, col);
  a.addColorStop(1, "transparent");
  box(x - r, y - r, 2 * r, 2 * r, a);
}
function ring(x, y, r, col) {
  c.lineWidth = 2;
  c.strokeStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}
function resize() {
  let s = clamp((Math.min(innerHeight, innerWidth) / 270) * zoom, 0.62, 6);
  W = cv.width = Math.round(innerWidth / s);
  H = cv.height = Math.round(innerHeight / s);
  c.imageSmoothingEnabled = false;
}
function tile(x, y) {
  let a = X(x),
    b = Y(y),
    i = zone(x, y),
    pal = palettes[i],
    k = tiles[y * N + x],
    r = rand(x, y),
    water = k === "water" || k === "dock";
  if (k === "path" || k === "bridge")
    return drawRoad(x, y, a, b, i, k === "bridge");
  box(a, b, T, T, pal[1]);
  if (water) {
    if (x === 0 || x === N - 1 || y === 0 || y === N - 1) return seaTile(x, y);
    box(a, b, T, T, "#246889");
    if (quality === 2) {
      let v = clamp((Math.abs(p.time - 12) - 3) / 3, 0, 1);
      for (let j = 0; j < 4; j++) {
        let d = Math.sin(t * 1.7 + y + j),
          h = 2 + j * 7;
        box(
          a + 8 + 5 * d,
          b + h,
          5 + j * 2,
          1,
          v > 0.4 ? "#f6cb9069" : "#b0ffff69",
        );
        box(a + 11 + 6 * d, b + h + 1, 8, 2, "#3aa1ac4a");
      }
    }
    for (let j = 0; j < 6; j++) {
      let f = rand(x, y, j);
      box(
        a + Math.floor((f * 31 + t * 4) % 26),
        b + j * 5,
        3 + j,
        1,
        j % 2 ? "#4faeb5" : "#318298",
      );
    }
    for (let [u, v] of [
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
    ])
      if (tiles[(y + v) * N + x + u] === "bridge") {
        const m = a + (u === 1 ? 24 : 0),
          n = b + (v === 1 ? 24 : 0);
        box(m, n, u ? 8 : 32, v ? 8 : 32, "#12294b77");
      } else if (
        tiles[(y + v) * N + x + u] !== "water" &&
        tiles[(y + v) * N + x + u] !== "dock"
      ) {
        let m = a + (u === 1 ? 29 : 0),
          n = b + (v === 1 ? 29 : 0);
        box(m, n, u ? 3 : 32, v ? 3 : 32, "#92e1cc");
      }
    if (r < 0.18) {
      oval(a + 14, b + 14, 6, 3, "#589957");
      box(a + 11, b + 10, 4, 3, "#ffb7ad");
    }
    return;
  }
  for (let j = 0; j < [6, 13, 17][quality]; j++) {
    let u = a + Math.floor(rand(x, y, j) * 29),
      v = b + Math.floor(rand(y, x, j + 8) * 30);
    box(u, v, (j % 4) + 1, 1 + (j % 2), pal[j % 2 ? 0 : 2]);
    if (j % 4 === 0) {
      box(u + 1, v - 2, 1, 2, pal[0]);
      box(u - 1, v - 1, 1, 1, pal[0]);
    }
  }
  if (r > 0.69)
    for (let j = 0; j < 3; j++) {
      let u = a + 7 + j * 6,
        v = b + 11 + Math.floor(rand(y, x, j) * 11);
      box(u, v, 1, 4, pal[0]);
      box(u - 1, v - 1, 3, 2, j === 0 ? "#ffc1b0" : "#fff2be");
      box(u, v - 2, 1, 3, "#ffe285");
    }
}
function tree(x, y, i, id) {
  let cols = [4, 18, 24, 29, 35].includes(i)
    ? ["#782f58", "#b94e70", "#ed8091", "#ffb9aa", "#ffe1b9"]
    : [1, 16, 21, 25, 28, 33].includes(i)
      ? ["#254564", "#507489", "#86b5bc", "#cde9e2", "#ffffef"]
      : [9, 15, 26, 32].includes(i)
        ? ["#382756", "#644389", "#9960ac", "#d394cb", "#ffc9ce"]
        : [7, 11, 14, 19, 23, 30, 34].includes(i)
          ? ["#632c42", "#963940", "#d65b36", "#f5983c", "#ffd463"]
          : ["#183e44", "#1c5d4b", "#328254", "#69ad46", "#baca54"];
  box(x - 5, y - 27, 11, 28, "#492e36");
  box(x - 3, y - 23, 4, 22, "#996043");
  box(x - 8, y - 3, 16, 3, "#573b37");
  box(x - 2, y - 15, 2, 9, "#c68c55");
  x += Math.round(Math.sin(t * 1.5 + id));
  for (let j = 0; j < 28; j += quality === 0 ? 2 : 1) {
    let a = x + Math.round((rand(id, j) - 0.5) * (j < 18 ? 34 : 22)),
      b = y - 18 - j,
      w = 5 + Math.floor(rand(j, id) * 7);
    for (let q = 0; q < 3; q++) {
      let h = w - q * 2;
      box(a - h, b - q * 3 - 3, h * 2, 7, cols[q + (j > 14 ? 1 : 0)]);
      box(a - h + 3, b - q * 3 - 5, h * 2 - 6, 11, cols[q + (j > 14 ? 1 : 0)]);
    }
    box(a - 4, b - 10, 4, 2, cols[4]);
    box(a + 2, b - 8, 2, 2, cols[4]);
  }
}
function house(x, y, i) {
  let roof = ["#673349", "#a34145", "#d65a3e", "#ff9554"];
  if (i % 3 === 1) roof = ["#263650", "#276171", "#398e8c", "#60c9a8"];
  box(x - 34, y - 36, 68, 37, ink);
  box(x - 32, y - 34, 64, 32, "#f6c082");
  box(x - 32, y - 34, 64, 9, "#aa5742");
  for (let j = -30; j <= 30; j += 15) box(x + j - 2, y - 29, 4, 29, "#663948");
  box(x - 8, y - 22, 16, 22, ink);
  box(x - 6, y - 20, 12, 20, "#8a4d42");
  box(x + 3, y - 11, 2, 2, "#ffd37b");
  for (let m of [-21, 21]) {
    box(x + m - 7, y - 21, 14, 14, ink);
    box(x + m - 5, y - 19, 10, 10, "#ffda79");
    box(x + m - 1, y - 20, 2, 12, "#844334");
    box(x + m - 6, y - 15, 12, 2, "#844334");
    box(x + m - 9, y - 7, 18, 3, "#804336");
  }
  box(x + 17, y - 63, 10, 23, "#693c44");
  box(x + 15, y - 64, 14, 5, ink);
  for (let j = 0; j < 5; j++) {
    let h = (t * 10 + j * 6) % 30;
    oval(x + 22 + Math.sin(h / 5) * 3, y - 67 - h, 3 + h / 7, 4, "#fff6d844");
  }
  for (let j = 0; j < 7; j++) {
    let a = x - 41 + j * 3,
      b = y - 32 - j * 4;
    box(a, b, 82 - 6 * j, 7, roof[0]);
    for (let k = 0; k < 10 - j; k++) {
      box(a + k * 8, b, 7, 5, roof[1 + ((k + j) % 2)]);
      box(a + k * 8, b, 7, 1, roof[3]);
    }
  }
  box(x - 25, y - 59, 50, 4, roof[3]);
  box(x - 11, y, 22, 3, "#ac7453");
}
function renderObject(o) {
  if (o.type === "wonder") return paintSite(o, X(o.x), Y(o.y));
  if (o.type === "tunnel") return;
  let x = X(o.x),
    y = Y(o.y),
    i = o.i;
  oval(x + 7, y + 2, 18, 6, "#15323855");
  switch (o.type) {
    case "venue":
      return facade(o, x, y);
    case "citizen":
      return drawCitizen(o, x, y);
    case "road":
      return drawScene(o, x, y);
    case "vista":
    case "bench":
    case "flowers":
    case "fountain":
    case "fence":
      return park(o.type, x, y);
    case "obelisk":
      return landmark(x, y, i);
    case "camp":
      return drawHearth(o, x, y);
    case "station":
      return outpostArt(o, x, y);
    case "patrol":
      return patrolArt(o, x, y);
    case "life":
      return lifeArt(o, x, y);
    case "ruin":
      box(x - 17, y - 23, 34, 24, "#4b495e");
      box(x - 12, y - 29, 24, 9, "#929498");
      box(x - 9, y - 18, 18, 19, ink);
      for (let j = 0; j < 4; j++)
        box(x - 8 - j, y - 8 + j * 3, 16 + j * 2, 2, "#817d87");
      break;
    case "house":
      house(x, y, i);
      if (p.homes[o.id]) {
        let h = p.homes[o.id];
        for (let j = 0; j < 7; j++)
          box(x - 40 + j * 3, y - 32 - j * 4, 80 - j * 6, 3, timbers[h.roof]);
        if (h.plan === 2) {
          box(x - 10, y - 64, 20, 20, ink);
          box(x - 7, y - 61, 14, 14, "#ffdf88");
          box(x - 1, y - 62, 2, 15, ink);
        }
      }
      break;
    case "resource":
      if (!o.sub) {
        const q = gathering?.o.id === o.id ? gathering : null;
        tree(
          x + (q ? Math.round(Math.sin(q.progress * 18) * q.hit) : 0),
          y,
          i,
          o.id,
        );
        if (q?.job === 0) box(x - 3, y - 8, 2 * q.hit, 2, "#ffc777");
        if (!p.tools[0] && !(p.twigs[o.id] > clock())) {
          box(x + 5, y - 4, 9, 2, "#653632");
          box(x + 11, y - 6, 2, 3, "#ecb870");
          box(x + 12, y - 7, 4, 2, "#94d860");
        }
      } else if (o.sub === 1) {
        for (let j = 0; j < 3; j++) {
          let u = x - 12 + j * 6,
            v = y - 8 - (j === 1 ? 7 : 0);
          box(u, v, 11, y - v, ink);
          box(u + 1, v + 1, 8, 6, "#7c8496");
          box(u + 2, v + 1, 4, 3, "#d5e2d4");
          box(u + 3, v + 5, 2, 3, stoneVein(o) ? "#aea4a5" : "#56cace");
        }
      } else
        for (let j = -1; j < 2; j++) {
          box(x + j * 5, y - 10, 2, 10, "#255249");
          box(x + j * 5 - 2, y - 12, 6, 5, "#af295b");
          box(x + j * 5, y - 13, 3, 3, "#ff8a8f");
        }
      break;
    case "npc":
      if (ld("bank" + i)) prop(8, x + 21, y, 0.75);
      person(x, y, i, "#9365ad");
      if (p.quests[i] !== 2) {
        let v = y - 55 + Math.sin(t * 3) * 2;
        box(x - 3, v, 6, 12, ink);
        box(x - 1, v + 1, 2, 6, "#ffdf57");
        box(x - 1, v + 8, 2, 2, "#ffdf57");
      }
      break;
    case "shop":
      marketSprite(x, y, i);
      break;
    case "fish": {
      drawTrap(o, x, y);
      const dir = Math.sign(piers[i][0]);
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      oval(5, 4, 25, 12, "#102e4966");
      for (let j = 0; j < 7; j++) {
        const u = j * 6 - 20;
        box(u, -13, 6, 27, ink);
        box(u, -12, 5, 25, j % 2 ? "#ac6746" : "#cc8451");
        box(u, -12, 1, 25, "#fcd481");
        box(u + 2, j - 9, 1, 8, "#874839");
      }
      for (const u of [-17, 18])
        for (const v of [-10, 10]) {
          box(u - 2, v - 6, 5, 9, ink);
          box(u - 1, v - 5, 3, 7, "#ac6246");
          box(u - 2, v - 6, 5, 2, "#ffd382");
        }
      box(12, -32, 3, 24, ink);
      box(3, -32, 21, 14, ink);
      box(4, -31, 19, 12, "#834932");
      oval(15, -25, 5, 3, "#84dfe9");
      box(9, -28, 3, 6, "#84dfe9");
      box(16, -26, 1, 1, ink);
      if (quality) {
        const phase = (t * 0.6 + i) % 1;
        c.strokeStyle = "rgba(176,246,245," + (1 - phase) + ")";
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(33, 5, 3 + phase * 9, 1 + phase * 4, 0, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
      break;
    }
    case "farm":
      box(x - 15, y - 15, 30, 30, "#8b5139");
      for (let j = -1; j <= 1; j++) {
        box(x - 13, y + 8 * j, 26, 4, "#b07247");
        if (p.crops[o.id])
          for (let k = -1; k <= 1; k++) {
            box(x + k * 8, y + 8 * j - 5, 2, 7, "#9fca45");
            box(
              x + k * 8 - 2,
              y + 8 * j - 7,
              5,
              4,
              p.crops[o.id] <= clock()
                ? produceColors[ld("plant" + o.id)] || "#ffe879"
                : "#65a64b",
            );
          }
      }
      break;
    case "chest":
      box(x - 12, y - 16, 24, 16, ink);
      box(x - 10, y - 14, 20, 12, "#bb6344");
      box(x - 11, y - 10, 22, 2, "#ffc452");
      box(x - 2, y - 11, 4, 6, "#ffe77c");
      break;
    default:
      box(x - 11, y - 5, 22, 6, ink);
      box(x - 8, y - 9, 16, 5, "#757c98");
      let a = o.type === "portal" ? "#6bfffa" : "#ffb44e";
      let h = y - 19 + Math.sin(t * 4) * 2;
      glow(x, h, 27, a + "aa");
      for (let j = -9; j <= 9; j++) {
        let w = 6 - Math.floor(Math.abs(j) * 0.6);
        box(x - w, h + j, 2 * w, 1, a);
        box(x - w, h + j, w, 1, "#ffffff80");
      }
  }
}
function monster(e) {
  let x = X(e.x),
    y = Y(e.y),
    s = e.j ? 1 : 2;
  if (!e.beast && e.outpost == null && !e.bandit) {
    let k = foeElement(e),
      v = y - (e.j ? 49 : 71);
    c.save();
    c.textAlign = "center";
    c.font = "bold 9px sans-serif";
    c.lineWidth = 3;
    c.strokeStyle = ink;
    c.fillStyle = affinityColors[k];
    let name =
      affinityNames()[k] +
      (affinityScale(ld("element"), k) > 1
        ? " ▲"
        : affinityScale(ld("element"), k) < 1
          ? " ▼"
          : "");
    c.strokeText(name, x, v);
    c.fillText(name, x, v);
    c.restore();
  }
  if (e.wind > 0 && e.moveKind === "rush")
    for (let j = 1; j <= 9; j++)
      box(x + e.vx * j, y + e.vy * j, 4, 4, "#ff9b55");
  if (t < enemyFreeze) glow(x, y - 8, 24, "#85ffffbb");
  if (e.wind > 0) {
    oval(x, y, s === 1 ? 38 : 70, s === 1 ? 38 : 70, "#ff3c2944");
    ring(x, y, s === 1 ? 38 : 70, "#ff7962");
  }
  oval(x, y, 12 * s, 4 * s, "#15233c66");
  if (demon(e, x, y)) {
    if (e.hp < e.max) {
      box(x - 10, y - 40, 20, 3, ink);
      box(x - 10, y - 40, Math.ceil((20 * e.hp) / e.max), 3, "#ff6b6a");
    }
    return;
  }
  let b = y - 16 * s + Math.floor(Math.sin(t * 5 + e.x) * 2);
  let a = ["#a95dce", "#dc5161", "#487fc2"][e.i % 3];
  box(x - 10 * s, b, 20 * s, y - b, ink);
  box(x - 7 * s, b - 4 * s, 14 * s, 5 * s, ink);
  box(x - 8 * s, b + s, 16 * s, y - b - 3 * s, a);
  box(x - 6 * s, b - 2 * s, 12 * s, 6 * s, a);
  for (let d of [-1, 1]) {
    box(x + d * 4 * s - s, b + 4 * s, 2 * s, 4 * s, "#fff7af");
    if (!e.j) {
      box(x + d * 14, b - 17, 6, 20, "#ffe391");
      box(x + d * 17, b - 23, 4, 12, "#ffb65f");
    }
  }
  box(x - 10 * s, b - 8 * s, 20 * s, 3, ink);
  box(x - 10 * s, b - 8 * s, Math.ceil((e.hp / e.max) * 20 * s), 3, "#ff7860");
}
function draw() {
  if (room) {
    $("boss").hidden = true;
    return interior();
  }
  ensureView();
  cx = Math.round(p.x * T - W / 2);
  cy = Math.round(p.y * T - H / 2 - elevation(p.x, p.y));
  shakeView();
  box(0, 0, W, H, "#194862");
  roadPosts.length = 0;
  for (
    let y = Math.max(0, Math.floor(cy / T));
    y < Math.min(N, (cy + H + 24) / T);
    y++
  )
    for (
      let x = Math.max(0, Math.floor(cx / T));
      x < Math.min(N, (cx + W) / T);
      x++
    )
      terrain(x, y);
  drawCoast();
  drawRoadPosts();
  plotsDraw();
  wardArt();
  arenaArt();
  if (encounter && !scenery)
    person(X(encounter.x), Y(encounter.y), 1, "#ffc352");
  const near = (o) =>
    o.type === "camp"
      ? X(o.x) > -195 && Y(o.y) > -145 && X(o.x) < W + 195 && Y(o.y) < H + 155
      : X(o.x) > -80 && Y(o.y) > -25 && X(o.x) < W + 80 && Y(o.y) < H + 110;
  let list = locals()
    .filter(near)
    .concat(
      localObjects(Math.ceil(Math.max(W, H) / 64) + 7)
        .filter((o) => near(o) && active(o))
        .concat(
          built().filter(near),
          worldUnits().filter((e) => near(e) && alive(e)),
        ),
    );
  list.push(p);
  for (let o of list)
    if (["venue", "house", "shop"].includes(o.type)) approachLane(o);
  const extras = frontierObjects(Math.ceil(Math.max(W, H) / 64) + 6, true);
  for (const o of extras) if (near(o)) list.push(o);
  for (const a of list) if (a.type === "camp") campFloor(a);
  trailArt(list);
  groundShadows(list);
  list.sort((a, b) => a.y - b.y);
  let x = X(p.x),
    y = Y(p.y) - elevation(p.x, p.y);
  for (let o of list) {
    if (o === p) continue;
    c.save();
    c.translate(0, -elevation(o.x, o.y));
    if (
      ["house", "venue", "shop", "resource"].includes(o.type) &&
      o.y > p.y &&
      Math.abs(o.x - p.x) < 1.4 &&
      o.y - p.y < 2.35
    )
      c.globalAlpha = 0.55;
    if (o.type === "resource" && scenery && dist(o, scenery) < 1.7) {
      c.restore();
      continue;
    }
    if (["station", "patrol", "life"].includes(o.type) && dist(o, p) < 0.85)
      c.globalAlpha = 0.53;
    if (o.type === "citizen" && dist(o, p) < 0.65) c.globalAlpha = 0.58;
    if (o.type) renderObject(o);
    else monster(o);
    c.restore();
  }
  aftermath();
  drawPartner();
  if (vista) {
    x = X(vista.x);
    y = Y(vista.y) - elevation(vista.x, vista.y) - 6;
  } else y -= companion(x, y);
  if (!p.riding) oval(x, y, 11, 4, "#16214369");
  if (wingLift > 0) {
    oval(x, y, 12, 3, "#8afaff65");
    y -= Math.round(wingLift + Math.sin(t * 5) * wingLift * 0.12);
  } else if (onBoat()) boatArt(x, y);
  if (!vista)
    runFX(x, y, runAngle, tiles[Math.floor(p.y) * N + Math.floor(p.x)]);
  if (vista || blink <= 0 || Math.floor(t * 18) % 2 || t < dashUntil)
    person(
      x,
      y +
        (walking
          ? runAngle != null
            ? -Math.round(Math.abs(Math.sin(t * 12)) * 3)
            : Math.round(Math.sin(t * 14) * 1.6)
          : 0) -
        (t < dashUntil ? 4 : 0),
      p.hair,
      "#df3e3a",
      walking,
    );
  if (!vista && !gathering) combatFX(x, y);
  if (!vista) {
    ranchArt(x, y);
    fieldFX(x, y);
  }
  battleFlourish(list, x, y);
  personalArt(x, y);
  bossHUD(list);
  battleInfo();
  if (wave > 0) ring(x, y, (0.46 - wave) * 280, "#71fbff");
  for (let s of shots) bolt(s);
  for (let v of particles)
    box(X(v.x), Y(v.y) - elevation(v.x, v.y) - 10, 3, 3, v.color);
  lighting(list, x, y);
  motes();
  ambient();
  let focus = nearest();
  if (focus && !aim && !vista && !gathering && arc <= 0 && wave <= 0)
    marker(focus);
  if (p.weather === 2) box(0, 0, W, H, "#d8eef036");
  if (p.weather === 1)
    for (let j = 0; j < [38, 100, 156][quality]; j++) {
      let u = (j * 101 + t * 9) % W,
        v = (j * 57 + t * 210) % H;
      box(u, v, 1, 7, "#c5e6fd99");
      if (quality === 2 && j % 8 === 0) oval(u, H - v, 3, 1, "#d9ffff55");
    }
}
let nextPaint = 0;
function frame(now) {
  if (document.hidden || now + 0.5 < nextPaint) {
    requestAnimationFrame(frame);
    return;
  }
  let dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  const interval = 1000 / (quality === 0 || (!playing && !film) ? 30 : 60);
  nextPaint = Math.max(now, nextPaint + interval);
  if (nextPaint === now) nextPaint += interval;

  if (!paused && !voyage) dt = actionDelta(dt);
  t += dt;
  netTick();
  soundFrame(dt);
  if (!paused && !voyage) update(dt);
  if (film) cinema();
  else if (!playing) titleArt();
  else if (voyage) travelArt();
  else if (vista) draw();
  else if (!paused) draw();
  if (fishStart) reelTick(dt);
  if (t > toastTime) $("toast").hidden = true;
  requestAnimationFrame(frame);
}
const lore = [
  "รอยกรงเล็บบนระฆังเกิดจากมังกรพยายามป้องกันมัน",
  "จดหมายใต้หิมะลงท้ายด้วยลายมือของเจ้า",
  "เรือเหาะไม่ได้บรรทุกผู้โดยสาร แต่บรรทุกชื่อที่ถูกลืม",
  "แสงดาวคือเสียงระฆังที่ยังเดินทางไม่ถึงพื้นดิน",
  "ในปล้องไผ่มีผมของนักเดินทางผูกด้วยด้ายแดง",
  "บนรูปถ่ายเก่า มะลิยืนข้างเจ้าที่หอระฆัง",
  "กษัตริย์สั่งเผาบันทึกสงครามก่อนเมืองแตกเพียงคืนเดียว",
  "เข็มนาฬิกาทุกเรือนชี้ไปยังธารมรกต",
  "ใต้ประภาคารมีชื่อคนสูญหายเต็มผนัง",
  "เห็ดดอกหนึ่งฮัมทำนองที่แม่เคยร้องให้เจ้าฟัง",
  "เงาในบึงไม่เคยลืมใบหน้าที่มันสะท้อน",
  "กองทรายกลบเมืองได้ แต่กลบเสียงไม่ได้",
  "คลื่นลูกที่เจ็ดซัดชิ้นส่วนกระดิ่งขึ้นฝั่งเสมอ",
  "หนังสือเล่มสุดท้ายมีเพียงคำว่า ให้อภัย",
  "ระฆังหลอมจากอาวุธทั้งสองฝ่ายเมื่อสงครามยุติ",
  "ผู้เฝ้าประตูคือความทรงจำสุดท้ายของเจ้า",
];
const guardian =
  "เกล็ดผา เขี้ยวหิมะ วิหคเมฆ เนตรดาว เสือไผ่ หินหยก สุริยา เหล็กกล้า คลื่นคราม ราชันเห็ด รากเงา พายุทราย กระดองมุก ราชาร้าง เพลิงผา ผู้กลืนแสง".split(
    " ",
  );
const weapons = ["ดาบ", "หอก", "ค้อน", "ธนู", "หมัด"];
let shots = [],
  maze = [];
function archive() {
  page(
    "เศษความทรงจำ • " + p.book.length + "/36",
    zones
      .map(
        (a, i) =>
          `<p class="entry">${glyph(40 + (i % 25))}<b>${a}</b> • ${guardian[i]} ${p.boss.includes(i) ? "✓" : ""}<br><small>${p.book.includes(i) ? lore[i] : "ค้นหาหีบทางตะวันออกเฉียงเหนือ"}</small></p>`,
      )
      .join(""),
  );
}
function armory() {
  page(
    "เปลี่ยนอาวุธ",
    btn(
      dual("มรดกผู้พิทักษ์", "Guardian relics") +
        (boundWeapon() >= 0 ? " · " + legendNames()[boundWeapon()] : ""),
      "legendPage()",
      true,
      13,
    ) +
      `<small>ตีบวกใช้ร่วมกัน • ผลึก ${p.inv[6]}</small><p>ดาบสมดุล หอกแทงไกล ค้อนแรงแต่ช้า ลากจอยขวาเล็งธนู • ซื้อผลึกที่ตลาด</p><div class="tiles">` +
      weapons
        .map((a, j) =>
          card(
            glyph(13 + j),
            a,
            "equip(" + j + ")",
            p.weapon === j,
            p.unlocked.includes(j)
              ? p.weapon === j
                ? "ใช้อยู่"
                : "สวมใส่"
              : "1 ผลึก",
          ),
        )
        .join("") +
      "</div>" +
      btn("กระเป๋า", "menu(1)", false, 18),
  );
}
function equip(j) {
  if (!p.unlocked.includes(j)) {
    if (!take([[6, 1]])) return;
    p.unlocked.push(j);
  }
  p.dartMode = false;
  p.weapon = j;
  if (!p.hot.includes(j)) p.hot[1] = j;
  save();
  armory();
}
function shoot(from, to, hostile) {
  let d = dist(from, to) || 1;
  if (hostile && !from.j && from.i >= 16) {
    let angle = Math.atan2(to.y - from.y, to.x - from.x),
      count = from.hp < from.max * 0.5 ? 5 : 3;
    for (let j = 0; j < count; j++) {
      let a = angle + (j - (count - 1) / 2) * (0.23 + (from.i % 3) * 0.09);
      shots.push({
        x: from.x,
        y: from.y,
        dx: Math.cos(a),
        dy: Math.sin(a),
        hostile: true,
        source: from,
        life: 1.6,
      });
    }
    return;
  }
  shots.push({
    x: from.x,
    y: from.y,
    dx: (to.x - from.x) / d,
    dy: (to.y - from.y) / d,
    hostile,
    source: hostile ? from : null,
    life: hostile ? 1.55 : 1.1,
  });
}
function projectiles(dt) {
  for (let s of shots) {
    s.life -= dt;
    let v = s.hostile ? 4.2 : 8 + 2 * learn(56);
    s.x += s.dx * v * dt;
    s.y += s.dy * v * dt;
    if (s.move?.j === 2) seekTarget(s, dt);
    if (s.dart) {
      dartCollision(s);
      continue;
    }
    if (s.hostile) {
      if (insideWard(s)) {
        s.life = 0;
        burn(s);
        continue;
      }
      if (dist(p, s) < 0.52 && blink <= 0) {
        if (takeHit(s.source || { i: z(), j: 1 }, 0.72)) return;
        blink = 0.32;
        s.life = 0;
        beep(96);
      }
    } else if (
      combatUnits().some(
        (e) => Math.abs(s.x - e.x) < 0.55 && alive(e) && dist(s, e) < 0.55,
      )
    ) {
      strike(s.blast ? 2 : 0.65, s.dmg || 13, s, null, null, s.move);
      s.life = 0;
    }
  }
  shots = shots.filter((s) => s.life > 0);
}
function newMaze() {
  let n = 15,
    seed = p.ruin + zones.length * (p.floor + 4 * ld("maze" + p.ruin));
  maze = Array.from({ length: n }, () => Array(n).fill(1));
  function carve(x, y) {
    maze[y][x] = 0;
    let dirs = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ],
      k = Math.floor(rand(x, y, seed) * 4);
    for (let j = 0; j < 4; j++) {
      let [a, b] = dirs[(j + k) % 4],
        u = x + a * 2,
        v = y + b * 2;
      if (u > 0 && v > 0 && u < 14 && v < 14 && maze[v][u]) {
        maze[y + b][x + a] = 0;
        carve(u, v);
      }
    }
  }
  carve(1, 1);
  p.mx = p.my = 1;
  maze[13][13] = 2;
  for (let y = 1; y < 14; y++)
    for (let x = 1; x < 14; x++)
      if (!maze[y][x] && x + y > 3 && rand(y, x, seed + 17) < 0.11)
        maze[y][x] = rand(x, y, seed + 6) < 0.5 ? 3 : 4;
}
function ruins(i) {
  if (p.cleared.includes(i)) note(dual("เส้นทางใหม่", "New route"));
  p.ruin = i;
  p.floor = 1;
  newMaze();
  mazePage();
}
function mazePage() {
  page(
    "เขาวงกต • ชั้น " + p.floor + "/3",
    `<small>หาประตูสีทอง • แดงเสีย 5 HP • เขียวฟื้น 8 HP • ออกแล้วเริ่มชั้นแรก</small><div style="display:flex;align-items:center;justify-content:space-around;flex-wrap:wrap"><canvas id="maze" width="180" height="180" style="position:static;width:min(180px,64vw);height:auto"></canvas><div style="text-align:center">♥ ${Math.ceil(p.hp)}/${maxhp()}<br>` +
      btn("↑", "stepMaze(0,-1)") +
      "<br>" +
      btn("←", "stepMaze(-1,0)") +
      btn("↓", "stepMaze(0,1)") +
      btn("→", "stepMaze(1,0)") +
      "</div></div>",
  );
  drawMaze();
}
function drawMaze() {
  let m = $("maze").getContext("2d");
  for (let y = 0; y < 15; y++)
    for (let x = 0; x < 15; x++) {
      m.fillStyle = ["#112036", "#48637a", "#ffc457", "#e76a68", "#82c467"][
        maze[y][x]
      ];
      m.fillRect(x * 12, y * 12, 12, 12);
    }
  m.fillStyle = "#fff";
  m.fillRect(p.mx * 12 + 2, p.my * 12 + 2, 8, 8);
}
function stepMaze(a, b) {
  let x = p.mx + a,
    y = p.my + b,
    k = maze[y][x];
  if (k === 1) return;
  p.mx = x;
  p.my = y;
  if (k === 2) {
    if (p.floor === 3) {
      if (!p.cleared.includes(p.ruin)) p.cleared.push(p.ruin);
      gainLife("maze" + p.ruin);
      gainLife("fame", 2);
      p.gold += 75;
      p.inv[6] += 2;
      xp(45);
      resume();
      return note("พิชิตเขาวงกต +75 เหรียญ +2 ผลึก");
    }
    p.floor++;
    newMaze();
    mazePage();
  } else if (k >= 3) {
    p.hp = clamp(p.hp + (k === 3 ? -5 : 8), 1, maxhp());
    maze[y][x] = 0;
    mazePage();
  } else drawMaze();
}

expandWorld();
p = prepare(fresh(1, 0, 0));
resize();
controls();
mobile();
initControls();
staticLanguage();
window.onresize = () => {
  resize();
  if (film) cinema();
  else if (vista) draw();
  else if (playing) draw();
  else titleArt();
  arrange();
};
titleScreen();
requestAnimationFrame(frame);
