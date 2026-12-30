/* Gemeinsamer Baustein aus Mission 0: Geräuschkulisse (WebAudio, ohne Dateien). Braucht ac(), mute, S, PH, pl, CAR, COCK, WORLD; pro Mission anpassen. */
  /* ---------- Geräusche: Regen (draußen und auf dem Dach), Wischer, Wellen, Feuer, Halle, Flugzeug, Möwen ---------- */
  var SND = { ok: false };
  function sndInit() { var a = ac(); if (!a || SND.ok) return; SND.ok = true; SND.a = a; var M = SND.m = a.createGain(); M.gain.value = mute ? 0 : 1; M.connect(a.destination);
    function buf(sec, brown) { var b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate), d = b.getChannelData(0), l = 0; for (var i = 0; i < d.length; i++) { var w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; } return b; }
    SND.white = buf(2, false); SND.brown = buf(4, true);
    function loop(b, type, f, q) { var s = a.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = .97 + Math.random() * .06; var fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || .7; var g = a.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(M); s.start(); return { f: fl, g: g }; }
    SND.rain = loop(SND.white, "lowpass", 5000); var hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 700; SND.rain.f.disconnect(); SND.rain.f.connect(hp); hp.connect(SND.rain.g);
    SND.roof = loop(SND.white, "bandpass", 1500, .5);
    SND.wave = loop(SND.brown, "lowpass", 520);
    SND.fire = loop(SND.brown, "lowpass", 380);
    SND.hum = loop(SND.brown, "lowpass", 260); SND.cab = loop(SND.brown, "lowpass", 420);
    var o1 = a.createOscillator(), o2 = a.createOscillator(), hg = a.createGain(); o1.frequency.value = 100; o2.frequency.value = 50; hg.gain.value = 0; o1.connect(hg); o2.connect(hg); hg.connect(M); o1.start(); o2.start(); SND.humT = hg;
    SND.t = 0; SND.crk = 0; SND.tick = 0; SND.gull = 6; SND.wph = 0; }
  function sndMute(m) { if (SND.ok) SND.m.gain.setTargetAtTime(m ? 0 : 1, SND.a.currentTime, .05); }
  function sndBurst(vol, f, q, dur, rate) { var a = SND.a, s = a.createBufferSource(); s.buffer = SND.white; s.playbackRate.value = rate || 1; var fl = a.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = q; var g = a.createGain(), t = a.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(SND.m); s.start(t, Math.random() * 1.5); s.stop(t + dur + .02); }
  function sndWiper() { var a = SND.a, t = a.currentTime, o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(820, t); o.frequency.linearRampToValueAtTime(1150, t + .5); o.frequency.linearRampToValueAtTime(900, t + 1.2);
    var lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 23; lg.gain.value = 60; lfo.connect(lg); lg.connect(o.frequency); fl.type = "bandpass"; fl.frequency.value = 1400; fl.Q.value = 2;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.012, t + .12); g.gain.setValueAtTime(.012, t + .5); g.gain.linearRampToValueAtTime(.0001, t + .62); g.gain.linearRampToValueAtTime(.01, t + .75); g.gain.linearRampToValueAtTime(.0001, t + 1.25);
    o.connect(fl); fl.connect(g); g.connect(SND.m); o.start(t); lfo.start(t); o.stop(t + 1.3); lfo.stop(t + 1.3); sndBurst(.05, 260, 1.5, .09); }
  function sndGull() { var a = SND.a, t = a.currentTime, n = 2 + (Math.random() * 3 | 0), base = 1150 + Math.random() * 300;
    for (var i = 0; i < n; i++) { var t0 = t + i * (.28 + Math.random() * .08), o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter(); o.type = "square"; o.frequency.setValueAtTime(base * 1.25, t0); o.frequency.exponentialRampToValueAtTime(base * .72, t0 + .22); fl.type = "bandpass"; fl.frequency.value = base; fl.Q.value = 3;
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.008, t0 + .03); g.gain.exponentialRampToValueAtTime(.0001, t0 + .24); o.connect(fl); fl.connect(g); g.connect(SND.m); o.start(t0); o.stop(t0 + .26); } }
  var SNDP = { x: 0, z: 0 };
  function sndStep(dt) { if (!SND.ok || !S) return; var a = SND.a, now = a.currentTime, K = function (g, v) { g.gain.setTargetAtTime(v, now, .25); }; SND.t += dt;
    var fly = typeof FLY !== "undefined" && !!FLY.g && FLY.g.visible, inside = S.zone === "hall" || S.zone === "max", cock = COCK.on && S.ph === PH.COAST, outside = !fly && !inside && S.ph !== PH.INTRO && S.ph !== PH.END && S.ph !== PH.MAX;
    var px = S.drive ? CAR.x : pl.x, pz = S.drive ? CAR.z : pl.z, mv = Math.hypot(px - SNDP.x, pz - SNDP.z) / Math.max(dt, .001); SNDP.x = px; SNDP.z = pz;
    // Regen draußen; im Cockpit dumpfer und dazu Trommeln aufs Dach
    K(SND.rain.g, outside ? (cock ? .018 : S.ph === PH.MORNING ? .012 : .042) : 0); K(SND.roof.g, cock ? .05 : 0);
    if (cock) { SND.tick += dt * 22; while (SND.tick > 1) { SND.tick -= 1; if (Math.random() < .7) sndBurst(.02 + Math.random() * .03, 1800 + Math.random() * 2600, 4, .03); }
      var ph = (COCK.rain.t % 2.6) / 2.6; if (ph < SND.wph) sndWiper(); SND.wph = ph; }
    // Wellen: lauter am Ufer, schwellen an und ab
    var ds = Math.max(0, pz - WORLD.shore(px)), sw = .55 + .45 * Math.pow(Math.sin(SND.t * .9), 2) * (.7 + .3 * Math.sin(SND.t * .23));
    K(SND.wave.g, outside ? Math.max(0, 1 - ds / 70) * (S.ph === PH.MORNING ? .26 : .16) * sw * (cock ? .4 : 1) : 0);
    // Feuer: Knistern und Fauchen, je näher desto lauter
    var dF = 1e9; if (outside && S.ph !== PH.EMPTY && WORLD.FIRE_PTS) WORLD.FIRE_PTS.forEach(function (f) { var d = Math.hypot(f.x - px, f.z - pz); if (d < dF) dF = d; });
    var nf = Math.max(0, 1 - dF / 16); K(SND.fire.g, nf * .09); SND.crk += dt * nf * 16; while (SND.crk > 1) { SND.crk -= 1; if (Math.random() < .8) sndBurst(.04 + Math.random() * .1 * nf, 1500 + Math.random() * 3500, 6 + Math.random() * 6, .02 + Math.random() * .05); }
    // Großhandel: Brummen der Hallenlüftung, Wagen rattert beim Schieben
    var hall = S.zone === "hall"; K(SND.hum.g, hall ? .05 + Math.min(1, mv / 3) * .07 : 0); SND.hum.f.frequency.setTargetAtTime(hall && mv > .5 ? 900 : 260, now, .1); K(SND.humT, hall ? .006 : 0);
    // Flugzeug: Kabinenrauschen
    K(SND.cab.g, fly ? .16 : 0);
    // Möwen am Morgen und tagsüber an der Küste
    SND.gull -= dt; if (SND.gull < 0) { SND.gull = 7 + Math.random() * 10; if (outside && !cock && ds < 60 && S.ph !== PH.NIGHT) sndGull(); } }
