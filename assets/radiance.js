branches.push("คมอรุณ", "ย่างเงา", "นักธนูลม", "ดาวเหนือ", "ผู้พิทักษ์", "กำปั้นเพลิง");
talents.push(
  "ดาบ +4",
  "หอก +5",
  "ค้อน +8",
  "เอื้อมไกลขึ้น",
  "คมคู่ +20%",
  "หลบไวขึ้น",
  "เงายาวขึ้น",
  "ทะลวง +12",
  "ฟื้น 5 HP",
  "ประกายสายฟ้า",
  "ธนู +5",
  "ลูกศรเร็วขึ้น",
  "ยิงไกลขึ้น",
  "ชาร์จเร็วขึ้น",
  "ลูกศรเพลิง +12",
  "เวท +8",
  "ฟื้นมานาเร็วขึ้น",
  "รักษาแรงขึ้น",
  "แช่แข็งนานขึ้น",
  "ดาวตก +18",
  "ชีวิต +10",
  "เกราะ +1",
  "มานา +15",
  "ลดความเสียหาย",
  "ชีวิต +25",
  "หมัด +3",
  "ต่อยเร็วขึ้น",
  "ระยะหมัด",
  "หมัด +5",
  "หมัดเพลิง +12",
);
function bolt(s) {
  let x = X(s.x),
    y = Y(s.y) - elevation(s.x, s.y) - 11;
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(s.dy, s.dx));
  let col = s.hostile
    ? "#ff8854"
    : s.dart
      ? "#8ef1d6"
      : s.blast
        ? "#ff963b"
        : "#ffe9ac";
  if (quality) glow(0, 0, s.blast ? 24 : 14, col + "7f");
  if (s.hostile) {
    for (let i = 0; i < 10; i++)
      box(
        -i * 2,
        -4 + i * 0.4 + Math.sin(t * 19 + i) * 1.6,
        3,
        8 - i * 0.8,
        col,
      );
    oval(1, 0, 4, 4, "#ffffc5");
  } else {
    box(-12, -2, 23, 4, ink);
    box(-12, -1, 22, 2, "#e7b972");
    for (let j = 0; j < 5; j++) {
      box(6 + j, -4 + j, 2, 9 - j * 2, j ? "#f5fcff" : "#7296b3");
      box(-13 + j, -4 + j, 3, 2, col);
      box(-13 + j, 3 - j, 3, 2, col);
    }
    if (s.blast)
      for (let j = 0; j < 9; j++)
        box(
          -13 - j * 2,
          Math.sin(t * 28 + j) * 3,
          3,
          2,
          j % 2 ? "#ff7e48" : "#ffff77",
        );
  }
  c.restore();
}
function skillArt(x, y, a) {
  let { arc, heading, weapon: w, cast, wave, dash, rank } = a;
  if (dash)
    for (let j = 0; j < (rank ? 12 : 6); j++) {
      let q = (t * 6 + j / 6) % 1;
      box(
        x - a.face * q * 43,
        y - 5 - j * 2,
        14 * a.face,
        1 + (j % 2),
        j % 2 ? "#c8ffff" : "#98b9ff",
      );
    }
  if (arc > 0) {
    let end = heading + 1.25 - arc * 9,
      r = [46, 70, 49, 18, 32][w];
    c.save();
    c.translate(x, y - 12);
    c.rotate(end);
    for (let j = 0; j < 28; j++) {
      let v = j / 28,
        u = -v * 1.85,
        h = Math.sin(v * Math.PI) * 7;
      let d = r + Math.sin(v * 3) * 4;
      box(
        Math.cos(u) * d,
        Math.sin(u) * d,
        3 + h * 0.42,
        h + 1,
        rank ? "#ffad65" : "#49d3d9",
      );
      box(Math.cos(u) * (d + 3), Math.sin(u) * (d + 3), 3, 3, "#fff4d7");
      if (rank && j % 2)
        box(Math.cos(u) * d * 0.72, Math.sin(u) * d * 0.72, 3, 3, "#ffe494");
    }
    c.restore();
  }
  if (wave > 0) {
    let v = 1 - wave / 0.46,
      r = v * (cast === 2 ? 52 : 112),
      color = ["#95ffeb", "#aff1ff", "#abff81", "#ffb551"][cast];
    if (quality) glow(x, y, r + 14, color + "40");
    for (let j = 0; j < 12; j++) {
      let angle = (j * Math.PI) / 6 + v * 0.7,
        px = x + Math.cos(angle) * r,
        py = y + Math.sin(angle) * r * 0.75,
        h = Math.sin(v * 3.14);
      if (cast === 1) {
        for (let u = 0; u < 12; u++)
          box(
            px - 5 + u * 0.5,
            py - u * 2 * h,
            11 - u,
            3,
            u % 3 ? "#8ad5ff" : "#fff",
          );
      } else if (cast === 2) {
        box(px - 1, py - 7 - v * 15, 3, 9, color);
        box(px - 4, py - 4 - v * 15, 9, 3, color);
      } else if (cast === 3) {
        for (let u = 0; u < 12; u++)
          box(
            px + u,
            py - u * 3 - 56 * (1 - v),
            8 - u * 0.5,
            6,
            u > 4 ? "#ff744c" : color,
          );
      } else {
        box(px - 3, py, 7, 2, color);
        box(px, py - 3, 2, 7, "#fff");
      }
    }
  }
}
function groundShadows(list) {
  if (!quality) return;
  let sun = Math.sin(((p.time - 12) * Math.PI) / 12),
    low = Math.abs(sun);
  for (let o of list) {
    let x = X(o.x),
      y = Y(o.y) - elevation(o.x, o.y),
      big =
        ["shop", "venue", "house"].includes(o.type) ||
        (o.type === "resource" && !o.sub);
    if (!big && o.type && o.type !== "npc" && o.type !== "citizen") continue;
    let size = big ? 24 : 9;
    c.save();
    c.translate(x, y);
    c.transform(1, 0, sun * 1.5, 1, 0, 0);
    oval(
      0,
      size * (0.25 + low * 0.36),
      size,
      size * (0.35 + low * 0.47),
      "#17214442",
    );
    if (quality === 2) oval(0, 1, size * 0.74, 4, "#1615374c");
    c.restore();
  }
}
function lighting(list, x, y) {
  let hr = p.time,
    dark = clamp((Math.abs(hr - 12) - 4) / 4, 0, 1),
    dusk = clamp(1 - Math.abs(Math.abs(hr - 12) - 5.7) / 2.4, 0, 1);
  if (dark) box(0, 0, W, H, "rgba(12,17,61," + dark * 0.43 + ")");
  if (dusk) {
    let grad = c.createLinearGradient(hr < 12 ? W : 0, 0, hr < 12 ? 0 : W, H);
    grad.addColorStop(0, "rgba(89,48,117," + dusk * 0.32 + ")");
    grad.addColorStop(1, "rgba(255,145,64," + dusk * 0.38 + ")");
    box(0, 0, W, H, grad);
  }
  if (dark) glow(x, y, fed(4)?175:quality ? 106 : 70, "#f7c87948");
  if (!quality) return;
  for (let o of list) {
    let a = X(o.x),
      b = Y(o.y) - elevation(o.x, o.y);
    if (
      ["house", "shop", "venue", "lamp", "fire"].includes(o.type) &&
      (dark || dusk)
    ) {
      glow(a, b - 14, 64 + Math.sin(t * 4 + a) * 3, "#ffb64265");
      if (quality === 2) {
        for (let d of [-1, 1]) glow(a + d * 20, b - 16, 17, "#ffee936a");
        oval(a, b + 5, 24, 7, "#ffc47135");
      }
    }
    if (o.type==="camp" && (dark || dusk)) glow(a,b-7,83+3*Math.sin(t*6),"#ff883f86");
    if (["portal", "obelisk"].includes(o.type))
      glow(a, b - 18, 44, "#6ffbff57");
  }
  if (quality === 2) {
    let shade = c.createRadialGradient(
      x,
      y,
      H * 0.24,
      x,
      y,
      Math.max(W, H) * 0.68,
    );
    shade.addColorStop(0, "#10234500");
    shade.addColorStop(1, "#100f364a");
    box(0, 0, W, H, shade);
    if (!dark && !p.weather)
      for (let j = 0; j < 3; j++) {
        let d = (j * 245 + Math.sin(t * 0.18) * 30 - cx * 0.25) % (W + 160);
        c.save();
        c.transform(1, 0, -0.48, 1, d, 0);
        let g = c.createLinearGradient(0, 0, 100, 0);
        g.addColorStop(0, "#ffefbf00");
        g.addColorStop(0.45, "#ffeaa733");
        g.addColorStop(1, "#fff4ba00");
        box(0, 0, 100, H, g);
        c.restore();
      }
  }
}
