const drawStage = makeStage(),
  links = new Map(),
  calls = new Map(),
  listeners = new Map(),
  blocked = new Set();
let roster = [],
  me = "",
  peer,
  roomCode = "",
  stream,
  testing,
  testTimer,
  localMeter,
  timeout,
  lastSend = 0,
  counts = [0, 0],
  muteAll = false,
  request = 0;
guns[1][4] = 7;
guns[10][4] = 8;
arenas.forEach((s, i) => $("map").add(new Option(s, i)));
for (let i = 1; i <= 6; i++) $("size").add(new Option(i + "v" + i, i));
function status(t) {
  $("notice").textContent = t;
}
let xp = 0;
try {
  xp = Number(localStorage.getItem("drXP")) || 0;
} catch {}
function gain() {
  xp++;
  try {
    localStorage.setItem("drXP", xp);
  } catch {}
}
function profile() {
  return {
    level: 1 + Math.floor(xp / 10),
    id: me,
    name: $("nick").value.trim().slice(0, 12) || "Ranger",
    suit: $("suit").selectedIndex,
    body: $("body").selectedIndex,
    ready: false,
    team: 0,
  };
}
function mine() {
  return roster.find((a) => a.id === me);
}
function myTeam() {
  return mine()?.team ?? 0;
}
function stageList() {
  return [
    mine() || profile(),
    ...roster
      .filter((a) => a.id !== me)
      .sort(
        (a, b) => Number(b.team === myTeam()) - Number(a.team === myTeam()),
      ),
  ].slice(0, 5);
}
function preview() {
  let g = guns[+$("gun").value];
  $("stats").textContent =
    g[0] + "  /  " + g[1] + " rounds  •  " + g[2] + " damage";
  $("stageName").textContent =
    (mine() || profile()).name +
    "  •  LV " +
    profile().level +
    "   /   " +
    $("body").selectedOptions[0].text.toUpperCase();
  r.shadowMap.enabled = $("quality").value === "High";
  r.shadowMap.needsUpdate = true;
  resize();
}
for (let id of [
  "body",
  "suit",
  "gun",
  "side",
  "nick",
  "quality",
  "map",
  "size",
  "sens",
  "vol",
]) {
  let el = $(id);
  try {
    let v = localStorage.getItem("dr2" + id);
    if (v !== null) el.value = v;
  } catch {}
  el.onchange = () => {
    try {
      localStorage.setItem("dr2" + id, el.value);
    } catch {}
    preview();
    if (["body", "suit", "nick"].includes(id) && mine() && mode === "lobby")
      send({ style: profile() });
  };
}
preview();
$("inv").onclick = () => $("locker").showModal();
$("code").value =
  new URLSearchParams(location.search).get("room")?.slice(0, 6) || "";
