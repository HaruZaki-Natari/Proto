// Each terminal is an ordinary discoverable landmark. Only its scenery
// extends past the world bounds. All movement and save coordinates stay inside.
const tunnels = [];
function seedTunnels() {
  for (let side = 0; side < 4; side++) {
    for (let along = 80; along < N; along += 160) {
      const x = side === 3 ? 0 : side === 1 ? N - 1 : along,
        y = side === 0 ? 0 : side === 2 ? N - 1 : along,
        id = y * N + x;
      generateCell(x, y, true);
      const gate = {
        x: x + 0.5,
        y: y + 0.5,
        id,
        i: zone(x, y),
        type: "tunnel",
        side,
      };
      cells[id] = gate;
      tunnels.push(gate);
      objects.push(gate);
    }
  }
}
function tunnelExit(gate) {
  const x = gate.side % 2 ? N - gate.x : gate.x,
    y = gate.side % 2 ? gate.y : N - gate.y;
  return cells[Math.floor(y) * N + Math.floor(x)];
}
function tunnelName(gate) {
  return dual("อุโมงค์", "Tunnel") + " → " + tr(zones[tunnelExit(gate).i]);
}
function crossTunnel(gate) {
  if (duelZone) return note(dual("ยังอยู่ในเขตต่อสู้", "Finish combat first"));
  const target = tunnelExit(gate);
  if (ld("cargo") === tunnels.indexOf(gate) + 1) {
    p.life.passed = 1;
    p.pin = center(target.i);
  }
  resetInput();
  dashUntil = arc = wave = 0;
  trail = [];
  particles = [];
  hitNumbers = [];
  follower = null;
  walked = 0;
  lastMini = -1;
  facingNorth = target.side === 2;
  if (target.side % 2) face = target.side === 1 ? -1 : 1;
  arrive(
    clamp(target.x, 2.5, N - 2.5),
    clamp(target.y, 2.5, N - 2.5),
    zones[target.i],
  );
}

