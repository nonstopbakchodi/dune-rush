const $ = (s) => document.getElementById(s),
  T = THREE,
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(72, 1, 0.03, 130),
  r = new T.WebGLRenderer({ antialias: true }),
  V = T.Vector3;
document.body.append(r.domElement);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFShadowMap;
r.shadowMap.autoUpdate = false;
r.shadowMap.needsUpdate = true;
function resize() {
  r.setPixelRatio(
    $("quality").value === "Low" ? 0.8 : Math.min(1.45, devicePixelRatio),
  );
  r.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
onresize = resize;
resize();
scene.background = new T.Color(0x72cde2);
scene.fog = new T.FogExp2(0xffe6bb, 0.021);
const sun = new T.DirectionalLight(0xffedd3, 2.25);
sun.position.set(13, 24, 9);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -32,
  right: 32,
  top: 32,
  bottom: -32,
  far: 80,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.025;
scene.add(sun, new T.HemisphereLight(0xfffaff, 0xffc4aa, 1.65));
const cube = new T.BoxGeometry(),
  materials = {},
  walls = [],
  staticParts = [];
function box(p, x, y, z, w, h, d, c) {
  let m = new T.Mesh(
    cube,
    (materials[c] ??= new T.MeshStandardMaterial({
      color: c,
      roughness: 0.84,
    })),
  );
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  p.add(m);
  if (p === scene) staticParts.push(m);
  return m;
}
function wall(x, z, w, d, h, c) {
  walls.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h]);
  return box(scene, x, h / 2, z, w, h, d, c);
}
const sand = 0xe0a35f,
  wood = 0x85432a,
  ink = 0x182538,
  teal = 0x117775,
  cream = 0xffdb92;
