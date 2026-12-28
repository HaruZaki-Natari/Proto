// Optional DOM smoke test (jsdom). Run from the project root.
const { JSDOM } = require("jsdom"),
  fs = require("fs"),
  assert = require("node:assert/strict");
const html = fs
  .readFileSync("assets/index.html", "utf8")
  .replace(
    /<script src="(.*?)"><[/]script>/g,
    (_, f) => "<script>" + fs.readFileSync("assets/" + f, "utf8") + "</script>",
  );
const errors = [];
const dom = new JSDOM(html, {
  url: "https://localhost/",
  runScripts: "dangerously",
  beforeParse(w) {
    w.addEventListener("error", (e) => errors.push(e.message));
    w.ResizeObserver = class {
      observe() {}
    };
    w.requestAnimationFrame = () => {};
    w.HTMLCanvasElement.prototype.getContext = () =>
      new Proxy(
        {
          createLinearGradient: () => ({ addColorStop() {} }),
          createRadialGradient: () => ({ addColorStop() {} }),
        },
        { get: (o, k) => o[k] || (() => {}) },
      );
    w.HTMLElement.prototype.setPointerCapture = () => {};
  },
});
const win = dom.window,
  d = win.document,
  id = (v) => d.getElementById(v),
  buttons = () => Array.from(d.querySelectorAll("#panel button"));