// Local +y always points back to the road. The same masonry meets the
// last playable tile on all four coasts, including bridges over deep water.
function faceShore(side, along) {
  const x = side === 1 ? N : side === 3 ? 0 : along,
    y = side === 0 ? 0 : side === 2 ? N : along;
  c.translate(X(x), Y(y));
  if (side === 1) c.transform(0, 1, -1, 0, 0, 0);
  if (side === 2) c.transform(1, 0, 0, -1, 0, 0);
  if (side === 3) c.transform(0, 1, 1, 0, 0, 0);
}
function arch(x, y, r, color) {
  // Stepped round arch with a straight lower jamb.
  box(x - r, y - r, 2 * r, r, color);
  for (let j = 0; j < r; j += 3) {
    const w = Math.round(Math.sqrt(r * r - j * j));
    box(x - w, y - r - j - 3, w * 2, 3, color);
  }
}
function drawTunnel(o) {
  const { i, side } = o,
    [rock, cap, trim] = palettes[i],
    ice = [1, 16, 25].includes(i),
    grove = [4, 20, 27, 31].includes(i),
    stars = [3, 26, 32, 33, 35].includes(i),
    port = [2, 8, 12, 28, 29].includes(i),
    light = ice
      ? "#89faff"
      : grove
        ? "#bef575"
        : stars
          ? "#e4afff"
          : port
            ? "#6bf9cf"
            : "#ffac54";
  c.save();
  faceShore(side, side % 2 ? o.y : o.x);
  oval(0, -29, 98, 44, "#101c3b80");
  // Rock shoulders, short retaining wall and the arched stone band.
  for (let q = -10; q <= 10; q++) {
    const h = 21 + Math.round((10 - Math.abs(q)) * 6 + rand(i, q, side) * 18);
    box(q * 8 - 4, -h - 5, 10, h + 5, ink);
    box(q * 8 - 3, -h - 4, 8, h + 4, rock);
    box(q * 8 - 3, -h - 5, 9, 7, cap);
    box(q * 8 - 3, -h - 5, 7, 2, trim);
    if (quality) box(q * 8, -h + 2, 3, h * 0.62, "#1625444d");
  }
  arch(0, 0, 47, ink);
  arch(0, 0, 44, trim);
  arch(0, 0, 42, rock);
  for (let j = 0; j <= 16; j++) {
    const a = (Math.PI * j) / 16;
    c.save();
    c.translate(0, -42);
    c.rotate(a);
    box(-44, -3, 11, 7, ink);
    box(-43, -3, 10, 6, j % 2 ? cap : rock);
    box(-43, -3, 2, 6, trim);
    c.restore();
  }
  arch(0, 0, 33, "#311f37");
  arch(0, 0, 31, "#0c1027");
  for (let d of [-1, 1]) {
    // Block joints and bronze feet anchor the columns at road level.
    for (let j = 0; j < 5; j++) {
      box(d * 40 - 7, -10 * j - 10, 15, 10, ink);
      box(d * 40 - 6, -10 * j - 9, 13, 8, j % 2 ? cap : rock);
      box(d * 40 - 6, -10 * j - 9, 13, 1, trim);
    }
    box(d * 40 - 10, -6, 21, 6, ink);
    box(d * 40 - 9, -6, 19, 3, "#dd9855");
    for (let j = 0; j < 4; j++) {
      const x = d * (26 - 5 * j),
        y = -13 - j * 10;
      box(x - 2, y, 4, 6, "#8b564d");
      box(x - 1, y, 2, 4, light);
      if (quality) glow(x, y, 9, light + "63");
    }
    const x = d * 56;
    box(x - 3, -38, 6, 34, ink);
    box(x - 2, -36, 2, 28, "#ad6550");
    box(x - 7, -47, 14, 18, ink);
    box(x - 5, -45, 10, 14, light);
    box(x - 2, -44, 4, 12, "#ffffd7");
    box(x - 9, -48, 18, 4, ink);
    box(x - 5, -51, 10, 3, trim);
    if (quality) glow(x, -39, 25, light + "99");
    for (let j = 0; j < 4; j++) {
      let u = d * (51 + j * 8),
        v = -49 + j * 6 - Math.floor(rand(i, j, d) * 11);
      if (ice) {
        for (let k = 0; k < 5; k++)
          box(
            u - 5 + k,
            v + k * 5,
            10 - 2 * k,
            6,
            k % 2 ? "#b2e2f6" : "#eafcff",
          );
      } else if (grove) {
        for (let k = 0; k < 4; k++) {
          box(u - 2, v + 9 * k, 4, 8, "#36614e");
          box(u - 1, v + 9 * k, 2, 8, light);
          box(u - 6 + (k % 2) * 6, v + 9 * k, 6, 3, "#91c768");
        }
      } else if (stars) {
        for (let k = -5; k <= 5; k++)
          box(
            u - 5 + Math.abs(k),
            v + 2 * k,
            11 - 2 * Math.abs(k),
            2,
            k < 0 ? light : cap,
          );
        box(u, v - 7, 1, 11, "#fff7f9");
      } else if (port) {
        box(u - 2, v, 4, 25, "#703941");
        box(u - 3, v + 6, 6, 3, "#f7bd71");
        box(u - 3, v + 10, 6, 2, "#f7bd71");
        if (j % 2) {
          box(u - 5, v + 3, 10, 8, light);
          box(u - 3, v + 4, 5, 6, "#fff9d7");
        }
      } else {
        box(u - 3, v, 7, 19, "#994440");
        box(u - 2, v + 2, 5, 10, light);
        box(u - 1, v - 5, 2, 8, "#ffe7a1");
      }
    }
  }
  // Steps narrow into darkness. The keystone carries the region's crest.
  for (let j = 0; j < 9; j++) {
    const w = 31 - j * 3;
    box(-w, -5 - j * 5, 2 * w, 5, "#463c52");
    box(-w, -5 - j * 5, 2 * w, 1, "#978080");
    box(-w, -5 - j * 5, 2 * w, 5, "rgba(9,13,32," + j * 0.11 + ")");
  }
  if (grove || port)
    for (let j = 0; j < 3; j++) {
      box(-48 + j * 7, -82 - j * 5, 96 - j * 14, 5, ink);
      box(-48 + j * 7, -82 - j * 5, 96 - j * 14, 2, trim);
    }
  oval(0, -81, 13, 13, ink);
  ring(0, -81, 11, trim);
  c.save();
  c.translate(0, -81);
  if (side === 1) c.rotate(-Math.PI / 2);
  if (side === 2) c.scale(1, -1);
  if (side === 3) c.transform(0, 1, 1, 0, 0, 0);
  worldIcon(40 + (i % 25), 0, 0, 17);
  c.restore();
  if (quality) {
    for (let j = 0; j < 10; j++) {
      const u = (t * 0.44 + rand(i, j)) % 1;
      box((rand(j, i) - 0.5) * (40 - 24 * u), -8 - u * 46, 2, 2, light);
    }
    glow(0, -18, 32, light + "3d");
  }
  c.restore();
}