let batches = [];
function arena(n) {
  for (let m of batches) {
    scene.remove(m);
    m.dispose();
  }
  batches = [];
  walls.length = staticParts.length = 0;
  scene.background.setHex(0x72cde2);
  scene.fog.color.setHex(0xffe6bb);
  sun.intensity = 2.25;
  if (n) buildMap(n);
  else {
    box(scene, 0, -0.1, 0, 48, 0.2, 48, 0xeab872);
    for (let i = 0; i < 350; i++)
      box(
        scene,
        Math.random() * 42 - 21,
        0.003,
        Math.random() * 42 - 21,
        0.15 + Math.random() * 0.7,
        0.004,
        0.09,
        0xd9a661,
      );
    for (let j = 0; j < 4; j++)
      for (let i = -3; i <= 3; i++) {
        let a = i * 6,
          b = j % 2 ? 22 : -22,
          x = j < 2 ? a : b,
          z = j < 2 ? b : a,
          h = 5 + Math.random() * 5;
        wall(x, z, 6, 6, h, [sand, 0xd98b54, 0xffce85][(i + j + 6) % 3]);
        box(scene, x, h, z, 6.4, 0.3, 6.4, cream);
        for (let k of [-1.4, 1.4]) {
          let u = x + (j < 2 ? k : -Math.sign(b) * 3.04),
            v = z + (j < 2 ? -Math.sign(b) * 3.04 : k);
          box(
            scene,
            u,
            3.8,
            v,
            j < 2 ? 1.2 : 0.12,
            1.7,
            j < 2 ? 0.12 : 1.2,
            teal,
          );
          box(
            scene,
            u,
            4.75,
            v,
            j < 2 ? 1.6 : 0.8,
            0.18,
            j < 2 ? 0.8 : 1.6,
            wood,
          );
        }
        if (i % 3 == 0) {
          box(scene, x, 6, z, 2, 13, 2, sand);
          box(scene, x, 12, z, 2.7, 0.4, 2.7, wood);
          box(scene, x, 13, z, 1.6, 1.9, 1.6, teal);
          box(scene, x, 14, z, 2.2, 0.4, 2.2, cream);
        }
      }
    for (let x of [-9, 9])
      for (let z of [-8, 8]) {
        wall(x, z, 6, 6, 4.6, sand);
        box(scene, x, 4.6, z, 6.4, 0.4, 6.4, cream);
        for (let i = -2; i <= 2; i++) {
          box(scene, x + i, 4.15, z, 0.22, 0.22, 6.8, wood);
          box(scene, x, 4.15, z + i, 6.8, 0.22, 0.22, wood);
        }
        for (let k of [-1, 1]) {
          box(scene, x + k * 3.04, 1.45, z, 0.1, 2.9, 1.7, teal);
          box(scene, x, 1.4, z + k * 3.04, 1.7, 2.8, 0.1, wood);
        }
        for (let i = -4; i <= 4; i++)
          box(
            scene,
            x + i * 0.67,
            3.25,
            z - Math.sign(z) * 3.65,
            0.67,
            0.12,
            1.4,
            i % 2 ? 0xc84331 : cream,
          ).rotation.x = -Math.sign(z) * 0.23;
      }
    for (let [x, z] of [
      [-3, 5],
      [3, -5],
      [-14, 0],
      [14, 0],
      [5, 14],
      [-5, -14],
      [-3, -3],
      [3, 3],
      [14, -13],
      [-14, 13],
    ]) {
      wall(x, z, 2.3, 2.25, 2.3, 0xae6538);
      for (let y of [0.2, 2.1]) box(scene, x, y, z, 2.4, 0.24, 2.36, wood);
      for (let k of [-1, 1]) {
        box(scene, x + k, 1.15, z, 0.22, 2.3, 2.32, wood);
        box(scene, x, 1.15, z + k * 1.15, 2.8, 0.2, 0.08, 0xd78c4d).rotation.z =
          k * 0.67;
      }
    }
    for (let z of [-9, 0, 9])
      for (let i = -18; i <= 18; i++) {
        let y = 5.1 + i * i * 0.006;
        box(scene, i, y, z, 1.05, 0.04, 0.04, wood).rotation.z = i * 0.012;
        if (i % 2)
          box(
            scene,
            i,
            y - 0.35,
            z,
            0.58,
            0.72,
            0.04,
            [teal, cream, 0xca382b][(i + 18) % 3],
          ).rotation.y = 0.26;
      }
  }
  for (let mat of new Set(staticParts.map((m) => m.material))) {
    let arr = staticParts.filter((a) => a.material == mat),
      batch = new T.InstancedMesh(cube, mat, arr.length);
    arr.forEach((m, i) => {
      m.updateMatrix();
      batch.setMatrixAt(i, m.matrix);
      scene.remove(m);
    });
    batch.castShadow = batch.receiveShadow = true;
    scene.add(batch);
    batches.push(batch);
  }
  r.shadowMap.needsUpdate = true;
}
// name, magazine, damage, interval, sound, playback rate, finish
const guns = [
  ["Kite AR", 30, 25, 0.115, 0, 1, teal],
  ["Ember AR", 24, 32, 0.15, 0, 0.86, 0xed6830],
  ["Volt SMG", 36, 17, 0.076, 1, 1.16, 0xffbd27],
  ["Echo SMG", 42, 15, 0.07, 1, 1, 0x566dc9],
  ["Atlas LMG", 65, 23, 0.126, 0, 0.77, 0x719052],
  ["Dusk DMR", 14, 56, 0.35, 2, 1.24, 0xa36339],
  ["Halo SR", 5, 110, 1.05, 2, 0.94, 0xf6eacc],
  ["Rift SG", 7, 105, 0.67, 3, 1, 0xca343d],
  ["Nova SG", 10, 72, 0.43, 3, 1.18, teal],
  ["Pico P9", 16, 27, 0.19, 4, 1, 0x94abc3],
  ["Vega P7", 20, 21, 0.14, 4, 1.14, 0xff7842],
  ["Crown 6", 6, 63, 0.44, 5, 0.92, 0xf9c552],
  ["Blade", 1, 100, 0.46, -1, 1, cream],
];
guns
  .slice(0, 12)
  .forEach(([name], i) => $(i < 9 ? "gun" : "side").add(new Option(name, i)));
const hand = new T.Group(),
  overlay = new T.Scene(),
  eye = new T.PerspectiveCamera(65, 1, 0.01, 5);
