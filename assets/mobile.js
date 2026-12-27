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
];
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
  const icons = {
    hit: "M3 21L9 15M4 12L12 20M8 14L18 3L22 2L21 7L10 17",
    use: "M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z",
    rollBtn: "M3 5L10 12L3 19M12 5L19 12L12 19",
    magicBtn: "M14 2L4 14H11L9 22L20 9H13Z",
    bagBtn: "M5 8H19L21 21H3ZM8 8V4H16V8M7 14H17V18H7Z",
    questBtn: "M5 3H19V21L12 17L5 21ZM9 8H15M9 12H13",
  };
  for (let id of pads) {
    let el = $(id);
    if (icons[id])
      el.insertAdjacentHTML(
        "afterbegin",
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="' +
          icons[id] +
          '"/></svg>',
      );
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
  if (film) return stopFilm();
  if (editing) return endEdit();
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
        shift(id % 96) + shift(Math.floor(id / 96)) * N,
        v,
      ]),
    );
  s.version = 2;
  return s;
}
const cells = [],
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
function radar(full = false) {
  if (!full && t - lastMini < 0.16) return;
  if (!full) lastMini = t;
  let canvas = $(full ? "atlas" : "mini"),
    m = canvas.getContext("2d"),
    size = full ? N : 33,
    u = full ? 1 : 3,
    x0 = full ? 0 : Math.floor(p.x) - 16,
    y0 = full ? 0 : Math.floor(p.y) - 16;
  if (room && !full) {
    m.fillStyle = "#453142";
    m.fillRect(0, 0, 99, 99);
    for (let a of furniture().concat({ ...room, color: "#fff" })) {
      m.fillStyle = a.color || "#ffbf61";
      m.fillRect(4 + (88 * a.x) / room.w, 5 + (86 * a.y) / room.h, 6, 6);
    }
    return;
  }
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      let x = x0 + i,
        y = y0 + j;
      if (x < 0 || x >= N || y < 0 || y >= N) {
        m.fillStyle = "#112839";
      } else {
        let id = y * N + x,
          k = tiles[id];
        m.fillStyle =
          k === "water"
            ? "#286491"
            : k === "path"
              ? "#facb88"
              : palettes[zone(x, y)][cells[id]?.type === "resource" ? 0 : 1];
      }
      m.fillRect(i * u, j * u, u, u);
    }
  function dot(o, color, r = 2) {
    let x = Math.floor(o.x - x0) * u,
      y = Math.floor(o.y - y0) * u;
    m.fillStyle = "#13213b";
    m.fillRect(x - r - 1, y - r - 1, 2 * r + 3, 2 * r + 3);
    m.fillStyle = color;
    m.fillRect(x - r, y - r, 2 * r + 1, 2 * r + 1);
  }
  if (full) {
    for (let i = 0; i < 16; i++)
      dot(center(i), p.vis.includes(i) ? "#fff1ba" : "#8d8f9c", 4);
    for (let a of camps) dot(a, "#ffad53", 1);
  } else {
    for (let a of localObjects(17).concat(built()))
      if (active(a) && a.type !== "resource" && a.type !== "farm")
        dot(
          a,
          {
            house: "#ff8156",
            npc: "#ffe553",
            shop: "#f5abff",
            portal: "#56ffff",
            chest: "#ffb342",
          }[a.type] || "#dddab3",
          1,
        );
    for (let a of units) if (alive(a)) dot(a, "#ff354b", a.j ? 1 : 2);
  }
  if (p.pin) dot(p.pin, "#ff50eb", 3);
  dot(p, "white", 3);
}
function pinMap(e) {
  let b = e.target.getBoundingClientRect();
  p.pin = {
    x: Math.floor(((e.clientX - b.left) * N) / b.width),
    y: Math.floor(((e.clientY - b.top) * N) / b.height),
  };
  resume();
}
function direction() {
  if (!p.pin) return mission();
  let a = p.pin.x - p.x,
    b = p.pin.y - p.y;
  return (
    "⚑ " +
    "→↘↓↙←↖↑↗"[(Math.round((Math.atan2(b, a) * 4) / Math.PI) + 8) % 8] +
    " " +
    Math.round(Math.hypot(a, b)) +
    " ช่อง"
  );
}
function enterHome() {
  let w = 13 + p.house * 2,
    h = 9 + p.house;
  room = { w, h, x: w / 2, y: h - 1.7 };
  shots = [];
  resume();
  note("ช่างไม้รออยู่ด้านขวาบน • ประตูอยู่ด้านล่าง");
}
function furniture() {
  let { w, h } = room;
  return [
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
  let a = roomTarget()?.type;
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
    items
      .map(
        (v, i) =>
          v +
          " " +
          p.inv[i] +
          " / " +
          p.chest[i] +
          btn("ฝาก", "transfer(" + i + ",1)") +
          btn("ถอน", "transfer(" + i + ",-1)") +
          "<br>",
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
function interior() {
  let { w, h } = room;
  cx = Math.round(room.x * T - W / 2);
  cy = Math.round(room.y * T - H / 2);
  box(0, 0, W, H, "#12182a");
  box(X(0) - 7, Y(0) - 50, w * T + 14, h * T + 58, "#482c38");
  for (let i = 0; i < w; i++) {
    let x = X(i);
    box(x, Y(0) - 43, 30, 44, "#995541");
    box(x, Y(0) - 40, 28, 37, "#c38756");
    if (i % 4 === 2) {
      box(x, Y(0) - 38, 28, 30, ink);
      box(x + 3, Y(0) - 35, 22, 23, "#8edcda");
      box(x + 12, Y(0) - 36, 3, 27, "#74443d");
      box(x, Y(0) - 24, 28, 3, "#74443d");
      glow(x + 12, Y(0), 52, "#ffdf8380");
    }
    for (let j = 0; j < h * 2; j++) {
      let y = Y(j / 2);
      box(x, y, 31, 15, rand(i, j) > 0.5 ? "#b86f49" : "#c17d50");
      box(x, y, 31, 1, "#edac69");
      box(x + 6, y + 7, 14, 1, "#ad6943");
      box(x + 2, y + 3, 1, 2, "#794337");
    }
  }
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
  person(X(room.x), Y(room.y), p.hair, "#df3e3a", walking);
}
function playFilm(first = false) {
  resetInput();
  film = { at: t, first };
  paused = true;
  $("hud").hidden = $("shade").hidden = true;
  $("skip").hidden = $("subtitle").hidden = false;
}
function stopFilm() {
  let first = film?.first;
  film = null;
  $("skip").hidden = $("subtitle").hidden = true;
  resume();
  if (first) prologue();
}
function cinema() {
  let u = t - film.at,
    x = Math.floor(W / 2),
    y = Math.floor(H * 0.62);
  if (u >= 13) return stopFilm();
  let line = "";
  if (u < 5.2) {
    line = u < 3 ? "คืนนั้น ฉันแค่กำลังเดินกลับบ้าน…" : "เสียงแตรดังขึ้น รถคันนั้นพุ่งตรงมาชนฉัน";
    box(0, 0, W, H, "#18233e");
    for (let i = 0; i < W; i += 39) {
      let b = H * 0.1 + rand(i, 2) * H * 0.22;
      box(i, b, 37, H * 0.5, "#293854");
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 5; k++)
          box(
            i + 4 + j * 10,
            b + k * 13 + 6,
            5,
            7,
            rand(i + j, k) > 0.6 ? "#fbb878" : "#435271",
          );
    }
    box(0, y - 32, W, H, "#273043");
    for (let j = -3; j <= 3; j++) box(x - 24, y + j * 10, 48, 5, "#647086");
    for (let j = 0; j < W; j += 47) box(j, y, 23, 2, "#f6bb62");
    for (let a of [x - 90, x + 90]) {
      box(a, y - 105, 3, 72, ink);
      box(a - 6, y - 107, 15, 7, "#fffaba");
      glow(a, y - 97, 57, "#ffc17180");
      box(a - 4, y - 21, 11, 61, "#fac77933");
    }
    person(x, y - 30 + u * 8, p.hair, "#da5241", true);
    let a = x - (5.1 - u) * W * 0.52;
    box(a - 97, y - 19, 96, 25, "#d65a52");
    box(a - 76, y - 34, 51, 17, "#a4404a");
    box(a - 71, y - 31, 41, 13, "#76a4bd");
    for (let v of [a - 78, a - 18]) {
      oval(v, y + 5, 9, 9, ink);
      oval(v, y + 5, 4, 4, "#94a9ba");
    }
    box(a - 6, y - 15, 8, 7, "#fff5b8");
    glow(a + 19, y - 12, 60, "#fff59ccc");
    for (let i = 0; i < 92; i++)
      box((i * 79) % W, (i * 47 + t * 160) % H, 1, 6, "#a6cef87a");
    if (u > 4.88 && !film.horn) {
      film.horn = true;
      beep(190, 0.38);
    }
  } else if (u < 9.2) {
    line = "แล้วเสียงระฆังจากที่ไกลแสนไกล ก็เรียกชื่อฉัน";
    box(0, 0, W, H, "#151331");
    for (let i = 0; i < 88; i++) {
      let r = (i * 19 + u * 54) % W;
      box(x + r * Math.sin(i), H / 2 + r * Math.cos(i), 2, 2, "#b5ffef");
    }
    glow(x, H / 2, 104, "#8fe1ff96");
    for (let i = 0; i < 4; i++)
      ring(x, H / 2, (u * 37 + i * 25) % 100, "#aa96df");
    person(x, H / 2 + 16 + Math.sin(t * 3) * 7, p.hair, "#e5735d");
    if (!film.bell) {
      beep(820, 1);
      film.bell = true;
    }
  } else {
    draw();
    line = "“ตื่นสิ… ที่นี่คือธารมรกต ฉันชื่อมะลิ”";
  }
  if (u > 5.06 && u < 6.2)
    box(0, 0, W, H, "rgba(255,247,222," + clamp((6.2 - u) / 1.02, 0, 1) + ")");
  $("subtitle").textContent = line;
}
