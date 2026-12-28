"use strict";
let editing = false,
  selected = "hit",
  positions = {},
  layoutKey = "",
  room = null,
  film = null,
  lastMini = -1;
const pads = [
  "stick",
  "hit",
  "use",
  "magicBtn",
  "rollBtn",
  "radar",
  "bagBtn",
  "questBtn",
  "orderBtn",
  "runBtn",
];
// Android supplies physical pixels even when the WebView reports zero CSS insets.
function setSafeArea(left, top, right, bottom) {
  const scale = window.devicePixelRatio || 1;
  [left, top, right, bottom].forEach((px, i) => {
    document.documentElement.style.setProperty(
      "--device-" + "ltrb"[i],
      Math.ceil(px / scale) + "px",
    );
  });
}
function layout(w, h) {
  let d = clamp(Math.min(w / 5.8, h / 5.4), 44, 62),
    l = Math.min(116, w * 0.33, h * 0.37),
    m = Math.min(100, w * 0.24, h * 0.28),
    s = 46;
  return [
    [0, h - l, l],
    [w - d * 1.14, h - d * 1.14, d * 1.14],
    [w - 2.25 * d, h - d, d],
    [w - 2.25 * d, h - 2.13 * d, d],
    [w - d, h - 2.25 * d, d],
    [w - m, 0, m],
    ...[1, 2].map((i) =>
      w < 510 ? [w - 51 * i, m + 6, s] : [w - m - 52 * i, 0, s],
    ),
    w < 510 ? [w - 153, m + 6, s] : [w - m - 156, 0, s],
    w < h
      ? [w - 2.25 * d - s - 7, h - 2.13 * d, s]
      : w < 510 && h < 350
        ? [7, h - l - s - 7, s]
        : [w - d / 2 - s / 2, h - 2.25 * d - s - 7, s],
  ];
}
function arrange() {
  let root = $("hud"),
    w = root.clientWidth,
    h = root.clientHeight;
  if (!w || !h) return;
  let k = "controls2." + (w > h ? "wide" : "tall");
  if (k !== layoutKey) {
    layoutKey = k;
    try {
      positions = JSON.parse(localStorage.getItem(k)) || {};
    } catch {
      positions = {};
    }
  }
  beltLayout();
  layout(w, h).forEach(([x, y, size], i) => {
    let id = pads[i],
      v = positions[id],
      d = Math.min(w, h - 4, Math.round(size * (v?.scale || 1)));
    d = Math.max(44, d);
    let left = clamp(v?.x != null ? v.x * (w - d) : x, 0, w - d),
      top = clamp(v?.y != null ? v.y * (h - d - 4) : y, 0, h - d - 4);
    Object.assign($(id).style, {
      left: left + "px",
      top: top + "px",
      width: d + "px",
      height: d + "px",
    });
  });
}
function editButtons() {
  resetInput();
  paused = editing = true;
  $("shade").hidden = true;
  $("editor").hidden = false;
  $("hud").className = "editing";
  arrange();
  selectBtn("hit");
}
function selectBtn(id) {
  $(selected).classList.remove("selected");
  selected = id;
  $(id).classList.add("selected");
}
function scaleBtn(n) {
  let v = (positions[selected] ??= {});
  v.scale = clamp((v.scale || 1) + n * 0.1, 0.8, 1.45);
  arrange();
}
function defaults() {
  positions = {};
  arrange();
}
function endEdit() {
  try {
    localStorage.setItem(layoutKey, JSON.stringify(positions));
  } catch {
    note("บันทึกปุ่มไม่ได้");
  }
  editing = false;
  $("hud").className = "";
  $(selected).classList.remove("selected");
  $("editor").hidden = true;
  resume();
}
function mobile() {
  if (!document.querySelector) return;
  dragBelt();
  const icons = {
    hit: 17,
    use: 25,
    rollBtn: 30,
    magicBtn: 29,
    bagBtn: 18,
    questBtn: 19,
    orderBtn: 28,
  };
  for (let id of pads) {
    let el = $(id);
    if (icons[id]) el.insertAdjacentHTML("afterbegin", glyph(icons[id]));
    let drag;
    el.addEventListener(
      "click",
      (e) => {
        if (editing) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true,
    );
    el.addEventListener(
      "pointerdown",
      (e) => {
        if (!editing) return;
        e.stopImmediatePropagation();
        selectBtn(id);
        drag = [e.clientX - el.offsetLeft, e.clientY - el.offsetTop];
        el.setPointerCapture(e.pointerId);
      },
      true,
    );
    el.addEventListener(
      "pointermove",
      (e) => {
        if (!editing || !drag) return;
        e.stopImmediatePropagation();
        let v = (positions[id] ??= {});
        v.x = clamp(
          (e.clientX - drag[0]) / ($("hud").clientWidth - el.offsetWidth),
          0,
          1,
        );
        v.y = clamp(
          (e.clientY - drag[1]) / ($("hud").clientHeight - el.offsetHeight - 4),
          0,
          1,
        );
        arrange();
      },
      true,
    );
    el.addEventListener("lostpointercapture", () => (drag = null));
  }
  new ResizeObserver(arrange).observe($("hud"));
}
function gameBack() {
  if (voyage) return endFlight();
  if (vista) return endView();
  if (!playing && !look) return titleScreen();
  if (film) return stopFilm();
  if (editing) return endEdit();
  if (look) {
    look = null;
    return playing ? menu(1) : titleScreen();
  }
  if (playing) paused ? resume() : menu();
}
function migrate(s) {
  if (!s || s.version) return s;
  const shift = (x) => x + 36 + 72 * Math.floor(x / 24);
  s.x = shift(s.x);
  s.y = shift(s.y);
  for (let k of ["build", "loot", "crops"])
    s[k] = Object.fromEntries(
      Object.entries(s[k]).map(([id, v]) => [
        shift(id % 96) + shift(Math.floor(id / 96)) * 384,
        v,
      ]),
    );
  s.version = 2;
  return s;
}
const cells = {},
  camps = [];
function localObjects(radius) {
  let a = [];
  for (
    let y = Math.max(0, Math.floor(p.y - radius));
    y <= Math.min(N - 1, p.y + radius);
    y++
  )
    for (
      let x = Math.max(0, Math.floor(p.x - radius));
      x <= Math.min(N - 1, p.x + radius);
      x++
    ) {
      let o = cells[y * N + x];
      if (o) a.push(o);
    }
  return a;
}
function roomRadar(m) {
  m.fillStyle = "#453142";
  m.fillRect(0, 0, 99, 99);
  for (let a of furniture().concat({ ...room, color: "#fff" })) {
    m.fillStyle = a.color || "#ffbf61";
    m.fillRect(4 + (88 * a.x) / room.w, 5 + (86 * a.y) / room.h, 6, 6);
  }
}
function direction() {
  if (p.pin && dist(p, p.pin) < 1.1) p.pin = null;
  if (!p.pin) return mission();
  let a = p.pin.x - p.x,
    b = p.pin.y - p.y;
  return (
    "⚑ " +
    (trackPoint === p.pin ? trackName + " " : "") +
    "→↘↓↙←↖↑↗"[(Math.round((Math.atan2(b, a) * 4) / Math.PI) + 8) % 8] +
    " " +
    Math.round(Math.hypot(a, b)) +
    (lang === "th" ? " ช่อง" : " tiles")
  );
}
function enterHome(o) {
  let key = o?.id ?? room?.key ?? Math.floor(p.y) * N + Math.floor(p.x);
  let w = 13 + p.house * 2,
    h = 9 + p.house;
  room = { key, level: 0, w, h, x: w / 2, y: h - 1.7 };
  shots = [];
  resume();
  note("ช่างไม้รออยู่ด้านขวาบน • ประตูอยู่ด้านล่าง");
}
function furniture() {
  if (room.site) return roomProps();
  if (room.level) return homeProps();
  let { w, h } = room;
  return [
    ...homeProps(),
    { x: w / 2, y: h - 0.6, type: "ออกบ้าน" },
    { x: 2, y: 2, type: "นอน" },
    { x: w - 2, y: 2, type: "จ้างช่าง" },
    { x: 2, y: h - 2, type: "คราฟต์" },
    { x: w - 2, y: h - 2, type: "เก็บของ" },
    { x: w / 2, y: 1.5, type: "เตาผิง" },
    ...(p.house ? [{ x: w / 2 + 3, y: 2, type: "ทำอาหาร" }] : []),
  ];
}
function roomTarget() {
  return furniture()
    .sort((a, b) => dist(room, a) - dist(room, b))
    .find((a) => dist(room, a) < 1.8);
}
function indoorAction() {
  if (room.sitting) return getUp();
  const target = roomTarget();
  if (room.site) return venueAction(target);
  if (target?.k) return homeAction(target);
  let a = target?.type;
  switch (a) {
    case "ออกบ้าน":
      room = null;
      blink = 2;
      return resume();
    case "นอน":
      return home();
    case "คราฟต์":
      return craft();
    case "เตาผิง":
      p.mp = maxmp();
      return note("ฟื้นมานาแล้ว");
    case "ทำอาหาร":
      if (take([[4, 1]])) {
        p.inv[8]++;
        note("ข้าวห่อ +1");
      }
      return;
    case "จ้างช่าง":
      return carpenter();
    case "เก็บของ":
      return storagePage();
    default:
      return note("เดินเข้าใกล้เฟอร์นิเจอร์หรือช่างไม้");
  }
}
function storagePage() {
  p.chest ??= items.map(() => 0);
  page(
    "หีบในบ้าน",
    "<small>ในกระเป๋า / ในหีบ</small>" +
      items
        .map(
          (v, i) =>
            `<div class="trade">${glyph(i)}<span>${v}<br>${p.inv[i]} / ${p.chest[i]}</span>${btn("ฝาก", "transfer(" + i + ",1)", false, -1)}${btn("ถอน", "transfer(" + i + ",-1)", false, -1)}</div>`,
        )
        .join(""),
  );
}
function transfer(i, n) {
  if ((n === 1 ? p.inv : p.chest)[i]) {
    p.inv[i] -= n;
    p.chest[i] += n;
    save();
    storagePage();
  }
}
function carpenter(hire = false) {
  let n = p.house + 1,
    cost = n * 35,
    wood = 4 + n * 2,
    ore = n + 1;
  if (n > 8) return note("บ้านขยายเต็มที่แล้ว");
  if (hire && room) {
    if (p.gold < cost) return note("เหรียญไม่พอ");
    if (
      !take([
        [0, wood],
        [1, ore],
      ])
    )
      return;
    p.gold -= cost;
    p.house++;
    enterHome();
    return note("ต่อเติมบ้านสำเร็จ • ระดับ " + p.house);
  }
  page(
    "ช่างไม้ • ลุงสน",
    "<p>ขยายบ้านเป็น " +
      (13 + n * 2) +
      " × " +
      (9 + n) +
      " ช่อง เพิ่มรายได้วันละ 8 เหรียญ" +
      (n === 1 ? " และติดตั้งครัว" : "") +
      "</p><p>ไม้ " +
      p.inv[0] +
      "/" +
      wood +
      " • แร่ " +
      p.inv[1] +
      "/" +
      ore +
      " • เหรียญ " +
      p.gold +
      "/" +
      cost +
      "</p>" +
      btn("จ้างต่อเติมทันที", "carpenter(true)", true),
  );
}
// Extend the scene beyond the walls on wide screens. A shaded garden keeps
// the room boundary legible even when the camera is right beside the exit.
function courtyard() {
  const { w, h } = room,
    i = z(),
    [leaf, grass, tip] = palettes[i],
    dark = p.time < 7 || p.time >= 18;
  box(0, 0, W, H, grass);
  const left = Math.floor(cx / T),
    top = Math.floor(cy / T);
  for (let y = top; y < (cy + H) / T; y++) {
    for (let x = left; x < (cx + W) / T; x++) {
      if (x >= 0 && x < w && y >= -1 && y < h) continue;
      const a = X(x),
        b = Y(y),
        r = rand(x, y, i),
        path = y >= h && Math.abs(x + 0.5 - w / 2) < 1,
        curb = x >= -1 && x <= w && y >= -3 && y <= h;
      if (curb || path) {
        box(a, b, T, T, "#58465a");
        for (let j = 0; j < 4; j++) {
          const u = a + (j % 2) * 16,
            v = b + (j >> 1) * 16;
          box(
            u,
            v,
            15,
            15,
            path ? "#dcab74" : rand(x, y, j) > 0.5 ? "#a18b81" : "#908080",
          );
          box(u, v, 15, 2, "#ffe8b07f");
          box(u + 3, v + 5, 6, 1, "#69474551");
        }
      } else if (r > 0.63 || x === -2 || x === w + 1 || y === -4) {
        box(a + 1, b + 8, 30, 21, "#264153");
        for (let j = 0; j < 4; j++) {
          const u = a + j * 7 + 2,
            v = b + 2 + Math.floor(6 * rand(x, y, j));
          box(u, v, 7, 26 - v + b, leaf);
          box(u, v, 7, 3, tip);
          box(u + 1, v + 3, 4, 7, grass);
          if (quality && rand(j, x, y) > 0.62)
            box(u + 2, v + 12, 4, 4, "#ffb494");
        }
      } else {
        box(a + 4, b + 9, 7, 2, leaf);
        box(a + 18, b + 19, 4, 2, tip);
        box(a + 23, b + 11, 3, 2, leaf);
      }
    }
  }
  box(0, 0, W, H, dark ? "#101632bf" : "#16244484");
  box(X(0) - 14, Y(0) - 65, w * T + 28, h * T + 84, "#17102a69");
  for (const side of [-1, 1]) {
    const x = X(w / 2) + side * 42,
      y = Y(h) + 34;
    box(x - 4, y - 13, 8, 16, ink);
    box(x - 6, y - 22, 12, 13, ink);
    box(x - 4, y - 20, 8, 9, "#ffc06c");
    box(x - 2, y - 19, 4, 7, "#ffeeca");
    box(x - 8, y - 23, 16, 3, "#634453");
    if (quality) glow(x, y - 16, 26, dark ? "#ffaa5999" : "#ffd0724a");
  }
}
function interior() {
  if (room.site) return renderSite();
  let scheme = planFor();
  let { w, h } = room;
  cx = Math.round(room.x * T - W / 2);
  cy = Math.round(room.y * T - H / 2);
  courtyard();
  box(X(0) - 7, Y(0) - 50, w * T + 14, h * T + 58, "#482c38");
  for (let i = 0; i < w; i++) {
    let x = X(i);
    box(x, Y(0) - 43, 30, 44, "#995541");
    box(x, Y(0) - 40, 28, 37, "#c38756");
    if (i % 4 === 2) {
      box(x, Y(0) - 38, 28, 30, ink);
      box(x + 3, Y(0) - 35, 22, 23, skyFrame.window);
      box(x + 12, Y(0) - 36, 3, 27, "#74443d");
      box(x, Y(0) - 24, 28, 3, "#74443d");
      if (quality) glow(x + 12, Y(0), 45, skyFrame.window + "55");
    }
    for (let j = 0; j < h * 2; j++) {
      let y = Y(j / 2);
      box(x, y, 31, 15, finishes[scheme.theme]);
      box(x, y, 31, 1, timbers[scheme.theme]);
      box(x + 6, y + 7, 14, 1, "#ad6943");
      box(x + 2, y + 3, 1, 2, "#794337");
    }
  }
  windowBeams(w);
  for (let j = 0; j < 4; j++)
    box(
      X(w / 2) - 80 + j * 4,
      Y(h / 2) - 43 + j * 4,
      160 - j * 8,
      86 - j * 8,
      ["#713842", "#efc77c", "#ad4851", "#8e3749"][j],
    );
  for (let j = -3; j <= 3; j++)
    for (let k = -7; k <= 7; k++)
      box(
        X(w / 2) + j * 18 - Math.abs(k),
        Y(h / 2) + k,
        Math.abs(k) * 2 + 1,
        1,
        "#e99568",
      );
  for (let u of [X(0.65), X(w - 0.65)]) {
    for (let v of [Y(3.2), Y(h - 2.6)]) {
      oval(u, v, 12, 4, "#703737");
      box(u - 7, v - 12, 14, 12, "#95443c");
      box(u - 9, v - 13, 18, 4, "#ef9062");
      for (let q = -2; q < 3; q++) {
        let b = v - 28 + Math.abs(q) * 4;
        box(u + q * 4 - 2, b, 5, 8, "#345845");
        box(u + q * 4 - 1, b, 3, 5, "#89bc5e");
        box(u + q * 3, b + 5, 2, v - b - 17, "#55814a");
      }
    }
  }
  for (let u of [X(3.6), X(w - 3.6)]) {
    let v = Y(1);
    box(u - 17, v - 33, 34, 44, ink);
    for (let j = 0; j < 3; j++) {
      box(u - 15, v + j * 13 - 31, 30, 12, "#72413b");
      for (let k = 0; k < 6; k++) {
        let a = u - 14 + k * 5,
          b = v + j * 13 - 21;
        box(
          a,
          b - 8,
          4,
          9,
          ["#d35744", "#739f88", "#eab765", "#876095"][(k + j) % 4],
        );
        box(a, b - 6, 4, 1, "#ffdb9f");
      }
      box(u - 16, v + j * 13 - 20, 32, 2, "#e99954");
    }
  }
  for (let o of furniture()) {
    if (o.k) {
      decorArt(o);
      continue;
    }
    let x = X(o.x),
      y = Y(o.y);
    if (o.type === "จ้างช่าง") {
      person(x, y, 3, "#5ac7b5");
      box(x - 14, y - 27, 28, 4, "#ffc15f");
      box(x - 9, y - 34, 18, 8, "#df9342");
      continue;
    }
    if (o.type === "เก็บของ") {
      renderObject({ ...o, type: "chest" });
      continue;
    }
    if (o.type === "ออกบ้าน") {
      box(x - 24, y, 48, 20, "#e0ae63");
      for (let i = 0; i < 8; i++) box(x - 8 + i, y + 4 + i, 16 - 2 * i, 1, ink);
      continue;
    }
    box(x - 21, y - 25, 42, 38, ink);
    box(x - 19, y - 23, 38, 30, "#96553e");
    box(x - 20, y - 23, 40, 17, "#e1aa68");
    if (o.type === "นอน") {
      box(x - 18, y - 24, 36, 48, "#eee1af");
      box(x - 14, y - 21, 28, 11, "#fff5da");
      box(x - 18, y - 6, 36, 28, "#4686a5");
      box(x - 18, y - 2, 36, 3, "#8fd8cd");
    } else if (o.type === "เตาผิง") {
      box(x - 15, y - 20, 30, 27, ink);
      for (let j = -3; j < 4; j++)
        box(
          x + j * 4,
          y - 7 + Math.sin(t * 6 + j) * 5,
          4,
          12,
          j % 2 ? "#ff762a" : "#ffde69",
        );
      glow(x, y, 70, "#ff972e88");
    } else {
      oval(x, y - 18, 11, 6, ink);
      box(x - 5, y - 20, 10, 4, o.type === "ทำอาหาร" ? "#e6774b" : "#adced6");
    }
  }
  homeDetails();
  person(X(room.x), Y(room.y), p.hair, "#df3e3a", walking);
}