overlay.add(hand, new T.HemisphereLight(0xffffff, 0xffc69b, 2.5), sun.clone());
r.autoClear = false;
let muzzle, mag, grip;
function equip(i) {
  hand.clear();
  let g = guns[i],
    len = [
      0.53, 0.58, 0.38, 0.42, 0.61, 0.64, 0.72, 0.54, 0.56, 0.27, 0.29, 0.34,
      0.2,
    ][i];
  let part = (...a) => box(hand, ...a);
  mag = null;
  grip = new T.Group();
  hand.add(grip);
  function glove(p, x, y, z) {
    oval(p, x, y, z, 0.131, 0.148, 0.155, 0x273342);
    for (let j = 0; j < 4; j++)
      oval(
        p,
        x + 0.033,
        y + 0.026,
        z - 0.06 + j * 0.038,
        0.131,
        0.066,
        0.038,
        0x141d28,
      ).rotation.z = 0.35;
    oval(
      p,
      x - 0.042,
      y + 0.06,
      z + 0.035,
      0.065,
      0.048,
      0.14,
      0x414b55,
    ).rotation.x = 0.63;
  }
  glove(hand, 0.025, -0.086, 0.045);
  oval(hand, 0.065, -0.183, 0.175, 0.132, 0.138, 0.445, 0x26384c).rotation.x =
    0.44;
  if (i === 12) {
    part(0, 0.09, 0, 0.04, 0.36, 0.105, 0xb6d3e4).rotation.x = -0.5;
    part(0, 0, 0, 0.05, 0.06, 0.18, wood);
  } else {
    part(0, 0, -len / 2, 0.115, 0.13, len, ink);
    part(0, 0.04, -len * 0.58, 0.12, 0.065, len * 0.75, g[6]);
    part(0, 0.089, -0.07, 0.055, 0.04, 0.06, ink);
    part(0, 0.015, -len, 0.062, 0.064, 0.26, 0x364555);
    part(0, 0.015, -len - 0.13, 0.076, 0.078, 0.08, ink);
    for (let j = 0; j < 6; j++)
      part(0, 0.081, -len * 0.4 - j * 0.022, 0.09, 0.02, 0.013, ink);
    if (i < 9) {
      mag = part(0, -0.14, -0.19, 0.085, 0.22, 0.105, 0x303e4b);
      mag.rotation.x = 0.22;
      glove(grip, -0.055, -0.071, -0.348);
      oval(
        grip,
        -0.161,
        -0.16,
        -0.185,
        0.132,
        0.139,
        0.419,
        0x36485d,
      ).rotation.set(0.52, -0.58, 0);
      oval(grip, -0.103, -0.113, -0.266, 0.139, 0.148, 0.051, ink).rotation.set(
        0.52,
        -0.58,
        0,
      );
    }
    for (let j = 0; j < 3; j++)
      part(0, 0.031, -0.064 - j * 0.035, 0.123, 0.018, 0.015, 0xb1b9c7);
    oval(
      hand,
      0,
      0.017,
      -len - 0.064,
      0.051,
      0.051,
      0.218,
      0x647586,
      tube,
    ).rotation.x = Math.PI / 2;
    for (let j = 0; j < 4; j++)
      part(0, 0.038, -len * 0.7 + j * 0.027, 0.125, 0.025, 0.014, ink);
    part(0, -0.009, -0.07, 0.119, 0.028, 0.11, 0x586479);
    part(0, 0.086, -len + 0.013, 0.028, 0.056, 0.024, ink);
    for (let k of [-1, 1])
      part(k * 0.033, 0.105, -0.065, 0.014, 0.034, 0.026, 0xffbc38);
    if (i == 7 || i == 8) part(0, -0.044, -len, 0.066, 0.055, 0.3, 0x364555);
    if (i === 4) part(0, -0.143, -0.21, 0.25, 0.21, 0.18, g[6]);
    if (i === 11) part(0, 0, -0.12, 0.15, 0.15, 0.13, g[6]);
    if (i === 5 || i === 6) part(0, 0.14, -0.064, 0.082, 0.084, 0.015, teal);
    if (i == 5 || i == 6) part(0, 0.14, -0.21, 0.12, 0.115, 0.28, ink);
  }
  muzzle = part(0, 0.015, -len - 0.22, 0.11, 0.11, 0.15, 0xffc12a);
  muzzle.visible = false;
}
const enemies = [];
function unit(i, pl) {
  let m = operator(
    pl?.body ?? i % 4,
    pl?.suit ?? 1,
    pl?.team === myTeam() ? 0x44faff : 0xff3727,
  );
  scene.add(m.p);
  let a = {
    ...m,
    hp: 100,
    cd: i * 0.35 + 1,
    dir: i,
    dead: 0,
    id: pl?.id,
    friend: !!pl && pl.team === myTeam(),
  };
  enemies.push(a);
  return a;
}
const spawns = [
  [0, 16],
  [0, -16],
  [16, 7],
  [-16, -7],
  [16, -7],
  [-16, 7],
  [0, 0],
];
let pos = new V(),
  yaw = 0,
  pitch = 0,
  vy = 0,
  mode = "lobby",
  online = false,
  hosting = false,
  hp,
  score,
  loss,
  time,
  slot,
  kit,
  ammo,
  cool,
  reload,
  kick,
  dead,
  aim,
  fire,
  moveX = 0,
  moveZ = 0,
  keys = {},
  elapsed = 0,
  shield,
  hit = 0,
  toast = 0;
