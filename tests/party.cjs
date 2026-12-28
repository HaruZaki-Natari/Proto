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
    "camps",
    "outposts",
    "patrol",
    "life",
    "guild",
    "adventure",
    "horizons",
    "soundscape",
    "legends",
    "hearth",
    "wonders",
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
  host("p.inv[0]=2;offerTrade(0)");
  guest("p.inv[1]=2;offerTrade(1)");
  await wait(
    () => host("party.wanted===1") && guest("party.wanted===0"),
    "two-way offer",
  );
  host("readyTrade()");
  guest("offerTrade(-1)");
  await wait(
    () => host("!party.ready&&party.wanted==null&&p.inv[0]===2"),
    "withdrawal cancels pending approvals",
  );
  guest("offerTrade(1)");
  await wait(() => host("party.wanted===1"), "revised offer");
  guest("readyTrade()");
  host("readyTrade()");
  await wait(
    () =>
      host("p.inv[0]===1&&p.inv[1]===1") && guest("p.inv[0]===1&&p.inv[1]===1"),
    "both confirmed and paid once",
  );
  host("signalHere()");
  await wait(
    () => guest("party.rally&&dist(p,party.rally)===0"),
    "meeting point",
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
  for (const peer of [host, guest])
    peer(
      "globalThis.raid=companies[5].find(hostileCamp);p.x=raid.x;p.y=raid.y;nearCache=null;ensureView()",
    );
  await wait(
    () =>
      guest(
        "sharedArea() && party.mobs.filter(e=>e.outpost===raid.id).length===3",
      ),
    "three raiders synced",
  );
  guest("campDo(raid.id,1)");
  await wait(
    () => host("campBits(raid)===16") && guest("campBits(raid)===16"),
    "guest burns the supply store",
  );
  guest("strike(3.2,1000)");
  await wait(
    () => host("!remaining(raid)") && guest("!remaining(raid)"),
    "host records three surrenders",
  );
  guest("campDo(raid.id,2)");
  await wait(
    () => host("p.camps.includes(raid.id)") && guest("!hostileCamp(raid)"),
    "shared flag raised",
  );
  for (const peer of [host, guest])
    peer("Object.assign(p,center(5));p.time=8+17/60");
  await wait(
    () => guest("sharedArea() && townCase(5).chase"),
    "theft near both players",
  );
  guest("p.x+=townCase(5).thief.x;p.y+=townCase(5).thief.y;intercept(5)");
  await wait(
    () => host("p.catches===1") && guest("townCase(5).escort"),
    "guest intercept and host escort",
  );
  for (const peer of [host, guest])
    peer(
      "p.x=clearingAt[5].x;p.y=clearingAt[5].y+1;nearCache=null;ensureView()",
    );
  host("units.find(e=>!e.j&&e.i===5).pulse=.6");
  await wait(
    () => guest("sharedArea()&&party.mobs.some(e=>!e.j&&e.pulse>.5)"),
    "boss telegraph reaches guest",
  );
  host("strike(2,9999)");
  await wait(() => guest("ld('prize5')>0"), "boss drop reaches nearby guest");
  guest("exploreSite(discoveries(2,false).find(o=>o.kind==='prize'));resume()");
  assert.ok(
    guest("!ld('prize5')&&ld('keepsakes')&32") && host("ld('prize5')>0"),
  );
  guest("draw();p.gold=300;save();leaveWorld()");
  assert.ok(guest("hostileCamp(raid)&&!p.camps.includes(raid.id)"));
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
