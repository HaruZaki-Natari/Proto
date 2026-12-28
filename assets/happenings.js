// A single short-lived scene is staged ahead of the camera. Its cast is visible before interaction.
let nextScene = 86;
const sceneName = (k) =>
  k === 36 ? "ร้านลับใต้แสงดาว" : k < 16 ? chance[k] : roadTales[k - 16][0];
function stageScene(dx, dy, kind) {
  let len = Math.hypot(dx, dy);
  // A normal walking step at 60 fps is only 0.067 tiles.
  if (len < 0.00001) return;
  let d = Math.hypot(W, H) / 64 + 4;
  for (let j = 0; j < 8; j++) {
    let x = Math.floor(p.x + (dx * (d + j) - dy * ((j % 3) - 1)) / len) + 0.5,
      y = Math.floor(p.y + (dy * (d + j) + dx * ((j % 3) - 1)) / len) + 0.5;
    if (
      x < 3 ||
      y < 3 ||
      x > N - 3 ||
      y > N - 3 ||
      dist({ x, y }, center(zone(x, y))) < radiusFor(zone(x, y)) + 5 ||
      ["water", "bridge"].includes(sample(x | 0, y | 0)) ||
      reservedGround((y|0)*N+(x|0)) || permanent.has((y | 0) * N + (x | 0)) ||
      p.build[(y | 0) * N + (x | 0)]
    )
      continue;
    let bag = Array.from({ length: 37 }, (_, i) => i).filter(
      (i) =>
        i !== p.lastEvent &&
        (i < 16 || i === 36 || !p.tales.slice(-10).includes(i - 16)),
    );
    let k = kind ?? bag[Math.floor(Math.random() * bag.length)];
    scenery = { x, y, type: "road", kind: k, id: -2, i: zone(x, y), birth: t };
    walked = 0;
    nextScene = 88 + Math.random() * 72;
    return true;
  }
}
function sceneTick(speed, dx, dy) {
  if (scenery) {
    let d = dist(p, scenery);
    if (
      d > Math.max(W, H) / 64 + 24 ||
      t - scenery.birth > 115 ||
      (scenery.done && t - scenery.done > 2)
    ) {
      scenery = null;
      return;
    }
    if (!scenery.done && !encounter && scenery.kind < 4 && d < 5.2) {
      meet(scenery.kind, scenery);
    }
    return;
  }
  if (walking && !insideWard(p)) walked += speed;
  if (walked >= nextScene) stageScene(dx, dy);
}
function participate() {
  let o = scenery;
  if (!o || o.done || encounter) return;
  let k = o.kind;
  p.lastEvent = k;
  if (k === 36) {
    if (o.seen) p.events--;
    o.seen = true;
    return secretBazaar();
  }
  if (k < 16) {
    if (o.seen) p.events--;
    o.seen = true;
    return meet(k, o);
  }
  let j = k - 16,
    a = roadTales[j];
  if (!o.seen) {
    p.events++;
    p.tales.push(j);
    p.tales = p.tales.slice(-20);
    o.seen = true;
  }
  page(
    a[0],
    "<p>" +
      a[1] +
      "</p>" +
      btn(a[2], "finishTale(" + j + ")", true, 36) +
      btn("เดินต่อ", "resume()", false, 30),
  );
}
function sceneDone() {
  if (scenery) {
    scenery.done = t || 0.01;
    burst(scenery, "#fff8af");
  }
}
function drawScene(o, x, y) {
  let k = o.kind,
    age = t - o.birth,
    s = Math.sin(age * 4),
    u = (age % 3) / 3,
    hop = Math.abs(s) * 5,
    drift = Math.sin(age) * 19;
  c.save();
  c.translate(x, y);
  if (o.done) {
    c.globalAlpha *= Math.max(0, 1 - (t - o.done) / 2);
    c.translate(0, -12 * (t - o.done));
  }
  const b = box,
    f = oval,
    icon = (i, x = 0, y = -17, size = 19) => worldIcon(i, x, y, size),
    human = (x = 0, y = 0, r = townRace(o.i), kid = false) =>
      figure(
        { ...npcLook(k), race: r, height: kid ? 1 : 0, shape: kid ? 1 : 0 },
        x,
        y,
        Math.abs(s) > 0.78,
        s < 0 ? 1 : -1,
      ),
    wheel = (x, y) => {
      f(x, y, 7, 7, ink);
      f(x, y, 5, 5, "#b07542");
      b(x - 1, y - 4, 2, 8, "#fbd080");
    },
    crate = (x, y) => {
      b(x - 10, y - 18, 20, 18, ink);
      b(x - 8, y - 16, 16, 14, "#bf7444");
      b(x - 1, y - 16, 3, 14, "#ffe1a6");
      b(x - 8, y - 12, 16, 2, "#ffe1a6");
    },
    notes = (x, y) => {
      for (let j = 0; j < 3; j++) {
        let v = (u + j / 3) % 1;
        b(x + j * 8, y - 22 * v, 2, 8, "#ffe6a9");
        f(x + j * 8 - 2, y + 8 - 22 * v, 3, 2, "#ffe6a9");
      }
    },
    pool = () => {
      f(0, 0, 40, 14, "#213459");
      f(0, -2, 37, 12, "#489eb4");
      for (let j = -3; j <= 3; j++)
        b(j * 9 + s * 3, (j % 2) * 4, 7, 1, "#9fffff");
    },
    turtle = (x, y) => {
      f(x + 20, y - 6, 7, 6, "#84b853");
      b(x + 23, y - 8, 2, 2, ink);
      f(x, y - 7, 19, 12, "#294a41");
      for (let j = -1; j <= 1; j++) {
        f(x + j * 10, y - 10, 6, 6, "#73a75b");
        b(x + j * 11, y - 2, 5, 5 + s * j, "#487741");
      }
    };
  switch (k) {
    case 0:
    case 1:
    case 2:
    case 3:
      human(0, s);
      if (k === 0) {
        crate(-22, 0);
        icon(35, -19, -22);
      }
      if (k === 1) {
        b(4, -11, 42, 9, "#8d5747");
        for (let j of [12, 36]) {
          wheel(j, 0);
          icon(7, j, -20);
        }
      }
      if (k === 2) {
        crate(10, -4);
        icon(36, -13, -14);
      }
      if (k === 3) {
        notes(-13, -37);
        b(-24, -6, 48, 3, "#ebb365");
        icon(39, 11, -15);
      }
      if (!encounter)
        for (let j of [-1, 1]) {
          let a = j * (41 + drift * 0.4);
          human(a, 0, 9);
          icon(13, a - j * 14, -12 - hop);
        }
      break;
    case 4:
      f(drift, -7, 12, 7, "#fff2b7");
      f(drift + 6, -16, 7, 7, "#ffdf59");
      b(drift + 9, -18, 2, 2, ink);
      b(drift + 12, -15, 6, 3, "#ff8033");
      icon(4, -19, -20 - hop);
      icon(35, 17, 0);
      break;
    case 5:
      spritePet(6, drift, 0, true, s < 0);
      icon(3, -drift, -27 - hop);
      icon(35, 23, 0);
      break;
    case 6:
      b(-3, -35, 6, 38, "#bb7847");
      b(-20, -24 + s * 2, 40, 5, "#995032");
      b(-10, -40, 20, 16, "#ffcc71");
      b(-16, -42, 32, 4, "#8b4d42");
      for (let j of [-5, 4]) b(j, -35, 3, 3, ink);
      icon(0, 26, -18);
      break;
    case 7:
      human(0, -8 - hop, 12);
      icon(2, -21, -9);
      for (let j = 0; j < 12; j++)
        b(u * j * 5, -24 + Math.sin(j) * u * 22, 2, 2, "#eeffab");
      break;
    case 8:
    case 22:
      for (let j = 0; j < (k === 8 ? 2 : 9); j++) {
        let a = j * (k === 8 ? Math.PI : 0.698),
          x = Math.cos(a) * (k === 8 ? 16 : 32),
          y = Math.sin(a) * 14 - hop * Math.cos(a);
        b(x - 5, y - 13, 10, 15, "#fff0ce");
        f(x, y - 14, 12, 7, j % 2 ? "#eb5452" : "#b679f3");
        b(x - 3, y - 9, 2, 3, ink);
        b(x + 2, y - 9, 2, 3, ink);
        if (k === 22) b(x, y - 38 + u * 25, 1, 6, "#84edff");
      }
      break;
    case 9:
    case 28:
      human(-8, 0, 0);
      b(-1, -20, 27, 19, "#ffdf9b");
      for (let j = 0; j < 6; j++)
        b(1 + j * 4, -12 + Math.sin(j) * 4, 4, 2, "#955635");
      if (k === 28) {
        b(-16, -25, 16, 4, ink);
        b(5 + drift * 0.35, -18, 2, 13, ink);
      } else icon(35, 18, -30 - hop);
      break;
    case 10:
      spritePet(0, u * 80 - 40, -hop, true);
      f(27, -21, 12, 12, ink);
      f(27, -21, 10, 10, "#fff2cd");
      b(27, -29, 1, 9, ink);
      b(27, -21, Math.cos(t * 6) * 7, 2, ink);
      break;
    case 11:
      crate(0, -Math.max(0, 68 - age * 6) - hop);
      glow(0, -14, 32, "#fff6ab50");
      break;
    case 12:
      f(-8, -7 - hop, 12, 8, "#69cc68");
      for (let j of [-14, -2]) {
        f(j, -15 - hop, 5, 5, "#8cdc67");
        b(j, -18 - hop, 2, 4, ink);
      }
      b(11, -13, 19, 12, "#ffb331");
      wheel(20, 0);
      break;
    case 13:
      f(0, -10, 17, 12, "#667596");
      f(0, -14, 13, 9, "#8899a5");
      f(1, -7, 4, 2 + hop, ink);
      notes(8, -25);
      break;
    case 14:
    case 23:
      turtle(drift, 0);
      if (k === 14) {
        b(drift - 19, -39, 38, 6, "#df555e");
        b(drift, -35, 2, 20, ink);
        icon(7, drift + 9, -25);
        icon(4, drift - 9, -25);
      } else {
        crate(drift, -17);
        crate(-28, 1);
      }
      break;
    case 15:
      pool();
      for (let j of [-1, 1]) {
        f(j * 13, s, 7, 6, "#fff8cc");
        f(j * 13 + 3, s - 1, 6, 5, "#489eb4");
      }
      break;
    case 16:
      b(-7, -13, 14, 17, "#664137");
      f(0, -14, 10, 4, "#eaa467");
      spritePet(3, drift * 1.4, Math.cos(age) * 11, true, Math.cos(age) < 0);
      icon(
        7,
        drift * 1.4 + Math.sign(Math.cos(age)) * 10,
        Math.cos(age) * 11 - 8,
        11,
      );
      break;
    case 17:
      f(s * 2, -13, 11, 15, "#8be5ff");
      for (let j = 0; j < 5; j++)
        b(s * 2 - 5 + j * 2, -19 + (j % 2) * 3, 3, 4, "#246599");
      park("flowers", 13, 4);
      break;
    case 18:
      human(-12);
      f(2, -22 - hop, 9, 6, "#768eca");
      b(10, -23 - hop, 7, 3, "#ffdb79");
      b(16, -22 - hop, 2, 16, "#a5edff");
      b(11, -10, 12, 8, "#fff6e5");
      icon(25, 18, -15 - hop, 11);
      break;
    case 19:
      human(drift * 0.45, 0, 0, true);
      b(drift * 0.45, -14, 11, 12, "#ffe9c4");
      icon(20, drift * 0.45 + 5, -8, 10);
      break;
    case 20:
      f(20, 0, 16, 7, ink);
      b(8, -8 + s, 25, 8, "#be5897");
      for (let j = 0; j < 7; j++)
        b(8 - j * 7, (j % 2) * 4, 4, 2, j / 7 < u ? "#feefb4" : "#392643");
      break;
    case 21:
      b(-1, -37, 4, 41, "#a3613d");
      b(-10, -36, 25, 13, "#b74054");
      b(-15 + drift, -18 - hop, 19, 11, "#fff6cb");
      b(-8 + drift, -15 - hop, 5, 4, "#df4e6a");
      break;
    case 24:
      for (let d of [-1, 1])
        for (let j = 0; j < 12; j++)
          b(j * d, -10 - j * (1 + s * 0.5), 3, 13 - j, "#efedfb");
      b(10, -20, 7, 2, "#ff9f6a");
      b(0, -10, 2, 8, "#fff9ec");
      break;
    case 25:
      pool();
      for (let j = 0; j < 3; j++)
        icon(3, ((u + j / 3) % 1) * 62 - 31, j * 6 - 9, 14);
      notes(10, -21);
      break;
    case 26:
      human(2, 0, 12, true);
      park("flowers", 16, -hop);
      park("flowers", -16, 0);
      break;
    case 27:
      human(-18);
      human(25, 0, 3);
      drawDish(drift, -13, 4);
      break;
    case 29:
      f(0, 0, 16 + s * 4, 4, "#462e42");
      icon(25, 0, s * 4);
      ring(0, 0, 12 + u * 22, "#ffe39277");
      break;
    case 30:
      pool();
      for (let j = -4; j <= 4; j++) b(j * 8, -8, 7, 15, "#c88950");
      human(-18);
      b(-9, -18, 4, 25, "#cd7543");
      b(-8, -17, 30, 4, "#ffde98");
      break;
    case 31:
      for (let j = 0; j < 13; j++) b(j * 8 - 48, -24, 3, 8, "#aa856b");
      b(-48, -24, 104, 2, "#e8dcb6");
      for (let j = 0; j < 3; j++) {
        let x = u * 120 - 45 - j * 21;
        b(x, -40, 20, 16, "#933c39");
        b(x + 1, -39, 17, 6, "#ffe883");
        wheel(x + 10, -27);
      }
      break;
    case 32:
      b(-10, -39, 3, 40, ink);
      b(-10, -39, 24, 3, ink);
      b(10 + s * 2, -37, 2, 14, ink);
      icon(22, 10 + s * 2, -22);
      glow(10, -22, 38 + hop, "#ffb23789");
      break;
    case 33:
      human(-12, 0, 3);
      b(0, -13, 23, 11, "#4e4961");
      icon(15, 8, -19 - hop * 3);
      for (let j = 0; j < 6; j++) b(8 + j * 4, -12 - hop * j, 2, 2, "#ffc452");
      break;
    case 34:
      pool();
      human(0, s, 13);
      for (let j = 0; j < 9; j++)
        b(j * 3, Math.sin(age + j * 0.4) * 4, 5, 5, "#5fe0c9");
      icon(9, -14, -15);
      break;
    case 35:
      for (let j = -2; j <= 2; j++)
        f(j * 11, -16 - hop + Math.abs(j) * 3, 14, 10, "#fff1e0");
      for (let j = 0; j < 3; j++)
        b(-11, -23 - hop + j * 4, 22 - j * 5, 1, "#80658f");
      break;
    case 36:
      human(0, -8, 2);
      for (let j = -3; j <= 3; j++)
        b(j * 9 - 4, -48, 9, 9, j % 2 ? "#622e84" : "#bf74d9");
      b(-30, -10, 60, 12, ink);
      for (let j = -1; j <= 1; j++) icon([25, 6, 9][j + 1], j * 17, -14 - hop);
      glow(0, -18, 55, "#d483ff57");
      break;
  }
  c.restore();
}