function move(v, x, z) {
  for (let axis of ["x", "z"]) {
    let old = v[axis];
    v[axis] += axis == "x" ? x : z;
    if (
      walls.some(
        ([a, b, c, d]) =>
          v.x > a - 0.37 && v.x < b + 0.37 && v.z > c - 0.37 && v.z < d + 0.37,
      )
    )
      v[axis] = old;
  }
}
function clearLine(o, d) {
  let dist = 100;
  for (let [a, b, c, e, h] of walls) {
    let x = (a - o.x) / (d.x || 1e-9),
      X = (b - o.x) / (d.x || 1e-9),
      z = (c - o.z) / (d.z || 1e-9),
      Z = (e - o.z) / (d.z || 1e-9),
      t = Math.max(Math.min(x, X), Math.min(z, Z), 0);
    if (t <= Math.min(Math.max(x, X), Math.max(z, Z)) && o.y + d.y * t < h)
      dist = Math.min(dist, t);
  }
  return dist;
}
let mix;
let ctx,
  sounds = [];
function soundOn() {
  if (!ctx) {
    ctx = new AudioContext();
    mix = ctx.createDynamicsCompressor();
    mix.threshold.value = -10;
    mix.ratio.value = 5;
    mix.connect(ctx.destination);
    for (let i = 0; i < 9; i++)
      fetch(i + ".wav")
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
        .then((a) => (sounds[i] = a))
        .catch(() => say("Audio unavailable"));
  }
  ctx.resume();
}
function play(i, level = 1) {
  let g = i === 13 ? [0, 0, 0, 0, 6, 1] : guns[i];
  if (!g || !sounds[g[4]]) return;
  let s = ctx.createBufferSource(),
    v = ctx.createGain();
  s.buffer = sounds[g[4]];
  s.playbackRate.value = g[5];
  v.gain.value = level * $("vol").value * 0.006;
  s.connect(v).connect(mix);
  s.start();
}
function say(t) {
  $("info").textContent = t;
  toast = 1.6;
}
function swap(s) {
  slot = s;
  reload = 0;
  aim = false;
  equip(kit[s]);
  Array.from($("belt").children).forEach((b, i) =>
    b.classList.toggle("active", i == s),
  );
}
function spawn() {
  hp = 100;
  vy = dead = kick = reload = cool = 0;
  shield = 1.6;
  let rank = roster
    .filter((a) => a.team === myTeam())
    .findIndex((a) => a.id === me);
  pos.set(
    online ? [0, 3, -3, 6, -6, 9][Math.max(0, rank)] : 0,
    0,
    online && myTeam() ? -16 : 16,
  );
  yaw = pos.z < 0 ? Math.PI : 0;
  pitch = 0;
  ammo = kit.map((i) => guns[i][1]);
  swap(0);
}
function start(net) {
  reset();
  stopTest();
  arena(+$("map").value);
  online = net;
  enemies.forEach(disposeActor);
  enemies.length = 0;
  if (net) roster.filter((a) => a.id !== me).forEach((p, i) => unit(i, p));
  else for (let i = 0; i < 5; i++) unit(i);
  $("vbar").hidden = !net;
  $("voicePanel").close();
  $("locker").close();

  mode = "play";
  time = 240;
  score = loss = 0;
  $("menu").hidden = $("shade").hidden = $("panel").hidden = true;
  $("hud").hidden = false;
  $("mic").hidden = $("ear").hidden = !net;
  $("pause").textContent = net ? "Exit" : "Ⅱ";
  kit = [+$("gun").value, +$("side").value, 12];
  $("belt").replaceChildren();
  kit.forEach((k, i) => {
    let b = document.createElement("button");
    b.textContent = guns[k][0];
    b.onclick = () => swap(i);
    $("belt").append(b);
  });
  spawn();
  enemies.forEach((a, i) => {
    let [x, z] = spawns[(i + 1) % 7];
    a.p.position.set(x, 0, z);
    a.p.visible = !net;
    a.dead = 0;
    a.hp = 100;
    a.cd = i * 0.35 + 1;
  });
  lock();
}
function lock() {
  if (matchMedia("(pointer:fine)").matches)
    $("look")
      .requestPointerLock?.()
      ?.catch(() => {});
}
$("solo").onclick = () => {
  disconnect();
  soundOn();
  start(false);
};
function reset() {
  keys = {};
  fire = aim = false;
  moveX = moveZ = 0;
  $("knob").style.transform = "";
  pointers.clear();
}
function panel(t, end = false) {
  mode = end ? "end" : "pause";
  reset();
  document.exitPointerLock?.();
  $("panel").hidden = false;
  $("title").textContent = t;
  $("result").textContent = online
    ? "Team " + score + "  /  Rival " + loss
    : "Your score " + score + "   /   Knockouts taken " + loss;
  $("resume").textContent = end ? "Play solo again" : "Resume";
  if (end) disconnect();
}
$("resume").onclick = () => {
  if (mode == "end") return $("solo").click();
  mode = "play";
  $("panel").hidden = true;
  lock();
};
$("home").onclick = () => location.reload();
$("pause").onclick = () =>
  online ? panel("Left room", true) : panel("Paused");
