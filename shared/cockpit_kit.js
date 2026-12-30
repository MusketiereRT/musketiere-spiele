/* ===== Gemeinsamer Baustein: Cockpit-Fahrt (Vorlage Mission 0) =====
   Armaturenbrett, Lenkrad mit Händen, Tacho, A-Säulen, Dachkante, Spiegel, Scheibe mit Regen/Schnee/Staub,
   Scheibenwischer, Geräusche (Regen aufs Dach, Wischer). Eine Datei für alle Missionen, damit alle gleich aussehen.
   Koordinaten der Gruppe: vorn = +z, links = +x (wie Mission 0). Für Fahrzeuge mit vorn = -z: opts.flip = true.
   var ck = makeCockpit(T, scene, { seat: "driver" | "passenger", flip: true|false, sleeve: 0x2a3140, skin: 0xe2b08a, eyeY, scale });
   jedes Bild: ck.update(dt, { x, y, z, yaw, speed (m/s), steer (-1..1, + = links), rain 0..1, snow 0..1, dust 0..1, on: true|false, muted, audio: AudioContext, out: GainNode })
   Kamera: ck.eye(v3) liefert die Augenposition in Weltkoordinaten. */
function makeCockpit(T, scene, o) {
  o = o || {}; var seat = o.seat || "driver", sx = seat === "driver" ? 1 : -1, EX = .45 * sx;
  var g = new T.Group(), inner = new T.Group(); g.add(inner); if (o.flip) inner.rotation.y = Math.PI; if (o.scale) inner.scale.setScalar(o.scale);
  if (o.lift) inner.position.y = o.lift;
  function L(c) { return new T.MeshLambertMaterial({ color: c }); }
  var dash = L(0x2b2d31), dash2 = L(0x3a3d42), trim = L(0xb9bcc0), pillar = L(0xa7aaae), blk = L(0x141517), sleeve = L(o.sleeve || 0x2a3140), skin = L(o.skin || 0xe2b08a), dsleeve = L(o.driverSleeve || 0x4a4f3c);
  function bx(w, h, d, m, x, y, z, par) { var q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); (par || inner).add(q); return q; }
  var EYE = new T.Vector3(EX, o.eyeY || 1.97, 1.08);
  // Armaturenbrett, Ablage, Papiere
  var top = bx(1.96, .07, .52, dash, 0, 1.43, 2.02); top.rotation.x = -.18; bx(1.96, .34, .12, dash2, 0, 1.24, 1.78); bx(1.96, .5, .3, dash, 0, 1.05, 1.95);
  var map = bx(.34, .02, .24, L(0xd9cfa8), -.42 * sx, 1.49, 2.1); map.rotation.set(-.18, .25, 0); var pap = bx(.2, .015, .14, L(0xf1efe8), -.12 * sx, 1.485, 2.16); pap.rotation.set(-.18, -.2, 0);
  // Tacho vor dem Lenkrad (immer Fahrerseite)
  var hood = bx(.44, .12, .2, dash, .45, 1.63, 1.93); hood.rotation.x = -.35;
  var gc = document.createElement("canvas"); gc.width = gc.height = 256; var gx = gc.getContext("2d");
  gx.fillStyle = "#0d0f12"; gx.fillRect(0, 0, 256, 256); gx.strokeStyle = "#d8dde2"; gx.fillStyle = "#d8dde2"; gx.lineWidth = 3; gx.beginPath(); gx.arc(128, 136, 104, Math.PI * .75, Math.PI * 2.25); gx.stroke();
  gx.font = "bold 22px Barlow, Arial"; gx.textAlign = "center"; gx.textBaseline = "middle";
  for (var k = 0; k <= 12; k++) { var a = Math.PI * .75 + k / 12 * Math.PI * 1.5, r0 = k % 2 ? 92 : 84; gx.lineWidth = k % 2 ? 2 : 4; gx.beginPath(); gx.moveTo(128 + Math.cos(a) * r0, 136 + Math.sin(a) * r0); gx.lineTo(128 + Math.cos(a) * 102, 136 + Math.sin(a) * 102); gx.stroke(); if (!(k % 2)) gx.fillText(String(k * 10), 128 + Math.cos(a) * 66, 136 + Math.sin(a) * 66); }
  gx.font = "16px Barlow, Arial"; gx.fillStyle = "#8fa0b0"; gx.fillText("km/h", 128, 196);
  var face = new T.Mesh(new T.CircleGeometry(.09, 32), new T.MeshBasicMaterial({ map: new T.CanvasTexture(gc), fog: false })); face.position.set(.45, 1.6, 1.83); face.lookAt(.45, 1.97, 1.08); inner.add(face);
  var ndl = new T.Group(); ndl.position.copy(face.position); ndl.quaternion.copy(face.quaternion); inner.add(ndl);
  var nm = new T.Mesh(new T.BoxGeometry(.005, .075, .002), new T.MeshBasicMaterial({ color: 0xff6a3a, fog: false })); nm.position.set(0, .034, .002); var needle = new T.Group(); needle.position.y = -.005; needle.add(nm); ndl.add(needle);
  // Lenkrad mit Händen; Beifahrer sieht die Hände des Fahrers
  var wh = new T.Group(); wh.position.set(.45, 1.7, 1.5); wh.rotation.x = .75; inner.add(wh); var col = bx(.06, .06, .3, blk, .45, 1.56, 1.66); col.rotation.x = -.85;
  var rim = new T.Group(); wh.add(rim); rim.add(new T.Mesh(new T.TorusGeometry(.19, .019, 8, 28), blk)); bx(.34, .03, .02, blk, 0, 0, 0, rim); bx(.03, .17, .02, blk, 0, -.085, 0, rim); bx(.07, .07, .04, dash2, 0, 0, .01, rim);
  var arms = [];
  [-1, 1].forEach(function (s) { var an = Math.PI / 2 - s * 1.05, hx = Math.cos(an) * .19, hy = Math.sin(an) * .19, hd = bx(.055, .07, .05, skin, hx, hy, -.02, rim); hd.rotation.z = an;
    var ag = new T.BoxGeometry(.06, .055, 1); ag.translate(0, 0, .5); var arm = new T.Mesh(ag, seat === "driver" ? sleeve : dsleeve); inner.add(arm); arms.push({ arm: arm, hand: hd, sh: new T.Vector3(.45 + s * .27, 1.48, 1.18) }); });
  // Beifahrersicht: Fahrer auf dem Fahrersitz (schlicht, im Stil der Spielfiguren)
  if (seat === "passenger") { var dsk = L(o.driverSkin || 0xc89a74), dhair = L(o.driverHair || 0x2a2420); bx(.44, .56, .26, dsleeve, .45, 1.5, .98); var hd0 = bx(.24, .26, .24, dsk, .45, 1.95, 1.0); bx(.25, .08, .25, dhair, .45, 2.1, 1.0); bx(.2, .3, .3, dsleeve, .45, 1.18, 1.25); }
  // Frontscheibenrahmen, Türen, Dach, Spiegel, Sonnenblenden
  var dz = .8, dy = .96, GL = Math.hypot(dz, dy), pa = Math.atan2(dz, dy);
  [-1, 1].forEach(function (s) { var p = bx(.07, GL + .1, .08, pillar, s * .955, 1.96, 1.65); p.rotation.x = -pa; bx(.06, .9, 1.3, trim, s * .97, 1.0, 1.55); bx(.05, .06, 1.3, dash, s * .965, 1.47, 1.55); bx(.06, .7, .06, pillar, s * .96, 1.82, .92); });
  var sgM = new T.MeshBasicMaterial({ color: 0x9fb8c8, transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide, fog: false }); /* Seitenscheiben leicht getönt, damit sie als Fenster lesbar sind */
  [-1, 1].forEach(function (s) { var sgS = new T.Shape(); sgS.moveTo(.875, 1.48); sgS.lineTo(2.0, 1.48); sgS.lineTo(1.3, 2.4); sgS.lineTo(.875, 2.4); sgS.lineTo(.875, 1.48); var sg = new T.Mesh(new T.ShapeGeometry(sgS), sgM); sg.rotation.y = -Math.PI / 2; sg.position.set(s * .975, 0, 0); /* Trapez: vorn entlang der A-Säule, keine Tönungskante in der Frontscheibe */ sg.renderOrder = 4; inner.add(sg); bx(.05, .05, 1.2, pillar, s * .965, 2.4, 1.45); });
  bx(1.96, .1, .4, pillar, 0, 2.47, 1.05); bx(1.96, .04, .42, L(0x9fa3a8), 0, 2.41, 1.02);
  [-1, 1].forEach(function (s) { var vs = bx(.5, .02, .2, L(0x8a8e94), s * .45, 2.38, 1.3); vs.rotation.x = .25; });
  bx(.03, .08, .03, blk, 0, 2.33, 1.4); bx(.22, .07, .03, blk, 0, 2.28, 1.42);
  // Scheibe: Leinwand mit Tropfen, Flocken oder Staub; Wischer räumen den überstrichenen Bereich
  var touch = (("ontouchstart" in window) || navigator.maxTouchPoints > 0), RW = touch ? 384 : 512, RH = Math.round(RW * .66), rc = document.createElement("canvas"); rc.width = RW; rc.height = RH;
  var rx = rc.getContext("2d"), rT = new T.CanvasTexture(rc), glass = new T.Group(); glass.position.set(0, 1.96, 1.65); glass.rotation.x = -pa; inner.add(glass);
  var rp = new T.Mesh(new T.PlaneGeometry(1.9, GL), new T.MeshBasicMaterial({ map: rT, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })); rp.renderOrder = 5; glass.add(rp);
  var wipers = [.9, .02].map(function (px) { var pv = new T.Group(); pv.position.set(px, -GL / 2 + .05, .015); glass.add(pv); var wm = L(0x26282b), arm = new T.Mesh(new T.BoxGeometry(.78, .008, .006), wm); arm.position.x = -.39; pv.add(arm); var bl = new T.Mesh(new T.BoxGeometry(.68, .006, .012), wm); bl.position.set(-.43, .008, .003); pv.add(bl); return { pv: pv, px: px }; });
  var st = { drops: [], dust: 0, t: 0, acc: 0, fr: 0, wa: Math.PI, wph: 0, tick: 0, wiping: 0, au: null };
  g.visible = false; scene.add(g);
  var V = new T.Vector3(), V2 = new T.Vector3();
  function audioInit(a, out) { if (st.au || !a) return; try { var b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var s = a.createBufferSource(); s.buffer = b; s.loop = true; var f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = .5; var gg = a.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(out || a.destination); s.start(); st.au = { a: a, out: out || a.destination, roof: gg, buf: b }; } catch (e) { st.au = null; } }
  function burst(vol, f, q, dur) { var A = st.au, a = A.a, s = a.createBufferSource(); s.buffer = A.buf; var fl = a.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = q; var gg = a.createGain(), t = a.currentTime; gg.gain.setValueAtTime(vol, t); gg.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(gg); gg.connect(A.out); s.start(t, Math.random() * 1.5); s.stop(t + dur + .02); }
  function squeak() { var A = st.au, a = A.a, t = a.currentTime, os = a.createOscillator(), gg = a.createGain(), fl = a.createBiquadFilter(), lfo = a.createOscillator(), lg = a.createGain(); os.type = "sawtooth"; os.frequency.setValueAtTime(820, t); os.frequency.linearRampToValueAtTime(1150, t + .5); os.frequency.linearRampToValueAtTime(900, t + 1.2);
    lfo.frequency.value = 23; lg.gain.value = 60; lfo.connect(lg); lg.connect(os.frequency); fl.type = "bandpass"; fl.frequency.value = 1400; fl.Q.value = 2;
    gg.gain.setValueAtTime(.0001, t); gg.gain.linearRampToValueAtTime(.012, t + .12); gg.gain.setValueAtTime(.012, t + .5); gg.gain.linearRampToValueAtTime(.0001, t + .62); gg.gain.linearRampToValueAtTime(.01, t + .75); gg.gain.linearRampToValueAtTime(.0001, t + 1.25);
    os.connect(fl); fl.connect(gg); gg.connect(A.out); os.start(t); lfo.start(t); os.stop(t + 1.3); lfo.stop(t + 1.3); burst(.05, 260, 1.5, .09); }
  var ck = {
    g: g, seat: seat,
    eye: function (out) { return inner.localToWorld((out || V2).copy(EYE)); },
    lookPoint: function (out, steer, yawOff, pitch) { var yo = yawOff || 0, pt = pitch || 0; return inner.localToWorld((out || V2).set(EX + (steer || 0) * 9 + Math.sin(yo) * 30, .4 + EYE.y * 0 - pt * 16, Math.cos(yo) * 30)); },
    wipeNow: function (n) { st.wiping = Math.max(st.wiping, n || 3); },
    dust: function () { return st.dust; },
    update: function (dt, p) {
      g.visible = !!p.on; if (p.audio === "own") { if (!st.ownA && p.on) { try { var ACx = window.AudioContext || window.webkitAudioContext; st.ownA = new ACx(); var rs = function () { try { st.ownA.resume(); } catch (e) { } }; addEventListener("pointerdown", rs); addEventListener("keydown", rs); } catch (e) { st.ownA = null; } } p.audio = st.ownA; p.out = null; }
      if (p.audio) audioInit(p.audio, p.out); if (st.au) st.au.roof.gain.setTargetAtTime(p.on && !p.muted ? (p.rain || 0) * .05 : 0, st.au.a.currentTime, .2);
      if (!p.on) return;
      g.position.set(p.x, p.y, p.z); if (p.quat) g.quaternion.copy(p.quat); else { g.rotation.set(0, p.yaw, 0); } g.updateMatrixWorld(true);
      var sp = Math.abs(p.speed || 0), rain = p.rain || 0, snow = p.snow || 0, dustIn = p.dust || 0; st.t += dt;
      rim.rotation.z += (-(p.steer || 0) * 2.2 - rim.rotation.z) * Math.min(1, dt * 10);
      arms.forEach(function (A) { A.hand.getWorldPosition(V); inner.worldToLocal(V); A.arm.position.copy(A.sh); A.arm.scale.z = A.sh.distanceTo(V) + .02; A.arm.lookAt(inner.localToWorld(V.clone())); });
      needle.rotation.z = Math.PI * .75 - Math.min(120, sp * 3.6) / 120 * Math.PI * 1.5;
      // Wischer: bei Regen/Schnee im Takt, bei Staub nur auf Knopfdruck (wipeNow)
      var auto = rain > .05 || snow > .05 || !!p.wipe, ph;
      if (auto || st.wiping > 0) { st.wt = (st.wt || 0) + dt; var cyc = auto ? 2.6 : 1.3; ph = Math.min(1, (st.wt % cyc) / 1.3); if (!auto && st.wt >= 1.3) { st.wt = 0; st.wiping--; } }
      else { st.wt = 0; ph = 0; }
      var wa = Math.PI - (1 - Math.cos(ph * Math.PI * 2)) / 2 * 1.75, wa0 = st.wa; st.wa = wa; wipers.forEach(function (w) { w.pv.rotation.z = wa - Math.PI; });
      if (st.au && !p.muted && (auto || st.wiping > 0)) { var cp = ((st.wt || 0) % (auto ? 2.6 : 1.3)); if (cp < st.wph) squeak(); st.wph = cp; }
      if (st.au && !p.muted && rain > .05) { st.tick += dt * 22 * rain; while (st.tick > 1) { st.tick -= 1; if (Math.random() < .7) burst(.02 + Math.random() * .03, 1800 + Math.random() * 2600, 4, .03); } }
      // neue Tropfen / Flocken, Staub legt sich
      st.acc += dt * ((28 + sp * 4) * rain + 18 * snow); while (st.acc > 1) { st.acc -= 1; st.drops.push({ x: Math.random(), y: Math.random(), r: snow > rain ? .5 + Math.random() * 1.2 : .6 + Math.random() * Math.random() * 3.2, s: snow > rain ? 1 : 0, a: 0 }); }
      if (st.drops.length > 260) st.drops.splice(0, st.drops.length - 260);
      st.dust = p.dustLevel != null ? p.dustLevel : Math.min(1, st.dust + dt * dustIn * (sp > 1 ? .02 : .005));
      var lo = Math.min(wa, wa0), hi = Math.max(wa, wa0), swept = hi - lo > .001;
      if (swept && p.dustLevel == null) st.dust = Math.max(0, st.dust - (hi - lo) * .25);
      st.drops = st.drops.filter(function (d) { d.a += dt; if (d.s) { if (d.a > 6) return false; } else if (sp > 3 && d.r > 1.6) d.y -= dt * sp * .006 * d.r; if (d.y < -.02) return false;
        if (!swept) return true; var lx = (d.x - .5) * 1.9, ly = (.5 - d.y) * GL;
        for (var i = 0; i < 2; i++) { var w = wipers[i], ox = lx - w.px, oy = ly - (-GL / 2 + .05), dd = Math.hypot(ox, oy), an = Math.atan2(oy, ox); if (an < -.3) an += Math.PI * 2; if (dd < .82 && an >= lo - .04 && an <= hi + .04) return false; } return true; });
      st.fr = (st.fr + 1) % (touch ? 2 : 1); if (st.fr) return;
      var x = rx, W = RW, H = RH; x.clearRect(0, 0, W, H);
      var gr = x.createLinearGradient(0, H * .7, 0, H); gr.addColorStop(0, "rgba(60,52,44,0)"); gr.addColorStop(1, "rgba(60,52,44,.22)"); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      if (st.dust > .01) { x.fillStyle = "rgba(196,166,112," + (st.dust * .55).toFixed(3) + ")"; x.fillRect(0, 0, W, H); // Staubschleier, Wischer lassen einen klaren Fächer
        if (st.wa < Math.PI - .02) { x.save(); x.globalCompositeOperation = "destination-out"; wipers.forEach(function (w) { var px = (w.px / 1.9 + .5) * W, py = H - .05 / GL * H; x.fillStyle = "rgba(0,0,0," + (st.dust * .5).toFixed(3) + ")"; x.beginPath(); x.moveTo(px, py); x.arc(px, py, .82 / 1.9 * W, -Math.PI, -st.wa, false); x.closePath(); x.fill(); }); x.restore(); } }
      st.drops.forEach(function (d) { var px = d.x * W, py = d.y * H, r = d.r * W / 512 * 1.6;
        if (d.s) { x.fillStyle = "rgba(245,248,252," + (.75 - d.a * .1).toFixed(2) + ")"; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); return; }
        var stt = sp > 3 && d.r > 1.6 ? Math.min(3, 1 + sp * .12) : 1;
        x.fillStyle = "rgba(30,34,40,.32)"; x.beginPath(); x.ellipse(px, py + r * .25, r, r * stt, 0, 0, 7); x.fill();
        x.fillStyle = "rgba(235,240,245,.55)"; x.beginPath(); x.ellipse(px - r * .25, py - r * .2, r * .45, r * .45 * stt, 0, 0, 7); x.fill(); });
      rT.needsUpdate = true;
    }
  };
  return ck;
}
