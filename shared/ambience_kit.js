/* ===== Gemeinsamer Baustein: Geräuschkulisse (Vorlage Mission 0) =====
   Ergänzt die vorhandenen Töne einer Mission (Schritte, Motor, Wind, Regen) um Umgebung: Wind, Wasser, Vögel,
   Grillen, Krähen, Möwen, Feuerknistern, Stadtrauschen. Alles im Spiel erzeugt, keine Dateien.
   Eigener AudioContext, startet beim ersten Tippen oder Tastendruck.
   var amb = makeAmbience();  jedes Bild: amb.step(dt, { muted, scene, wind, water, birds, crickets, crows, gulls, fire, city, inside })
   Werte 0..1; birds/crickets richten sich zusätzlich nach der Helligkeit von scene.background (Tag/Nacht). */
function makeAmbience() {
  var A = null, M = null, L = {}, t = 0, nxt = { bird: 2, crow: 6, gull: 5 }, crk = 0, cri = 0, white = null, brown = null;
  function init() { if (A) return true; try { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; A = new AC(); M = A.createGain(); M.gain.value = 1; M.connect(A.destination);
      var rs = function () { try { if (A.state === "suspended") A.resume(); } catch (e) { } }; addEventListener("pointerdown", rs, true); addEventListener("keydown", rs, true); addEventListener("touchstart", rs, true);
      function buf(sec, br) { var b = A.createBuffer(1, A.sampleRate * sec, A.sampleRate), d = b.getChannelData(0), l = 0; for (var i = 0; i < d.length; i++) { var w = Math.random() * 2 - 1; if (br) { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; } return b; }
      white = buf(2, false); brown = buf(4, true);
      function loop(b, type, f, q) { var s = A.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = .96 + Math.random() * .08; var fl = A.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || .7; var g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(M); s.start(); return { f: fl, g: g }; }
      L.wind = loop(brown, "bandpass", 420, .6); L.water = loop(brown, "lowpass", 600); L.fire = loop(brown, "lowpass", 380); L.city = loop(brown, "lowpass", 300);
      return true; } catch (e) { A = null; return false; } }
  function burst(vol, f, q, dur) { var s = A.createBufferSource(); s.buffer = white; var fl = A.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = q; var g = A.createGain(), t0 = A.currentTime; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(fl); fl.connect(g); g.connect(M); s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + .02); }
  function chirp(t0, f0, f1, dur, vol, type) { var o = A.createOscillator(), g = A.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g); g.connect(M); o.start(t0); o.stop(t0 + dur + .02); }
  function bird(v) { var t0 = A.currentTime, n = 3 + (Math.random() * 5 | 0), b = 2600 + Math.random() * 1800; for (var i = 0; i < n; i++) { var s = t0 + i * (.09 + Math.random() * .07), up = Math.random() < .5; chirp(s, up ? b * .8 : b * 1.2, up ? b * 1.25 : b * .75, .07 + Math.random() * .05, .006 * v); } }
  function crow(v) { var t0 = A.currentTime, n = 1 + (Math.random() * 3 | 0); for (var i = 0; i < n; i++) { var s = t0 + i * .42, o = A.createOscillator(), g = A.createGain(), fl = A.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(520, s); o.frequency.linearRampToValueAtTime(380, s + .3); fl.type = "bandpass"; fl.frequency.value = 900; fl.Q.value = 1.4; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.01 * v, s + .04); g.gain.exponentialRampToValueAtTime(.0001, s + .32); o.connect(fl); fl.connect(g); g.connect(M); o.start(s); o.stop(s + .34); } }
  function gull(v) { var t0 = A.currentTime, n = 2 + (Math.random() * 3 | 0), b = 1150 + Math.random() * 300; for (var i = 0; i < n; i++) { var s = t0 + i * (.28 + Math.random() * .08), o = A.createOscillator(), g = A.createGain(), fl = A.createBiquadFilter(); o.type = "square"; o.frequency.setValueAtTime(b * 1.25, s); o.frequency.exponentialRampToValueAtTime(b * .72, s + .22); fl.type = "bandpass"; fl.frequency.value = b; fl.Q.value = 3; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.008 * v, s + .03); g.gain.exponentialRampToValueAtTime(.0001, s + .24); o.connect(fl); fl.connect(g); g.connect(M); o.start(s); o.stop(s + .26); } }
  function cricket(v) { var t0 = A.currentTime, f = 4200 + Math.random() * 600; for (var i = 0; i < 3; i++) chirp(t0 + i * .05, f, f * 1.02, .035, .0035 * v, "triangle"); }
  var amb = { step: function (dt, p) {
      if (!init()) return; t += dt; var now = A.currentTime, K = function (g, v) { g.gain.setTargetAtTime(v, now, .4); };
      M.gain.setTargetAtTime(p.muted ? 0 : 1, now, .05); if (p.muted || A.state !== "running") return;
      var lum = .6; try { var bg = p.scene && p.scene.background; if (bg && bg.isColor) lum = bg.r * .3 + bg.g * .59 + bg.b * .11; } catch (e) { }
      var day = Math.max(0, Math.min(1, (lum - .12) / .25)), ins = p.inside ? .25 : 1;
      var gust = .55 + .45 * Math.sin(t * .31) * Math.sin(t * .13 + 1);
      K(L.wind.g, (p.wind || 0) * .07 * gust * ins); L.wind.f.frequency.setTargetAtTime(300 + gust * 380, now, .5);
      var sw = .6 + .4 * Math.pow(Math.sin(t * .9), 2); K(L.water.g, (p.water || 0) * .12 * sw * ins);
      K(L.fire.g, (p.fire || 0) * .08); crk += dt * (p.fire || 0) * 16; while (crk > 1) { crk -= 1; if (Math.random() < .8) burst(.03 + Math.random() * .08 * (p.fire || 0), 1500 + Math.random() * 3500, 6 + Math.random() * 6, .02 + Math.random() * .05); }
      K(L.city.g, (p.city || 0) * .06 * ins);
      nxt.bird -= dt; if (nxt.bird < 0) { nxt.bird = 1.5 + Math.random() * 5; var bv = (p.birds || 0) * day * ins; if (bv > .05) bird(bv); }
      nxt.crow -= dt; if (nxt.crow < 0) { nxt.crow = 7 + Math.random() * 12; var cv = (p.crows || 0) * (.3 + .7 * day) * ins; if (cv > .05) crow(cv); }
      nxt.gull -= dt; if (nxt.gull < 0) { nxt.gull = 6 + Math.random() * 10; var gv = (p.gulls || 0) * day * ins; if (gv > .05) gull(gv); }
      cri += dt * 3 * (p.crickets || 0) * (1 - day) * ins; while (cri > 1) { cri -= 1; cricket(.6 + Math.random() * .4); }
    } };
  return amb;
}
