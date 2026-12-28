const peoples =
  "มนุษย์ เอลฟ์ ดาร์กเอลฟ์ คนแคระ แมว หมาป่า จิ้งจอก กระต่าย มังกร ปีศาจ เทวทูต แวมไพร์ แฟรี่ สมุทร พฤกษา โกเลม วิญญาณ นาคา วิหค ดวงดาว".split(
    " ",
  );
const dyes = [
  "#86e7d3",
  "#eeeaff",
  "#87c66a",
  "#ee5560",
  "#fabc45",
  "#b599ff",
  "#ff9399",
  "#42b2ce",
  "#de854d",
  "#7994d7",
  "#fff597",
  "#5af6cf",
];
function proportions(o) {
  const r = o.race || 0;
  return [
    (r === 3 || r === 15 ? 1.16 : r === 12 ? 0.77 : 1) *
      [1, 0.79, 0.9, 1.12, 1.26][o.shape || 0],
    (r === 3 ? 0.83 : r === 12 ? 0.74 : [1, 2, 10, 18].includes(r) ? 1.09 : 1) *
      [1, 0.82, 0.91, 1.09, 1.18][o.height || 0],
  ];
}
function adorn(o) {
  return [
    o.race || 0,
    o.hat ? 19 + o.hat : 0,
    o.scarf ? 31 + o.scarf : 0,
    o.back ? 43 + o.back : 0,
  ].filter(Boolean);
}
function actor(o, cls = "") {
  const [sx, sy] = proportions(o);
  return (
    '<i aria-hidden="true" class="actor ' +
    cls +
    '" style="--sx:' +
    sx +
    ";--sy:" +
    sy +
    ";background-position:" +
    (headCol(o) / 47) * 100 +
    "% " +
    (((o.outfit || 0) * 6) / (outfits.length * 6 - 1)) * 100 +
    '%">' +
    adorn(o)
      .map(
        (n) =>
          '<b style="background-position:' +
          ((n % 8) / 7) * 100 +
          "% " +
          (Math.floor(n / 8) / 6) * 100 +
          '%"></b>',
      )
      .join("") +
    "</i>"
  );
}
function figure(
  o,
  x,
  y,
  walk = false,
  dir = 1,
  north = false,
  seated = false,
  attackPose = 0,
  dashing = false,
) {
  const a = $("actors"),
    b = $("crests");
  if (!a.naturalWidth && !a.width) return;
  const [sx, sy] = proportions(o);
  const mounted = !room && !seated && (o === p ? p.riding : o.ride >= 0);
  const working = o === p ? gathering : o.work;
  const sprint =
    walk &&
    !mounted &&
    !seated &&
    !room &&
    (o === p ? runAngle : o.runAngle) != null;
  let pose =
    (north ? 3 : 0) +
    (walk && !seated && !mounted
      ? [0, 1, 0, 2][
          Math.floor(
            (t + (o.beat || 0)) *
              (dashing ? 16 : sprint ? 14 : o.local ? 4.5 : 9),
          ) % 4
        ]
      : 0);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir * sx, sy);
  if (working && !seated) {
    let bend = jobSwing(working.job, working.progress);
    c.rotate(bend * (working.job >= 2 ? 0.28 : 0.12));
    c.scale(1, 1 - bend * (working.job >= 2 ? 0.23 : 0.05));
  } else if (dashing) c.rotate(0.34);
  else if (attackPose > 0) c.rotate(0.14 * Math.sin(attackPose * 14));
  else if (sprint && !north) c.rotate(0.12);
  const phase = (o.beat || 0) + (o.hair || 0) * 0.71,
    idle =
      !o.mannequin &&
      !working &&
      !mounted &&
      !walk &&
      !seated &&
      !(attackPose > 0) &&
      !dashing;
  const breath = idle && Math.sin(t * 1.9 + phase) > 0.32 ? -1 : 0;
  const hovering = [12, 16].includes(o.race) && !seated && !mounted;
  c.translate(
    0,
    seated ? 3 : hovering ? -3 - Math.round(Math.sin(t * 3) * 2) : 0,
  );
  if (o.race === 16) c.globalAlpha *= 0.77;
  if (wingRace(o.race) || o.back) featherArt(o);
  if (o === p && !seated && !room && o.scarf) {
    const colors = fabrics[(o.scarf - 1) % fabrics.length];
    for (let u = 0; u < (walk ? 16 : 10); u++) {
      let v =
        -17 +
        Math.round(
          Math.sin(t * (walk ? 9 : 3) - u * 0.42) * 1.5 +
            u * (walk ? 0.18 : 0.62),
        );
      box(-6 - u, v, 2, 5, ink);
      box(-6 - u, v + 1, 2, 3, colors[0]);
      box(-6 - u, v + 1, 2, 1, colors[1]);
    }
  }
  const tx = headCol(o) * 32,
    ty = (o.outfit * 6 + pose) * 40;
  if (mounted) {
    c.drawImage(a, tx, ty, 32, 32, -16, -33, 32, 32);
    box(-5, -2, 10, 5, ink);
    box(-4, -1, 8, 3, "#405277");
    box(0, 2, 5, 6, ink);
    box(1, 2, 3, 5, "#783b35");
    box(0, 6, 8, 3, ink);
    box(1, 6, 5, 1, "#da9058");
    box(0, 9, 7, 1, "#ffc366");
    c.translate(0, 4);
  } else if (breath) {
    // Lift shoulders just one pixel, with boots kept in their original rows.
    c.drawImage(a, tx, ty + 29, 32, 11, -16, -8, 32, 11);
    c.drawImage(a, tx, ty, 32, 30, -16, -38, 32, 30);
  } else
    c.drawImage(
      a,
      tx,
      ty,
      32,
      seated ? 32 : 40,
      -16,
      -37,
      32,
      seated ? 32 : 40,
    );
  c.translate(0, breath);
  if (o === p && p.life && ld("gear2")) {
    const fabric = fabrics[(ld("gear2") - 1) % 20];
    box(-7, -13, 14, 4, fabric[0]);
    box(-7, -13, 14, 2, fabric[1]);
    box(-3, -13, 5, 4, fabric[2]);
    box(-9, -15, 3, 5, fabric[1]);
    box(6, -15, 3, 5, fabric[1]);
  }
  if (o === p && p.life && ld("gear3")) {
    const id = ld("gear3") - 1,
      hue = fabrics[id % 10],
      j = Math.floor(id / 10);
    const x = [-9, -8, 3, -9, -10, 8, 0, 9, -7, 8][j],
      y = [-15, -17, -13, -23, -29, -26, -15, -8, -26, -30][j];
    box(x - 2, y - 2, 5, 5, ink);
    box(x - 1, y - 1, 3, 3, hue[1]);
    box(x, y - 2, 2, 2, hue[2]);
  }
  if (seated)
    for (let j of [-5, 2]) {
      box(j, -6, 5, 5, "#364061");
      box(j, -2, 5, 5, ink);
      box(j, -2, 4, 3, "#b96645");
    }
  if (!o.mannequin && !north && (t + phase) % 4.5 < 0.12)
    for (let i of [-5, 3]) {
      box(i, -22, 3, 4, ["#ffdbac", "#f5ad6d", "#c57658"][o.skin || 0]);
      box(i, -20, 3, 1, ink);
    }
  else if (idle && !north && (t + phase) % 10.7 > 9.5) {
    // A glance, without moving the body or shifting its shadow.
    for (let i of [-5, 3]) {
      box(i, -21, 1, 2, "#f8ebcb");
      box(i + 2, -21, 1, 2, ink);
    }
  }
  if (b.naturalWidth || b.width)
    for (const n of adorn(o).filter((n) => n < 44 && n !== 8 && n !== 9))
      c.drawImage(
        b,
        (n % 8) * 48,
        Math.floor(n / 8) * 48,
        48,
        48,
        -24,
        -41 + (n === 12 || n === 10 ? Math.round(Math.sin(t * 6)) : 0),
        48,
        48,
      );
  if (o === p && !o.hat && !north && walk && !mounted) {
    const col = ["#ffae46", "#ced8ed", "#ae4a39", "#3b3248"][o.hair];
    for (let k = 0; k < 5; k++)
      box(
        -10 - k,
        -28 + Math.round(Math.sin(t * 9 - k * 0.5) * 1.3) + k,
        3,
        2,
        col,
      );
  }
  if (o.race === 8 || o.race === 9) hornArt(o);
  c.restore();
}
function person(x, y, h, coat, walk = false) {
  const self = coat === "#df3e3a" || coat === "#68ffff";
  figure(
    self ? p : { ...npcLook(h), race: townRace(h) },
    x,
    y,
    walk,
    self ? face : 1,
    self && facingNorth,
    self && !!(vista || room?.sitting),
    self ? arc : 0,
    self && t < dashUntil,
  );
}
function switchDesign(i, edit) {
  if (!look || (edit && i === 0)) return;
  look.name = $("heroName").value;
  designTab = i;
  atelier(edit);
  $("options").scrollTop = 0;
}
function atelier(edit) {
  const o = look;
  function choices(title, key, list) {
    return (
      "<h3>" +
      title +
      '</h3><div class="picks size' +
      list.length +
      '">' +
      list
        .map((name, i) => {
          const lock = key === "outfit" && i >= 4 && (!edit || !ownsLook(i));
          return card(
            key === "job" ? glyph([13, 29, 4][i]) : actor({ ...o, [key]: i }),
            name,
            "chooseLook('" + key + "'," + i + "," + edit + ")",
            o[key] === i,
            lock
              ? i === 4
                ? "รถด่วน 7 ตอน"
                : i === 5
                  ? "ครัวรถไฟ 3 วัน"
                  : "ร้านผ้า"
              : "",
            lock,
          );
        })
        .join("") +
      "</div>"
    );
  }
  let nav = ["เผ่า", "หน้าตา", "ชุด", "พรสวรรค์"]
    .map((s, i) =>
      edit && (i === 0 || i === 3)
        ? ""
        : btn(s, "switchDesign(" + i + "," + edit + ")", designTab === i, -1),
    )
    .join("");
  let content =
    designTab === 0
      ? "<small>ยืนยันแล้วเปลี่ยนเผ่าไม่ได้</small>" +
        choices("เผ่า", "race", peoples) +
        raceText(o.race) +
        ["height", "shape"]
          .map(
            (key, j) =>
              "<h3>" +
              ["ส่วนสูง", "รูปร่าง"][j] +
              '</h3><div class="range">' +
              [1, 2, 0, 3, 4]
                .map((n, i) =>
                  btn(
                    (j
                      ? ["ผอม", "บาง", "กลาง", "อวบ", "ใหญ่"]
                      : ["เตี้ย", "เล็ก", "กลาง", "สูง", "สูงมาก"])[i],
                    "chooseLook('" + key + "'," + n + ",false)",
                    n === o[key],
                    -1,
                  ),
                )
                .join("") +
              "</div>",
          )
          .join("")
      : designTab === 1
        ? choices("ทรงผม", "cut", cutNames) +
          choices("สีผม", "hair", hairNames) +
          choices("สีผิว", "skin", skinNames)
        : designTab === 2
          ? choices(
              "ชุดเดินทาง",
              "outfit",
              edit ? outfits : outfits.slice(0, 4),
            ) +
            (edit
              ? btn(
                  dual("หาร้านผ้า", "Find tailor"),
                  "look=null;locateStall(2)",
                  false,
                  37,
                ) + accessoryRack(o)
              : "")
          : choices("พรสวรรค์", "job", jobs) +
            '<p class="talent">' +
            jobTips[o.job] +
            " • เริ่มด้วยมือเปล่า</p>";
  page(
    "",
    '<div class="studio"><aside>' +
      stage(o) +
      '<div class="identity"><input id="heroName" maxlength="18" aria-label="ชื่อตัวละคร" placeholder="ชื่อตัวละคร • ฮารุ" autocomplete="off"><small>' +
      peoples[o.race] +
      " · " +
      jobs[o.job] +
      '</small></div></aside><section id="options"><nav class="design">' +
      nav +
      "</nav>" +
      content +
      "</section></div><footer>" +
      btn("กลับ", edit ? "look=null;menu(1)" : "titleScreen()", false, 30) +
      (!edit && designTab < 3
        ? btn("ถัดไป", "switchDesign(" + (designTab + 1) + ",false)", true, 37)
        : btn(
            edit ? "บันทึกชุด" : "เริ่มการเดินทาง",
            "confirmLook(" + edit + ")",
            true,
            34,
          )) +
      "</footer>",
    true,
    "atelier",
  );
  $("heroName").value = o.name;
}
const adornNames = ["หมวก", "ผ้าพันคอ", "ปีก"];
function accessoryRack(o) {
  return ["hat", "scarf", "back"]
    .map(
      (k, j) =>
        "<h3>" +
        adornNames[j] +
        '</h3><div class="picks">' +
        [
          0,
          ...p.closet
            .filter((n) => Math.floor((n - 1) / 12) === j)
            .map((n) => ((n - 1) % 12) + 1),
        ]
          .map((n) =>
            card(
              actor({ ...o, [k]: n }),
              n ? "№ " + n : "ถอด",
              "chooseLook('" + k + "'," + n + ",true)",
              n === o[k],
            ),
          )
          .join("") +
        "</div>",
    )
    .join("");
}
const hotNames = [
  "ปืนกล่อมฝัน",
  "เพื่อนสัตว์",
  "แผนที่",
  "คราฟต์",
  "ตกปลา",
  "ก่อสร้าง",
  "ผังทักษะ",
  "รอหรือเรียก",
  "ขึ้นลง",
  "เร่งฝีเท้า",
  "พลังคู่หู",
  "ดมกลิ่น",
  "เครื่องมือ",
];
const slotNameFor = (v) =>
  v == null ? "ว่าง" : v <= 4 ? weapons[v] : v < 9 ? items[v] : hotNames[v - 9];
