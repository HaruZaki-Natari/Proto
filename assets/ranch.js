// Companion commands are available on an expandable dock and assignable to the ten shortcut slots.
const dragons = [7, 16, 21, 23],
  equines = [4, 10, 17];
const coatNames = ["ลายดั้งเดิม", "ดาว", "ริ้ว", "ด่างขาว", "อานดำ", "สายหมอก"];
const petSizes = [
  44, 79, 66, 55, 88, 70, 44, 128, 52, 84, 92, 60, 86, 77, 101, 68, 134, 94, 63,
  47, 84, 135, 58, 145,
];
function penCoat(k) {
  return Math.floor(rand(z(), k, p.day) * 6);
}
function mountLift(k) {
  return Math.round(
    Math.max(72, petSizes[k]) *
      (equines.includes(k) || [1, 9, 20].includes(k) ? 0.44 : 0.38),
  );
}
let breathHeading = 0,
  breathEnd = 0;
let spurUntil = 0,
  wardUntil = 0,
  scentUntil = 0,
  skillReady = [0, 0, 0],
  showOrders = false,
  dockStamp = "",
  mountingAt = -1;
function closeOrders() {
  showOrders = false;
  $("orders").hidden = true;
  dockStamp = "";
}
function resetField() {
  cancelWork();
  closeOrders();
  pickupFX = null;
  spentPress = false;
  fieldPointer = null;
  spurUntil = wardUntil = scentUntil = 0;
  skillReady = [0, 0, 0];
  mountingAt = -1;
  streetTime = 0;
  breathEnd = 0;
}
function ordersToggle() {
  if (paused || editing) return;
  showOrders = !showOrders;
  dockStamp = "";
  updateOrders();
}
function updateOrders() {
  const pet = p.pets[p.buddy],
    k = pet?.kind;
  if (!showOrders && dockStamp === lang) return;
  if (!showOrders) {
    $("orderName").textContent = dual("คำสั่ง", "Skills");
    $("orders").hidden = true;
    dockStamp = lang;
    return;
  }
  let timers = skillReady.map((v) => Math.max(0, Math.ceil(v - t)));
  let key = [
    lang,
    showOrders,
    p.buddy,
    p.riding,
    !!p.stay,
    !!room,
    ...timers,
  ].join("/");
  if (key === dockStamp) return;
  dockStamp = key;
  $("orderName").textContent = dual("คำสั่ง", "Skills");
  let el = $("orders");
  el.hidden = !showOrders;
  const cmd = (n, s, icon, index = -1, off = false) =>
    '<button onclick="ranchCommand(' +
    n +
    ')" ' +
    (off || timers[index] ? "disabled" : "") +
    ">" +
    glyph(icon) +
    "<span>" +
    tr(s) +
    (timers[index] ? " " + timers[index] + "s" : "") +
    "</span></button>";
  el.innerHTML =
    cmd(0, "เพื่อนสัตว์", 28) +
    cmd(1, "เครื่องมือ", 31) +
    cmd(2, "ผังทักษะ", 25) +
    (pet && !room
      ? cmd(3, p.stay ? "เรียกกลับ" : "รอตรงนี้", 36) +
        (mounts.includes(k) ? cmd(4, p.riding ? "ลงจากหลัง" : "ขึ้นขี่", 30) : "") +
        cmd(5, "เร่งฝีเท้า", 30, 0, !p.riding) +
        cmd(
          6,
          dragons.includes(k) ? "พ่นไฟ" : "คุ้มกัน",
          dragons.includes(k) ? 29 : 21,
          1,
          !!p.stay,
        ) +
        cmd(7, "ดมกลิ่น", 37, 2, !!p.stay)
      : "") +
    (!room ? cmd(8, p.dartMode ? "เก็บปืน" : "ลูกดอก", 16) : "");
}
function ranchCommand(n) {
  if (paused || editing) return;
  if (n >= 3) cancelWork();
  if (n === 0) return petPage();
  if (n === 1) return kitPage();
  if (n === 2) return skillBook();
  if (room) return note(dual("ใช้นอกอาคาร", "Outdoors only"));
  if (n === 8) {
    closeOrders();
    return p.launcher ? toggleDarts() : petPage();
  }
  const a = p.pets[p.buddy];
  if (!a) return petPage();
  if (n === 3) {
    breathEnd = wardUntil = scentUntil = 0;
    if (p.stay) {
      p.stay = null;
      beep(918);
      followPet(0);
      if (follower) follower.run = true;
    } else {
      if (p.riding) {
        p.riding = false;
        spurUntil = 0;
        follower = {
          x: clamp(p.x - face * 0.9, 0.4, N - 0.4),
          y: clamp(p.y + 0.24, 0.4, N - 0.4),
          left: face < 0,
        };
      }
      p.stay = {
        x: clamp(follower?.x ?? p.x, 0.4, N - 0.4),
        y: clamp(follower?.y ?? p.y, 0.4, N - 0.4),
      };
      followPet(0);
      beep(340);
    }
  } else if (n === 4) {
    if (!mounts.includes(a.kind))
      return note(dual("ตัวนี้ขี่ไม่ได้", "Cannot ride this companion"));
    if (
      !p.riding &&
      (p.stay ? dist(p, p.stay) > 2.8 : follower && dist(follower, p) > 3.2)
    )
      return note(
        dual("เข้าใกล้หรือเรียกคู่หูกลับก่อน", "Get closer or call your companion"),
      );
    cancelWork();
    p.riding = !p.riding;
    mountingAt = p.riding ? t : -1;
    spurUntil = 0;
    p.stay = null;
    follower = p.riding
      ? null
      : {
          x: clamp(p.x - face * 0.9, 0.4, N - 0.4),
          y: clamp(p.y + 0.24, 0.4, N - 0.4),
          left: face < 0,
        };
    beep(p.riding ? 510 : 300);
  } else {
    if (p.stay) return note(dual("เรียกคู่หูกลับก่อน", "Call your companion first"));
    if (skillReady[n - 5] > t)
      return note(
        dual("รอสกิล", "Cooldown") +
          " " +
          Math.ceil(skillReady[n - 5] - t) +
          "s",
      );
    if (n === 5 && !p.riding) return note(dual("ขึ้นขี่ก่อน", "Mount first"));
    if (n === 5) spurUntil = t + 2.5 + a.bond * 0.1;
    else if (n === 6) {
      if (dragons.includes(a.kind)) {
        const origin = !p.riding && follower ? follower : p;
        let target = combatUnits()
          .filter((v) => !v.beast && alive(v) && dist(origin, v) < 4.8)
          .sort((v, w) => dist(origin, v) - dist(origin, w))[0];
        heading = target
          ? Math.atan2(target.y - origin.y, target.x - origin.x)
          : face === 1
            ? 0
            : Math.PI;
        face = Math.sign(Math.cos(heading)) || face;
        breathHeading = heading;
        breathEnd = t + 0.58;
        if (follower) follower.left = face < 0;
        strike(4.8, 22 + p.level + 2 * a.bond, origin, breathHeading);
      } else wardUntil = t + 3.5 + a.bond * 0.15;
    } else if (n === 7) {
      scentUntil = t + 9;
      const target = combatUnits()
        .filter((e) => e.beast && alive(e) && dist(p, e) < 25)
        .sort((e, v) => dist(e, p) - dist(v, p))[0];
      if (target) {
        p.pin = { x: target.x, y: target.y };
        note(tr(species[target.kind]) + " · ⚑");
      } else note(dual("เน้นจุดเก็บของใกล้ตัว", "Nearby resources highlighted"));
    } else return;
    skillReady[n - 5] = t + [7, 12, 15][n - 5];
    beep([760, 345, 854][n - 5]);
  }
  updateOrders();
  save();
}
function ranchTick() {
  updateOrders();
}
function fieldSkill() {
  return !p.pets[p.buddy] || p.stay
    ? 0
    : wardUntil > t
      ? 2
      : dragons.includes(p.pets[p.buddy].kind) && breathEnd > t
        ? 3
        : p.riding && spurUntil > t
          ? 1
          : scentUntil > t
            ? 4
            : 0;
}
function skillTrails(x, y, mode, dir, angle, ride, pet) {
  if (mode === 1) {
    for (let j = 0; j < 8; j++) {
      let a = (t * 2 + j * 0.31) % 1;
      box(
        x - dir * (17 + a * 30),
        y + 8 + j * 2,
        9 * dir,
        2,
        j % 2 ? "#ffedc5" : "#73e8f8",
      );
    }
  }
  if (mode === 2) {
    ring(x, y - 17, 26, "#75efff");
    for (let j = 0; j < 6; j++) {
      let a = (j * Math.PI) / 3 + t * 2;
      box(x + 25 * Math.cos(a), y - 17 + 25 * Math.sin(a), 3, 3, "#f1ffff");
    }
  }
  if (mode === 3) {
    c.save();
    let kind = ride >= 0 ? ride : pet?.[0];
    const width = petSizes[kind] || 128;
    if (ride >= 0) {
      y += mountLift(kind);
    } else if (pet) {
      x = X(pet[1]);
      y = Y(pet[2]) - elevation(pet[1], pet[2]);
    }
    c.translate(
      x + Math.sign(Math.cos(angle)) * width * 0.39,
      y - width * 0.41,
    );
    if (quality) glow(0, 0, 22, "#ffaf5499");
    c.rotate(angle);
    for (let j = 0; j < 51; j++) {
      let f = (j * 0.739 + t * 3) % 1,
        r = (f * 22 + 2) * Math.sin(3 * j);
      box(
        f * 113,
        r,
        8 + f * 8,
        5 + f * 7,
        ["#ff5b32", "#ff9857", "#fff278"][j % 3],
      );
    }
    c.restore();
  }
  if (mode === 4) ring(x, y, ((t * 1.1) % 1) * 78, "#f7d594");
}
function ranchArt(x, y) {
  const a = p.pets[p.buddy];
  skillTrails(
    x,
    y,
    fieldSkill(),
    face,
    breathHeading,
    p.riding ? a?.kind : -1,
    a && follower ? [a.kind, follower.x, follower.y] : null,
  );
  if (!p.stay && scentUntil > t) {
    for (const o of localObjects(7))
      if (o.type === "resource" && active(o))
        ring(
          X(o.x),
          Y(o.y) - elevation(o.x, o.y),
          12 + Math.sin(4 * t) * 2,
          "#e0fd88",
        );
    for (const e of combatUnits())
      if (e.beast && alive(e) && dist(e, p) < 10)
        ring(X(e.x), Y(e.y) - elevation(e.x, e.y), 20, "#f8d974");
  }
}
function stableFrame(k, coat) {
  return [
    (((coat % 3) * 6) / 17) * 100,
    ((k + 24 * Math.floor(coat / 3)) / 47) * 100,
  ];
}
function petIcon(k, coat = 0) {
  const [x, y] = stableFrame(k, coat);
  return (
    '<i class="petIcon" style="background-position:' + x + "% " + y + '%"></i>'
  );
}
function spritePet(
  k,
  x,
  y,
  moving = true,
  flip = false,
  big = false,
  coat = 0,
  mini = false,
) {
  const a = $("pets");
  if (!a.naturalWidth && !a.width) return;
  const f = moving
    ? 1 + (Math.floor(t * (big && spurUntil > t ? 13 : big ? 9 : 6.5)) % 4)
    : (t + k * 0.37 + coat * 0.43) % 4.4 < 0.26
      ? 5
      : 0;
  let w = mini
    ? Math.min(74, petSizes[k])
    : big
      ? Math.max(72, petSizes[k])
      : petSizes[k];
  let h = (w * 52) / 72;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (flip) c.scale(-1, 1);
  c.drawImage(
    a,
    (f + 6 * (coat % 3)) * 72,
    (k + 24 * Math.floor(coat / 3)) * 52,
    72,
    52,
    -w / 2,
    -h + 3,
    w,
    h,
  );
  if (big) {
    let v = -mountLift(k);
    box(-11, v - 1, 19, 8, "#4c2834");
    box(-10, v, 17, 6, "#cf6841");
    box(-10, v + 5, 17, 1, "#ffd876");
    box(-8, v - 3, 13, 5, "#593747");
    box(-6, v - 3, 10, 1, "#e3985b");
    box(-3, v + 3, 3, 9, "#673138");
    box(-4, v + 11, 5, 2, "#fbc875");
  }
  c.restore();
}