function click(v) {
  let el = buttons().find((e) => e.textContent.includes(v));
  assert.ok(el, v + " missing " + id("panel").textContent + errors);
  el.click();
  assert.deepEqual(errors, []);
}
function bag() {
  id("bagBtn").click();
}
id("splash").click();
// Android reports the physical cutout on the other side after a half-turn.
// HUD insets must change without narrowing the title or world canvas.
win.devicePixelRatio = 3;
for (const [w, h] of [
  [1024, 768],
  [640, 360],
  [780, 360],
  [800, 360],
  [840, 360],
]) {
  win.innerWidth = w;
  win.innerHeight = h;
  win.onresize();
  const surface = id("world");
  const size = [surface.width, surface.height];
  assert.ok(Math.abs(surface.width / surface.height - w / h) < 0.01);
  for (const left of [true, false]) {
    win.setSafeArea(left ? 100 : 0, 0, left ? 0 : 100, 48);
    const edge = (k) =>
      d.documentElement.style.getPropertyValue("--device-" + k);
    assert.deepEqual(
      [edge("l"), edge("r"), edge("b")],
      left ? ["34px", "0px", "16px"] : ["0px", "34px", "16px"],
    );
    assert.deepEqual([surface.width, surface.height], size);
  }
}
win.setSafeArea(0, 0, 0, 0);
console.log(
  "DOM PASS landscape viewport ratios from 4:3 to 21:9 and both cutout orientations",
);
assert.equal(d.documentElement.lang, "en");
assert.match(id("panel").textContent, /Begin journey/);
click("English");
click("ไทย");
assert.equal(id("runBtn").textContent.trim(), "วิ่ง");
click("เลือกเซฟ");
click("4 – 6");
assert.ok(buttons().some((b) => b.textContent.includes("ช่อง 6")));
click("1 – 3");
click("ช่อง 1");
click("เอลฟ์");
click("สูงมาก");
click("อวบ");
id("heroName").value = "เรน<em>1";
click("หน้าตา");
click("มวยคู่");
click("แดง");
click("โกโก้");
click("ชุด");
click("ใบชา");
assert.equal(id("heroName").value, "เรน<em>1");
click("พรสวรรค์");
click("นักดาบ");
click("เริ่มการเดินทาง");
assert.equal(id("reel").hidden, false);
win.onresize();
assert.ok(
  Math.abs(
    id("reel").width / id("reel").height - win.innerWidth / win.innerHeight,
  ) < 0.01,
);
id("skip").click();
assert.equal(id("shade").hidden, true);
win.frame(20);
bag();
assert.equal(d.querySelectorAll(".empty").length, 12);
assert.equal(d.querySelectorAll(".who em").length, 0);
let save = () => JSON.parse(win.localStorage.getItem("aetherfall.0011"));
assert.deepEqual(
  [save().hair, save().cut, save().skin, save().outfit],
  [2, 2, 2, 1],
);
assert.deepEqual([save().race, save().height, save().shape], [1, 4, 3]);
click("แต่งตัว");
assert.equal(
  buttons().some((e) => e.textContent === "เผ่า"),
  false,
);
click("ชุด");
assert.equal(d.querySelectorAll("button:disabled").length, 12);
click("ราตรี");
click("บันทึกชุด");
assert.equal(save().outfit, 2);
click("ระบบ");
click("กราฟิก");
click("ประหยัด");
click("มุมกว้าง");
click("ลดแสงวาบ");
assert.deepEqual(JSON.parse(win.localStorage.getItem("af.video")), {
  quality: 0,
  zoom: 0.85,
  softFlash: true,
});
click("กลับ");
click("จัดปุ่ม");
click("ลากย้าย");
d.querySelector("#editor .gold").click();
bag();
click("ตัวละคร");
click("ผังทักษะ");
click("✕");
bag();
click("ผจญภัย");
click("ที่ดิน");
click("✕");
id("questBtn").click();
click("รถด่วน");
click("นำทาง");
assert.ok(save().pin);
id("questBtn").click();
click("จดหมาย");
click("✕");
let b = id("hit");
b.onpointerdown({ pointerId: 1, clientX: 5, clientY: 5 });
b.onpointermove({ pointerId: 1, clientX: 50, clientY: 10 });
win.frame(50);
b.onpointerup({ pointerId: 1, clientX: 50, clientY: 10 });
win.frame(70);
assert.deepEqual(errors, []);
assert.equal(d.querySelectorAll("#belt button").length, 10);
bag();
click("ระบบ");
click("หน้าหลัก");
click("เลือกเซฟ");
click("ช่อง 1");
assert.ok(id("reel").hidden);
console.log(
  "DOM PASS creation, cosmetics, bag, video, editor, skill tree, land, quests, aim, reload",
);
bag();
click("ระบบ");
click("ชวนเพื่อน");
assert.ok(id("joinCode"));
click("✕");
bag();
click("ระบบ");
click("หน้าหลัก");
click("ตั้งค่า");
click("✕");
click("เลือกเซฟ");
click("จัดการ");
id("slotName").value = "ทดสอบ";
click("บันทึกชื่อ");
assert.equal(save().slotName, "ทดสอบ");
click("จัดการ");
click("คัดลอก");
assert.ok(win.localStorage.getItem("aetherfall.0012"));
click("จัดการ");
click("ลบเซฟ");
click("ยืนยันลบเซฟ");
assert.equal(save(), null);
click("กู้คืน");
assert.equal(save().slotName, "ทดสอบ");
click("หน้าหลัก");
click("สำรองเซฟ");
let exported = "";
win.Backpack = { write: (data) => (exported = data) };
click("ช่อง 1");
assert.deepEqual(JSON.parse(exported), save());
for (const data of [
  "{",
  "{}",
  ...[
    { hot: [] },
    { race: 20 },
    { shape: -1 },
    { hot: [4, 7, 8, 3, null, 12, 99, null, 2, null] },
    { homes: { 1: { theme: 1, roof: 0, plan: 1, decor: { 14: 1 } } } },
    { closet: [37] },
    { tools: [1, 2, 4] },
    { twigs: { bad: 7 } },
    { suits: [5] },
    { stay: { x: -1, y: 66 } },
    { stone: -8 },
    { pets: [{ kind: 4, bond: 1, name: "Cedar", coat: 6 }] },
    { lessons: [99] },
    { fine: -2 },
    { favors: { 2: -4 } },
    { job: 3 },
    { inv: null },
    { chest: {} },
    { plots: [null] },
    { gates: [57] },
    { pets: [{ kind: 17 }] },
    { name: 12 },
    { x: -1 },
    { version: 99 },
  ].map((v) => JSON.stringify({ ...save(), ...v })),
]) {
  win.importText(data);
  assert.equal(win.localStorage.getItem("aetherfall.0013"), null);
  assert.deepEqual(save(), JSON.parse(exported));
}
win.importText(exported);
assert.deepEqual(JSON.parse(win.localStorage.getItem("aetherfall.0013")), {
  ...save(),
  slot: 3,
});
click("ช่อง 3");
assert.ok(id("reel").hidden);
assert.deepEqual(errors, []);
console.log(
  "DOM PASS offline party menu, title, rename, duplicate, delete, restore, file round trip and invalid imports",
);
function touch(type, idNum, x) {
  let e = new win.MouseEvent(type, { bubbles: true, clientX: x, clientY: 90 });
  Object.defineProperty(e, "pointerId", { value: idNum });
  id("world").dispatchEvent(e);
}
for (let [x, goal] of [
  [380, 1.55],
  [135, 0.67],
]) {
  touch("pointerdown", 1, 100);
  touch("pointerdown", 2, 200);
  touch("pointermove", 2, x);
  touch("pointerup", 1, 100);
  touch("pointerup", 2, x);
  assert.equal(JSON.parse(win.localStorage.getItem("af.video")).zoom, goal);
}
bag();
click("ระบบ");
click("ภาษา");
click("English");
assert.equal(d.documentElement.lang, "en");
bag();
assert.match(id("panel").textContent, /System/);
click("Explore");
assert.match(id("panel").textContent, /Build/);
click("Build");
assert.match(id("panel").textContent, /Cabin/);
click("✕");
id("belt").lastElementChild.click();
click("Map");
click("✕");
assert.equal(
  JSON.parse(win.localStorage.getItem("aetherfall.0013")).hot[9],
  11,
);
assert.deepEqual(errors, []);
console.log(
  "DOM PASS English title, Thai character creation, locked race, language switching, 10th quick slot, two-finger zoom limits",
);
// Press, release, loss of capture and click are distinct Android pointer events.
const use = id("use");
function press(evt, ptr = 13) {
  const e = new win.MouseEvent(evt, { bubbles: true, button: 0, detail: 1 });
  Object.defineProperty(e, "pointerId", { value: ptr });
  use.dispatchEvent(e);
}
win.eval("Object.assign(p,center(5));p.x+=2;p.y-=3;resetInput();update(.02)");
press("pointerdown");
win.workTick(0.15);
press("pointerup");
press("click");
assert.equal(win.eval("p.inv[2]"), 0);
press("pointerdown");
press("pointercancel");
win.workTick(1);
assert.equal(win.eval("p.inv[2]"), 0);
press("pointerdown");
win.workTick(0.8);
press("pointerup");
press("click");
assert.equal(win.eval("p.inv[2]"), 2);
assert.equal(win.eval("gathering"), null);
assert.equal(id("shade").hidden, true);
win.eval("p.x+=1;update(.01)");
win.onkeydown({ code: "KeyE" });
win.workTick(0.3);
win.onkeyup({ code: "KeyE" });
assert.equal(win.eval("gathering"), null);
win.onkeydown({ code: "KeyE" });
win.workTick(0.8);
win.onkeyup({ code: "KeyE" });
assert.equal(win.eval("p.inv[2]"), 4);
id("orderBtn").click();
assert.equal(id("orders").hidden, false);
const cmd = (s) => {
  const el = [...d.querySelectorAll("#orders button")].find((b) =>
    b.textContent.includes(s),
  );
  assert.ok(el, s + " absent");
  el.click();
};
cmd("Tools");
assert.match(id("panel").textContent, /Pickaxe/);
assert.doesNotMatch(id("panel").textContent, /[ก-๛]/);
click("✕");
win.eval("addPet(4,2);followPet(.02)");
id("orderBtn").click();
cmd("Stay");
cmd("Recall");
cmd("Mount");
assert.ok(win.eval("p.riding"));
cmd("Sprint");
assert.match(id("orders").textContent, /Sprint [67]s/);
cmd("Dismount");
assert.ok(!win.eval("p.riding"));
assert.deepEqual(errors, []);
console.log(
  "DOM PASS touch and keyboard hold, release, cancellation, tools and mounted commands",
);
win.eval("closeOrders();Object.assign(p,center(5));resetInput();update(.02)");
assert.equal(id("runBtn").textContent.trim(), "Run");
id("runBtn").click();
assert.equal(id("runBtn").getAttribute("aria-pressed"), "true");
win.onkeydown({ code: "KeyD" });
win.eval("update(.05)");
assert.equal(win.eval("runAngle"), 0);
win.onkeyup({ code: "KeyD" });
win.onkeydown({ code: "KeyF" });
assert.equal(id("runBtn").getAttribute("aria-pressed"), "false");
win.eval("p.x=80.5;p.y=.5;update(.03)");
assert.equal(id("context").textContent, "Explore");
assert.match(id("hint").textContent, /Tunnel → /);
assert.doesNotMatch(id("hint").textContent, /[ก-๛]/);
press("pointerdown");
press("pointerup");
press("click");
assert.equal(win.eval("p.y"), 957.5);
assert.equal(JSON.parse(win.localStorage.getItem("aetherfall.0013")).y, 957.5);
assert.deepEqual(errors, []);
console.log("DOM PASS bilingual run toggle and one-tap tunnel arrival");
// Hold the stick with the primary touch, then dash with a second pointer.
win.eval(
  "Object.assign(p,center(5));resetInput();setRun(true);roll=0;update(.01)",
);
const stick = id("stick"),
  dodge = id("rollBtn");