$("copy").onclick = async () => {
  let u = new URL(location.href);
  u.search = "?room=" + roomCode;
  try {
    await navigator.clipboard.writeText(u.href);
    status("Invite link copied");
  } catch {
    prompt("Copy invite link", u.href);
  }
};
function roomUI() {
  let n = +$("size").value;
  $("setup").hidden = true;
  $("room").hidden = false;
  $("roomName").textContent =
    roomCode + " • " + arenas[$("map").value] + " • " + n + "v" + n;
  $("members").replaceChildren(
    ...roster.map((p) => {
      let el = document.createElement("span");
      el.className = p.team ? "b" : "a";
      el.textContent =
        (p.team ? "B  " : "A  ") +
        p.name +
        " · " +
        p.level +
        (p.ready ? " ✓" : " …");
      return el;
    }),
  );
  $("ready").textContent = mine()?.ready ? "Unready" : "Ready";
  $("go").hidden = !hosting;
  $("go").disabled = !(roster.length == 2 * n && roster.every((a) => a.ready));
  status(
    $("go").disabled
      ? "Waiting for all " + 2 * n + " players to ready up"
      : hosting
        ? "Squads ready"
        : "Waiting for host",
  );
  preview();
  updateMutes();
  if (stream) callAll();
}
function broadcast(data) {
  for (let c of links.values()) if (c.open) c.send(data);
}
function sync() {
  let msg = { players: roster, n: +$("size").value, map: +$("map").value };
  broadcast(msg);
  roomUI();
}
function send(data) {
  if (!peer) return;
  if (hosting) route(me, data);
  else broadcast(data);
}
function route(id, d) {
  let player = roster.find((p) => p.id === id);
  if (!player || !d) return;
  if (mode === "lobby") {
    if (d.style) {
      let q = d.style;
      player.level = Math.min(999, Math.max(1, parseInt(q.level) || 1));
      player.name = String(q.name || "Ranger").slice(0, 12);
      player.body = [0, 1, 2, 3].includes(q.body) ? q.body : 0;
      player.suit = shades[q.suit] ? q.suit : 0;
      player.ready = false;
    }
    if (typeof d.ready === "boolean") player.ready = d.ready;
    sync();
    return;
  }
  if (!online) return;
  if (d.down) {
    counts[1 - player.team]++;
    let m = { points: counts };
    broadcast(m);
    take(m);
    return;
  }
  let packet = { from: id };
  if (d.p?.length === 3 && Array.isArray(d.p) && d.p.every(Number.isFinite))
    Object.assign(packet, { p: d.p, yaw: +d.yaw || 0, dead: !!d.dead, time });
  else if (Number.isInteger(d.shot) && guns[d.shot])
    Object.assign(packet, {
      shot: d.shot,
      to: d.to,
      dmg: Math.max(0, Math.min(+d.dmg || 0, guns[d.shot][2])),
    });
  else return;
  for (let [key, c] of links) if (c.open && key !== id) c.send(packet);
  if (id !== me) take(packet);
}
function take(m) {
  if (!m) return;
  if (m.abort) return panel("Player left the match", true);
  if (mode === "lobby" && m.players) {
    roster = m.players;
    $("map").value = m.map;
    $("size").value = m.n;
    roomUI();
    return;
  }
  if (m.begin && mode === "lobby") {
    counts = [0, 0];
    start(true);
    return;
  }
  if (!online) return;
  if (m.points) {
    if (m.points[myTeam()] > score) gain();
    score = m.points[myTeam()];
    loss = m.points[1 - myTeam()];
    return;
  }
  let a = enemies.find((e) => e.id === m.from);
  if (!a) return;
  if (m.p) {
    a.next = new V(...m.p);
    a.p.rotation.y = m.yaw;
    if (!a.p.visible) a.p.position.copy(a.next);
    a.p.visible = !m.dead;
    if (!hosting && Number.isFinite(m.time)) time = m.time;
  }
  if (Number.isInteger(m.shot)) {
    play(m.shot, 0.36);
    if (!a.friend && m.to === me && m.dmg > 0) hurt(m.dmg);
  }
}
function tickParty(dt) {
  for (let a of enemies)
    if (a.next) {
      let speed = Math.min(1, a.p.position.distanceTo(a.next) * 4);
      a.p.position.lerp(a.next, Math.min(1, dt * 18));
      a.legs.forEach(
        (l, i) =>
          (l.rotation.x = Math.sin(elapsed * 11 + i * Math.PI) * 0.5 * speed),
      );
    }
}
function disconnect() {
  clearTimeout(timeout);
  stopTest();
  silence();
  online = false;
  $("vbar").hidden = true;
  $("speakers").textContent = "";
  let old = peer;
  peer = null;
  roster = [];
  links.clear();
  for (let id of [...listeners.keys()]) drop(id);
  old?.destroy();
  $("room").hidden = true;
  $("setup").hidden = false;
}
function connect(host) {
  disconnect();
  soundOn();
  hosting = host;
  roomCode = host
    ? Math.random().toString(36).slice(2, 8).toUpperCase()
    : $("code").value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(roomCode))
    return status("Enter a six-character room ID");
  let target = "rush2-" + roomCode;
  me = host ? target : "rush2g-" + Math.random().toString(36).slice(2);
  let p = (peer = new Peer(me, { secure: true }));
  function fail(msg) {
    if (peer !== p) return;
    if (online) panel(msg, true);
    else {
      disconnect();
      status(msg);
    }
  }
  status("Connecting…");
  timeout = setTimeout(() => fail("Connection timed out"), 20000);
  p.on("error", (e) => {
    if (peer !== p) return;
    if (mine() && e.type !== "network") {
      voiceStatus("Peer unavailable • " + e.type);
      return;
    }
    fail("Connection error • " + e.type);
  });
  p.on("open", () => {
    if (peer !== p) return;
    if (host) {
      clearTimeout(timeout);
      $("code").value = roomCode;
      roster = [profile()];
      sync();
    } else {
      let c = p.connect(target, { reliable: true });
      links.set(target, c);
      c.on("open", () => c.send({ style: profile() }));
      c.on("data", (m) => {
        if (peer !== p) return;
        clearTimeout(timeout);
        if (m.full) return fail("Room full or match started");
        take(m);
      });
      c.on("close", () => fail("Room closed"));
      c.on("error", () => fail("Connection lost"));
    }
  });
  p.on("connection", (c) => {
    if (!host) {
      c.close();
      return;
    }
    c.on("open", () => {
      if (
        mode !== "lobby" ||
        roster.length >= 2 * +$("size").value ||
        links.has(c.peer)
      ) {
        c.send({ full: true });
        setTimeout(() => c.close(), 600);
        return;
      }
      links.set(c.peer, c);
      let team =
        roster.filter((a) => a.team === 0).length > roster.length / 2 ? 1 : 0;
      roster.push({ ...profile(), id: c.peer, name: "Joining", team });
      sync();
    });
    c.on("data", (d) => {
      if (peer === p && links.get(c.peer) === c) route(c.peer, d);
    });
    c.on("close", () => {
      if (peer !== p || links.get(c.peer) !== c) return;
      links.delete(c.peer);
      drop(c.peer);
      roster = roster.filter((a) => a.id !== c.peer);
      if (online) {
        broadcast({ abort: true });
        fail("Player left the match");
      } else sync();
    });
  });
  p.on("call", (call) => {
    if (peer !== p || !roster.some((a) => a.id === call.peer))
      return call.close();
    call.on("stream", (s) => listen(call, s));
    call.on("close", () => {
      if (listeners.get(call.peer)?.call === call) drop(call.peer);
    });
    call.answer();
  });
}
$("host").onclick = () => connect(true);
$("join").onclick = () => connect(false);
$("leave").onclick = () => {
  disconnect();
  status("Left room");
};
$("ready").onclick = () => {
  soundOn();
  unlock();
  send({ ready: !mine()?.ready });
};
$("go").onclick = () => {
  if (!hosting || $("go").disabled) return;
  let m = { begin: true };
  broadcast(m);
  take(m);
};
function voiceStatus(t) {
  $("vnote").textContent = t;
  if (mode === "play") say(t);
  else if (!mine()) status(t);
}
function analyzer(s) {
  let node = ctx.createMediaStreamSource(s),
    an = ctx.createAnalyser();
  an.fftSize = 256;
  node.connect(an);
  let buf = new Uint8Array(256);
  return () => {
    an.getByteTimeDomainData(buf);
    let sum = 0;
    for (let v of buf) sum += (v - 128) ** 2;
    return Math.sqrt(sum / 256);
  };
}
function unlock() {
  soundOn();
  for (let { audio } of listeners.values())
    audio.play().catch(() => voiceStatus("Tap Enable audio"));
}
function drop(id) {
  let old = listeners.get(id);
  if (old) {
    old.audio.pause();
    old.audio.srcObject = null;
    old.audio.remove();
    listeners.delete(id);
  }
}
function listen(call, s) {
  let id = call.peer;
  drop(id);
  let audio = document.createElement("audio");
  audio.autoplay = true;
  audio.setAttribute("playsinline", "");
  audio.srcObject = s;
  audio.muted = muteAll || blocked.has(id);
  document.body.append(audio);
  listeners.set(id, { audio, call, level: analyzer(s) });
  audio.play().catch(() => voiceStatus("Tap Enable audio"));
  updateMutes();
}
function updateMutes() {
  $("mutes").replaceChildren(
    ...roster
      .filter((p) => p.id !== me)
      .map((p) => {
        let b = document.createElement("button");
        b.textContent = (blocked.has(p.id) ? "Unmute " : "Mute ") + p.name;
        b.onclick = () => {
          if (blocked.has(p.id)) blocked.delete(p.id);
          else blocked.add(p.id);
          let l = listeners.get(p.id);
          if (l) l.audio.muted = muteAll || blocked.has(p.id);
          updateMutes();
        };
        return b;
      }),
  );
}
$("ear").onclick = () => {
  unlock();
  muteAll = $("ear").textContent === "Mute all";
  $("ear").textContent = muteAll ? "Enable audio" : "Mute all";
  for (let [id, l] of listeners) l.audio.muted = muteAll || blocked.has(id);
};
function callAll() {
  for (let p of roster)
    if (p.id !== me && !calls.has(p.id)) {
      let c = peer.call(p.id, stream);
      if (!c) continue;
      calls.set(p.id, c);
      c.on("close", () => {
        if (calls.get(p.id) === c) calls.delete(p.id);
      });
      c.on("error", () => voiceStatus("Voice link failed • toggle mic"));
    }
}
function silence() {
  $("audioMenu").textContent = "Voice";
  request++;
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  localMeter = null;
  for (let c of calls.values()) c.close();
  calls.clear();
  $("vm").selectedIndex = 0;
  $("mic").textContent = "Mic off";
  $("talk").hidden = true;
  $("meter").value = 0;
}
function stopTest() {
  clearTimeout(testTimer);
  testing?.getTracks().forEach((t) => t.stop());
  testing = null;
  $("check").textContent = "Test locally";
  if (!stream) {
    localMeter = null;
    $("meter").value = 0;
  }
}
function push(b) {
  if (stream && $("vm").selectedIndex === 1) {
    stream.getAudioTracks()[0].enabled = b;
    $("talk").classList.toggle("active", b);
  }
}
$("talk").onpointerdown = (e) => {
  $("talk").setPointerCapture(e.pointerId);
  push(true);
};
$("talk").onlostpointercapture =
  $("talk").onpointerup =
  $("talk").onpointercancel =
    () => push(false);