const hotIcon = (v) =>
  v == null
    ? -1
    : v <= 4
      ? 13 + v
      : v < 9
        ? v
        : [16, 28, 37, 15, 22, 32, 25, 36, 30, 30, 21, 37, 31][v - 9];
function quick(i) {
  if (editing || paused) return;
  const v = p.hot[i];
  if (v == null) return slotBar(i);
  if (v <= 4) {
    if (!p.unlocked.includes(v)) return armory();
    p.dartMode = false;
    p.weapon = v;
    beep(380);
  } else if (v >= 9) {
    return [
      () => (p.launcher ? toggleDarts() : petPage()),
      () => petPage(),
      mapPage,
      craft,
      () => (nearest()?.type === "fish" ? interact() : findNearby(3)),
      () => (room ? decorate() : buildPage()),
      () => skillBook(),
      ...[3, 4, 5, 6, 7, 1].map((n) => () => ranchCommand(n)),
    ][v - 9]();
  } else if (take([[v, 1]])) {
    p.hp = Math.min(maxhp(), p.hp + (v === 7 ? 55 : 90));
    if (v === 8) p.mp = maxmp();
    burst(p, "#aaff94");
  }
  save();
  hotbar();
}
function hotbar() {
  let key = [
    ...p.hot,
    p.weapon,
    p.inv[7],
    p.inv[8],
    p.style,
    p.cast,
    p.magicLocked,
    p.dartMode,
    p.darts,
    lang,
  ].join(".");
  if (hotState === key) return;
  hotState = key;
  $("belt").innerHTML = p.hot
    .map(
      (v, i) =>
        '<button aria-label="' +
        (i + 1) +
        " " +
        tr(slotNameFor(v)) +
        '" class="' +
        ((p.dartMode ? v === 9 : v === p.weapon) ? "gold" : "") +
        '" onclick="quick(' +
        i +
        ')">' +
        glyph(hotIcon(v)) +
        "<small>" +
        (i + 1) +
        "</small>" +
        (v === 7 || v === 8 || v === 9
          ? "<b>" + (v === 9 ? p.darts : p.inv[v]) + "</b>"
          : v == null
            ? "＋"
            : "") +
        "</button>",
    )
    .join("");
  if ($("hud").dataset) $("hud").dataset.style = p.style;
  let icon = $("hit").querySelector?.(".glyph");
  if (icon) icon.outerHTML = glyph(p.dartMode ? 16 : 13 + p.weapon);
  $("attackName").textContent = tr(
    p.dartMode ? "ฝัน · " + p.darts : weapons[p.weapon],
  );
  $("magicBtn").style.filter = p.magicLocked ? "grayscale(1)" : "";
  $("spellName").textContent = tr(
    p.magicLocked ? "ล็อก" : ["เวท", "น้ำแข็ง", "ฟื้น", "ดาวตก"][p.cast],
  );
}
function bindHot(i, v) {
  p.hot[i] = v;
  save();
  hotbar();
  slotBar(i);
}
function slotBar(i) {
  page(
    "ช่องลัด",
    '<div class="quickGrid">' +
      p.hot
        .map((v, j) =>
          btn(String(j + 1), "slotBar(" + j + ")", i === j, hotIcon(v)),
        )
        .join("") +
      "</div><h3>" +
      (i + 1) +
      " · " +
      slotNameFor(p.hot[i]) +
      '</h3><div class="tiles">' +
      [
        ...p.unlocked,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15,
        16,
        17,
        18,
        19,
        20,
        21,
        null,
      ]
        .map((v) =>
          card(
            glyph(hotIcon(v)),
            slotNameFor(v),
            "bindHot(" + i + "," + v + ")",
            v === p.hot[i],
          ),
        )
        .join("") +
      "</div>" +
      btn("กลับ", "menu()"),
  );
}
function setupPad() {
  page(
    "การควบคุม",
    btn("ช่องลัด", "slotBar(0)", true, 18) +
      btn("ลากย้ายและปรับขนาด", "editButtons()", false, 37) +
      "<h3>โจมตี</h3>" +
      ["เล็งและชาร์จ", "กดค้างโจมตีซ้ำ"]
        .map((v, i) => btn(v, "p.mode=" + i + ";setupPad()", p.mode === i))
        .join("") +
      "<h3>รูปแบบปุ่ม</h3>" +
      ["คลาสสิก", "เหลี่ยม", "โปร่งใส"]
        .map((v, i) =>
          btn(v, "p.style=" + i + ";hotbar();setupPad()", p.style === i),
        )
        .join(""),
  );
}
function beltLayout() {
  const bar = $("belt"),
    root = $("hud"),
    v = positions.belt || {},
    w = root.clientWidth,
    h = root.clientHeight;
  if (!w || !h) return;
  const tall = w < h,
    cols = w >= 680 ? 10 : 5,
    rows = 10 / cols;
  const side = tall ? 0 : Math.min(148, Math.max(102, h * 0.4)),
    size = Math.min(
      Math.floor((w - 2 * side - 12) / cols),
      tall
        ? Math.max(24, Math.floor((h - Math.min(100, w * 0.24) - 210) / rows))
        : Infinity,
      Math.round(46 * (v.scale || 1)),
    ),
    len = size * cols,
    high = size * rows;
  const y =
    (h - high - 5) * (v.y ?? (tall ? 1 - 147 / Math.max(1, h - high - 5) : 1));
  Object.assign(bar.style, {
    display: "grid",
    gridTemplateColumns: "repeat(" + cols + ",1fr)",
    gridTemplateRows: "repeat(" + rows + ",1fr)",
    width: len + "px",
    height: high + "px",
    left: (w - len) * (v.x ?? 0.5) + "px",
    top: Math.max(0, y) + "px",
    bottom: "auto",
    transform: "none",
  });
  $("hint").style.bottom = h - y + 5 + "px";
}
function initControls() {
  if (!document.addEventListener) return;
  const pts = new Map();
  let gap = 0,
    initial = 1;
  const distance = () => {
    const [u, v] = pts.values();
    return Math.hypot(u.clientX - v.clientX, u.clientY - v.clientY);
  };
  document.addEventListener("pointerdown", (e) => {
    if (
      !playing ||
      paused ||
      editing ||
      pts.size === 2 ||
      e.target.closest?.("button,#stick,#panel,#belt,input")
    )
      return;
    pts.set(e.pointerId, e);
    if (pts.size === 2) {
      gap = distance();
      initial = zoom;
    }
  });
  document.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId) || paused) return;
    pts.set(e.pointerId, e);
    if (pts.size === 2 && gap > 8) {
      let next = clamp(
        Math.round(((initial * distance()) / gap) * 100) / 100,
        0.67,
        1.55,
      );
      if (next !== zoom) {
        zoom = next;
        resize();
      }
    }
  });
  const release = (e) => {
    if (pts.size === 2 && pts.has(e.pointerId)) {
      try {
        localStorage.setItem(
          "af.video",
          JSON.stringify({ quality, zoom, softFlash }),
        );
      } catch {}
    }
    pts.delete(e.pointerId);
  };
  for (const evt of ["pointerup", "pointercancel"])
    document.addEventListener(evt, release);
  window.addEventListener("blur", () => pts.clear());
}