function loadMag() {
  if (slot != 2 && !reload && ammo[slot] < guns[kit[slot]][1]) {
    reload = slot ? 1 : 1.45;
    play(13, 0.65);
  }
}
function jump() {
  if (pos.y <= 0) vy = 6;
}
function hurt(n) {
  if (dead || shield > 0) return;
  hp = Math.max(0, hp - n);
  $("flash").style.boxShadow = "inset 0 0 74px #ff3210";
  $("flash").style.opacity = 1;
  if (!hp) {
    if (!online) loss++;
    dead = 1.8;
    send({ down: true });
    say("Respawning…");
  }
}
function shoot() {
  let i = kit[slot],
    g = guns[i];
  if (cool > 0 || reload) return;
  if (!ammo[slot]) return loadMag();
  cool = g[3];
  kick = 0.1;
  play(i);
  if (slot != 2) ammo[slot]--;
  let d = cam.getWorldDirection(new V()),
    best = clearLine(cam.position, d),
    target;
  for (let a of enemies) {
    if (!a.p.visible || a.friend) continue;
    let v = a.p.position.clone().sub(cam.position),
      t = (v.x * d.x + v.z * d.z) / (d.x * d.x + d.z * d.z),
      y = t * d.y - v.y;
    if (
      t > 0 &&
      t < best &&
      y > -0.05 &&
      y < 1.92 &&
      Math.hypot(v.x - t * d.x, v.z - t * d.z) < (i == 7 || i == 8 ? 0.72 : 0.4)
    ) {
      best = t;
      target = a;
    }
  }
  let dmg = target ? g[2] : 0;
  if (i == 12 && best > 2) dmg = 0;
  if (i == 7 || i == 8) dmg = Math.round(dmg * Math.min(1, 7 / best));
  send({ shot: i, dmg, to: target?.id });
  if (dmg) {
    hit = 0.15;
    if (!online && (target.hp -= dmg) <= 0) {
      target.p.visible = false;
      target.dead = 3;
      score++;
      gain();
      say("+1  •  Knockout");
    }
  }
  if (!ammo[slot]) loadMag();
}
function update(dt) {
  time -= dt;
  if (online) tickParty(dt);
  shield -= dt;
  hit -= dt;
  cool -= dt;
  kick -= dt;
  toast -= dt;
  if (toast <= 0) $("info").textContent = "";
  if (time <= 0 || score >= 15 || (online && loss >= 15))
    return panel(
      score >= 15
        ? "Victory"
        : online && score != loss
          ? score > loss
            ? "Victory"
            : "Defeat"
          : "Round over",
      true,
    );
  if (dead) {
    dead = Math.max(0, dead - dt);
    if (!dead) spawn();
  }
  if (reload) {
    reload = Math.max(0, reload - dt);
    if (!reload) ammo[slot] = guns[kit[slot]][1];
  }
  let x = moveX + (keys.KeyD || 0) - (keys.KeyA || 0),
    z = moveZ + (keys.KeyS || 0) - (keys.KeyW || 0),
    s = dead
      ? 0
      : (dt * (aim ? 3 : keys.ShiftLeft ? 8 : 6)) /
        Math.max(1, Math.hypot(x, z));
  move(
    pos,
    (x * Math.cos(yaw) + z * Math.sin(yaw)) * s,
    (z * Math.cos(yaw) - x * Math.sin(yaw)) * s,
  );
  vy -= 16 * dt;
  pos.y = Math.max(0, pos.y + vy * dt);
  if (!pos.y) vy = 0;
  cam.position.copy(pos);
  cam.position.y += dead ? 0.55 : 1.55;
  cam.rotation.set(pitch, yaw, 0, "YXZ");
  cam.fov +=
    ((aim ? (kit[slot] == 6 ? 24 : 48) : 73) - cam.fov) * Math.min(1, dt * 14);
  cam.updateProjectionMatrix();
  if (fire && !dead && !$("voicePanel").open) shoot();
  let bob = Math.sin(elapsed * 12) * Math.min(1, Math.hypot(x, z)) * 0.014;
  const anim = Math.sin((Math.PI * reload) / (slot ? 1 : 1.45));
  grip.position.set(0.055 * anim, -0.145 * anim, 0.076 * anim);
  if (mag) mag.position.y = -0.14 - 0.23 * anim;
  hand.position.set(
    aim ? 0.023 : 0.235,
    (aim ? -0.21 : -0.205) + bob - anim * -0.035,
    -0.39 + Math.max(0, kick) * 0.53,
  );
  hand.rotation.set(
    Math.max(0, kick) * 0.74 + anim * 0.59,
    aim ? 0 : 0.14,
    -anim * 0.69,
  );
  muzzle.visible = kick > 0.054 && slot != 2;
  if (!online)
    for (let a of enemies) {
      let v = a.p.position;
      if (a.dead) {
        a.dead = Math.max(0, a.dead - dt);
        if (!a.dead) {
          let [x, z] = spawns
            .filter(([x, z]) => Math.hypot(x - pos.x, z - pos.z) > 10)
            .sort(() => Math.random() - 0.5)[0];
          v.set(x, 0, z);
          a.hp = 100;
          a.p.visible = true;
          a.cd = 1;
        }
        continue;
      }
      let d = pos.clone().sub(v);
      d.y = 0;
      let dist = d.length();
      d.normalize();
      let visible = clearLine(v.clone().setY(1.3), d) > dist;
      a.cd -= dt;
      a.dir += dt * 0.87;
      let k = visible ? (dist > 6 ? 1 : 0) : 0.5;
      move(
        v,
        (d.x * k + Math.cos(a.dir) * 0.8) * dt * 2,
        (d.z * k + Math.sin(a.dir) * 0.8) * dt * 2,
      );
      a.p.rotation.y = Math.atan2(-d.x, -d.z);
      a.legs.forEach(
        (l, i) => (l.rotation.x = Math.sin(elapsed * 9 + i * Math.PI) * 0.42),
      );
      if (visible && dist < 22 && a.cd <= 0 && !dead) {
        a.cd = 1.2 + Math.random();
        play(0, 0.18);
        if (Math.random() < 0.62) hurt(9);
      }
    }
  if (online && elapsed - lastSend > 0.05) {
    lastSend = elapsed;
    send({ p: pos.toArray(), yaw, dead, time });
  }
  $("life").textContent = "✚ " + hp;
  $("bar").style.width = hp + "px";
  $("top").textContent =
    score +
    " / 15　 " +
    Math.floor(time / 60) +
    ":" +
    String(Math.floor(time % 60)).padStart(2, "0") +
    "　 " +
    (online ? "Rival " : "Down ") +
    loss;
  $("ammo").textContent = reload
    ? "Reloading"
    : slot == 2
      ? "Blade"
      : ammo[slot] + " / " + guns[kit[slot]][1];
  $("cross").textContent = hit > 0 ? "×" : "+";
  $("flash").style.opacity = dead
    ? 0.9
    : Math.max(0, Number($("flash").style.opacity) - dt * 3);
}
let pointers = new Map();
function turn(x, y) {
  let f = $("sens").value * 0.00031 * (aim ? 0.55 : 1);
  yaw -= x * f;
  pitch = Math.max(-1.42, Math.min(1.42, pitch - y * f));
}
for (let id of ["stick", "look", "fire"]) {
  let el = $(id);
  el.onpointerdown = (e) => {
    if (mode != "play" || $("voicePanel").open) return;
    if (e.pointerType == "mouse" && id == "look") {
      lock();
      if (e.button == 2) aim = true;
      else fire = true;
      return;
    }
    el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { id, x: e.clientX, y: e.clientY });
    if (id == "fire") fire = true;
  };
  el.onpointermove = (e) => {
    let a = pointers.get(e.pointerId);
    if (!a) return;
    let x = e.clientX - a.x,
      y = e.clientY - a.y;
    if (id == "stick") {
      let n = Math.max(36, Math.hypot(x, y));
      moveX = x / n;
      moveZ = y / n;
      $("knob").style.transform =
        "translate(" + moveX * 34 + "px," + moveZ * 34 + "px)";
    } else {
      turn(x, y);
      a.x = e.clientX;
      a.y = e.clientY;
    }
  };
}
onpointerup = onpointercancel = (e) => {
  let a = pointers.get(e.pointerId);
  if (a?.id == "stick") {
    moveX = moveZ = 0;
    $("knob").style.transform = "";
  }
  if (a?.id == "fire" || (e.pointerType == "mouse" && !e.button)) fire = false;
  if (e.button == 2) aim = false;
  pointers.delete(e.pointerId);
};
onmousemove = (e) => {
  if (document.pointerLockElement && mode == "play")
    turn(e.movementX, e.movementY);
};
oncontextmenu = () => false;
onkeydown = (e) => {
  if (mode != "play" || $("voicePanel").open) return;
  keys[e.code] = 1;
  if (e.code == "Space") {
    e.preventDefault();
    jump();
  }
  if (e.code == "KeyR") loadMag();
  if (/^[123]$/.test(e.key)) swap(+e.key - 1);
  if (e.code == "KeyT" && !e.repeat) push(true);
  if (e.code == "KeyM" && online && !e.repeat) $("mic").click();
  if (e.code == "KeyV" && online && !e.repeat) $("ear").click();
  if (e.code == "KeyP") $("pause").click();
};
onkeyup = (e) => {
  if (e.code == "KeyT") push(false);
  keys[e.code] = 0;
};
onblur = () => {
  push(false);
  reset();
  if (mode == "play" && !online) panel("Paused");
};
$("jump").onpointerdown = jump;
$("reload").onclick = loadMag;
$("aim").onclick = () => (aim = !aim);
let prev = performance.now();
function frame(t) {
  let dt = Math.min(0.07, (t - prev) / 1000);
  prev = t;
  elapsed += dt;
  if (mode == "lobby") {
    r.clear();
    drawStage(stageList(), elapsed);
    requestAnimationFrame(frame);
    return;
  }
  if (mode == "play") update(dt);
  r.clear();
  r.render(scene, cam);
  if (mode != "lobby" && !dead) {
    eye.aspect = cam.aspect;
    eye.updateProjectionMatrix();
    r.clearDepth();
    r.render(overlay, eye);
  }
  requestAnimationFrame(frame);
}