stick.getBoundingClientRect = () => ({ x: 0, y: 0, width: 100, height: 100 });
function finger(el, type, n, x, y) {
  const ev = new win.Event(type, { bubbles: true, cancelable: true });
  Object.assign(ev, {
    pointerId: n,
    isPrimary: n === 1,
    button: 0,
    pointerType: "touch",
    clientX: x,
    clientY: y,
  });
  el.dispatchEvent(ev);
}
finger(stick, "pointerdown", 1, 80, 20);
const before = win.eval("p.x");
finger(dodge, "pointerdown", 2, 400, 320);
assert.ok(win.eval("t<dashUntil && dodgeX>.7 && dodgeY<-.7 && stickID===1"));
finger(stick, "pointercancel", 2, 0, 0);
finger(dodge, "pointerup", 2, 400, 320);
win.eval("update(.05)");
assert.ok(win.eval("p.x") > before + 0.44);
assert.equal(win.eval("stickID"), 1);
finger(stick, "pointermove", 1, 50, 85);
win.eval("t+=.25;update(.05)");
assert.ok(
  win.eval("walking && ay===1 && ax===0 && runEnabled && runAngle>1.55"),
);
finger(stick, "pointerup", 1, 50, 85);
assert.ok(win.eval("stickID===null&&ay===0"));
win.eval("t+=2;update(.05);roll=0");
win.onkeydown({ code: "KeyA" });
win.onkeydown({ code: "ShiftLeft" });
assert.equal(win.eval("dodgeX"), -1);
win.onkeyup({ code: "KeyA" });
win.onkeyup({ code: "ShiftLeft" });
win.journal();
click("Life & trades");
click("Regional collection");
click("Arms");
click("Dirk");
assert.ok(id("panel").textContent.includes("Make"));
win.eval("resume();journal()");
click("Camps & flags");
click("Track raiders");
assert.ok(win.eval("p.pin&&camps.some(a=>dist(a,p.pin)<.01&&hostileCamp(a))"));
assert.deepEqual(errors, []);
console.log(
  "DOM PASS simultaneous touch dash, joystick continuity, keyboard, collection and raider tracking",
);
win.eval("resume();skillBook(9)");
click("Track school");
assert.ok(
  win.eval(
    'p.pin&&objects.some(o=>o.type==="venue"&&o.sub===3&&dist(o,p.pin)<.1)',
  ),
);
win.eval("classPage()");
assert.ok(id("panel").textContent.includes("Evolution"));
click("✕");
win.fish();
const holdLine = id("pressure");
finger(holdLine, "pointerdown", 11, 1, 1);
assert.ok(win.eval("angling.pressure"));
finger(holdLine, "pointercancel", 11, 1, 1);
assert.ok(!win.eval("angling.pressure"));
click("✕");
assert.equal(win.eval("fishStart"), 0);
win.eval("titleScreen();slotTools(3)");
click("Pin slot");
win.titleScreen();
assert.equal(win.eval("frontHero.slot"), 3);
assert.match(id("panel").textContent, /Google/);
win.googleAccount();
assert.match(id("panel").textContent, /Drive/);
win.slotTools(3);
click("Unpin slot");
assert.equal(win.pinnedSlot(), 0);
assert.deepEqual(errors, []);
console.log(
  "DOM PASS skill tracker, class tree, touch fishing, pin toggling and Google picker fallback",
);
dom.window.close();
