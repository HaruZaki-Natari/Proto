// Co-op is opt-in. The host simulates the world and accepts only nearby actions.
let party = {},
  nearCache = null;
// Reuse the local set until the player changes map sector or an encounter adds or removes units.
function nearUnits() {
  let x = p.x >> 3,
    y = p.y >> 3;
  if (
    !nearCache ||
    nearCache.x !== x ||
    nearCache.y !== y ||
    nearCache.count !== units.length
  ) {
    nearCache = {
      x,
      y,
      count: units.length,
      units: units.filter(
        (e) => Math.abs(e.x - p.x) < 36 && Math.abs(e.y - p.y) < 36,
      ),
    };
  }
  return nearCache.units;
}

const guestMode = () => party.role === "guest" && party.accepted;
function partyPage() {
  let a = party;
  page(
    "ชานชาลาเพื่อน · 2 คน",
    a.role
      ? "<p>" +
          esc(a.status) +
          "</p>" +
          (a.code && !a.accepted
            ? '<div class="invite">' +
              a.code +
              "</div>" +
              btn("คัดลอกรหัส", "copyCode()", true, 36) +
              "<br><small>ส่งรหัสนี้ให้เพื่อนที่ไว้ใจเท่านั้น</small><br>"
            : "") +
          (a.request
            ? actor(a.request) +
              " " +
              esc(a.request.name) +
              " ขอเข้าโลก<br>" +
              btn("ยอมรับ", "approveVisitor()", true, 28) +
              btn("ปฏิเสธ", "rejectVisitor()")
            : "") +
          (a.accepted
            ? "<p>อยู่กับ " +
              esc(a.friend?.name || "เพื่อน") +
              " • เดินคู่กันได้ในระยะ 9 ช่อง</p>" +
              btn("กลับไปเล่น", "resume()", true, 30) +
              btn("ส่งหัวใจ", "sendHeart()", false, 28)
            : "") +
          btn(
            guestMode() ? "กลับโลกของฉัน" : "ปิดการเชื่อมต่อ",
            "leaveWorld()",
            false,
            32,
          )
      : "<p>เดินสำรวจ ชมวิว เก็บของ และช่วยกันสู้ในโลกเจ้าบ้าน ของและรางวัลเข้าเซฟเจ้าบ้าน แขกใช้ตัวละครชั่วคราว</p><small>เปิดเฉพาะเมื่อเล่นออนไลน์ • ใช้ PeerJS เชื่อมต่อโดยตรงหรือผ่านตัวกลาง ผู้ร่วมเล่นอาจเห็น IP ของคุณ</small><br>" +
          btn("เปิดห้องเชิญเพื่อน", "connectParty(true)", true, 36) +
          '<hr><input class="paper" id="joinCode" maxlength="12" autocapitalize="characters" placeholder="รหัสห้อง 10 ตัว">' +
          btn("เข้าโลกเพื่อน", "connectParty(false)", false, 37),
  );
}
function disconnectParty() {
  const a = party;
  party = {};
  a.conn?.close();
  a.peer?.destroy();
  if (a.original) {
    p = a.original;
    room = null;
    resetJourney();
    shots = [];
    previousHud = hotState = "";
    lastMini = -1;
  }
}
function leaveWorld(reason = "กลับมาเล่นออฟไลน์แล้ว") {
  if (!party.role) return;
  const guest = guestMode();
  disconnectParty();
  if (
    playing &&
    (guest ||
      (!$("shade").hidden &&
        $("panel").dataset?.title === "ชานชาลาเพื่อน · 2 คน"))
  )
    resume();
  note(reason);
}
function sendPacket(a, data) {
  if (a === party && a.conn?.open)
    try {
      a.conn.send(data);
    } catch {
      leaveWorld("เพื่อนหลุดจากห้อง");
    }
}
async function copyCode() {
  if (!party.code) return;
  try {
    if (window.Backpack) window.Backpack.copyInvite(party.code);
    else await navigator.clipboard.writeText(party.code);
    note("คัดลอกรหัสแล้ว");
  } catch {
    note("กดค้างที่รหัสเพื่อคัดลอก");
  }
}
function sendHeart() {
  sendPacket(party, { type: "heart" });
  resume();
  burst(p, "#ff8aaa");
}
function connectParty(host) {
  if (room || encounter) return note("ออกมาที่ลานกลางแจ้งหลังจบเหตุการณ์ก่อน");
  if (!window.Peer || !window.RTCPeerConnection)
    return note("อุปกรณ์นี้ยังไม่รองรับการเชื่อมต่อ WebRTC");
  let code = host
    ? Array.from(
        crypto.getRandomValues(new Uint8Array(10)),
        (n) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32],
      ).join("")
    : $("joinCode").value.toUpperCase().trim();
  if (!/^[A-Z2-9]{10}$/.test(code)) return note("ตรวจรหัส 10 ตัวอีกครั้ง");
  save();
  let a = (party = {
    role: host ? "host" : "guest",
    status: "กำลังเชื่อมต่อ…",
    since: Date.now(),
    last: 0,
  });
  partyPage();
  let target = "af006-" + code;
  try {
    let peer = (a.peer = new window.Peer(
      host
        ? target
        : "v-" +
            Array.from(crypto.getRandomValues(new Uint8Array(12))).join("-"),
      { secure: true },
    ));
    const fail = () => {
      if (a === party) leaveWorld("ต่อห้องไม่ได้ • เช็กอินเทอร์เน็ตและรหัสห้อง");
    };
    peer.on("error", (err) => {
      if (!a.accepted || err.type === "webrtc") fail();
    });
    peer.on("close", fail);
    peer.on("open", () => {
      if (party !== a) return;
      if (host) {
        a.code = code;
        a.status = "รอเพื่อนเข้าห้อง";
        if (
          $("panel").dataset?.title === "ชานชาลาเพื่อน · 2 คน" &&
          !$("shade").hidden
        )
          partyPage();
        else note("ห้องพร้อมแล้ว • ดูรหัสที่เมนูชวนเพื่อน");
      } else
        bindConnection(
          a,
          peer.connect(target, { reliable: true, serialization: "json" }),
        );
    });
    peer.on("connection", (c) => {
      if (a !== party || a.conn || !host) {
        c.on("open", () => c.close());
        return;
      }
      bindConnection(a, c);
    });
  } catch {
    leaveWorld("เปิดการเชื่อมต่อไม่ได้");
  }
}
function bindConnection(a, conn) {
  a.conn = conn;
  a.heard = Date.now();
  const closed = () => {
    if (party === a && a.conn === conn) leaveWorld("เพื่อนออกจากห้องแล้ว");
  };
  conn.on("close", closed);
  conn.on("error", closed);
  conn.on("open", () => {
    if (a !== party || a.conn !== conn) return;
    if (a.role === "guest") {
      a.status = "รอเจ้าบ้านยอมรับ";
      sendPacket(a, { type: "hello", hero: publicHero() });
      partyPage();
    }
  });
  conn.on("data", (m) => {
    if (a === party && a.conn === conn && m && typeof m === "object")
      receiveParty(a, m);
  });
}
function publicHero() {
  return {
    name: p.name,
    hair: p.hair,
    cut: p.cut,
    skin: p.skin,
    outfit: p.outfit,
    x: p.x,
    y: p.y,
    walk: walking,
    face,
    ride: p.riding ? p.pets[p.buddy]?.kind : -1,
    arc: arc > 0,
  };
}
function safeHero(v) {
  if (
    !v ||
    typeof v.name !== "string" ||
    ![v.x, v.y].every(Number.isFinite) ||
    v.x < 0 ||
    v.y < 0 ||
    v.x >= N ||
    v.y >= N
  )
    return null;
  let idx = (n, max) => (Number.isInteger(n) && n >= 0 && n <= max ? n : 0);
  return {
    x: v.x,
    y: v.y,
    name: v.name.slice(0, 18),
    cut: idx(v.cut, 3),
    hair: idx(v.hair, 3),
    skin: idx(v.skin, 2),
    outfit: idx(v.outfit, 5),
    face: v.face === -1 ? -1 : 1,
    walk: !!v.walk,
    arc: !!v.arc,
    ride: mounts.includes(v.ride) ? v.ride : -1,
  };
}
function approveVisitor() {
  let a = party;
  if (!a.request || a.role !== "host") return;
  a.friend = { ...a.request, x: p.x + 0.45, y: p.y };
  a.accepted = true;
  a.request = null;
  a.status = "เจ้าบ้าน";
  a.heard = Date.now();
  sendPacket(a, { type: "welcome", hero: publicHero() });
  resume();
  note("เพื่อนมาถึงแล้ว");
}
function rejectVisitor() {
  let a = party;
  a.request = null;
  const c = a.conn;
  a.conn = null;
  c?.close();
  partyPage();
}
function receiveParty(a, m) {
  a.heard = Date.now();
  let h = safeHero(m.hero);
  if (!a.accepted) {
    if (a.role === "host" && m.type === "hello" && h && !a.request) {
      if (encounter || room || voyage || vista || film || editing || look) {
        a.conn?.close();
        return;
      }
      a.request = h;
      partyPage();
    }
    if (a.role === "guest" && m.type === "welcome" && h) {
      if (encounter || room || voyage || vista || film || editing || look)
        return leaveWorld("กรุณาเข้าร่วมจากกลางแจ้ง");
      save();
      a.original = p;
      p = JSON.parse(JSON.stringify(p));
      a.accepted = true;
      a.friend = h;
      a.status = "กำลังเยี่ยมโลกเพื่อน";
      p.x = h.x;
      p.y = h.y;
      p.dartMode = false;
      p.boss = [];
      p.build = {};
      p.crops = {};
      p.loot = {};
      p.plots = [];
      shots = [];
      resetJourney();
      discover();
      resume();
      note("เข้าร่วมแล้ว • ช่วยกันสู้ได้เลย");
    }
    return;
  }
  if (m.type === "heart" && t - (a.heart ?? -2) > 1) {
    a.heart = t;
    burst(a.friend, "#ff8aaa");
    note(a.friend.name + " ส่งหัวใจ ♥");
    return;
  }
  if (a.role === "host") {
    if (["move", "hit", "collect"].includes(m.type) && h && dist(h, p) < 10)
      a.friend = h;
    if (paused || room || dist(p, a.friend) > 10) return;
    if (m.type === "hit" && t - (a.swing ?? -1) > 0.35) {
      a.swing = t;
      strike(2, 10 + p.level, a.friend);
      burst(a.friend, "#8efbff");
    }
    if (
      m.type === "collect" &&
      Number.isInteger(m.id) &&
      t - (a.pick ?? -1) > 0.28
    ) {
      let o = cells[m.id];
      if (o?.type === "resource" && active(o) && dist(o, a.friend) < 1.8) {
        a.pick = t;
        p.inv[o.sub] += 2;
        p.loot[o.id] = clock() + 24;
        xp(3);
        burst(o, "#fff799");
        note("เพื่อนเก็บ" + items[o.sub] + " +2");
        save();
      }
    }
  } else if (
    m.type === "world" &&
    h &&
    [m.day, m.time, m.weather].every(Number.isFinite) &&
    Array.isArray(m.mobs) &&
    Array.isArray(m.terrain)
  ) {
    a.friend = h;
    if (dist(p, h) > 10) {
      p.x = h.x;
      p.y = h.y;
      lastScan = "";
      discover();
    }
    p.day = m.day;
    p.time = m.time;
    p.weather = m.weather;
    a.mobs = m.mobs
      .slice(0, 180)
      .filter(
        (v) =>
          Array.isArray(v) &&
          v.length === 11 &&
          v.every(Number.isFinite) &&
          v[0] >= 0 &&
          v[1] >= 0 &&
          v[0] < N &&
          v[1] < N &&
          v[2] >= 0 &&
          v[2] < 36 &&
          v[3] >= 0 &&
          v[3] <= 11 &&
          v[5] > 0,
      )
      .map(([x, y, i, kind, hp, max, j, beast, bandit, wind, nap]) => ({
        x,
        y,
        sx: x,
        sy: y,
        i,
        kind,
        hp,
        max,
        j,
        beast,
        bandit,
        wind,
        nap: nap ? t + 0.3 : 0,
        dead: 0,
      }));
    p.build = {};
    p.loot = {};
    p.crops = {};
    for (let row of m.terrain.slice(0, 2500)) {
      if (!Array.isArray(row) || !row.every(Number.isFinite)) continue;
      let [id, b, l, k] = row;
      if (!Number.isInteger(id) || id < 0 || id >= N * N) continue;
      if (b >= 1 && b <= 8) p.build[id] = b;
      if (l) p.loot[id] = l;
      if (k) p.crops[id] = k;
    }
  }
}
function netTick() {
  let a = party;
  if (!a.role) return;
  let time = Date.now();
  if (!a.accepted) {
    if (
      (!a.code && time - a.since > 60000) ||
      (a.conn && time - a.heard > 60000)
    )
      leaveWorld("หมดเวลารอเชื่อมต่อ");
    return;
  }
  if (time - a.heard > 20000) return leaveWorld("ขาดการเชื่อมต่อ • เล่นออฟไลน์ต่อได้");
  if (time - a.last < 95 || !a.conn?.open) return;
  a.last = time;
  if (guestMode()) {
    sendPacket(a, { type: "move", hero: publicHero() });
    return;
  }
  let mobs = [];
  for (let e of nearUnits())
    if (Math.abs(e.x - p.x) < 22 && Math.abs(e.y - p.y) < 22 && alive(e))
      mobs.push([
        e.x,
        e.y,
        e.i,
        e.kind || 0,
        e.hp,
        e.max,
        e.j,
        +!!e.beast,
        +!!e.bandit,
        e.wind,
        +(e.nap > t),
      ]);
  let terrain = [];
  for (
    let y = Math.max(0, (p.y | 0) - 21);
    y <= Math.min(N - 1, (p.y | 0) + 21);
    y++
  )
    for (
      let x = Math.max(0, (p.x | 0) - 21);
      x <= Math.min(N - 1, (p.x | 0) + 21);
      x++
    ) {
      let id = y * N + x;
      if (p.build[id] || p.loot[id] > clock() || p.crops[id])
        terrain.push([id, p.build[id] || 0, p.loot[id] || 0, p.crops[id] || 0]);
    }
  sendPacket(a, {
    type: "world",
    hero: publicHero(),
    day: p.day,
    time: p.time,
    weather: p.weather,
    mobs,
    terrain,
  });
}
function helpStrike() {
  if (cd > 0) return;
  cd = 0.4;
  arc = 0.23;
  sendPacket(party, { type: "hit", hero: publicHero() });
  beep(270);
}
function visitAction() {
  let a = nearest();
  if (a?.type === "resource") {
    sendPacket(party, { type: "collect", id: a.id, hero: publicHero() });
    return;
  }
  if (["vista", "bench"].includes(a?.type)) return restView(a);
  sendHeart();
}
function worldUnits() {
  return guestMode() ? party.mobs || [] : nearUnits();
}
function drawPartner() {
  let a = party.friend;
  if (a) friendArt(a, X(a.x), Y(a.y) - elevation(a.x, a.y));
}
function friendArt(a, x, y) {
  c.save();
  c.translate(x, y);
  c.scale(a.face, 1);
  if (a.ride >= 0) {
    spritePet(a.ride, 0, 0, a.walk, false, true);
    c.translate(0, -21);
  }
  if ($("actors").naturalWidth)
    c.drawImage(
      $("actors"),
      headCol(a) * 32,
      (a.outfit * 6 + (a.walk ? Math.floor(t * 9) % 3 : 0)) * 40,
      32,
      40,
      -16,
      -37,
      32,
      40,
    );
  if (a.arc) ring(0, -13, 23, "#88f5ff");
  c.restore();
  c.save();
  c.font = "bold 10px sans-serif";
  c.textAlign = "center";
  c.fillStyle = "#152744";
  c.fillRect(x - 40, y - 55, 80, 13);
  c.fillStyle = "#a1fffc";
  c.fillText(a.name, x, y - 45, 76);
  c.restore();
}
