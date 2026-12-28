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
    "english",
    "languages",
    "traveler",
    "districts",
    "borders",
    "venues",
    "happenings",
    "radiance",
    "field",
    "ranch",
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
  guest("interact();workTick(.25)");
  await wait(
    () => host("party.friend.work?.job===2"),
    "visible harvesting animation",
  );
  guest("workTick(1)");
  await wait(() => host("p.inv[2]===2"), "shared harvest");
  await wait(() => guest("Object.keys(p.loot).length"), "loot sync");
  guest(
    'menu();if(!paused||!$("panel").innerHTML.includes("bag"))throw Error("bag");resume();p.x+=201;p.y+=171;update(.01);save()',
  );
  await wait(
    () => host("dist(p,party.friend)>200"),
    "independent movement outside host region",
  );
  host("p.x+=25;p.y-=25;meet(0);units.at(-1).x=p.x+1");
  await wait(
    () => guest("party.mobs.some(e=>e.bandit)&&dist(p,party.friend)>200"),
    "host movement without pulling guest",
  );
  guest(
    "p.x=party.friend.x;p.y=party.friend.y;p.weapon=0;attack(0);wave=.41;dashUntil=t+1;shots.push({x:p.x,y:p.y,dx:1,dy:0,life:1})",
  );
  await wait(
    () =>
      host(
        "units.at(-1).hp<30&&party.friend.dash&&party.friend.wave>0&&party.friend.bolts.length>0",
      ),
    "shared damage, dash, spells and projectiles",
  );
  host("draw();p.race=3;wave=.44");
  await wait(
    () => guest("party.friend.race===3&&party.friend.wave>0"),
    "host animation visible to guest",
  );
  host("p.outfit=14;addPet(23,4);selectPet(0,true)");
  await wait(
    () =>
      guest(
        "party.friend.outfit===14&&party.friend.ride===23&&party.friend.coat===4",
      ),
    "new outfit and mounted dragon coat",
  );
  host("ranchCommand(4);ranchCommand(3)");
  await wait(
    () => guest("party.friend.pet?.[0]===23&&!party.friend.pet[4]"),
    "parked dragon on guest screen",
  );
  guest("Object.assign(p,center(5));dashUntil=0;setRun(true);ax=1;update(.05)");
  assert.equal(guest("publicHero().runAngle"), 0);
  await wait(
    () => host("party.friend.runAngle===0"),
    "running visible to host",
  );
  guest("p.x=80.5;p.y=.5;ensureView();interact()");
  await wait(
    () => host("party.friend.y===N-2.5 && p.y<N/2"),
    "tunnel crossing without dragging host",
  );
  guest("draw();p.gold=300;save();leaveWorld()");
  assert.equal(guest("p.gold"), 300);
  assert.equal(guest("load(1).gold"), 300);
  assert.equal(guest("dist(p,center(5))"), 0);
  assert.equal(host("load(1).inv[2]"), 2);
  assert.notEqual(host("load(1).gold"), 300);
  host("disconnectParty()");
  clearInterval(loop);
  console.log("PASS disconnect, guest and host save isolation");
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
