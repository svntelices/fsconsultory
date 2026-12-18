/*
 * Cierre: el logo de FSConsultory aparece dentro de una gota de vidrio líquido.
 * Adaptado del componente Liquid Glass Logo Reveal de @shepovalovdenis en 21st.dev
 * (https://21st.dev/@shepovalovdenis/components/liquid-glass-logo-reveal), que a su vez
 * porta zanwei/glass-icon-reveal (licencia MIT). Pasado de React a JavaScript simple.
 * Se reproduce una vez al aparecer en pantalla; un clic lo repite. Archivo compartido por las páginas del sitio.
 */
(function () {
  "use strict";
  // Uso: <div class="vidrio" data-logo="vidrio-logo.png" data-fondo="#060605" data-placa="#0e0d0b" data-tinta="#f2b632"></div>
  // El fondo debe ser el mismo color de la sección: el canvas lo pinta entero.
  var FRAG = "#version 300 es\nprecision highp float;\nout vec4 outColor;\n\nuniform vec2 uCenter;\nuniform float uTile;\nuniform sampler2D uSdf;\nuniform sampler2D uCol;\nuniform float uTexSize;\nuniform float uBoxFrac;\n\nuniform float uPlateScale;\nuniform float uShapeN;\nuniform float uCornerN;\nuniform float uOptics;\nuniform float uPlateAlpha;\nuniform float uLogoHalf;\nuniform vec2 uLogoOff;\nuniform float uBold;\nuniform float uBlur;\nuniform float uFrost;\nuniform float uDome;\nuniform float uDrop;\nuniform float uPinch;\nuniform float uTilt;\nuniform float uRim;\nuniform float uHalo;\nuniform float uShadow;\nuniform float uGhost;\nuniform float uRipR;\nuniform float uRipA;\nuniform float uBare;\nuniform float uReach;\nuniform float uCornerPull;\nuniform float uStreak;\nuniform float uWiden;\nuniform float uSlab;\nuniform float uEtaSpread;\nuniform float uFocus;\nuniform float uFocusK;\nuniform float uFocusSplit;\nuniform float uRimLine;\nuniform float uCornerOn;\nuniform float uDissolve;\nuniform float uGlow;\nuniform float uFaceDisp;\nuniform float uVivid;\n\nuniform float uDisp;\nuniform float uDouble;\nuniform float uBevelW;\nuniform float uSpec;\nuniform float uIconPlate;\nuniform float uUseColor;\nuniform float uLightScene;\nuniform float uLightGlass;\nuniform float uKeep;\nuniform float uSheen;\nuniform float uSweep;\nuniform float uLightAng;\n\nuniform vec3 uBg;\nuniform vec3 uPlateCol;\nuniform vec3 uLogoCol;\n\nfloat px;\n\nvec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }\n\nvec4 logoAt(vec2 q, float blur, float aa) {\n  float L = uLogoHalf;\n  float k = 0.5 * uBoxFrac / L;\n  vec2 uv = vec2(0.5 + (q.x - uLogoOff.x) * k, 0.5 - (q.y - uLogoOff.y) * k);\n  float d = texture(uSdf, uv).r / k;\n  float w = 0.75 * aa + blur;\n  float a = 1.0 - smoothstep(-w, w, d - uBold * L);\n  vec3 c = uLogoCol;\n  if (uUseColor > 0.5) {\n    float lod = log2(max(1.0, w * k * uTexSize));\n    vec4 c0 = textureLod(uCol, uv, lod);\n    vec4 c1 = textureLod(uCol, uv, lod + 3.0);\n    vec4 c2 = textureLod(uCol, uv, 7.0);\n    c = c2.rgb / max(c2.a, 1e-4);\n    c = mix(c, c1.rgb / max(c1.a, 1e-4), smoothstep(0.0, 0.06, c1.a));\n    c = mix(c, c0.rgb / max(c0.a, 1e-4), smoothstep(0.02, 0.3, c0.a));\n  }\n  return vec4(c, a);\n}\n\nfloat shape(vec2 p, float scale, float n, out vec2 nOut, out float g, out vec2 dg) {\n  vec2 pp = p / scale;\n  vec2 a = max(abs(pp), vec2(1e-6));\n  g = pow(pow(a.x, n) + pow(a.y, n), 1.0 / n);\n  dg = sign(pp) * pow(a, vec2(n - 1.0)) * pow(max(g, 1e-6), 1.0 - n);\n  float dgl = max(length(dg), 1e-6);\n  nOut = dg / dgl;\n  return (g - 1.0) / dgl * scale;\n}\n\nfloat contourRadius(vec2 p, float scale, float n) {\n  vec2 a = max(abs(p / scale), vec2(1e-4));\n  vec2 a1 = pow(a, vec2(n - 1.0));\n  vec2 a2 = pow(a, vec2(n - 2.0));\n  float k = (n - 1.0) * (a2.x * a1.y * a1.y + a2.y * a1.x * a1.x) / pow(max(dot(a1, a1), 1e-30), 1.5);\n  return scale / max(k, 1e-3);\n}\n\nvec2 refractSample(float x, float bwF, float eta, float R, vec2 dirOut, vec2 p, float dome, float offMul) {\n  float u = clamp(1.0 - x, 0.0, 0.995);\n  float th = asin(u), thr = asin(u / eta);\n  float z = uSlab + bwF * sqrt(1.0 - u * u);\n  float off = offMul * z * tan(th - thr);\n  off = off / (1.0 + off / (6.0 * R));\n  return p - (dirOut * off + p * dome) * uOptics;\n}\n\nfloat gauss(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }\nfloat band(float x, float a, float b, float w) { return smoothstep(a - w, a, x) * (1.0 - smoothstep(b, b + w, x)); }\n\nfloat bump(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }\nvec3 spectrum(float x) {\n  return vec3(bump(x, 0.34, 0.2) + 0.08 * bump(x, 0.93, 0.05), bump(x, 0.58, 0.1), bump(x, 0.8, 0.11));\n}\n\nfloat hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n\nvoid main() {\n  px = 2.0 / uTile;\n  vec2 p = (gl_FragCoord.xy - uCenter) * px;\n\n  vec4 lg = logoAt(p, uBlur, px);\n  vec3 plain = mix(uBg, lg.rgb, lg.a * uBare);\n\n  vec2 nOut, dg; float g;\n  float sd = shape(p, uPlateScale, uShapeN, nOut, g, dg);\n  float s = -sd;\n  float bw = max(uBevelW, 0.004) * uPlateScale;\n  float x = clamp(s / bw, 0.0, 1.0);\n  float R = contourRadius(p, uPlateScale, uShapeN);\n  vec2 pq = p * p;\n  float diag = 4.0 * pq.x * pq.y / max((pq.x + pq.y) * (pq.x + pq.y), 1e-6);\n  float tilt = mix(1.0 - uTilt, 1.0, smoothstep(-0.02, 0.02, p.x * p.y));\n  float pinchPart = uPinch * min(g * g, 1.0) * diag * diag * tilt;\n  float dome = uDome * (1.0 - min(g * g, 1.0)) + pinchPart;\n  vec2 dirOut = normalize(mix(nOut, p / max(length(p), 1e-4), 0.2));\n  float cornerness = max(smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y), smoothstep(0.15, 0.75, diag));\n  float offMul = 1.0 + 0.4 * max(uCornerPull - 1.0, 0.0) * tilt * cornerness * uCornerOn;\n  vec2 focus = sign(p) * (pow(0.5, 1.0 / uShapeN) - uFocus * 0.70710678) * uPlateScale;\n  float focusW = tilt * cornerness * uOptics * uCornerOn;\n  float bwF = max(uReach, 0.004) * (1.0 + uWiden * tilt * cornerness * uCornerOn);\n  float xf = clamp(s / bwF, 0.0, 1.0);\n  vec2 qc = refractSample(xf, bwF, 1.5, R, dirOut, p, dome, offMul);\n  float foot = max(max(length(dFdx(qc)), length(dFdy(qc))), 0.25 * px);\n\n  vec3 bg = uBg;\n  vec3 lift = mix(uBg + vec3(0.06), mix(uBg, vec3(1.0), 0.55), uLightScene);\n  if (uGhost > 0.001) {\n    vec2 gn, gdg; float gg;\n    float gsd = shape(p, 1.0, uCornerN, gn, gg, gdg);\n    bg = mix(bg, lift, uGhost * 0.12 * (1.0 - smoothstep(-0.16, 0.14, gsd)));\n    bg *= 1.0 - uGhost * 0.03 * uLightScene * exp(-max(gsd, 0.0) / 0.12) * step(0.0, gsd);\n  }\n  float outside = max(sd, 0.0);\n  if (uRipA > 0.001) {\n    float d0 = (uRipR - 1.0) * uPlateScale;\n    float rx = (sd - d0) / 0.022;\n    float ring = exp(-rx * rx);\n    bg += uRipA * ring * (0.04 * (0.55 + 0.45 * dot(nOut, normalize(vec2(-0.5, 0.8))))) * mix(0.5, 1.0, uLightScene);\n    bg -= uRipA * 0.016 * uLightScene * exp(-(rx - 1.6) * (rx - 1.6));\n  }\n  float shadowFall = max(sd, 0.0) / (0.9 * uPlateScale);\n  bg *= 1.0 - uShadow * 0.03 * exp(-shadowFall * shadowFall) * step(0.0, sd);\n  vec3 haloCol = mix(vec3(0.62, 0.69, 0.80), vec3(1.0), uLightScene);\n  bg = mix(bg, haloCol, clamp(uHalo * (0.30 * exp(-outside / (0.025 * uPlateScale)) + 0.07 * exp(-outside / (0.12 * uPlateScale))), 0.0, 1.0) * step(0.0, sd));\n\n  vec3 col = bg;\n  float soft = px + uBlur * 0.8 + 0.06 * uDissolve * (1.0 - uKeep) * uPlateScale;\n  if (sd < soft) {\n    float y1 = 1.0 - x;\n    const float K = 2.6;\n    float base1 = max(1.0 - pow(y1, K), 1e-4);\n    float db = min(pow(y1, K - 1.0) * pow(base1, 1.0 / K - 1.0), 25.0);\n    float s1 = bw * 0.62;\n    float w2 = bw * 0.22;\n    float t2 = clamp((s - s1) / w2, -1.0, 1.0);\n    float dh2 = uDouble * bw * 0.16;\n    float dd = dh2 * 0.5 * cos(t2 * 1.5707963) * 1.5707963 / w2 * step(abs(t2), 0.999);\n    vec2 gDome = -uDome * 2.0 * g * dg * step(g, 1.0);\n    vec2 grad = -(db + dd) * nOut + gDome;\n\n    vec3 back = mix(uBg, uPlateCol, uIconPlate);\n    vec3 liftG = mix(back + vec3(0.06), mix(back, vec3(1.0), 0.55), uLightGlass);\n    float rblur = uBlur + 0.05 * length(qc - p) + min(uGlow * uOptics * (1.0 - xf) * foot / px, 0.04);\n\n    float cornerW = smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y);\n    float streak = 0.35 * uStreak * bw * mix(0.15, 1.0, cornerW) * pow(1.0 - xf, 1.5) * uOptics;\n    vec2 tangent = vec2(-nOut.y, nOut.x);\n    vec3 acc = vec3(0.0), wsum = vec3(0.0);\n    for (int i = 0; i < 20; i++) {\n      float lam = (float(i) + 0.5) / 20.0;\n      float c = uDisp * (1.0 - 2.0 * lam);\n      vec2 along = tangent * (streak * 2.0 * (fract(float(i) * 0.618034 + 0.31) - 0.5));\n      float cf = uDisp * (1.0 - 2.0 * lam) * (lam > 0.5 ? 1.0 : 0.5);\n      vec2 sp = refractSample(xf, bwF, 1.5 + uEtaSpread * c, R, dirOut, p + along,\n                              dome + pinchPart * 0.3 * c, offMul);\n      vec2 focusL = focus - sign(p) * (0.70710678 * uFocusSplit * c * uPlateScale);\n      float wFocus = pow(1.0 - xf, uFocusK) * smoothstep(0.0, uRimLine * (1.0 + 0.6 * c), xf);\n      sp = mix(sp, mix(p + along, focusL, wFocus), focusW);\n      float faceOnly = smoothstep(0.7, 1.0, xf) * uOptics;\n      sp *= 1.0 + uFaceDisp * cf * faceOnly;\n      vec4 l = logoAt(sp, rblur + 0.12 * streak + uFaceDisp * 0.5 * max(c, 0.0) * faceOnly, foot);\n      vec3 w = spectrum(lam);\n      acc += mix(back, l.rgb, l.a) * w;\n      wsum += w;\n    }\n    vec3 trans = acc / wsum;\n    float tl = dot(trans, vec3(0.2126, 0.7152, 0.0722));\n    trans = clamp(tl + (trans - tl) * (1.0 + uVivid * uOptics), 0.0, 1.0);\n    float hazeLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));\n    float hazeGate = mix(1.0 - smoothstep(0.25, 0.75, hazeLum), smoothstep(0.25, 0.75, hazeLum), uLightGlass);\n    trans = mix(trans, liftG, uFrost * 0.45 * hazeGate);\n\n    float glassAmt = pow(1.0 - uDissolve, 1.5);\n    float lit = uSpec * glassAmt;\n    vec3 rimCol = mix(vec3(0.80, 0.87, 0.97), vec3(1.0), uLightGlass);\n\n    float sc = uPlateScale;\n    float tLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));\n    float lightOnly = smoothstep(0.35, 0.85, tLum);\n    float hw = smoothstep(-0.85, 0.5, dot(nOut, rot(vec2(0.5, 0.866), uLightAng)));\n    float tileBand = band(s, 0.016 * sc, 0.075 * sc, 0.022 * sc);\n    float dropBand = (1.0 - smoothstep(0.06 * sc, 0.13 * sc, s)) * smoothstep(0.0, 0.004 * sc, s);\n    float glow = mix(0.32 * tileBand, 0.75 * dropBand, uDrop) * lightOnly;\n    float edgeLine = gauss(s, 0.005 * sc, 0.0045 * sc);\n    float lip = gauss(s, 0.15 * sc, 0.007 * sc) * uDouble * (1.0 - uDrop);\n    vec3 lightGlass = mix(trans, vec3(1.0), glow * glassAmt);\n    lightGlass += (0.075 * hw * edgeLine + 0.06 * (0.4 + 0.6 * hw) * lip) * lit;\n    lightGlass *= 1.0 - 0.05 * (1.0 - hw) * edgeLine * glassAmt * (1.0 - uDrop);\n    lightGlass = mix(lightGlass, vec3(1.0), 0.55 * uDrop * glassAmt * edgeLine);\n\n    vec3 Nl = normalize(vec3(-grad, 1.0));\n    float edge = 1.0 - Nl.z;\n    vec2 ldir = rot(normalize(vec2(-0.62, 0.78)), uLightAng);\n    float side = dot(nOut, ldir);\n    float fres = pow(edge, 1.5);\n    vec3 rim = rimCol * fres * (0.35 + 0.65 * max(side, -side * 0.8)) * uRim * 0.65;\n    vec3 Hv = normalize(normalize(vec3(-0.45, 0.6, 0.66)) + vec3(0.0, 0.0, 1.0));\n    float spc = pow(max(dot(Nl, Hv), 0.0), 140.0) * 0.8 * smoothstep(0.0, 0.25, y1);\n    vec3 darkGlass = trans * (1.0 - 0.25 * fres) + (rim + vec3(spc)) * lit;\n    darkGlass = mix(darkGlass, rimCol, uDrop * 0.4 * uSpec * (1.0 - smoothstep(0.0, 0.1 * uPlateScale, s)));\n    vec3 glass = mix(darkGlass, lightGlass, uLightGlass);\n\n    float sweepD = dot(p / uPlateScale, normalize(vec2(0.8, 0.6))) - uSweep;\n    float sheen = uSheen * glassAmt * exp(-sweepD * sweepD / 0.03) * (0.55 + 0.45 * (1.0 - x));\n    glass = mix(glass, vec3(1.0), sheen * mix(0.22, 0.42, uLightGlass));\n\n    float cov = clamp(0.5 - sd / soft, 0.0, 1.0);\n    col = mix(bg, glass, cov);\n  }\n\n  vec3 outc = mix(plain, col, uPlateAlpha);\n  outc += (hash(gl_FragCoord.xy) - 0.5) / 255.0;\n  outColor = vec4(outc, 1.0);\n}";
  var VERT = "#version 300 es\nin vec2 aPos;\nvoid main() { gl_Position = vec4(aPos, 0.0, 1.0); }";
  var TEX = 1024, BOX = 0.75, TAIL = 1.1;
  var logos = {};   // un campo de distancia por logo, compartido entre instancias

  function montar(wrap) {
  var LOGO = wrap.getAttribute("data-logo");

  // Ajustes: preset oscuro del componente, con los colores de FSConsultory.
  var P = {
    tileSize: 230, logoScale: 0.66, finalScale: 1, logoOffset: [0, 0], iconPlate: true, keepPlate: false, originalColors: false,
    opticalDepth: 0.75, dispersion: 0.9, colorBleed: 0.45, doubleBevel: 1, bevelWidth: 0.22, corner: 5,
    cornerPull: 1.4, cornerWidth: 1.2, cornerFocus: 0.4, edgeSmear: 1.2, stretch: 0, tilt: 0, bulge: 1,
    specular: 1, halo: 1, shadow: 0, ripple: 0.5,
    bounce: 0, response: 0.42, startSize: 0.2, startZoom: 1.6, glide: 2.3, present: 2.4, drift: 0.05, swell: 0.5, focus: 1,
    sheen: 1, lightTurn: 0.9,
    hold: 1,
    background: wrap.getAttribute("data-fondo") || "#060605",
    plateColor: wrap.getAttribute("data-placa") || "#0e0d0b",
    logoColor: wrap.getAttribute("data-tinta") || "#f2b632"
  };
  if (wrap.getAttribute("data-tile")) P.tileSize = parseFloat(wrap.getAttribute("data-tile"));

  /* ---------- Logo → textura + campo de distancia ---------- */

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error("No se pudo cargar el logo")); };
      img.src = src;
    });
  }

  // Dibuja el logo recortado a su forma visible y centrado en la textura.
  function fitToTexture(source, sw, sh) {
    var tmp = document.createElement("canvas");
    tmp.width = tmp.height = TEX;
    var tc = tmp.getContext("2d", { willReadFrequently: true });
    var s0 = Math.min(TEX / sw, TEX / sh), dx0 = (TEX - sw * s0) / 2, dy0 = (TEX - sh * s0) / 2;
    tc.drawImage(source, dx0, dy0, sw * s0, sh * s0);
    var d = tc.getImageData(0, 0, TEX, TEX).data;
    var x0 = TEX, y0 = TEX, x1 = -1, y1 = -1;
    for (var y = 0; y < TEX; y++) for (var x = 0; x < TEX; x++) {
      if (d[(y * TEX + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) throw new Error("El logo está vacío");
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = (TEX * BOX) / Math.max(bw, bh);
    var out = document.createElement("canvas");
    out.width = out.height = TEX;
    var oc = out.getContext("2d", { willReadFrequently: true });
    oc.imageSmoothingQuality = "high";
    oc.drawImage(source, TEX / 2 - (x0 + bw / 2 - dx0) * s, TEX / 2 - (y0 + bh / 2 - dy0) * s, sw * s0 * s, sh * s0 * s);
    return out;
  }

  // Campo de distancia con signo desde el alfa (método TinySDF): + afuera, − adentro.
  function buildSdf(canvas) {
    var n = TEX * TEX, alpha = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, TEX, TEX).data;
    var INF = 1e20, outer = new Float64Array(n), inner = new Float64Array(n);
    for (var i = 0; i < n; i++) {
      var a = alpha[i * 4 + 3] / 255;
      if (a >= 1) { outer[i] = 0; inner[i] = INF; }
      else if (a <= 0) { outer[i] = INF; inner[i] = 0; }
      else { var dd = 0.5 - a; outer[i] = dd > 0 ? dd * dd : 0; inner[i] = dd < 0 ? dd * dd : 0; }
    }
    var f = new Float64Array(TEX), z = new Float64Array(TEX + 1), v = new Uint16Array(TEX);
    edt(outer, f, v, z, INF); edt(inner, f, v, z, INF);
    var sdf = new Float32Array(n);
    for (var j = 0; j < n; j++) sdf[j] = (Math.sqrt(outer[j]) - Math.sqrt(inner[j])) / TEX;
    return sdf;
  }
  function edt(grid, f, v, z, INF) {
    for (var x = 0; x < TEX; x++) edt1d(grid, x, TEX, f, v, z, INF);
    for (var y = 0; y < TEX; y++) edt1d(grid, y * TEX, 1, f, v, z, INF);
  }
  function edt1d(grid, offset, stride, f, v, z, INF) {
    v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = grid[offset];
    for (var q = 1, k = 0, s = 0; q < TEX; q++) {
      f[q] = grid[offset + q * stride];
      var q2 = q * q;
      do { var r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    for (var q3 = 0, k2 = 0; q3 < TEX; q3++) {
      while (z[k2 + 1] < q3) k2++;
      var r2 = v[k2], qr = q3 - r2;
      grid[offset + q3 * stride] = f[r2] + qr * qr;
    }
  }

  /* ---------- Shader (sin cambios respecto del original) ---------- */

  /* ---------- Render ---------- */
  function createRenderer(canvas) {
    var gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
    if (!gl) return null;
    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader");
      return sh;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "program");
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}, count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < count; i++) { var info = gl.getActiveUniform(prog, i); U[info.name] = gl.getUniformLocation(prog, info.name); }
    var sdfTex = gl.createTexture(), colTex = gl.createTexture(), hasLogo = false;
    gl.uniform1i(U.uSdf, 0); gl.uniform1i(U.uCol, 1);
    function params(filter) {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    return {
      setLogo: function (logo) {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sdfTex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, TEX, TEX, 0, gl.RED, gl.FLOAT, logo.sdf);
        params(gl.LINEAR);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, colTex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, logo.canvas);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.generateMipmap(gl.TEXTURE_2D);
        params(gl.LINEAR_MIPMAP_LINEAR);
        hasLogo = true;
      },
      render: function (fr, w, h, tilePx) {
        if (!hasLogo) return;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(U.uCenter, w / 2, h / 2);
        gl.uniform1f(U.uTile, tilePx);
        gl.uniform1f(U.uTexSize, TEX);
        gl.uniform1f(U.uBoxFrac, BOX);
        for (var k in fr) if (typeof fr[k] === "number" && U[k]) gl.uniform1f(U[k], fr[k]);
        gl.uniform3fv(U.uBg, fr.uBg); gl.uniform3fv(U.uPlateCol, fr.uPlateCol); gl.uniform3fv(U.uLogoCol, fr.uLogoCol);
        gl.uniform2fv(U.uLogoOff, fr.uLogoOff);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  /* ---------- Línea de tiempo con resortes ---------- */
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function smoother(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); }
  function hexToRgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    var v = parseInt(h.slice(0, 6), 16) || 0;
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  }
  function luminance(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function spring(t, response, damping) {
    if (t <= 0) return 0;
    var w = (2 * Math.PI) / response;
    if (damping >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
    var wd = w * Math.sqrt(1 - damping * damping);
    return 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
  }
  function timeToReach(level, response, damping) {
    var lo = 0, hi = 3;
    for (var i = 0; i < 40; i++) { var mid = (lo + hi) / 2; if (spring(mid, response, damping) < level) lo = mid; else hi = mid; }
    return hi;
  }
  var damping = 1 - P.bounce;
  var TL = timeToReach(0.85, P.response, damping) - 0.01, TM = timeToReach(0.92, P.response, damping) - 0.01;
  var BG = hexToRgb(P.background), PLATE = hexToRgb(P.plateColor), INK = hexToRgb(P.logoColor);

  function frameAt(T) {
    var tx = P.present, keep = P.keepPlate ? 1 : 0;
    var grow = spring(T + 0.01, P.response, damping);
    var morph = spring(T - TM, 0.4, 1), drop = 1 - smooth(0.05, 1, morph), appear = smooth(0, 0.08, T);
    var drift = P.drift * spring(T - 0.3, 2.2, 1);
    var zoomIn = 0.25 * spring(T, 0.7, 1) + 0.75 * smoother(0, P.glide, T);
    var settle = spring(T - 0.5, 2.4, 1), exit = spring(T - tx, 0.95, 1), release = spring(T - tx - 0.05, 0.65, 1);
    var dome = 0.15 * P.bulge * (1 - smooth(0.4, 0.95, grow));
    var view = (1 + (P.startZoom - 1) * (1 - zoomIn)) * (1 - 0.045 * settle) * mix(1, P.finalScale, exit);
    var bandW = mix(P.bevelWidth, Math.max(P.bevelWidth, 0.4), drop);
    var plateScale = mix(P.startSize, 1, grow) * (1 + drift) * (1 + 0.14 * release * (1 - keep));
    return {
      uPlateScale: plateScale, uShapeN: mix(2, P.corner, morph), uCornerN: P.corner,
      uOptics: 1 - smooth(0.55, 1, release),
      uPlateAlpha: appear * (1 - smooth(0.45, 1, release)),
      uLogoHalf: P.logoScale * view, uLogoOff: [P.logoOffset[0] * view, P.logoOffset[1] * view], uKeep: keep,
      uSheen: P.sheen, uSweep: mix(-1.6, 1.6, smoother(0.9, tx - 0.1, T)), uLightAng: P.lightTurn * smoother(0.4, tx + 0.4, T),
      uBold: P.swell * 0.03 * (1 - zoomIn), uBlur: P.focus * 0.05 * (1 - smooth(0.3, 0.95, grow)),
      uFrost: P.focus * (1 - smooth(0.5, 0.95, grow)),
      uPinch: 0.38 * P.stretch * smooth(0.1, 0.9, morph) * smooth(0.75, 0.97, zoomIn), uTilt: P.tilt,
      uDome: dome, uDrop: drop, uRim: 1 + 0.8 * drop, uHalo: P.halo * (0.5 + 0.5 * drop),
      uShadow: P.shadow * smooth(0.45, 0.8, grow) * (1 - smooth(0, 0.6, morph)),
      uGhost: smooth(0, 0.03, T) * (1 - smooth(0.04, 0.08, T)),
      uRipR: 1 + 0.9 * Math.max(0, T - TL),
      uRipA: P.ripple * smooth(TL, TL + 0.06, T) * Math.exp(-Math.max(0, T - TL) / 0.6),
      uBare: smooth(tx - 0.25, tx, T), uReach: bandW * plateScale,
      uCornerPull: P.cornerPull, uStreak: P.edgeSmear, uWiden: P.cornerWidth, uSlab: 0.3 * P.opticalDepth,
      uEtaSpread: 0.06, uFocus: P.cornerFocus, uFocusK: 1.0, uFocusSplit: 0.056 * P.colorBleed, uRimLine: 0.09,
      uCornerOn: smooth(0.35, 1, morph), uGlow: 0.012 * P.colorBleed, uFaceDisp: 0.012 * P.dispersion, uVivid: 0.85,
      uDissolve: release, uDisp: P.dispersion, uDouble: P.doubleBevel, uBevelW: bandW * (1 - release), uSpec: P.specular,
      uIconPlate: P.iconPlate ? 1 : 0, uUseColor: P.originalColors ? 1 : 0,
      uLightScene: luminance(BG) > 0.5 ? 1 : 0, uLightGlass: luminance(P.iconPlate ? PLATE : BG) > 0.5 ? 1 : 0,
      uBg: BG, uPlateCol: PLATE, uLogoCol: INK
    };
  }

  /* ---------- Motor: dibuja solo en pantalla y solo si algo cambió ---------- */
  var canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  var renderer = null;
  try { wrap.appendChild(canvas); renderer = createRenderer(canvas); } catch (e) { console.error(e); }
  if (!renderer) { canvas.remove(); wrap.classList.add("sin-webgl"); return; }   // queda el logo estático

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var END = P.present + TAIL, logo = null, time = reduced ? END : 0, playing = !reduced, dirty = true, visible = false, raf = 0, last = 0;

  function tick(now) {
    raf = 0;
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (playing && logo) {
      time += dt;
      if (time >= END) { time = END; playing = false; }
      dirty = true;
    }
    if (dirty && logo) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), cw = canvas.clientWidth, ch = canvas.clientHeight;
      var w = Math.max(1, Math.round(cw * dpr)), h = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      var tile = Math.min(P.tileSize, Math.min(cw, ch) / 1.75);
      renderer.render(frameAt(Math.min(time, END)), w, h, tile * dpr);
      dirty = false;
    }
    if (visible && playing && logo) raf = requestAnimationFrame(tick);
  }
  function kick() { if (raf || !visible) return; last = performance.now(); raf = requestAnimationFrame(tick); }

  new IntersectionObserver(function (e) {
    visible = e[0].isIntersecting;
    if (visible) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: 0.35 }).observe(wrap);
  new ResizeObserver(function () { dirty = true; kick(); }).observe(wrap);
  wrap.addEventListener("click", function () { time = 0; playing = !reduced; dirty = true; kick(); });

  if (!logos[LOGO]) logos[LOGO] = loadImage(LOGO).then(function (img) {
    var c = fitToTexture(img, img.naturalWidth || TEX, img.naturalHeight || TEX);
    return { canvas: c, sdf: buildSdf(c) };
  });
  logos[LOGO].then(function (data) {
    logo = data;
    renderer.setLogo(logo);
    dirty = true; kick();
  }).catch(function (e) { console.error(e); wrap.classList.add("sin-webgl"); });
  }

  function iniciar() { Array.prototype.forEach.call(document.querySelectorAll(".vidrio[data-logo]"), montar); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
