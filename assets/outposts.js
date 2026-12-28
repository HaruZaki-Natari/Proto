// Canvas sprites are drawn on the same pixel grid as the overworld.
const fabrics = [
  "be493d ee8454 ffe29b",
  "337a74 70c699 fff5b9",
  "41406e 7975ab e794c5",
  "924f32 e98a30 ffd677",
  "915a78 f4a4b4 fff0cc",
  "455987 769df4 a6f5ff",
  "a3442c fc7758 ffedaf",
  "835f4a d6ae74 d5ffbb",
  "4c637e 7fbcfa bffbff",
  "5c395c bb4380 ffbd6b",
  "887053 fbf1d0 ffd450",
  "532d4f b0394e ffb795",
  "486b73 69daca f6ffa2",
  "3264a2 49bac8 fce9b2",
  "417942 91c155 fbe583",
  "525366 86899d ff9a54",
  "506298 aba3f9 bbffee",
  "246f68 3fb89c faa442",
  "784e44 de8d5c f7f2bd",
  "4b4386 886be1 ffd176",
].map((s) => s.split(" ").map((v) => "#" + v));
function cloth(a) {
  return hostileCamp(a)
    ? [
        ["#552c43", "#ad3d45", "#ffb362"],
        ["#321f52", "#6c4794", "#ff9f83"],
        ["#273049", "#4c6582", "#ffc864"],
      ][a.kind - 6]
    : a.band
      ? fabrics[(campBits(a) >> 5) + 4]
      : fabrics[a.race];
}
function campFloor(a) {
  const x = X(a.x),
    y = Y(a.y),
    m = a.mirror,
    base = hostileCamp(a) ? "#704536" : "#9d6445";
  c.save();
  c.translate(x, y);
  c.scale(m, 1);
  for (let row = -26; row <= 26; row++) {
    const w = Math.floor(153 * Math.sqrt(1 - (row / 27) ** 2));
    const u = rand(a.id, row) * 10;
    box(-w - u, row * 4, 2 * w + u + rand(row, a.id) * 11, 4, base + "9c");
    box(
      -w * 0.9 + u,
      row * 4,
      Math.floor(w * 1.8),
      4,
      hostileCamp(a) ? "#58333276" : "#efb86e63",
    );
  }
  for (let i = 0; i < (quality ? 190 : 50); i++) {
    const r = Math.sqrt(rand(i, a.id, 5)),
      q = rand(a.id, i, 7) * 6.29,
      u = Math.cos(q) * 151 * r,
      v = Math.sin(q) * 101 * r;
    box(u, v, (i % 6) + 2, 2, ["#5c453762", "#ffd89d65", "#78443970"][i % 3]);
    if (i % 6 === 0) box(u + 2, v - 2, 3, 2, "#ffdaa575");
  }
  for (let j = 0; j < 10; j++) {
    const u = Math.sin(j * 1.7) * 4;
    box(u - 13, 23 + j * 9, 25, 8, "#56382f");
    box(u - 12, 23 + j * 9, 23, 6, "#aa734e");
    box(u - 11, 23 + j * 9, 21, 1, "#e2a764");
  }
  for (let u of [-119, 84]) {
    box(u - 10, -26, 46, 29, ink);
    box(u - 8, -24, 42, 25, cloth(a)[0]);
    for (let d = 0; d < 6; d++) {
      box(u - 8 + d * 7, -26, 3, 4, cloth(a)[2]);
      box(u - 8 + d * 7, -1, 3, 4, cloth(a)[2]);
      for (let j = -2; j <= 2; j++)
        box(
          u - 5 + d * 7 - Math.abs(j),
          -13 + j,
          1 + Math.abs(j) * 2,
          1,
          cloth(a)[1],
        );
      box(u - 5 + d * 7, -13, 2, 1, cloth(a)[2]);
    }
  }
  c.restore();
}
function post(x, y, h = 28) {
  box(x - 4, y - h, 8, h, ink);
  box(x - 3, y - h + 1, 5, h - 2, "#79422f");
  box(x - 3, y - h + 1, 2, h - 2, "#bc7549");
  box(x - 4, y - h + 4, 8, 3, "#efbd6c");
  box(x - 4, y - 6, 8, 2, "#4b2c2c");
}
function campLight(x, y, tint = "#ffb43f") {
  box(x - 5, y - 13, 10, 15, ink);
  box(x - 7, y - 12, 14, 2, ink);
  box(x - 4, y - 10, 8, 9, tint);
  box(x - 2, y - 9, 4, 6, "#fff8b7");
  box(x - 6, y - 1, 12, 2, "#6d3527");
  if (quality) glow(x, y - 6, 22 + Math.sin(t * 5), tint + "82");
}
function campFlame(x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  for (let j = 0; j < 7; j++) {
    const k = t * 6 + j * 1.43,
      h = 11 + Math.sin(k) * 5 + (3 - Math.abs(j - 3)) * 3;
    for (let b = 0; b < h; b += 3) {
      const w = 1 + Math.floor(4 * (1 - b / h));
      box(
        j * 3 - 9 - w + Math.sin(k + b * 0.2) * 2,
        -b - 3,
        w * 2,
        4,
        b < 4
          ? "#fff4ad"
          : b < h * 0.6
            ? "#ffc040"
            : j % 2
              ? "#f46532"
              : "#ff9334",
      );
    }
  }
  if (quality) {
    for (let j = 0; j < 7; j++) {
      let u = (j * 0.37 + t * 0.6) % 1;
      box(Math.sin(t * 2 + j) * 11 + u * 6, -14 - u * 31, 2, 2, "#ffde6a");
      if (quality === 2)
        oval(
          u * 9 + Math.sin(t + j) * 5,
          -24 - u * 30,
          3 + u * 4,
          3 + u * 4,
          "#d8c9b424",
        );
    }
    glow(0, -6, 37 + Math.sin(t * 7) * 4, "#ff842780");
  }
  c.restore();
}
function drawHearth(a, x, y) {
  oval(x, y, 27, 14, "#34252d99");
  for (let j = 0; j < 12; j++) {
    let u = x + Math.round(Math.sin((j * Math.PI) / 6) * 19),
      v = y + Math.round(Math.cos((j * Math.PI) / 6) * 9);
    box(u - 5, v - 4, 11, 8, ink);
    box(u - 4, v - 3, 9, 5, "#786672");
    box(u - 3, v - 3, 7, 2, "#d1a58b");
  }
  for (let j = 0; j < 3; j++) {
    box(x - 11, y - 3 + j * 3, 24, 3, "#623628");
    box(x - 11, y - 3 + j * 3, 3, 2, "#dda363");
  }
  campFlame(x, y, 1);
  if (a.kind === 0 || a.kind === 1) {
    for (let d of [-1, 1]) post(x + d * 16, y, 29);
    box(x - 18, y - 30, 36, 3, "#543329");
    box(x - 1, y - 28, 2, 9, ink);
    oval(x, y - 13, 10, 8, ink);
    box(x - 10, y - 20, 20, 4, "#837b77");
    box(x - 7, y - 19, 14, 2, "#eec669");
  }
}
function pennant(x, y, colors, n, wide = false) {
  const [dark, light, trim] = colors,
    w = wide ? 26 : 17;
  for (let i = 0; i < w; i++) {
    const offset = Math.round(Math.sin(t * 3 + i * 0.21 + n) * i * 0.14),
      h =
        (wide ? 19 : 13) -
        (i > w * 0.65 ? Math.floor((i - w * 0.65) * 0.8) : 0);
    box(x + i, y + offset, 1, h, ink);
    box(x + i, y + offset + 1, 1, h - 2, i % 7 < 3 ? light : dark);
    box(x + i, y + offset + 2, 1, 1, trim);
  }
  for (let j = -3; j <= 3; j++)
    box(
      x + 7 - Math.abs(j),
      y + (wide ? 10 : 7) + j,
      1 + 2 * Math.abs(j),
      1,
      trim,
    );
}
function pavilion(a, x, y, big, side) {
  const alt = (a.style + side) % 6,
    w = big ? 42 : 34,
    h = big ? 60 : 46,
    wall = alt === 1 ? 9 : alt === 4 ? 22 : 15;
  const [dark, light, trim] =
    side === 2 && !a.band ? fabrics[(a.race + 7) % 20] : cloth(a);
  c.save();
  c.translate(x, y);
  oval(1, 0, w + 6, 10, "#28182f6b");
  box(-w + 6, -wall - 5, w * 2 - 12, wall + 6, ink);
  box(-w + 8, -wall - 4, w * 2 - 16, wall + 3, dark);
  for (let j = -w + 10; j < w - 9; j += 6)
    box(j, -wall + 1, 4, wall - 3, light + "87");
  for (let d of [-1, 1]) {
    post(d * (w - 7), 1, wall + 8);
    box(d * (w - 16) - 4, -wall + 3, 8, 8, ink);
    box(d * (w - 16) - 3, -wall + 4, 6, 6, trim);
    box(d * (w - 16), -wall + 4, 1, 6, dark);
  }
  const roof = h - wall;
  for (let j = 0; j <= roof; j += 2) {
    let r = j / roof,
      v = Math.round(
        w *
          [
            r,
            0.05 + r * 0.96,
            Math.sqrt(r * (2 - r)),
            0.37 + 0.63 * r,
            r * r,
            0.55 + 0.45 * r,
          ][alt],
      );
    v = Math.max(2, v);
    box(-v - 2, j - h - 1, 2, 3, ink);
    box(v, j - h - 1, 2, 3, ink);
    box(-v, j - h - 1, 2 * v, 3, dark);
    box(-v, j - h - 1, v + Math.round(v * 0.27), 3, light);
    box(-v * 0.7, j - h - 1, Math.ceil(v * 0.26), 3, trim + "9e");
    box(v * 0.48, j - h - 1, Math.ceil(v * 0.18), 3, "#2e1e3848");
    if (
      j === roof - 4 ||
      j === roof - 3 ||
      j === 8 ||
      (alt === 5 && j % 8 === 2)
    )
      box(-v, j - h - 1, v * 2, 2, trim);
  }
  box(-w - 2, -wall - 2, w * 2 + 4, 5, ink);
  box(-w, -wall - 1, 2 * w, 2, trim);
  for (let j = -w + 2; j < w - 2; j += 7) {
    box(j, -wall, 5, 4, ink);
    box(j + 1, -wall, 3, 3, j % 2 ? trim : light);
  }
  for (let j = 0; j < wall + 9; j++) {
    const v = Math.floor(3 + j * 0.38);
    box(-v - 2, -wall - 8 + j, v * 2 + 4, 1, trim);
    box(-v, -wall - 8 + j, v * 2, 1, ink);
  }
  box(-11, -1, 22, 4, dark);
  box(-11, 0, 22, 1, trim);
  for (let d of [-1, 1]) {
    for (let j = 0; j < 16; j++)
      box(d * (w + j * 0.65), -wall + (j * wall) / 16, 2, 2, "#f4c78d");
    post(d * (w + 10), 3, 9);
  }
  if (alt === 1 || alt === 4) {
    for (let d of [-1, 1])
      for (let j = 0; j < 7; j++) box(d * j, -h - j * 2, 3, 4, "#6c4035");
  }
  if (alt === 2 || alt === 3) {
    post(0, -h, 13);
    pennant(2, -h - 13, [dark, light, trim], a.n);
  }
  if (alt === 0 || alt === 5)
    for (let d of [-1, 1]) {
      box(w * d - 2, -wall - 11, 3, 10, ink);
      box(w * d - 1, -wall - 9, 1, 7, trim);
      box(w * d - 3, -wall - 11, 6, 4, light);
    }
  worldIcon(40 + a.race, 0, -wall - 13, 15);
  campLight(w - 6, -2, trim);
  c.restore();
}
function supplyBox(x, y) {
  box(x - 12, y - 20, 24, 22, ink);
  box(x - 10, y - 18, 20, 17, "#925032");
  for (let i = -9; i < 10; i += 5) box(x + i, y - 17, 3, 15, "#cd8552");
  for (let i of [-17, -5]) box(x - 11, y + i, 22, 3, "#54312b");
  box(x - 3, y - 12, 6, 5, "#ffe19d");
}
function fortFence(x, y, n, hostile) {
  for (let k = -n; k <= n; k++) {
    let u = x + k * 9,
      h = hostile ? 24 + ((k + n) % 3) * 3 : 13;
    if (hostile || k % 3 === 0) {
      post(u, y, h);
      if (hostile)
        for (let j = 0; j < 5; j++)
          box(u - j, -h + y + j - 5, 1 + 2 * j, 1, "#c18759");
    }
    box(u - 5, y - 8, 10, 4, ink);
    box(u - 5, y - 8, 10, 2, "#ba7953");
  }
}
function drawRaider(e, x, y) {
  let a = campByID.get(e.outpost);
  if (!a) return true;
  figure(
    {
      ...npcLook(a.i + e.guardNo),
      race: a.race,
      outfit: [7, 6, 15][e.guardNo],
      hat: 4,
      scarf: 3,
      local: true,
    },
    x,
    y,
    e.moving,
    Math.sign(p.x - e.x) || 1,
    false,
    false,
    e.wind,
  );
  const dir = Math.sign(p.x - e.x) || 1;
  c.save();
  c.translate(x + dir * 11, y - 13);
  c.scale(dir, 1);
  c.rotate(e.wind > 0 ? -0.45 : 1.14);
  box(-2, -15, 5, 23, ink);
  box(-1, -14, 3, 12, "#d1e6f3");
  box(-5, -2, 11, 3, "#f4b44e");
  c.restore();
  box(x - 4, y - 42, 9, 3, "#872232");
  box(x - 2, y - 39, 5, 2, "#fe5760");
  return true;
}
function outpostArt(o, x, y) {
  const a = o.camp,
    h = hostileCamp(a),
    k = o.part,
    colors = cloth(a);
  if (k === 16) return tradeArt(a, x, y, colors);
  if (k === 17) {
    if (a.kind === 8 || a.kind === 5) {
      for (const d of [-1, 1]) {
        post(x + d * 40, y, 52);
        pennant(x + d * 40 + 2, y - 51, colors, a.n, true);
      }
    }
    return;
  }
  if (k <= 3) return pavilion(a, x, y, k === 3, k);
  if (k === 4) {
    if (campBits(a) & 16) {
      oval(x, y, 33, 13, "#322430cc");
      for (let j = -2; j <= 2; j++) {
        box(x + j * 9, y - 10 + j * 3, 7, 13 - j * 2, "#3e2c31");
        box(x + j * 9, y - 10 + j * 3, 7, 2, "#ff7749");
      }
      if (p.life["fire" + a.id] > clock() * 100)
        for (let j = -1; j <= 1; j++) campFlame(x + 14 * j, y, 1.55);
      return;
    }
    supplyBox(x - 15, y);
    supplyBox(x + 9, y - 5);
    supplyBox(x - 3, y - 21);
    worldIcon(h ? 29 : 33, x - 3, y - 32, 14);
    return;
  }
  if (k === 5) {
    for (let d of [-1, 1]) post(x + d * 17, y, 18);
    box(x - 25, y - 19, 50, 8, ink);
    box(x - 24, y - 18, 48, 4, "#f0b172");
    box(x - 12, y - 15, 24, 10, colors[1]);
    box(x - 11, y - 7, 22, 2, colors[2]);
    for (let j = -1; j <= 1; j++)
      worldIcon(
        [8, 2, 15, 28, 37, 9, 13, 16, 6][a.kind] + (j === 1 ? 1 : 0),
        x + j * 15,
        y - 23,
        16,
      );
    return;
  }
  if (k === 6) {
    post(x, y, 55);
    pennant(x + 3, y - 54, colors, a.id, true);
    box(x - 2, y - 61, 5, 7, colors[2]);
    return;
  }
  if (k <= 12) {
    const j = (k - 7) % 3;
    figure(
      {
        ...npcLook(a.i + j),
        outfit: a.band ? [7, 6, 15][j] : [10, 3, 11, 8, 6, 5][a.kind],
        race: a.race,
        local: true,
        beat: j,
        hat: a.band ? 4 : 1 + ((a.race + j) % 12),
        scarf: a.band ? 3 : 0,
      },
      x,
      y,
      k < 10 && Math.abs(Math.sin(streetTime * 0.5 + j)) > 0.45,
      Math.sign(X(a.x) - x),
      false,
      k >= 10,
    );
    if (k >= 10) {
      box(x - 9, y - 9, 19, 3, "#d29d64");
      box(x - 4, y - 42, 9, 6, "#fff2d2");
    }
    return;
  }
  if (k === 15) {
    fortFence(x, y, 15, h);
    for (let d of [-1, 1]) {
      post(x + d * 137, y, 49);
      campLight(x + d * 137, y - 47, colors[2]);
    }
    for (let j = -133; j <= 133; j++) {
      const v = y - 46 + Math.floor(Math.cos(j / 43) * 9);
      box(x + j, v, 1, 2, ink);
      if (j % 15 === 0) {
        for (let i = 0; i < 5; i++)
          box(
            x + j - 4 + i,
            v + 2 + 2 * i,
            9 - 2 * i,
            2,
            colors[(Math.floor(j / 15) + 12) % 3],
          );
      }
    }
    return;
  }
  const d = k === 13 ? -a.mirror : a.mirror;
  fortFence(x + d * 39, y, 5, h);
  post(x - d * 13, y, 37);
  campLight(x - d * 13, y - 36);
  if (h) pennant(x - d * 13, y - 31, colors, k);
  for (let j = 0; j < 6; j++) {
    const u = x + d * (95 - j * 0.8);
    post(u, y - 20 - j * 19, 15 + (j % 2) * 7);
    if (j % 2 === 1) campLight(u, y - 40 - j * 19, colors[2]);
  }
}
// Different work areas can be identified before opening the camp menu.
function tradeArt(a, x, y, colors) {
  const [dark, light, trim] = colors;
  if (a.kind === 3) {
    spritePet(
      fauna(a.i)[a.n % 6],
      x,
      y,
      false,
      a.mirror < 0,
      false,
      a.n % 6,
      true,
    );
    return;
  }
  if (a.kind === 1) {
    for (let u of [-14, 0, 15]) {
      prop(u === 0 ? 9 : 8, x + u, y + Math.abs(u) * 0.35, 0.76);
      for (let d = -1; d <= 1; d++) {
        box(
          x + u + 4 * d - 2,
          y - 19 + 3 * d,
          5,
          5,
          produceColors[(a.race + u + 22 + d) % 11],
        );
        box(x + u + 4 * d, y - 17 + 3 * d, 2, 2, "#fff294");
      }
    }
    return;
  }
  if (a.kind === 2) {
    for (let n = 0; n < 7; n++) {
      let w = n > 4 ? 9 : 17;
      box(x - w, y - 5 - 5 * n, 2 * w, 6, ink);
      for (let j = -w + 2; j < w - 3; j += 9)
        box(x + j, y - 4 - n * 5, 7, 4, (j + n) % 2 ? "#856564" : "#866f79");
    }
    box(x - 8, y - 15, 16, 16, ink);
    campFlame(x, y, 0.6);
    prop(19, x + 19, y + 8, 0.68);
    return;
  }
  if (a.kind === 4) {
    prop(4, x - 14, y, 0.7);
    post(x + 9, y, 20);
    for (let d of [-1, 1])
      for (let k = 0; k < 12; k++)
        box(x + 8 + d * k, y - k * 1.5, 3, 4, "#ab6539");
    c.save();
    c.translate(x + 9, y - 19);
    c.rotate(-0.48);
    box(-11, -5, 31, 10, ink);
    box(-9, -3, 28, 6, "#c3863d");
    box(10, -7, 11, 14, ink);
    box(12, -5, 8, 10, "#80e1e6");
    box(15, -4, 2, 4, "#ffffff");
    c.restore();
    return;
  }
  if (a.kind === 5 || a.kind === 0) {
    for (let d of [-1, 1]) post(x + 19 * d, y, 33);
    for (let n = -3; n <= 3; n++) {
      let u = x + 7 * n;
      box(u - 3, y - 36, 7, 12, n % 2 ? light : trim);
      box(u - 3, y - 24, 7, 4, n % 2 ? dark : "#cf9660");
    }
    box(x - 23, y - 13, 46, 12, ink);
    box(x - 22, y - 11, 44, 7, "#ad6a41");
    for (let d of [-1, 0, 1]) {
      if (a.kind === 0)
        prop(28 + ((a.i + d + 20) % 20), x + 13 * d, y - 9, 0.52);
      else worldIcon(d === 0 ? 9 : 6, x + 13 * d, y - 15, 14);
      if (d) {
        oval(x + d * 15, y, 6, 6, ink);
        oval(x + d * 15, y, 3, 3, "#ecb364");
      }
    }
    return;
  }
  if (a.kind === 6) {
    post(x, y, 23);
    for (let n = 4; n > 0; n--)
      oval(
        x,
        y - 22,
        4 * n,
        4 * n,
        [ink, "#fdf0ce", "#cc443e", "#fff0c9", "#613939"][n],
      );
    box(x - 3, y - 24, 6, 6, ink);
    box(x + 1, y - 22, 23, 2, "#e9bf73");
    box(x + 16, y - 24, 6, 6, light);
    return;
  }
  if (a.kind === 7) {
    prop(24, x, y);
    for (let d of [-1, 1]) {
      post(x + d * 20, y, 20);
      campLight(x + d * 20, y - 18, "#ce8cff");
    }
    glow(x, y - 20, 27, "#c27bfd88");
    return;
  }
  for (let d = -1; d <= 1; d++) {
    post(x + d * 13, y, 31);
    for (let j = 0; j < 7; j++) {
      let w = Math.round(j / 2);
      box(x + d * 13 - w, y - 39 + j, 2 * w + 1, 2, "#d6d9e2");
    }
  }
  box(x - 24, y - 16, 48, 6, ink);
  box(x - 22, y - 14, 44, 2, trim);
  worldIcon(21, x, y - 14, 24);
}
