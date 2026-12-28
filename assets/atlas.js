// Exploration is saved as 30-bit rows of four-tile squares. A zone visit alone never unlocks travel.
let chart,
  lastScan = "",
  voyage = null,
  vista = null,
  embers = [];
function initExpedition(s) {
  s.gates ??= [5];
  s.camps ??= [];
  if (!s.chart) {
    s.chart = {};
    for (const i of s.gates) {
      const a = center(i);
      reveal(a.x, a.y, 9, s);
    }
    for (const id of s.camps)
      reveal((id % N) + 0.5, Math.floor(id / N) + 0.5, 5, s);
  }
  s.views ??= [];
  s.pets ??= s.pet ? [{ kind: 3, name: "จิ้งจอก", bond: 1 }] : [];
  s.buddy ??= s.pets.length ? 0 : -1;
  s.darts ??= 0;
  s.tales ??= [];
}
function resetJourney() {
  lastScan = "";
  nearCache = null;
  embers = [];
  vista = voyage = null;
  $("returnView").hidden = true;
  $("journeyLabel").hidden = true;
}
function discovered(x, y) {
  if (!(x >= 0 && x < N && y >= 0 && y < N)) return false;
  return !!(
    p.chart[(y >> 2) * 8 + Math.floor(x / 120)] &
    (1 << ((x >> 2) % 30))
  );
}
function reveal(x, y, r, hero = p) {
  for (let v = Math.max(0, (y - r) >> 2); v <= Math.min(239, (y + r) >> 2); v++)
    for (
      let u = Math.max(0, (x - r) >> 2);
      u <= Math.min(239, (x + r) >> 2);
      u++
    ) {
      if ((u * 4 + 2 - x) ** 2 + (v * 4 + 2 - y) ** 2 <= (r + 1) ** 2)
        hero.chart[v * 8 + Math.floor(u / 30)] |= 1 << (u % 30);
    }
}
function discover() {
  let i = z(),
    id = (p.y >> 1) * 480 + (p.x >> 1);
  if (id !== lastScan) {
    reveal(p.x, p.y, learn(30) ? 14 : 9);
    lastScan = id;
  }
  if (!p.gates.includes(i) && dist(p, center(i)) <= 4) {
    p.gates.push(i);
    beep(990);
    note("ปลดเส้นทาง • " + zones[i]);
    save();
  }
}
function guideTo(i) {
  p.pin = center(i);
  resume();
  note("ตามลูกศรไปยังใจกลาง" + zones[i] + " เพื่อเปิดวาร์ป");
}
function travel(i) {
  if (!p.gates.includes(i)) return guideTo(i);
  takeFlight(center(i), zones[i]);
}
function respawn() {
  Object.assign(p, center(p.gates.includes(z()) ? z() : 5));
  blink = 2;
  shots = [];
  resume();
}
function takeFlight(o, name) {
  if (duelZone) return note(dual("ยังอยู่ในเขตต่อสู้", "Finish combat first"));
  if (!o) return;
  if (room?.order && !room.order.paid) return exitBuilding();
  room = null;
  resetInput();
  paused = true;
  fishStart = 0;
  voyage = { at: t, x: o.x, y: o.y, name };
  $("shade").hidden = $("hud").hidden = true;
  $("journeyLabel").textContent =
    ["กระเรียนอรุณ", "ผีเสื้อจันทรา", "ใบไม้แห่งลม"][p.job] + "　✦　" + name;
  $("journeyLabel").hidden = false;
  $("returnView").hidden = false;
  $("returnView").textContent = "ข้าม ▸";
  translatePanel($("journeyLabel"));
  translatePanel($("returnView"));
  beep(680, 0.24);
}
function endFlight() {
  if (!voyage) return;
  const { x, y, name } = voyage;
  voyage = null;
  arrive(x, y, name);
}
function arrive(x, y, name) {
  p.x = x;
  p.y = y;
  shots = [];
  blink = 2;
  encounter = null;
  nearCache = null;
  scenery = null;
  for (let i = units.length - 1; i >= 0; i--)
    if (units[i].bandit) units.splice(i, 1);
  $("journeyLabel").hidden = $("returnView").hidden = true;
  visitZone();
  discover();
  resume();
  burst(p, "#fff1aa");
  beep(950);
  note(dual("ถึง", "Arrived at ") + tr(name));
}
function mapPage() {
  chart = { x: p.x, y: p.y, span: 26, filter: 0, mark: null };
  page(
    "สมุดแผนที่ · " + p.gates.length + "/36 หมู่บ้าน",
    '<div class="survey"><section><canvas width="528" height="528" id="atlas" aria-label="ลากเลื่อน ใช้สองนิ้วซูม แตะเพื่อสำรวจ"></canvas><div class="mapTools">' +
      btn("−", "zoomMap(1.7)", false, -1) +
      btn("＋", "zoomMap(1/1.7)", false, -1) +
      btn("ตัวฉัน", "focusMap()", false, 37) +
      btn("ทั้งโลก", "focusMap(true)", false, -1) +
      '</div><small>ลากเลื่อน · ใช้สองนิ้วซูม · แตะจุดเพื่อดูข้อมูล</small></section><section><div id="layers"></div><div id="surveyInfo"></div></section></div>' +
      (p.pin ? btn("ล้างหมุด", "p.pin=null;resume()") : "") +
      btn("รายชื่อค่าย", "campList()", false, 23) +
      '<h3>หมู่บ้านที่เดินถึงแล้ว</h3><div class="tiles">' +
      p.gates
        .map((i) =>
          card(
            glyph(40 + (i % 25)),
            zones[i],
            "travel(" + i + ")",
            i === z(),
            "บินไปที่นี่",
          ),
        )
        .join("") +
      "</div>" +
      nearbyRoutes(),
    false,
    "mapbook",
  );
  const el = $("atlas"),
    points = new Map();
  let moved = 0,
    origin;
  const pair = () => {
    let a = [...points.values()];
    return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
  };
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    origin = { x: e.clientX, y: e.clientY };
    points.set(e.pointerId, origin);
    moved = points.size > 1 ? 100 : 0;
  };
  el.onpointermove = (e) => {
    let a = points.get(e.pointerId);
    if (!a) return;
    let b = { x: e.clientX, y: e.clientY },
      d = points.size === 2 ? pair() : 0;
    points.set(e.pointerId, b);
    moved += dist(a, b);
    if (d) {
      zoomMap(d / Math.max(pair(), 5));
      return;
    }
    if (moved <= 5) return;
    let k = chart.span / el.getBoundingClientRect().width;
    chart.x = clamp(chart.x + (a.x - b.x) * k, 0, N);
    chart.y = clamp(chart.y + (a.y - b.y) * k, 0, N);
    radar(true);
  };
  el.onpointercancel = (e) => points.delete(e.pointerId);
  el.onpointerup = (e) => {
    if (!points.delete(e.pointerId) || moved > 5 || points.size) return;
    let b = el.getBoundingClientRect();
    selectPoint(
      chart.x + ((e.clientX - b.left) / b.width - 0.5) * chart.span,
      chart.y + ((e.clientY - b.top) / b.height - 0.5) * chart.span,
    );
  };
  el.onwheel = (e) => {
    e.preventDefault();
    zoomMap(e.deltaY > 0 ? 1.2 : 0.83);
  };
  showLayer(0);
}
function focusMap(all = false) {
  Object.assign(chart, {
    x: all ? N / 2 : p.x,
    y: all ? N / 2 : p.y,
    span: all ? N : 26,
    mark: null,
  });
  showLayer(chart.filter);
}
function zoomMap(n) {
  chart.span = clamp(chart.span * n, 14, N);
  radar(true);
}
function showLayer(i) {
  if (chart.filter !== i) chart.mark = null;
  chart.filter = i;
  $("layers").innerHTML = ["สถานที่", "ของป่า", "สัตว์"]
    .map((s, j) => btn(s, "showLayer(" + j + ")", i === j, -1))
    .join("");
  translatePanel($("layers"));
  radar(true);
  surveyInfo();
}
function selectPoint(x, y) {
  if (!discovered(x, y)) return note("ยังมีหมอกปกคลุม • เดินสำรวจก่อน");
  let o = { x, y };
  let best = chart.span * 0.033;
  for (let pt of chart.points) {
    let d = dist(pt, { x, y });
    if (d < best) {
      o = pt;
      best = d;
    }
  }
  chart.mark = o;
  translatePanel($("layers"));
  radar(true);
  surveyInfo();
}
function pinSurvey() {
  let { x, y } = chart.mark || chart;
  if (!discovered(x, y)) return note("ยังไม่สำรวจ");
  p.pin = { x, y };
  resume();
}
function surveyInfo() {
  let o = chart.mark || p,
    i = zone(o.x, o.y),
    name =
      {
        venue: o.type === "venue" ? placeTitle(o) : "",
        npc: names[i],
        shop: "ตลาดและร้านสัตว์",
        farm: "แปลงข้าว",
        fish: "ท่าปลา",
        tunnel: o.type === "tunnel" ? tunnelName(o) : "",
        vista: "ลานชมวิว",
        habitat: "แหล่งอาศัย",
        house: "บ้านพัก",
        ruin: "ปากถ้ำ",
        portal: "เสาหิน",
        camp: o.type === "camp" ? campName(o) : "",
      }[o.type] ||
      (o.type === "resource"
        ? items[o.sub]
        : labels[o.type] || (o.type === "village" ? "ใจกลางหมู่บ้าน" : "ตำแหน่ง"));
  let k = [
    "หมู่บ้าน ร้านค้า ไร่ ท่าปลา จุดชมวิว และค่าย",
    "เขียว • ไม้　ฟ้า • แร่　แดง • สมุนไพร",
    "รอยเท้าสีทองเป็นแหล่งอาศัยโดยประมาณ สัตว์เดินย้ายที่ได้",
  ][chart.filter];
  $("surveyInfo").innerHTML =
    "<h3>" +
    zones[i] +
    "　" +
    (p.gates.includes(i) ? "✦" : "◇") +
    "</h3><b>" +
    name +
    "</b>　" +
    Math.floor(o.x) +
    " · " +
    Math.floor(o.y) +
    "<p><small>" +
    (o.type === "venue"
      ? serviceInfo(o.sub)
      : o.type === "shop"
        ? serviceInfo(9)
        : k) +
    "</small></p>" +
    (chart.mark ? btn("ปักหมุด", "pinSurvey()", true, 37) : "") +
    (o.type === "camp" && !hostileCamp(o) && p.camps.includes(o.id)
      ? btn("บินไปค่าย", "campTrip(" + o.id + ")", true, 23)
      : "") +
    (p.gates.includes(i)
      ? btn("บินไปหมู่บ้าน", "travel(" + i + ")", false, 30)
      : btn("เดินตามทาง", "guideTo(" + i + ")")) +
    '<h3>สัตว์ที่อาจพบในเขตนี้</h3><div class="fauna">' +
    fauna(i)
      .map((k) => "<span>" + petIcon(k) + species[k] + "</span>")
      .join("") +
    "</div>";
  translatePanel($("surveyInfo"));
}
const placeColor = {
  venue: "#ffb55c",
  house: "#fa8c65",
  npc: "#fff2ac",
  shop: "#ff87e5",
  portal: "#34f8fd",
  farm: "#ecba57",
  fish: "#6ceafa",
  tunnel: "#ffbc62",
  camp: "#ffa232",
  vista: "#fbfcad",
  ruin: "#e0b8ff",
  obelisk: "#bdccff",
  bench: "#f3c793",
};
function radar(full = false) {
  if (!full && t - lastMini < 0.17) return;
  if (!full) lastMini = t;
  let el = $(full ? "atlas" : "mini"),
    m = el.getContext("2d"),
    size = full ? 528 : 99;
  if (!full && room) return roomRadar(m);
  let view = full ? chart : { x: p.x, y: p.y, span: 33 },
    span = view.span,
    u = size / span,
    x0 = view.x - span / 2,
    y0 = view.y - span / 2;
  m.fillStyle = "#0e1a30";
  m.fillRect(0, 0, size, size);
  let step = span > 220 ? 4 : 1;
  for (
    let y = Math.max(0, Math.floor(y0 / step) * step);
    y < Math.min(N, y0 + span);
    y += step
  )
    for (
      let x = Math.max(0, Math.floor(x0 / step) * step);
      x < Math.min(N, x0 + span);
      x += step
    ) {
      if (full && !discovered(x, y)) continue;
      let id = y * N + x,
        k = tiles[id] || sample(x, y);
      m.fillStyle =
        k === "water"
          ? "#256592"
          : k === "bridge" || k === "dock"
            ? "#e18b4b"
            : k === "path"
              ? "#f3ce88"
              : palettes[zone(x, y)][cells[id]?.type === "resource" ? 0 : 1];
      m.fillRect(
        Math.floor((x - x0) * u),
        Math.floor((y - y0) * u),
        Math.ceil(u * step) + 1,
        Math.ceil(u * step) + 1,
      );
    }
  function dot(o, col, r, icon) {
    let x = Math.round((o.x - x0) * u),
      y = Math.round((o.y - y0) * u);
    if (x < 0 || x > size || y < 0 || y > size) return;
    m.fillStyle = "#10182f";
    m.fillRect(x - r - 1, y - r - 1, r * 2 + 3, r * 2 + 3);
    m.fillStyle = col;
    m.fillRect(x - r, y - r, r * 2 + 1, r * 2 + 1);
    if (
      r >= 4 &&
      icon != null &&
      ($("glyphs").naturalWidth || $("glyphs").width)
    ) {
      m.imageSmoothingEnabled = false;
      m.drawImage(
        $("glyphs"),
        (icon % 10) * 24,
        Math.floor(icon / 10) * 24,
        24,
        24,
        x - r + 1,
        y - r + 1,
        2 * r - 2,
        2 * r - 2,
      );
    }
  }
  if (full) {
    chart.points = [];
    m.strokeStyle = "#a2c7ee30";
    m.lineWidth = 1;
    let grid = span > 120 ? 160 : 8;
    for (let i = 0; i <= N; i += grid) {
      m.strokeRect((i - x0) * u, 0, 1, size);
      m.strokeRect(0, (i - y0) * u, size, 1);
    }
  }
  if (!full || span < 230) {
    let sc = full ? mapLocal(x0, y0, span) : localObjects(17);
    for (let o of sc.concat(built())) {
      if ((full && !discovered(o.x, o.y)) || !active(o)) continue;
      if (full && chart.filter === 1 && o.type === "resource") {
        dot(
          o,
          ["#39ee82", "#5fe4ff", "#ff5679"][o.sub],
          span < 36 ? 9 : 4,
          span < 36 ? o.sub : null,
        );
        chart.points.push(o);
      } else if (placeColor[o.type] && (!full || !chart.filter)) {
        dot(
          o,
          o.type === "camp" ? campColor(o) : placeColor[o.type],
          full
            ? span < 32
              ? 10
              : span < 70
                ? 6
                : 3
            : ["venue", "shop", "fish", "camp", "tunnel"].includes(o.type)
              ? 4
              : 1,
          span < 35
            ? {
                venue: siteIcons[o.sub],
                farm: 4,
                house: 32,
                shop: 35,
                npc: 20,
                vista: 25,
                camp: 23,
                fish: 3,
                tunnel: 37,
                portal: 37,
                ruin: 24,
              }[o.type]
            : null,
        );
        if (full) chart.points.push(o);
      }
    }
  }
  if (full && chart.filter === 2) {
    let seen = new Set();
    for (let e of units)
      if (e.beast) {
        let x = 8 + Math.floor(e.sx / 16) * 16,
          y = 8 + Math.floor(e.sy / 16) * 16;
        if (!discovered(x, y) || seen.has(y * N + x)) continue;
        seen.add(y * N + x);
        let spot = { x, y, type: "habitat" };
        dot(spot, "#ffd971", 9, 28);
        chart.points.push(spot);
      }
  }
  if (!full)
    for (let a of worldUnits())
      if (Math.abs(a.x - p.x) < 17 && Math.abs(a.y - p.y) < 17 && alive(a))
        dot(a, a.beast ? "#efdb83" : "#ff354b", a.j ? 1 : 2);
  if (full && !chart.filter) {
    for (let i of p.gates) {
      let o = { ...center(i), type: "village" };
      dot(o, "#fff4bd", span < 80 ? 5 : 8);
      chart.points.push(o);
    }
    if (span >= 230)
      for (let a of camps)
        if (p.camps.includes(a.id)) {
          dot(a, campColor(a), 3);
          chart.points.push(a);
        }
  }
  if (full) {
    // Gate and district boundaries are only plotted for settlements that were visited.
    m.save();
    m.strokeStyle = "#8efce5b3";
    m.lineWidth = 2;
    if (span < 140)
      for (let i of p.gates) {
        let a = center(i);
        m.beginPath();
        m.arc((a.x - x0) * u, (a.y - y0) * u, radiusFor(i) * u, 0, Math.PI * 2);
        m.stroke();
      }
    m.fillStyle = "#101933db";
    m.fillRect(10, 10, 45, 54);
    m.fillStyle = "#f3ce8c";
    m.font = "bold 18px serif";
    m.textAlign = "center";
    m.fillText("N", 32, 31);
    m.beginPath();
    m.moveTo(32, 34);
    m.lineTo(21, 56);
    m.lineTo(32, 50);
    m.lineTo(43, 56);
    m.fill();
    let scale = span > 400 ? 100 : span > 120 ? 25 : span > 45 ? 10 : 5;
    m.fillStyle = "#101933db";
    m.fillRect(10, size - 43, scale * u + 50, 34);
    m.fillStyle = "#ffe6b5";
    m.fillRect(20, size - 26, scale * u, 3);
    m.fillText(scale, 36 + scale * u, size - 18);
    m.restore();
  }
  if (p.pin) dot(p.pin, "#ff57da", full ? 6 : 2);
  if (party.friend) dot(party.friend, "#64ffff", full ? 6 : 2);
  dot(p, "#ffffff", full ? 5 : 2);
  if (full && chart.mark) dot(chart.mark, "#ff57da", 4);
}
function mapLocal(x, y, span) {
  let out = [];
  for (let b = Math.max(0, Math.floor(y)); b < Math.min(N, y + span); b++)
    for (let a = Math.max(0, Math.floor(x)); a < Math.min(N, x + span); a++) {
      let o = cells[b * N + a];
      if (o) out.push(o);
    }
  return out;
}
