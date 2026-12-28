// Original synthesized field sounds. One reusable noise buffer, short voices and a shared mute bus.
let roarAt = 0,
  orchestra,
  breeze,
  barTick = 0,
  nextBeat = 0,
  nextAmbience = 0,
  musicScene = -1,
  footDistance = 0,
  stepSide = 1,
  tracks = [],
  idleFrom = 0;
function wakeSound() {
  if (!p?.sound || typeof AudioContext === "undefined") return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    if (orchestra) return;
    const n = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate),
      raw = n.getChannelData(0);
    for (let i = 0; i < raw.length; i++) raw[i] = Math.random() * 2 - 1;
    breeze = n;
    orchestra = audio.createGain();
    orchestra.connect(audio.destination);
  } catch {}
}
function voice(freq, end, duration, volume, shape = "sine", delay = 0) {
  if (!orchestra || !p.sound || paused || film) return;
  let at = audio.currentTime + delay,
    amp = audio.createGain(),
    dust = shape === "air",
    osc = dust ? audio.createBufferSource() : audio.createOscillator(),
    node = osc;
  if (dust) {
    osc.buffer = breeze;
    node = audio.createBiquadFilter();
    node.type = "bandpass";
    node.Q.value = 0.8;
    osc.connect(node);
  } else osc.type = shape;
  node.frequency.setValueAtTime(freq, at);
  node.frequency.exponentialRampToValueAtTime(end, at + duration);
  amp.gain.setValueAtTime(0.00001, at);
  amp.gain.linearRampToValueAtTime(
    volume,
    at + Math.min(duration * 0.22, dust ? 0.12 : 0.024),
  );
  amp.gain.exponentialRampToValueAtTime(0.00001, at + duration);
  node.connect(amp);
  amp.connect(orchestra);
  osc.start(at);
  osc.stop(at + duration + 0.01);
}
function soundFrame(dt) {
  if (!orchestra) return;
  const on =
    p.sound && playing && !paused && !film && !voyage && !document.hidden;
  if (orchestra.gain.value !== +on) orchestra.gain.value = +on;
  if (!on) return;
  const i = z(),
    home = room || dist(center(i), p) < radiusFor(i),
    night = p.time >= 18 || p.time < 6;
  const scene = combatLeft
    ? duelZone && !duelZone.target.j
      ? 4
      : 3
    : home
      ? 2
      : night
        ? 1
        : 0;
  nextBeat -= dt;
  nextAmbience -= dt;
  if (scene !== musicScene) {
    musicScene = scene;
    barTick = nextBeat = 0;
  }
  if (!ld("quiet") && nextBeat <= 0) {
    const k = barTick++ % 16,
      fast = scene > 2,
      base = [146.83, 164.81, 130.81, 174.61][i % 4],
      tune = [
        [0, 7, 14, 0, 9, 0, 16, 14, 0, 4, 12, 0, 7, 9, 0, 0],
        [0, 0, 15, 12, 0, 7, 0, 0, 0, 10, 0, 14, 0, 0, 7, 0],
        [12, 0, 7, 9, 16, 0, 14, 0, 7, 12, 0, 19, 16, 0, 9, 0],
        [7, 0, 7, 10, 0, 15, 0, 12, 5, 7, 0, 10, 0, 5, 0, 3],
        [12, 7, 0, 3, 7, 0, 6, 0, 12, 0, 10, 7, 3, 0, 7, 6],
      ][scene],
      pitch = (n) => base * 2 ** (n / 12),
      tone = tune[k],
      bass = pitch([0, fast ? -2 : -3, 5, 7][k >> 2] - 12);
    if (k % 4 === 0) voice(bass, bass, 1.65, 0.045, "triangle");
    if (tone)
      voice(
        pitch(tone),
        pitch(tone),
        fast ? 0.36 : 1.12,
        fast ? 0.023 : 0.018,
        scene === 2 ? "triangle" : "sine",
      );
    if (fast && k % 2 === 0) voice(114, 38, 0.22, 0.07);
    if (scene === 4 || (fast && k % 4 === 3))
      voice(3000, 1200, 0.11, 0.02, "air");
    nextBeat = [0.47, 0.6, 0.36, 0.205, 0.164][scene];
  }
  if (nextAmbience > 0) return;
  nextAmbience = 0.78 + Math.random() * 0.28;
  if (p.weather === 1) {
    voice(room ? 840 : 3800, 1600, 1.86, 0.048, "air");
    for (let j = 0; j < 4; j++)
      voice(room ? 330 : 1800, 302, 0.09, 0.022, "air", j * 0.21);
  }
  if (room) {
    if (walking) stepSound("dock");
    return;
  }
  voice(270, 550, 1.95, 0.035, "air");
  const near = (o, r) => (o ? clamp(1 - dist(p, o) / r, 0, 1) : 0),
    smith = near(villages[i]?.smith, 7),
    market = near(villages[i]?.shop, 8);
  if (smith && p.time >= 7 && p.time < 18) {
    voice(1370, 1360, 0.55, 0.05 * smith);
    voice(2110, 2010, 0.23, 0.025 * smith);
    voice(5600, 3600, 0.12, 0.065 * smith, "air");
  }
  if (market && !night)
    for (let j = 0; j < 4; j++)
      voice(
        145 + 90 * (j % 2),
        110 + Math.random() * 155,
        0.17,
        0.012 * market,
        "triangle",
        j * 0.17,
      );
  if (!market && Math.random() < 0.52)
    for (let j = 0; j < 3; j++)
      voice(
        night ? 3900 : 1720 + j * 140,
        night ? 4040 : 2650,
        0.09,
        0.009,
        "sine",
        j * 0.12,
      );
  let water = 0;
  for (let a = -4; a <= 4; a++)
    for (let b = -4; b <= 4; b++)
      if (tiles[((p.y | 0) + a) * N + (p.x | 0) + b] === "water")
        water = Math.max(water, 1 - Math.hypot(a, b) / 6);
  if (water) voice(1240, 720, 1.92, 0.065 * water, "air");
  if (
    companies[i]?.some((o) => near(o, 6)) ||
    built().some((o) => o.type === "fire" && near(o, 5))
  )
    for (let j = 0; j < 5; j++)
      voice(
        500 + j * 530,
        300,
        0.07 + Math.random() * 0.14,
        0.044,
        "air",
        Math.random() * 0.9,
      );
  if (
    !combatLeft &&
    t > roarAt &&
    nearUnits().some((e) => !e.j && alive(e) && dist(e, p) < 16)
  ) {
    roarAt = t + 14;
    voice(126, 44, 1.3, 0.046, "triangle");
    voice(220, 70, 1.3, 0.14, "air");
  }
}
function stepSound(kind) {
  const pair = {
    water: [2600, 650],
    bridge: [580, 210],
    dock: [580, 210],
    path: [890, 260],
    stone: [1900, 820],
  }[kind] || [3300, 1150];
  voice(...pair, kind === "water" ? 0.22 : 0.12, 0.054, "air");
  voice(
    kind === "dock" || kind === "bridge" ? 200 : 112,
    52,
    0.092,
    0.032,
    "triangle",
  );
}
function footfall(d) {
  if (walking || combatLeft || aim) idleFrom = t;
  footDistance += d;
  if (footDistance < 0.92) return;
  footDistance = 0;
  const id = (p.y | 0) * N + (p.x | 0),
    kind = pavingKind(id);
  if (wingLift < 2) stepSound(kind);
  stepSide *= -1;
  tracks.push({ x: p.x, y: p.y, at: t, kind, side: stepSide });
  if (tracks.length > 16) tracks.shift();
}
function pavingKind(id) {
  return paving.has(id) ? "stone" : tiles[id] || "grass";
}
