  /* Himmelskuppel mit Verlauf, Sonnenschein und weichen Wolken; Farben folgen scene.background (Tageszeit, Nacht, Wetter) */
  function makeSkyKit(scene, far, sunL, glowB, nClouds) {
    var R0 = far * .88, g = new T.SphereGeometry(R0, 24, 14);
    var mat = new T.ShaderMaterial({ uniforms: { hor: { value: new T.Color() }, zen: { value: new T.Color() }, sunDir: { value: new T.Vector3(.5, .6, .4).normalize() }, glowC: { value: new T.Color(0xffe6c0) }, glowK: { value: glowB } }, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: "varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 hor; uniform vec3 zen; uniform vec3 sunDir; uniform vec3 glowC; uniform float glowK; varying vec3 vD; void main() { vec3 d = normalize(vD); float y = clamp(d.y, 0.0, 1.0); vec3 col = mix(hor, zen, smoothstep(0.0, 0.6, y)); float s = max(dot(d, sunDir), 0.0); float h = 1.0 - clamp(d.y * 2.5, 0.0, 1.0); col += glowC * glowK * (pow(s, 6.0) * 0.8 + pow(s, 2.0) * 0.22 * h); gl_FragColor = vec4(col, 1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}" });
    mat.toneMapped = false;
    var dome = new T.Mesh(g, mat); dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
    function puff(seed) {
      var W = 128, c = document.createElement("canvas"); c.width = c.height = W; var x = c.getContext("2d"), s0 = seed * 9301 + 49297; function r() { s0 = (s0 * 9301 + 49297) % 233280; return s0 / 233280; }
      for (var i = 0; i < 26; i++) { var a = r() * 6.283, d2 = r() * .26 * W, px = W / 2 + Math.cos(a) * d2 * 1.25, py = W / 2 + Math.sin(a) * d2 * .55, rd = W * (.13 + r() * .13), lum = Math.round(255 - Math.max(0, (py - W * .42) / (W * .3)) * 70), gr = x.createRadialGradient(px, py, 0, px, py, rd);
        gr.addColorStop(0, "rgba(" + lum + "," + lum + "," + lum + ",.55)"); gr.addColorStop(.6, "rgba(" + lum + "," + lum + "," + lum + ",.25)"); gr.addColorStop(1, "rgba(" + lum + "," + lum + "," + lum + ",0)"); x.fillStyle = gr; x.fillRect(0, 0, W, W); }
      return new T.CanvasTexture(c);
    }
    var cm = [1, 2, 3].map(function (sd) { return new T.SpriteMaterial({ map: puff(sd), transparent: true, opacity: .9, fog: false, depthWrite: false }); }), cg = new T.Group(), s1 = 7;
    function r1() { s1 = (s1 * 9301 + 49297) % 233280; return s1 / 233280; }
    for (var i = 0; i < nClouds; i++) { var a = r1() * 6.283, d = R0 * (.45 + r1() * .35), cl = new T.Group(), n = 4 + Math.floor(r1() * 4), u = R0 / 900;
      for (var j = 0; j < n; j++) { var b = new T.Sprite(cm[(i + j) % 3]), sw = (70 + r1() * 60) * u; b.scale.set(sw, sw * .5, 1); b.position.set((j * 26 - n * 13) * u, r1() * 8 * u, r1() * 16 * u); cl.add(b); }
      cl.position.set(Math.cos(a) * d, R0 * (.1 + r1() * .08), Math.sin(a) * d); cg.add(cl); }
    scene.add(cg);
    var I0 = 0, tc = new T.Color(), wh = new T.Color(1, 1, 1), sv = new T.Vector3();
    return function (camPos, now, on) {
      dome.visible = cg.visible = on !== false; if (on === false) return;
      var bg = scene.background && scene.background.isColor ? scene.background : (scene.fog ? scene.fog.color : tc.setRGB(.6, .7, .8));
      mat.uniforms.hor.value.copy(scene.fog ? scene.fog.color : bg).lerp(bg, .5); mat.uniforms.zen.value.copy(bg).multiply(tc.setRGB(.62, .74, .96));
      if (sunL) { if (!I0) I0 = Math.max(.01, sunL.intensity); sv.copy(sunL.position).sub(sunL.target.position).normalize(); if (sv.y > -.2) mat.uniforms.sunDir.value.copy(sv); mat.uniforms.glowK.value = glowB * Math.min(1, sunL.intensity / I0); mat.uniforms.glowC.value.copy(sunL.color).lerp(wh, .4); }
      var lum = bg.r * .3 + bg.g * .59 + bg.b * .11; tc.copy(bg).lerp(wh, .55).multiplyScalar(Math.min(1.08, lum * 1.7)); cm.forEach(function (m) { m.color.copy(tc); });
      dome.position.copy(camPos); cg.position.copy(camPos); cg.position.y = camPos.y * .2; cg.rotation.y = (now || 0) * .000004;
    };
  }
