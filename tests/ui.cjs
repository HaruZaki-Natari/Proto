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
click("เลือกเซฟ");
click("4 – 6");
assert.ok(buttons().some((b) => b.textContent.includes("ช่อง 6")));
click("1 – 3");
click("ช่อง 1");
id("heroName").value = "เรน<em>1";
click("มวยคู่");
click("แดง");
click("โกโก้");
click("ใบชา");
assert.equal(id("heroName").value, "เรน<em>1");
click("นักดาบ");
click("เริ่มการเดินทาง");
assert.equal(id("reel").hidden, false);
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
click("แต่งตัว");
assert.equal(d.querySelectorAll("button:disabled").length, 2);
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
assert.equal(d.querySelectorAll("#belt button").length, 4);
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
dom.window.close();
