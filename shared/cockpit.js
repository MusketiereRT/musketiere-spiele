/* Gemeinsamer Baustein aus Mission 0: Fahrt aus dem Cockpit. Van-Koordinaten: vorn = +z, Fahrer links = +x. Braucht T, scene, cam, CAR, VANG, mat(), softCtx(), WORLD. */
  /* ---------- Küstenfahrt aus dem Cockpit: Lenkrad, Tacho, Regen auf der Scheibe, Scheibenwischer, Abendlicht ----------
     Alles in Van-Koordinaten (vorn = +z, Fahrer links = +x). Die Gruppe folgt dem Van, die Kamera sitzt auf dem Fahrersitz. */
  var COCK = { on: false, built: false, g: null };
  function buildCockpit() { if (COCK.built) return; COCK.built = true;
    var g = new T.Group(), dash = mat(0x2b2d31), dash2 = mat(0x3a3d42), trim = mat(0xb9bcc0), pillar = mat(0xa7aaae), blk = mat(0x141517), sleeve = mat(0x2a3140), skin = mat(0xe2b08a);
    function bx(w, h, d, m, x, y, z, par) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (par || g).add(o); return o; }
    // Armaturenbrett mit schräger Oberseite und Ablage
    var top = bx(1.96, .07, .52, dash, 0, 1.43, 2.02); top.rotation.x = -.18;
    bx(1.96, .34, .12, dash2, 0, 1.24, 1.78); bx(1.96, .5, .3, dash, 0, 1.05, 1.95);
    var map = bx(.34, .02, .24, mat(0xd9cfa8), -.42, 1.49, 2.1); map.rotation.set(-.18, .25, 0); // Landkarte auf der Ablage
    var pap = bx(.2, .015, .14, mat(0xf1efe8), -.12, 1.485, 2.16); pap.rotation.set(-.18, -.2, 0);
    // Tacho-Hutze vor dem Fahrer mit Anzeige
    var hood = bx(.44, .12, .2, dash, .45, 1.63, 1.93); hood.rotation.x = -.35;
    var gc = document.createElement("canvas"); gc.width = gc.height = 256; var gx = gc.getContext("2d");
    gx.fillStyle = "#0d0f12"; gx.fillRect(0, 0, 256, 256); gx.strokeStyle = "#d8dde2"; gx.fillStyle = "#d8dde2"; gx.lineWidth = 3; gx.beginPath(); gx.arc(128, 136, 104, Math.PI * .75, Math.PI * 2.25); gx.stroke();
    gx.font = "bold 22px Barlow, Arial"; gx.textAlign = "center"; gx.textBaseline = "middle";
    for (var k = 0; k <= 12; k++) { var a = Math.PI * .75 + k / 12 * Math.PI * 1.5, r0 = k % 2 ? 92 : 84; gx.lineWidth = k % 2 ? 2 : 4; gx.beginPath(); gx.moveTo(128 + Math.cos(a) * r0, 136 + Math.sin(a) * r0); gx.lineTo(128 + Math.cos(a) * 102, 136 + Math.sin(a) * 102); gx.stroke(); if (!(k % 2)) gx.fillText(String(k * 10), 128 + Math.cos(a) * 66, 136 + Math.sin(a) * 66); }
    gx.font = "16px Barlow, Arial"; gx.fillStyle = "#8fa0b0"; gx.fillText("km/h", 128, 196);
    var gT = new T.CanvasTexture(gc), face = new T.Mesh(new T.CircleGeometry(.09, 32), new T.MeshBasicMaterial({ map: gT, fog: false })); face.position.set(.45, 1.6, 1.83); face.lookAt(.45, 1.97, 1.08); g.add(face);
    var ndl = new T.Group(); ndl.position.copy(face.position); ndl.rotation.copy(face.rotation); g.add(ndl);
    var nm = new T.Mesh(new T.BoxGeometry(.005, .075, .002), new T.MeshBasicMaterial({ color: 0xff6a3a, fog: false })); nm.position.set(0, .034, .002); var npv = new T.Group(); npv.position.y = -.005; npv.add(nm); ndl.add(npv); COCK.needle = npv;
    // Lenkrad mit Händen (Markus: dunkelblaue Ärmel), dreht beim Lenken mit
    var wh = new T.Group(); wh.position.set(.45, 1.7, 1.5); wh.rotation.x = .75; g.add(wh);
    var col = bx(.06, .06, .3, blk, .45, 1.56, 1.66); col.rotation.x = -.85;
    var rim = new T.Group(); wh.add(rim); COCK.wheel = rim;
    rim.add(new T.Mesh(new T.TorusGeometry(.19, .019, 8, 28), blk)); bx(.34, .03, .02, blk, 0, 0, 0, rim); bx(.03, .17, .02, blk, 0, -.085, 0, rim); bx(.07, .07, .04, dash2, 0, 0, .01, rim);
    [-1, 1].forEach(function (s) { var a = Math.PI / 2 - s * 1.05, hx = Math.cos(a) * .19, hy = Math.sin(a) * .19; var hd = bx(.055, .07, .05, skin, hx, hy, -.02, rim); hd.rotation.z = a;
      // Unterarm von der festen Schulter zur Hand, wird jedes Bild neu ausgerichtet (dreht nicht starr mit dem Lenkrad)
      var ag = new T.BoxGeometry(.06, .055, 1); ag.translate(0, 0, .5); var arm = new T.Mesh(ag, sleeve); g.add(arm); (COCK.arms = COCK.arms || []).push({ arm: arm, hand: hd, sh: new T.Vector3(.45 + s * .27, 1.48, 1.18) }); });
    // Rahmen der Frontscheibe: A-Säulen, Dachkante, Spiegel, Türverkleidung links und rechts
    var dz = .8, dy = .96, L = Math.hypot(dz, dy), pa = Math.atan2(dz, dy);
    [-1, 1].forEach(function (s) { var p = bx(.07, L + .1, .08, pillar, s * .955, 1.96, 1.65); p.rotation.x = -pa;
      bx(.06, .9, 1.3, trim, s * .97, 1.0, 1.55); bx(.05, .06, 1.3, dash, s * .965, 1.47, 1.55); // Türverkleidung, Fensterbrüstung
      var sp = bx(.06, .7, .06, pillar, s * .96, 1.82, .92); }); // B-Säule
    bx(1.96, .1, .4, pillar, 0, 2.47, 1.05); bx(1.96, .04, .42, mat(0x9fa3a8), 0, 2.41, 1.02); // Dachkante, Dachhimmel
    var vis = bx(.5, .02, .2, mat(0x8a8e94), .45, 2.38, 1.3); vis.rotation.x = .25; // Sonnenblende
    bx(.03, .08, .03, blk, 0, 2.33, 1.4); bx(.22, .07, .03, blk, 0, 2.28, 1.42); // Innenspiegel
    // Regen auf der Scheibe: Leinwand, auf der Tropfen erscheinen, nach oben wandern und von den Wischern weggewischt werden
    var RW = TOUCH ? 384 : 512, RH = Math.round(RW * .66), rc = document.createElement("canvas"); rc.width = RW; rc.height = RH; var rx = rc.getContext("2d"), rT = new T.CanvasTexture(rc);
    var glassW = 1.9, glassH = L, gl = new T.Group(); gl.position.set(0, 1.96, 1.65); gl.rotation.x = -pa; g.add(gl);
    var rp = new T.Mesh(new T.PlaneGeometry(glassW, glassH), new T.MeshBasicMaterial({ map: rT, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })); rp.renderOrder = 5; gl.add(rp);
    var wipers = [.9, .02].map(function (px) { var pv = new T.Group(); pv.position.set(px, -glassH / 2 + .05, .015); gl.add(pv);
      var wm = mat(0x26282b), arm = new T.Mesh(new T.BoxGeometry(.78, .008, .006), wm); arm.position.x = -.39; pv.add(arm); var bl = new T.Mesh(new T.BoxGeometry(.68, .006, .012), wm); bl.position.set(-.43, .008, .003); pv.add(bl); return { pv: pv, px: px }; });
    COCK.rain = { cv: rc, x: rx, T: rT, W: RW, H: RH, gw: glassW, gh: glassH, drops: [], wipers: wipers, wa: Math.PI, t: 0, acc: 0, fr: 0 };
    g.visible = false; scene.add(g); COCK.g = g;
    // Abendsonne als weiche Scheibe am Himmel
    var sc = softCtx(128, 128), sg = sc.createRadialGradient(64, 64, 0, 64, 64, 64); sg.addColorStop(0, "rgba(255,246,220,1)"); sg.addColorStop(.18, "rgba(255,214,150,.9)"); sg.addColorStop(.45, "rgba(255,170,90,.28)"); sg.addColorStop(1, "rgba(255,150,80,0)"); sc.fillStyle = sg; sc.fillRect(0, 0, 128, 128);
    COCK.sun = new T.Sprite(new T.SpriteMaterial({ map: sc.tex(), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })); COCK.sun.scale.set(150, 150, 1); COCK.sun.renderOrder = -8; COCK.sun.visible = false; WORLD.SKYG.add(COCK.sun);
  }
  var DUSK_DIR = new T.Vector3(-.86, .13, -.49).normalize();
  function setDusk(k) { if (k) setMood("dusk"); else setDark(false); }
  function cockpitOn(k) { buildCockpit(); COCK.on = k; COCK.g.visible = k; if (VANG) VANG.visible = !k; cam.fov = k ? 62 : 68; cam.updateProjectionMatrix(); }
  var CV3 = new T.Vector3(), CV4 = new T.Vector3();
  function stepCockpit(dt) {
    if (!COCK.on) return; var g = COCK.g; g.position.copy(VANG.position); g.rotation.y = CAR.h; g.updateMatrixWorld(true);
    if (!COCK.on) return; var g = COCK.g; g.position.copy(VANG.position); g.rotation.y = CAR.h; g.updateMatrixWorld(true);
    var sp = Math.abs(CAR.v), bob = Math.sin(performance.now() * .021) * .006 * Math.min(1, sp / 6) + (Math.random() - .5) * .004 * Math.min(1, sp / 8);
    CV3.set(.45, 1.97 + bob, 1.08); g.localToWorld(CV3); cam.position.copy(CV3);
    CV4.set(.45 + CAR.steer * 9, -1.0, 30); g.localToWorld(CV4); cam.lookAt(CV4);
    COCK.wheel.rotation.z += (-CAR.steer * 4.2 - COCK.wheel.rotation.z) * Math.min(1, dt * 10);
    COCK.arms.forEach(function (A) { A.hand.getWorldPosition(CV3); g.worldToLocal(CV3); A.arm.position.copy(A.sh); A.arm.scale.z = A.sh.distanceTo(CV3) + .02; A.arm.lookAt(g.localToWorld(CV3.clone())); });
    // 0 km/h links unten, 120 km/h rechts unten
    COCK.needle.rotation.z = Math.PI * .75 - Math.min(120, sp * 3.6) / 120 * Math.PI * 1.5;
    stepRainGlass(dt, sp); }
  function stepRainGlass(dt, sp) { var R0 = COCK.rain; R0.t += dt;
    // Scheibenwischer: gleichmäßiger Takt, Ruhelage waagerecht nach links
    var ph = Math.min(1, (R0.t % 2.6) / 1.3), wa = Math.PI - (1 - Math.cos(ph * Math.PI * 2)) / 2 * 1.75, // ein Wisch hin und zurück, dann kurze Pause
      dummy = 0, wa0 = R0.wa; R0.wa = wa; R0.wipers.forEach(function (w) { w.pv.rotation.z = wa - Math.PI; });
    // neue Tropfen
    R0.acc += dt * (28 + sp * 4); while (R0.acc > 1) { R0.acc -= 1; R0.drops.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * Math.random() * 3.2, a: 0 }); }
    if (R0.drops.length > 260) R0.drops.splice(0, R0.drops.length - 260);
    // Fahrtwind schiebt Tropfen nach oben, die Wischer räumen den überstrichenen Bereich
    var lo = Math.min(wa, wa0), hi = Math.max(wa, wa0);
    R0.drops = R0.drops.filter(function (d) { d.a += dt; if (sp > 3 && d.r > 1.6) d.y -= dt * sp * .006 * d.r;
      if (d.y < -.02) return false; var lx = (d.x - .5) * R0.gw, ly = (.5 - d.y) * R0.gh;
      for (var i = 0; i < R0.wipers.length; i++) { var w = R0.wipers[i], ox = lx - w.px, oy = ly - (-R0.gh / 2 + .05), dd = Math.hypot(ox, oy), an = Math.atan2(oy, ox); if (an < -.3) an += Math.PI * 2; if (dd < .82 && an >= lo - .04 && an <= hi + .04) return false; }
      return true; });
    R0.fr = (R0.fr + 1) % (TOUCH ? 2 : 1); if (R0.fr) return;
    var x = R0.x, W = R0.W, H = R0.H; x.clearRect(0, 0, W, H);
    var gr = x.createLinearGradient(0, H * .7, 0, H); gr.addColorStop(0, "rgba(60,52,44,0)"); gr.addColorStop(1, "rgba(60,52,44,.22)"); x.fillStyle = gr; x.fillRect(0, 0, W, H); // etwas Schmutz unten
    R0.drops.forEach(function (d) { var px = d.x * W, py = d.y * H, r = d.r * W / 512 * 1.6, st = sp > 3 && d.r > 1.6 ? Math.min(3, 1 + sp * .12) : 1;
      x.fillStyle = "rgba(30,34,40,.32)"; x.beginPath(); x.ellipse(px, py + r * .25, r, r * st, 0, 0, 7); x.fill();
      x.fillStyle = "rgba(235,240,245,.55)"; x.beginPath(); x.ellipse(px - r * .25, py - r * .2, r * .45, r * .45 * st, 0, 0, 7); x.fill(); });
    R0.T.needsUpdate = true; }
