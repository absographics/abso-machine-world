/* ============================================================================
 * ShaderKit — custom GLSL effects layer for the ABSO machine-world site.
 * Three.js r128 compatible (GLSL1 ShaderMaterials, no textures required).
 *
 * Light theme throughout: pearl white, chrome/silver, graphite, electric blue.
 *
 * API
 * ---
 *   var chrome = ShaderKit.liquidChrome({ flow: 0.35, accent: 0x2f7bff });
 *   mesh = new THREE.Mesh(geo, chrome);
 *
 *   var core = ShaderKit.coreEnergy({ intensity: 1.2, speed: 1.0 });
 *
 *   var wipe = ShaderKit.transitionWipe({ edgeWidth: 0.16 });
 *   wipe.uniforms.uProgress.value = 0.5;   // 0 = clear, 1 = fully covered
 *   // render as a fullscreen quad: ShaderKit.fullscreenMesh(wipe)
 *
 *   var field = ShaderKit.energyField({ intensity: 1.0 });
 *   // apply to a plane used as a background card / backdrop
 *
 * Per-frame: set material.uniforms.uTime.value = elapsedSeconds on every
 * material, or keep them in an array and call ShaderKit.updateAll(list, t).
 * All materials cap-friendly: pure fragment math, no texture fetches,
 * no loops beyond small fixed fbm octaves (safe on phone GPUs at DPR <= 2).
 * ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Shared GLSL chunks
   * ------------------------------------------------------------------ */

  var NOISE_GLSL = [
    'float sk_hash(vec3 p){',
    '  p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13));',
    '  p *= 17.0;',
    '  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));',
    '}',
    'float sk_noise(vec3 p){',
    '  vec3 i = floor(p);',
    '  vec3 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  return mix(',
    '    mix(mix(sk_hash(i + vec3(0.0,0.0,0.0)), sk_hash(i + vec3(1.0,0.0,0.0)), f.x),',
    '        mix(sk_hash(i + vec3(0.0,1.0,0.0)), sk_hash(i + vec3(1.0,1.0,0.0)), f.x), f.y),',
    '    mix(mix(sk_hash(i + vec3(0.0,0.0,1.0)), sk_hash(i + vec3(1.0,0.0,1.0)), f.x),',
    '        mix(sk_hash(i + vec3(0.0,1.0,1.0)), sk_hash(i + vec3(1.0,1.0,1.0)), f.x), f.y),',
    '    f.z);',
    '}',
    'float sk_fbm(vec3 p){',
    '  float v = 0.0;',
    '  float a = 0.5;',
    '  for(int i = 0; i < 4; i++){',
    '    v += a * sk_noise(p);',
    '    p = p * 2.03 + vec3(11.3, 7.1, 5.7);',
    '    a *= 0.5;',
    '  }',
    '  return v;',
    '}',
    'float sk_hash2(vec2 p){',
    '  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);',
    '}',
    'float sk_noise2(vec2 p){',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(sk_hash2(i), sk_hash2(i + vec2(1.0, 0.0)), f.x),',
    '             mix(sk_hash2(i + vec2(0.0, 1.0)), sk_hash2(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'float sk_fbm2(vec2 p){',
    '  float v = 0.0;',
    '  float a = 0.5;',
    '  for(int i = 0; i < 4; i++){',
    '    v += a * sk_noise2(p);',
    '    p = p * 2.11 + vec2(9.2, 5.3);',
    '    a *= 0.5;',
    '  }',
    '  return v;',
    '}'
  ].join('\n');

  var MESH_VERT = [
    'varying vec3 vWorldPos;',
    'varying vec3 vWorldNormal;',
    'varying vec3 vObjPos;',
    'varying vec2 vUv;',
    'void main(){',
    '  vUv = uv;',
    '  vObjPos = position;',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vWorldPos = wp.xyz;',
    '  vWorldNormal = normalize(mat3(modelMatrix) * normal);',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');

  function hex(c, fallback) {
    if (typeof c === 'number') return new THREE.Color(c);
    if (c && c.isColor) return c.clone();
    return new THREE.Color(fallback);
  }

  /* ------------------------------------------------------------------ *
   * 1. LIQUID CHROME
   * Procedural studio environment (softboxes + horizon band) sampled by
   * the reflection vector, with a slow liquid fbm distortion so the
   * reflections crawl like molten metal. Fresnel edge light in accent.
   * Meant for the big "ABSO" name (extruded text) and chrome parts.
   *
   * Uniforms: uTime, uDeep, uMid, uAccent, uFlow (0..1 distortion),
   *           uEnvSpeed, uFresnelPower, uContrast
   * ------------------------------------------------------------------ */
  function liquidChrome(opts) {
    opts = opts || {};
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime:         { value: 0 },
        uDeep:         { value: hex(opts.deep,   0x232a38) },  // graphite
        uMid:          { value: hex(opts.mid,    0x9aa5b5) },  // silver mid
        uAccent:       { value: hex(opts.accent, 0x2f7bff) }, // electric blue
        uFlow:         { value: opts.flow !== undefined ? opts.flow : 0.35 },
        uEnvSpeed:     { value: opts.envSpeed !== undefined ? opts.envSpeed : 0.07 },
        uFresnelPower: { value: opts.fresnelPower !== undefined ? opts.fresnelPower : 3.0 },
        uContrast:     { value: opts.contrast !== undefined ? opts.contrast : 1.15 }
      },
      vertexShader: MESH_VERT,
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uDeep;',
        'uniform vec3 uMid;',
        'uniform vec3 uAccent;',
        'uniform float uFlow;',
        'uniform float uEnvSpeed;',
        'uniform float uFresnelPower;',
        'uniform float uContrast;',
        'varying vec3 vWorldPos;',
        'varying vec3 vWorldNormal;',
        'varying vec3 vObjPos;',
        'varying vec2 vUv;',
        NOISE_GLSL,
        // Procedural photo-studio: bright ceiling, dark horizon band,
        // pearl walls, graphite floor + two moving softbox highlights.
        'vec3 sk_env(vec3 R, float t){',
        '  float ca = cos(t), sa = sin(t);',
        '  R = vec3(ca * R.x - sa * R.z, R.y, sa * R.x + ca * R.z);',
        '  float y = R.y;',
        '  vec3 col = mix(uDeep, uMid, smoothstep(-1.0, 0.02, y));',
        '  col = mix(col, vec3(0.97, 0.98, 1.0), smoothstep(0.02, 0.85, y));',
        '  col *= 1.0 - 0.5 * exp(-abs(y) * 7.0);',              // horizon line
        '  float b1 = pow(max(dot(R, normalize(vec3( 0.55, 0.75,  0.35))), 0.0), 28.0);',
        '  float b2 = pow(max(dot(R, normalize(vec3(-0.65, 0.30, -0.45))), 0.0), 48.0);',
        '  float b3 = pow(max(dot(R, normalize(vec3( 0.10, -0.55, 0.80))), 0.0), 18.0);',
        '  col += vec3(1.0) * b1 + vec3(0.85) * b2 + vec3(0.45, 0.55, 0.75) * b3;',
        '  return col;',
        '}',
        'void main(){',
        '  vec3 N = normalize(vWorldNormal);',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        // liquid crawl: distort the reflection direction with moving fbm
        '  vec3 fp = vWorldPos * 1.35;',
        '  vec3 warp = vec3(',
        '    sk_fbm(fp + vec3(0.0, -uTime * 0.14, uTime * 0.05)),',
        '    sk_fbm(fp + vec3(7.3, -uTime * 0.11, 3.1)),',
        '    sk_fbm(fp + vec3(13.7, 5.9, -uTime * 0.09))) - 0.5;',
        '  vec3 R = reflect(-V, N);',
        '  R = normalize(R + warp * uFlow * 0.85);',
        '  vec3 col = sk_env(R, uTime * uEnvSpeed);',
        '  col = (col - 0.5) * uContrast + 0.5;',               // metal contrast
        // fresnel edge: bright rim, slightly blue at extreme grazing
        '  float fres = pow(1.0 - max(dot(N, V), 0.0), uFresnelPower);',
        '  col += fres * mix(vec3(0.55, 0.62, 0.75), uAccent, 0.35) * 0.9;',
        // faint machined brushing so big faces are not dead flat
        '  float brush = sk_noise(vec3(vObjPos.x * 90.0, vObjPos.y * 6.0, vObjPos.z * 90.0));',
        '  col *= 0.97 + brush * 0.06;',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
  }

  /* ------------------------------------------------------------------ *
   * 2. CORE ENERGY
   * Pulsing energy core for the robot's chest: fresnel rim glow,
   * fbm plasma veins crawling inside, heartbeat pulse. Electric blue
   * ramp: deep blue -> electric blue -> white-hot veins.
   *
   * Uniforms: uTime, uDeep, uAccent, uHot, uIntensity, uSpeed, uScale
   * ------------------------------------------------------------------ */
  function coreEnergy(opts) {
    opts = opts || {};
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime:      { value: 0 },
        uDeep:      { value: hex(opts.deep,   0x0b2a6b) },
        uAccent:    { value: hex(opts.accent, 0x2f7bff) },
        uHot:       { value: hex(opts.hot,    0xeaf6ff) },
        uIntensity: { value: opts.intensity !== undefined ? opts.intensity : 1.15 },
        uSpeed:     { value: opts.speed !== undefined ? opts.speed : 1.0 },
        uScale:     { value: opts.scale !== undefined ? opts.scale : 2.6 }
      },
      vertexShader: MESH_VERT,
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uDeep;',
        'uniform vec3 uAccent;',
        'uniform vec3 uHot;',
        'uniform float uIntensity;',
        'uniform float uSpeed;',
        'uniform float uScale;',
        'varying vec3 vWorldPos;',
        'varying vec3 vWorldNormal;',
        'varying vec3 vObjPos;',
        'varying vec2 vUv;',
        NOISE_GLSL,
        'void main(){',
        '  vec3 N = normalize(vWorldNormal);',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '  float t = uTime * uSpeed;',
        // two fbm layers flowing against each other = living plasma
        '  vec3 p = normalize(vObjPos) * uScale;',
        '  float n1 = sk_fbm(p * 1.4 + vec3(0.0, -t * 0.35, t * 0.22));',
        '  float n2 = sk_fbm(p * 2.9 - vec3(t * 0.28, 0.0, -t * 0.31) + n1 * 1.6);',
        '  float veins = pow(clamp(n2 * 1.25 - 0.18, 0.0, 1.0), 2.6);',
        // heartbeat: strong beat + soft secondary beat
        '  float pulse = 0.82 + 0.18 * sin(t * 2.3) + 0.07 * sin(t * 4.6 + 1.3);',
        '  vec3 col = mix(uDeep, uAccent, clamp(n1 * 1.15, 0.0, 1.0));',
        '  col += uHot * veins * 1.6;',                          // white-hot veins
        // fresnel rim glow
        '  float fres = pow(1.0 - abs(dot(N, V)), 2.2);',
        '  col += uAccent * fres * 1.5 + uHot * pow(fres, 5.0) * 0.9;',
        // bright heart at the facing centre
        '  float heart = pow(max(dot(N, V), 0.0), 3.0);',
        '  col += uHot * heart * 0.35 * pulse;',
        '  col *= pulse * uIntensity;',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
  }

  /* ------------------------------------------------------------------ *
   * 3. TRANSITION WIPE
   * Full-screen metallic dissolve with a glowing electric-blue edge.
   * uProgress 0 -> screen fully clear (transparent); 1 -> fully covered
   * by brushed chrome. The noise-shaped front sweeps across; a bright
   * band rides the front. Run it backwards to reveal.
   *
   * Uniforms: uProgress, uTime, uEdgeColor, uEdgeWidth, uNoiseScale,
   *           uMetalLight, uMetalDark
   * Use with ShaderKit.fullscreenMesh(material).
   * ------------------------------------------------------------------ */
  function transitionWipe(opts) {
    opts = opts || {};
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uProgress:   { value: 0 },
        uTime:       { value: 0 },
        uEdgeColor:  { value: hex(opts.edgeColor, 0x3f8cff) },
        uEdgeWidth:  { value: opts.edgeWidth !== undefined ? opts.edgeWidth : 0.07 },
        uNoiseScale: { value: opts.noiseScale !== undefined ? opts.noiseScale : 6.0 },
        uMetalLight: { value: hex(opts.metalLight, 0xdfe6ef) },
        uMetalDark:  { value: hex(opts.metalDark,  0x39445a) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main(){',
        '  vUv = uv;',
        '  gl_Position = vec4(position.xy, 0.0, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uProgress;',
        'uniform float uTime;',
        'uniform vec3 uEdgeColor;',
        'uniform float uEdgeWidth;',
        'uniform float uNoiseScale;',
        'uniform vec3 uMetalLight;',
        'uniform vec3 uMetalDark;',
        'varying vec2 vUv;',
        NOISE_GLSL,
        'void main(){',
        // dissolve front: fbm field biased left-to-right
        '  float n = sk_fbm2(vUv * uNoiseScale) * 0.62 + vUv.x * 0.5;',
        '  float front = uProgress * (1.0 + uEdgeWidth * 2.0) - uEdgeWidth;',
        '  float d = n - front;',
        '  float cover = 1.0 - smoothstep(0.0, 0.02, d);',
        '  if (cover <= 0.003 && uProgress <= 0.001) discard;',
        // brushed chrome body: deep graphite-to-silver gradient, restrained sheen
        '  float sheen = pow(0.5 + 0.5 * sin((vUv.x + vUv.y) * 9.0 - uTime * 1.6), 3.0);',
        '  float brush = sk_fbm2(vUv * vec2(60.0, 6.0));',
        '  vec3 metal = mix(uMetalDark, uMetalLight, 0.28 + 0.42 * vUv.y + 0.18 * sheen);',
        '  metal *= 0.78 + brush * 0.30;',
        // crisp glowing edge line riding the front
        '  float edge = 1.0 - smoothstep(0.0, uEdgeWidth, abs(d));',
        '  edge = pow(edge, 2.6);',
        '  vec3 col = metal + uEdgeColor * edge * 1.9 + vec3(1.0) * pow(edge, 6.0) * 0.7;',
        '  float alpha = max(cover, edge * step(0.001, uProgress) * step(uProgress, 0.999));',
        '  gl_FragColor = vec4(col, alpha);',
        '}'
      ].join('\n')
    });
  }

  /* ------------------------------------------------------------------ *
   * 4. ENERGY FIELD BACKGROUND
   * Very subtle animated backdrop for the light theme: faint circuit
   * grid lines that fade in and out in patches, with slow energy
   * pulses travelling along them, over pearl white. Never busy.
   *
   * Uniforms: uTime, uBase, uLineColor, uIntensity, uGrid
   * ------------------------------------------------------------------ */
  function energyField(opts) {
    opts = opts || {};
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime:      { value: 0 },
        uBase:      { value: hex(opts.base, 0xf4f6fa) },      // pearl white
        uLineColor: { value: hex(opts.lineColor, 0x2f7bff) },
        uIntensity: { value: opts.intensity !== undefined ? opts.intensity : 1.0 },
        uGrid:      { value: opts.grid !== undefined ? opts.grid : 14.0 }
      },
      vertexShader: MESH_VERT,
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uBase;',
        'uniform vec3 uLineColor;',
        'uniform float uIntensity;',
        'uniform float uGrid;',
        'varying vec3 vWorldPos;',
        'varying vec3 vWorldNormal;',
        'varying vec3 vObjPos;',
        'varying vec2 vUv;',
        NOISE_GLSL,
        'void main(){',
        '  vec2 uv = vUv;',
        // circuit grid: distance to nearest grid line on both axes
        '  vec2 g = abs(fract(uv * uGrid) - 0.5);',
        '  float lineDist = min(g.x, g.y);',
        '  float line = 1.0 - smoothstep(0.0, 0.045, lineDist);',
        // node dots at intersections
        '  float node = 1.0 - smoothstep(0.0, 0.09, length(g));',
        // patches: lines only exist where the slow fbm mask allows
        '  float mask = sk_fbm2(uv * 2.6 + vec2(uTime * 0.045, -uTime * 0.03));',
        '  mask = smoothstep(0.48, 0.78, mask);',
        // energy pulses travelling along the lines
        '  float pulse = 0.5 + 0.5 * sin((uv.x * 1.4 + uv.y) * 22.0 - uTime * 1.7);',
        '  pulse = pow(pulse, 3.0);',
        // soft ambient colour drift so the pearl is alive, not flat
        '  float drift = sk_fbm2(uv * 3.5 - vec2(uTime * 0.06, 0.0));',
        '  vec3 col = uBase + (drift - 0.5) * 0.035;',
        '  float lineAmt = line * mask * (0.16 + 0.30 * pulse);',
        '  float nodeAmt = node * mask * 0.30;',
        '  col = mix(col, uLineColor, clamp(lineAmt + nodeAmt, 0.0, 1.0) * 0.55 * uIntensity);',
        // gentle top light
        '  col *= 0.99 + uv.y * 0.02;',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
  }

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */

  // Full-screen triangle-less quad for the wipe (clip-space vertex shader).
  function fullscreenMesh(material) {
    var geo = new THREE.PlaneGeometry(2, 2);
    var mesh = new THREE.Mesh(geo, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 999;
    return mesh;
  }

  // Convenience: push the same clock into a list of ShaderKit materials.
  function updateAll(materials, t) {
    for (var i = 0; i < materials.length; i++) {
      var m = materials[i];
      if (m && m.uniforms && m.uniforms.uTime) m.uniforms.uTime.value = t;
    }
  }

  global.ShaderKit = {
    liquidChrome: liquidChrome,
    coreEnergy: coreEnergy,
    transitionWipe: transitionWipe,
    energyField: energyField,
    fullscreenMesh: fullscreenMesh,
    updateAll: updateAll
  };
})(typeof window !== 'undefined' ? window : this);
