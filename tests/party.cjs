// Opt-in connectivity test. Uses disposable rooms and synthetic characters only.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
const rtc = require("werift");
function player(hair) {
  const store = {},
    els = {},
    noop = () => {},
    ctx = new Proxy(
      {
        createLinearGradient: () => ({ addColorStop: noop }),
        createRadialGradient: () => ({ addColorStop: noop }),
      },
      { get: (o, k) => o[k] || noop },
    );
  const env = {
    location: { protocol: "https:" },
    navigator,
    URL,
    WebSocket,
    Blob,
    crypto,
    console,
    TextEncoder,
    TextDecoder,
    fetch,
    RTCPeerConnection: rtc.RTCPeerConnection,
    RTCSessionDescription: rtc.RTCSessionDescription,
    RTCIceCandidate: rtc.RTCIceCandidate,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    performance,
    document: {
      getElementById: (id) =>
        (els[id] ??= { style: {}, dataset: {}, getContext: () => ctx }),
    },
    localStorage: {
      getItem: (k) => store[k],
      setItem: (k, v) => (store[k] = v),
    },
    innerWidth: 400,
    innerHeight: 740,
    requestAnimationFrame: noop,
  };
  env.window = env;
  env.global = env;
  env.self = env;
  const scripts = [
    "peerjs.min",
    "mobile",
    "frontier",
    "opening",
    "isles",
    "studio",
    "atlas",
    "roads",
    "wild",
    "station",
    "party",
    "game",
  ];
  const source = scripts
    .map((f) => fs.readFileSync("assets/" + f + ".js", "utf8"))
    .join(";");
  // Give each client an independent lexical environment and mock DOM.
  const run = Function(
    ...Object.keys(env),
    source + ";return code => eval(code)",
  )(...Object.values(env));
  console.log("Preparing client", hair);
  run(
    "start(1," +
      hair +
      ',0);stopFilm();p.name="Test' +
      hair +
      '";p.gold=' +
      hair +
      ";save();partyPage()",
  );
  return run;
}
async function wait(fn, what) {
  for (let j = 0; j < 400; j++) {
    if (fn()) {
      console.log("PASS", what);
      return;
    }
    await new Promise((r) => setTimeout(r, 60));
  }
  throw Error("Timeout " + what);
}
(async () => {
  const host = player(1),
    guest = player(2);
  const loop = setInterval(() => {
    host("t+=.05;netTick()");
    guest("t+=.05;netTick()");
  }, 50);
  host("connectParty(true)");
  await wait(() => host("party.code"), "create internet room");
  guest(
    '$("joinCode").value=' +
      JSON.stringify(host("party.code")) +
      ";connectParty(false)",
  );
  await wait(() => host('party.request?.name==="Test2"'), "guest request");
  assert.ok(!guest("guestMode()"));
  host("approveVisitor()");
  await wait(
    () => guest("guestMode() && party.mobs"),
    "host accepted, world sync",
  );
  guest("p.x+=2;p.y-=3;draw()");
  await wait(() => host("party.friend.y===p.y-3"), "guest position");
  guest("interact()");
  await wait(() => host("p.inv[2]===2"), "shared harvest");
  await wait(() => guest("Object.keys(p.loot).length"), "loot sync");
  host("p.x+=25; p.y-=25;meet(0);units.at(-1).x=p.x+1;");
  await wait(
    () => guest("party.mobs.some(e=>e.bandit)&&p.x===265.5"),
    "host movement and foes",
  );
  guest("helpStrike()");
  await wait(() => host("units.at(-1).hp<30"), "shared damage");
  guest("p.gold=300;save();leaveWorld()");
  assert.equal(guest("p.gold"), 2);
  assert.equal(guest("load(1).gold"), 2);
  assert.equal(host("load(1).inv[2]"), 2);
  host("disconnectParty()");
  clearInterval(loop);
  console.log("PASS disconnect, guest and host save isolation");
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
