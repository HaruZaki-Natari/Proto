// Co-op is opt-in. Nearby players share the host simulation. Distant visits simulate locally.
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
              named(a.request.name) +
              " ขอเข้าโลก<br>" +
              btn("ยอมรับ", "approveVisitor()", true, 28) +
              btn("ปฏิเสธ", "rejectVisitor()")
            : "") +
          (a.accepted
            ? "<p>อยู่กับ " +
              named(a.friend?.name || tr("เพื่อน")) +
              " • เดินแยกกันได้ทั่วโลก</p>" +
              btn("กลับไปเล่น", "resume()", true, 30) +
              btn("ส่งหัวใจ", "sendHeart()", false, 28) +
              btn(
                dual("นัดพบและแลกของ", "Meet & trade"),
                "coopPage()",
                false,
                35,
              )
            : "") +
          btn(
            guestMode() ? "กลับโลกของฉัน" : "ปิดการเชื่อมต่อ",
            "leaveWorld()",
            false,
            32,
          )
      : "<p>เดินสำรวจ ชมวิว เก็บของ และช่วยกันสู้ในโลกเจ้าบ้าน เก็บความก้าวหน้าแยกเซฟ บ้านและที่ดินเป็นของแต่ละคน</p><small>เปิดเฉพาะเมื่อเล่นออนไลน์ • ใช้ PeerJS เชื่อมต่อโดยตรงหรือผ่านตัวกลาง ผู้ร่วมเล่นอาจเห็น IP ของคุณ</small><br>" +
          btn("เปิดห้องเชิญเพื่อน", "connectParty(true)", true, 36) +
          '<hr><input class="paper" id="joinCode" maxlength="12" autocapitalize="characters" placeholder="รหัสห้อง 10 ตัว">' +
          btn("เข้าโลกเพื่อน", "connectParty(false)", false, 37),
  );
}
function disconnectParty() {
  const a = party;
  if (a.original) save();
  party = {};
  a.conn?.close();
  a.peer?.destroy();
  if (a.original) {
    p = load(a.original.slot) || a.original;
    scenery = encounter = null;
    duelZone = null;
    combatLeft = wingLift = 0;
    populate();
    initOutposts();
    resetLegends();
    prepareVillages();
    seedWonders();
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
  let target = "af011-" + code;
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
    runAngle,
    face,
    coat: p.pets[p.buddy]?.coat || 0,
    power: fieldSkill(),
    breathHeading,
    work: gathering
      ? [gathering.job, gathering.progress, gathering.tier]
      : null,
    ride: p.riding ? p.pets[p.buddy]?.kind : -1,
    arc: Math.max(0, arc),
    heading,
    weapon: p.weapon,
    cast: p.cast,
    wave: Math.max(0, wave),
    dash: t < dashUntil,
    rank: learn(49) + learn(54) + learn(64),
    north: facingNorth,
    race: p.race,
    shape: p.shape,
    height: p.height,
    hat: p.hat,
    scarf: p.scarf,
    back: p.back,
    seat: !!(vista || room?.sitting),
    inside: room ? [room.key, room.level, room.x, room.y] : null,
    pet:
      follower && !p.riding
        ? [
            p.pets[p.buddy]?.kind,
            follower.x,
            follower.y,
            +!!follower.left,
            +!!follower.moving,
          ]
        : null,
    bolts: shots
      .filter((s) => !s.hostile)
      .slice(-18)
      .map((s) => [s.x, s.y, s.dx, s.dy, +!!s.dart, +!!s.blast]),
    scene:
      scenery && !scenery.done
        ? [scenery.x, scenery.y, scenery.kind, t - scenery.birth]
        : null,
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
    outfit: idx(v.outfit, outfits.length - 1),
    face: v.face === -1 ? -1 : 1,
    walk: !!v.walk,
    runAngle: v.walk && Number.isFinite(v.runAngle) ? v.runAngle : null,
    arc: bounded(v.arc, 0.23),
    wave: bounded(v.wave, 0.46),
    heading: Number.isFinite(v.heading) ? v.heading : 0,
    weapon: idx(v.weapon, 4),
    cast: idx(v.cast, 3),
    dash: !!v.dash,
    north: !!v.north,
    seat: !!v.seat,
    rank: idx(v.rank, 3),
    race: idx(v.race, 19),
    height: idx(v.height, 4),
    shape: idx(v.shape, 4),
    hat: idx(v.hat, 12),
    scarf: idx(v.scarf, 12),
    back: idx(v.back, 12),
    inside: tuple(v.inside, 4) ? v.inside : null,
    pet:
      tuple(v.pet, 5) && idx(v.pet[0], species.length - 1) === v.pet[0]
        ? v.pet
        : null,
    bolts: Array.isArray(v.bolts)
      ? v.bolts.slice(0, 18).filter((b) => tuple(b, 6))
      : [],
    scene:
      tuple(v.scene, 4) && v.scene[2] === idx(v.scene[2], 36) ? v.scene : null,
    coat: idx(v.coat, 5),
    power: idx(v.power, 4),
    breathHeading: Number.isFinite(v.breathHeading) ? v.breathHeading : 0,
    work: tuple(v.work, 3)
      ? {
          job: idx(v.work[0], 4),
          progress: bounded(v.work[1], 1),
          tier: idx(v.work[2], 3),
        }
      : null,
    ride: mounts.includes(v.ride) ? v.ride : -1,
  };
}
function approveVisitor() {
  let a = party;
  if (!a.request || a.role !== "host") return;
  a.friend = { ...a.request, x: p.x, y: p.y };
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
      a.worldLoot = {};
      a.worldBuild = {};
      scenery = null;
      shots = [];
      resetJourney();
      discover();
      resume();
      note("เข้าร่วมแล้ว • ช่วยกันสู้ได้เลย");
    }
    return;
  }
  if (
    ["trade", "tradeReady", "tradeDone", "meetHere", "feast"].includes(m.type)
  )
    return receiveTrade(a, m);
  if (
    guestMode() &&
    m.type === "relicDrop" &&
    Number.isInteger(m.i) &&
    m.i >= 0 &&
    m.i < 36 &&
    Number.isInteger(m.tile) &&
    m.tile >= 1 &&
    m.tile <= N * N
  ) {
    const n = m.tile - 1,
      spot = { x: (n % N) + 0.5, y: Math.floor(n / N) + 0.5 };
    if (
      !room &&
      dist(p, spot) < 15 &&
      zone(spot.x, spot.y) === m.i &&
      !ld("prize" + m.i)
    ) {
      p.life["prize" + m.i] = m.tile;
      save();
      burst(spot, heirloomTint[m.i % 8]);
      note(dual("ผู้พิทักษ์ทิ้งมรดกไว้", "A guardian relic dropped"));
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
    if (
      ["move", "hit", "collect", "sleep", "adopt", "banner", "detain"].includes(
        m.type,
      ) &&
      h
    )
      a.friend = h;
    if (a.friend.inside || room || dist(p, a.friend) > 17) return;
    if (h && m.type === "banner") {
      const post = campByID.get(m.id);
      if (
        post &&
        dist(h, post) < 6 &&
        dist(p, post) < 17 &&
        [1, 2].includes(m.k)
      )
        campDo(m.id, m.k, true);
      return;
    }
    if (h && m.type === "detain" && m.i === z()) return intercept(m.i, true);
    if (h && ["sleep", "adopt"].includes(m.type) && tuple(m.pos, 2)) {
      let target = { x: m.pos[0], y: m.pos[1] };
      if (dist(h, target) > (m.type === "adopt" ? 2 : 11)) return;
      let e = units.find(
        (e) =>
          e.beast && e.kind === m.kind && alive(e) && dist(target, e) < 1.2,
      );
      if (!e) return;
      if (m.type === "sleep") {
        e.nap = t + 14;
        burst(e, "#9afcef");
      } else if (e.nap > t) {
        e.nap = 0;
        e.dead = clock() + 36;
      }
      return;
    }
    if (
      m.type === "hit" &&
      h &&
      tuple(m.pos, 2) &&
      Number.isFinite(m.r) &&
      Number.isFinite(m.damage) &&
      t - (a.swing ?? -1) > 0.035
    ) {
      let point = { x: m.pos[0], y: m.pos[1] };
      if (dist(h, point) > 16 || m.r <= 0 || m.r > 6) return;
      a.swing = t;
      strike(
        m.r,
        clamp(m.damage, 1, 5000),
        point,
        Number.isFinite(m.angle) ? m.angle : null,
        {
          element:
            Number.isInteger(m.element) && m.element >= 0 && m.element < 8
              ? m.element
              : 0,
          power: Number.isFinite(m.power) ? clamp(m.power, 0.75, 1.5) : 1,
        },
        m.move && Number.isInteger(m.move.w) && m.move.w >= 0 && m.move.w < 5
          ? {
              w: m.move.w,
              j: m.move.j === 6 ? 6 : -1,
              power: m.move.power > 0.6 ? 1 : 0,
              critical: m.move.critical === true,
              finisher: m.move.finisher === true,
            }
          : null,
      );
      burst(point, "#8efbff");
    }
    if (
      m.type === "collect" &&
      h &&
      Number.isInteger(m.id) &&
      t - (a.pick ?? -1) > 0.28
    ) {
      let o = cells[m.id];
      if (o?.type === "resource" && active(o) && dist(o, a.friend) < 1.8) {
        a.pick = t;
        p.inv[o.sub] += 2;
        if (o.sub === 1) p.stone += stoneVein(o) ? 3 : 1;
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
    Number.isSafeInteger(m.day) &&
    m.day > 0 &&
    m.time >= 0 &&
    m.time < 24 &&
    Number.isFinite(m.time) &&
    [0, 1, 2].includes(m.weather) &&
    Array.isArray(m.mobs) &&
    Array.isArray(m.terrain)
  ) {
    a.friend = h;
    p.day = m.day;
    p.time = m.time;
    if (
      Number.isFinite(m.streetTime) &&
      m.streetTime >= 0 &&
      Math.abs(m.streetTime - streetTime) > 0.35
    )
      streetTime = m.streetTime;
    p.weather = m.weather;
    a.posts = {};
    if (Array.isArray(m.posts))
      for (const row of m.posts.slice(0, 9))
        if (
          tuple(row, 3) &&
          campByID.has(row[0]) &&
          Number.isInteger(row[1]) &&
          row[1] >= 0 &&
          row[1] < 256
        ) {
          a.posts[row[0]] = row[1];
          if (row[2] > 0 && row[2] < clock() * 100 + 100)
            p.life["fire" + row[0]] = Math.round(row[2]);
        }
    a.intercept = {};
    a.times = {};
    if (
      tuple(m.case, 3) &&
      m.case[0] === zone(h.x, h.y) &&
      m.case[2] >= 1500 &&
      m.case[2] <= 2400
    ) {
      a.intercept[m.case[0]] = m.case[1];
      a.times[m.case[0]] = m.case[2];
    }
    a.mobs = m.mobs
      .slice(0, 180)
      .filter(
        (v) =>
          Array.isArray(v) &&
          [14, 16, 17].includes(v.length) &&
          v.every(Number.isFinite) &&
          v[0] >= 0 &&
          v[1] >= 0 &&
          v[0] < N &&
          v[1] < N &&
          v[2] >= 0 &&
          v[2] < 36 &&
          v[3] >= 0 &&
          Number.isInteger(v[3]) &&
          v[3] < species.length &&
          Number.isInteger(v[11]) &&
          v[11] >= 0 &&
          v[11] < 6 &&
          v[5] > 0,
      )
      .map(
        ([
          x,
          y,
          i,
          kind,
          hp,
          max,
          j,
          beast,
          bandit,
          wind,
          nap,
          coat,
          moving,
          left,
          outpost,
          guardNo,
          pulse,
        ]) => ({
          pulse: bounded(pulse, 1),
          ...(campByID.has(outpost) &&
          Number.isInteger(guardNo) &&
          guardNo >= 0 &&
          guardNo < 3
            ? { outpost, guardNo }
            : {}),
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
          coat,
          moving: !!moving,
          left: !!left,
          nap: nap ? t + 0.3 : 0,
          dead: 0,
        }),
      );
    a.worldBuild = {};
    a.worldLoot = {};
    for (let row of m.terrain.slice(0, 2500)) {
      if (!Array.isArray(row) || !row.every(Number.isFinite)) continue;
      let [id, b, l, k] = row;
      if (!Number.isInteger(id) || id < 0 || id >= N * N) continue;
      if (Number.isInteger(b) && b >= 1 && b <= 8) a.worldBuild[id] = b;
      if (l) a.worldLoot[id] = l;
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
        e.coat || 0,
        +!!e.moving,
        +!!e.left,
        e.outpost ?? -1,
        e.guardNo ?? -1,
        e.pulse || 0,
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
    streetTime,
    weather: p.weather,
    mobs,
    posts: companies[z()].map((o) => [
      o.id,
      p.posts[o.id] || 0,
      p.life["fire" + o.id] || 0,
    ]),
    case: [z(), p.assists[z()] || 0, p.escorts[z()] || 0],
    terrain,
  });
}
function tuple(v, n) {
  return Array.isArray(v) && v.length === n && v.every(Number.isFinite);
}
function bounded(v, max) {
  return Number.isFinite(v) ? clamp(v, 0, max) : 0;
}
function guestSave() {
  const a = party.original;
  return {
    ...p,
    x: a.x,
    y: a.y,
    time: a.time,
    day: a.day,
    weather: a.weather,
    auto: 0,
  };
}
function sharedArea() {
  return (
    guestMode() &&
    party.mobs &&
    !room &&
    !party.friend.inside &&
    dist(p, party.friend) < 12
  );
}
function combatUnits() {
  return sharedArea()
    ? party.mobs.concat(nearUnits().filter((e) => e.bandit))
    : nearUnits();
}
function sendHit(r, damage, o, angle, move) {
  sendPacket(party, {
    type: "hit",
    move,
    hero: publicHero(),
    r,
    damage,
    pos: [o.x, o.y],
    element: ld("element"),
    power: traitRate(2) * (1 + pathBonus(0) * 0.07),
    angle,
  });
}
function worldUnits() {
  return combatUnits();
}
function drawPartner() {
  let a = party.friend;
  if (!a) return;
  if (room) {
    if (a.inside && room.key === a.inside[0] && room.level === a.inside[1])
      friendArt(a, X(a.inside[2]), Y(a.inside[3]));
    return;
  }
  if (a.inside || dist(a, p) > Math.max(W, H) / T + 16) return;
  if (a.pet) {
    let [k, x, y, l, m] = a.pet;
    spritePet(k, X(x), Y(y) - elevation(x, y), !!m, !!l, false, a.coat);
  }
  for (let [x, y, dx, dy, dart, blast] of a.bolts)
    bolt({ x, y, dx, dy, dart, blast });
  if (
    a.scene &&
    a.scene[0] >= 0 &&
    a.scene[0] < N &&
    a.scene[1] >= 0 &&
    a.scene[1] < N &&
    (!scenery || scenery.kind !== a.scene[2])
  ) {
    let [x, y, kind, age] = a.scene;
    drawScene({ kind, birth: t - age, i: zone(x, y) }, X(x), Y(y));
  }
  friendArt(a, X(a.x), Y(a.y) - elevation(a.x, a.y));
}
function friendArt(a, x, y) {
  if (a.ride >= 0 && !room) {
    spritePet(
      a.ride,
      x,
      y,
      a.walk,
      a.power === 3 ? Math.cos(a.breathHeading) < 0 : a.face < 0,
      true,
      a.coat,
    );
    y -= mountLift(a.ride);
  }
  if (!room && a.ride < 0 && !a.dash)
    runFX(x, y, a.runAngle, tiles[Math.floor(a.y) * N + Math.floor(a.x)]);
  figure(a, x, y, a.walk, a.face, a.north, a.seat, a.arc, a.dash);
  if (a.dash)
    for (let j = 1; j <= 3; j++) {
      c.save();
      c.globalAlpha = 0.35 / j;
      figure(a, x - j * 11 * a.face, y, true, a.face, a.north, false, 0, true);
      c.restore();
    }
  if (!room) {
    skillTrails(x, y, a.power, a.face, a.breathHeading, a.ride, a.pet);
    if (a.work) fieldPose(x, y, a.work, a.face);
    else if (a.weapon !== 4)
      worldIcon(13 + a.weapon, x + a.face * 13, y - 13, 20);
    skillArt(x, y, a);
  }
  c.save();
  c.font = "bold 10px sans-serif";
  c.textAlign = "center";
  c.fillStyle = "#152744";
  c.fillRect(x - 40, y - 55, 80, 13);
  c.fillStyle = "#a1fffc";
  c.fillText(a.name, x, y - 45, 76);
  c.restore();
}