// Open sea is scenery only. Never sample an out-of-range cell, which would
// otherwise alias the opposite edge in the world's row-major index.
function seaTile(x, y) {
  const a = X(x),
    b = Y(y),
    d = Math.max(-x, -y, x - N + 1, y - N + 1),
    swell = Math.sin(t * 1.6 + x * 0.83 + y * 0.6),
    f = rand(x, y, 78);
  box(a, b, T, T, "#246889");
  for (let j = 0; j < 4; j++) {
    const u = Math.floor(a + rand(x, y, j) * 15 + swell * 2),
      v = b + j * 8;
    if (d > 1)
      box(
        a,
        v,
        32,
        8,
        "rgba(12,34,72," + Math.min(0.59, (d - 1) * 0.065 + j * 0.004) + ")",
      );
    box(
      u,
      v + 3,
      5 + Math.floor(11 * rand(y, x, j)),
      1,
      j % 2 ? "#71ccce77" : "#64d8f554",
    );
    if (quality) box(u + 5, v + 5, 8, 1, "#5bccc439");
  }
  if (f > 0.88 && d >= 3) {
    const u = a + 15,
      v = b + 19;
    oval(u, v + 3, 14 + swell, 4, "#7dd7d395");
    oval(u, v + 2, 12, 4, "#102f53");
    for (let j = -3; j <= 3; j++) {
      const h = 3 + Math.floor((4 - Math.abs(j)) * (1 + rand(x + j, y) * 3));
      box(u + 3 * j - 2, v - h, 4, h, "#29425e");
      box(u + 3 * j - 2, v - h, 4, 3, "#59758a");
      if (j < 0) box(u + 3 * j - 2, v - h, 4, 1, "#a4cec5");
    }
    box(u - 6 + swell, v + 5, 14, 1, "#d3fff8");
  } else if (quality && f < 0.18 && swell > 0.15) {
    box(a + 12, b + 10, 7, 1, "#aaffff");
    box(a + 15, b + 7, 1, 7, "#fff3c5");
  }
}
function cliff(side, n) {
  const x = side % 2 ? (side === 1 ? N - 1 : 0) : n,
    y = side % 2 ? n : side === 2 ? N - 1 : 0,
    k = tiles[y * N + x];
  if (!k || k === "water" || k === "bridge") return;
  const [rock, cap, trim] = palettes[zone(x, y)];
  c.save();
  faceShore(side, n + 0.5);
  const wave = Math.sin(t * 2 + n * 0.6);
  for (let j = 0; j < 8; j++) {
    const u = -16 + j * 4,
      r = rand(n, j, side),
      h = Math.floor(34 + 13 * Math.sin((n + j / 8) * 0.81) + r * 6),
      lip = Math.floor(h * 0.38 + r * 4);
    box(u, -h - 9, 4, h + 9, "#132e4e88");
    box(u, -h - 5 + wave, 4, 6, "#50acb5");
    box(u, -h - 3 + wave, 4, 2, "#b6f8db");
    box(u, -h, 4, h, ink);
    box(u, -h + 4, 4, h - 4, r < 0.44 ? "#494059" : "#604d64");
    box(u, -h + 9, 4, 3, "#977171");
    box(u, -lip - 8, 4, lip + 8, rock);
    box(u, -lip - 2, 4, lip + 2, cap);
    if (j % 3 === 0) box(u, -lip - 2, 5, 2, trim);
    if (r > 0.69) {
      box(u, -lip + 3, 2, 4, rock);
      box(u + 2, -lip + 5, 2, 2, trim);
    }
  }
  c.restore();
}
function drawCoast() {
  if (cx > 112 && cy > 112 && cx + W < N * T - 112 && cy + H < N * T - 112)
    return;
  const x0 = Math.floor(cx / T),
    y0 = Math.floor(cy / T),
    x1 = Math.ceil((cx + W) / T),
    y1 = Math.ceil((cy + H) / T);
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++)
      if (x < 0 || y < 0 || x >= N || y >= N) seaTile(x, y);
  for (let x = Math.max(x0, 0); x < Math.min(x1, N); x++) {
    if (y0 < 0) cliff(0, x);
    if (y1 > N) cliff(2, x);
  }
  for (let y = Math.max(y0, 0); y < Math.min(y1, N); y++) {
    if (x0 < 0) cliff(3, y);
    if (x1 > N) cliff(1, y);
  }
  for (const x of [0, N])
    for (const y of [0, N]) {
      const u = x ? N - 1 : 0,
        v = y ? N - 1 : 0;
      if (
        X(x) < -50 ||
        Y(y) < -50 ||
        X(x) > W + 50 ||
        Y(y) > H + 50 ||
        tiles[v * N + u] === "water"
      )
        continue;
      const [rock, cap] = palettes[zone(u, v)];
      c.save();
      c.translate(X(x), Y(y));
      c.scale(x ? 1 : -1, y ? 1 : -1);
      for (let j = 0; j < 10; j++) {
        const r = Math.round(Math.sqrt(100 - j * j) * 4);
        box(j * 4, 0, 4, r, "#6bbfbc");
        box(j * 4, 0, 4, r - 4, ink);
        box(j * 4, 0, 4, r - 9, "#5f4a5f");
        box(j * 4, 0, 4, (r - 4) / 2, rock);
        if (j < 5) box(j * 4, 0, 4, r / 3 - j, cap);
      }
      c.restore();
    }
  for (const o of tunnels) {
    const x = X(o.x),
      y = Y(o.y);
    if (x >= -115 && x < W + 115 && y >= -115 && y < H + 115) drawTunnel(o);
  }
}