async function capture(test) {
  let setting = $("vm").selectedIndex;
  stopTest();
  silence();
  unlock();
  if (!test && !setting) return voiceStatus("Mic off");
  if (!test && !mine())
    return voiceStatus("Join a room first. Test locally works here.");
  let token = request;
  try {
    let s = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    });
    if (token !== request || (test && !$("voicePanel").open))
      return s.getTracks().forEach((t) => t.stop());
    localMeter = analyzer(s);
    if (test) {
      testing = s;
      $("check").textContent = "Stop test";
      voiceStatus("Speak now • local level only");
      testTimer = setTimeout(() => {
        stopTest();
        voiceStatus("Test ended • mic off");
      }, 8000);
      return;
    }
    stream = s;
    $("vm").selectedIndex = setting;
    $("talk").hidden = setting !== 1;
    $("mic").textContent = setting === 1 ? "PTT" : "Mic ON";
    $("audioMenu").textContent = $("mic").textContent;
    push(false);
    callAll();
    voiceStatus(
      setting === 1
        ? "Hold TALK or T during match"
        : "Mic on • entire room can hear you",
    );
  } catch (e) {
    silence();
    voiceStatus("Mic unavailable • allow mic on HTTPS");
  }
}
$("vm").onchange = () => capture(false);
$("check").onclick = () => {
  if (testing) {
    stopTest();
    voiceStatus("Test ended");
  } else capture(true);
};
$("voicePanel").onclose = () => {
  if (testing) {
    stopTest();
    voiceStatus("Test ended • mic off");
  }
};
$("audioMenu").onclick = $("mic").onclick = () => {
  unlock();
  document.exitPointerLock?.();
  $("voicePanel").showModal();
};
$("test").onclick = () => {
  $("audioMenu").click();
  capture(true);
};
setInterval(() => {
  let v = localMeter?.() || 0;
  $("meter").value = v;
  let names = [];
  if (v > 3 && stream) names.push("You");
  for (let [id, l] of listeners)
    if (!l.audio.muted && l.level() > 3)
      names.push(roster.find((a) => a.id === id)?.name);
  $("speakers").textContent = names.length ? "◉ " + names.join(" · ") : "";
}, 120);
onpagehide = disconnect;
requestAnimationFrame(frame);
