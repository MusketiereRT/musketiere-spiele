/* Gemeinsamer Baustein: Flächenrauschen auf allen Lambert/Phong/Standard-Materialien (aus Donbas/Nepal).
   Vor dem ersten Rendern einfügen. Erwartet THREE als T. */
  /* Neuer Look (wie Donbas): feines Rauschen auf einfarbigen Flächen, großflächige Variation auf Gelände. ?look=alt schaltet ab. */
  (function () {
    try { if (/[?&]look=alt\b/.test(location.search || "")) return; } catch (e) { }
    var NOISE = "varying vec3 vNZ;\nfloat nzH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\nfloat nzV(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(nzH(i), nzH(i + vec3(1,0,0)), f.x), mix(nzH(i + vec3(0,1,0)), nzH(i + vec3(1,1,0)), f.x), f.y), mix(mix(nzH(i + vec3(0,0,1)), nzH(i + vec3(1,0,1)), f.x), mix(nzH(i + vec3(0,1,1)), nzH(i + vec3(1,1,1)), f.x), f.y), f.z); }\n";
    var VX = "#include <worldpos_vertex>\nvec4 nzW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nnzW = instanceMatrix * nzW;\n#endif\nvNZ = (modelMatrix * nzW).xyz;";
    var FT = "#include <color_fragment>\nfloat nzM = nzV(vNZ * 0.04) * 0.55 + nzV(vNZ * vec3(0.06, 0.1, 0.22)) * 0.45; float nzD = nzV(vNZ * 1.1) * 0.6 + nzV(vNZ * 4.0) * 0.4;\ndiffuseColor.rgb *= 0.86 + 0.25 * nzM + 0.1 * (nzD - 0.5);";
    var FO = "#include <color_fragment>\nfloat nzA = nzV(vNZ * 0.55) * 0.55 + nzV(vNZ * 2.2) * 0.3 + nzV(vNZ * 7.0) * 0.15;\ndiffuseColor.rgb *= 0.86 + 0.27 * nzA;";
    function mode(m) { if (m.transparent || m.userData && m.userData.noNZ) return 0; if (m.vertexColors) return 2; if (m.map) return 2; return 1; }
    function obc(sh) {
      var md = mode(this); if (!md || sh.vertexShader.indexOf("#include <worldpos_vertex>") < 0 || sh.fragmentShader.indexOf("#include <color_fragment>") < 0) return;
      sh.vertexShader = "varying vec3 vNZ;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", VX);
      sh.fragmentShader = NOISE + sh.fragmentShader.replace("#include <color_fragment>", md === 2 ? FT : FO);
    }
    function key() { return "nz" + mode(this); }
    [T.MeshLambertMaterial, T.MeshPhongMaterial, T.MeshStandardMaterial].forEach(function (C) { if (C && C.prototype) { C.prototype.onBeforeCompile = obc; C.prototype.customProgramCacheKey = key; } });
  })();
    
