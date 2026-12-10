import{t as e}from"./vendor0-D3Edq0nw.js";import{g as t}from"./vendor2-B7V_REkI.js";import{n,t as r}from"./vendor4-Cuc3EEfe.js";import{t as i}from"./vendor3-CcToIv0_.js";var a=e=>(typeof e==`object`&&e&&Object.values(Object.freeze(e)).forEach(a),e),o=a({version:2,wgsl:`// Holographic chrome foil — iridescent bands + pointer light sweep.
struct Params { time: f32, aspect: f32, pointer: vec2f, texel: vec2f }
@group(0) @binding(0) var<uniform> params: Params;

fn palette(t: f32) -> vec3f {
  // pearl -> silver -> electric blue -> violet sheen, kept light
  let a = vec3f(0.93, 0.95, 0.98);
  let b = vec3f(0.42, 0.58, 0.88);
  let c = vec3f(0.05, 0.34, 0.94);
  let d = vec3f(0.75, 0.80, 0.95);
  let x = fract(t);
  if (x < 0.35) { return mix(a, b, x / 0.35); }
  if (x < 0.62) { return mix(b, c, (x - 0.35) / 0.27); }
  if (x < 0.85) { return mix(c, d, (x - 0.62) / 0.23); }
  return mix(d, a, (x - 0.85) / 0.15);
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let p = vec2f(uv.x * params.aspect, uv.y);
  let ptr = vec2f(params.pointer.x * params.aspect, params.pointer.y);
  let d = distance(p, ptr);

  // flowing foil waves, bent around the pointer
  let wave = sin((p.x * 3.1 + p.y * 5.2) + sin(p.y * 7.0 + params.time * 0.6) * 1.4
             + 2.2 / (0.35 + d * 2.4) + params.time * 0.35);
  let fine = sin((p.x - p.y) * 42.0 + wave * 6.0) * 0.5 + 0.5;

  var col = palette(0.50 + wave * 0.20 + d * 0.22);
  col += fine * 0.05;

  // sweeping specular band that follows the pointer
  let band = exp(-pow((uv.x + uv.y * 0.6) - (params.pointer.x + params.pointer.y * 0.6), 2.0) * 9.0);
  col += band * vec3f(0.28, 0.34, 0.44);

  // soft pointer glow
  col += exp(-d * d * 5.0) * vec3f(0.08, 0.14, 0.26);

  // gentle vignette to keep it machined, not flat
  let vig = smoothstep(1.25, 0.35, distance(uv, vec2f(0.5)));
  col *= 0.92 + 0.08 * vig;
  return vec4f(col, 1.0);
}
`,reflection:{bindings:[{group:0,binding:0,name:`params`,mangledName:`params`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_9f926994__Params`},kind:`buffer`,addressSpace:`uniform`,struct:{name:`Params`,mangledName:`_vgsl_9f926994__Params`,members:[{name:`time`,type:{kind:`scalar`,name:`f32`}},{name:`aspect`,type:{kind:`scalar`,name:`f32`}},{name:`pointer`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}},{name:`texel`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}}]},layout:{name:`params`,mangledName:`params`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_9f926994__Params`},align:8,size:24,members:[{name:`time`,offset:0,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`time`,mangledName:`time`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`aspect`,offset:4,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`aspect`,mangledName:`aspect`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`pointer`,offset:8,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`pointer`,mangledName:`pointer`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}},{name:`texel`,offset:16,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`texel`,mangledName:`texel`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}}]},bindingLayout:{kind:`buffer`,buffer:{type:`uniform`,hasDynamicOffset:!1,minBindingSize:24}}}],entryPoints:[{name:`fs_main`,mangledName:`fs_main`,stage:`fragment`,bindings:[{group:0,binding:0}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:`Params`,mangledName:`_vgsl_9f926994__Params`,members:[{name:`time`,type:{kind:`scalar`,name:`f32`}},{name:`aspect`,type:{kind:`scalar`,name:`f32`}},{name:`pointer`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}},{name:`texel`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}}]}],hostShareableLayouts:[{name:`params`,mangledName:`params`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_9f926994__Params`},align:8,size:24,members:[{name:`time`,offset:0,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`time`,mangledName:`time`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`aspect`,offset:4,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`aspect`,mangledName:`aspect`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`pointer`,offset:8,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`pointer`,mangledName:`pointer`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}},{name:`texel`,offset:16,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`texel`,mangledName:`texel`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}}]}]},sourceChecksum:`fnv1a64-utf16le-v1:ac32d02ba38e6012`,producer:`@vgpu/wgsl/prepare-v2`,functionExports:[]}),s=e=>(typeof e==`object`&&e&&Object.values(Object.freeze(e)).forEach(s),e),c=s({version:2,wgsl:`// Liquid chrome — domain-warped fbm, silver-blue metal on pearl.
struct Params { time: f32, aspect: f32, pointer: vec2f, texel: vec2f }
@group(0) @binding(0) var<uniform> params: Params;

fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}
fn noise(p: vec2f) -> f32 {
  let i = floor(p); let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2f(1.0, 0.0)), u.x),
             mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x), u.y);
}
fn fbm(p: vec2f) -> f32 {
  var v = 0.0; var a = 0.55; var q = p;
  for (var i = 0; i < 5; i++) {
    v += a * noise(q);
    q = q * 2.03 + vec2f(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let p = vec2f(uv.x * params.aspect, uv.y) * 2.6;
  let ptr = vec2f(params.pointer.x * params.aspect, params.pointer.y) * 2.6;
  let t = params.time * 0.14;

  // pointer stirs the metal
  let stir = (p - ptr) * (0.55 / (0.4 + distance(p, ptr)));
  let q = vec2f(fbm(p + vec2f(t, -t * 0.7) + stir),
                fbm(p + vec2f(5.2 - t * 0.8, 1.3 + t) - stir));
  let r = vec2f(fbm(p + 2.4 * q + vec2f(1.7 + t * 1.4, 9.2)),
                fbm(p + 2.4 * q + vec2f(8.3, 2.8 - t * 1.1)));
  let f = fbm(p + 2.6 * r);

  let pearl  = vec3f(0.94, 0.96, 0.98);
  let silver = vec3f(0.48, 0.58, 0.74);
  let blue   = vec3f(0.10, 0.38, 0.92);
  let deep   = vec3f(0.05, 0.16, 0.45);

  var col = mix(pearl, silver, smoothstep(0.25, 0.75, f));
  col = mix(col, blue, smoothstep(0.55, 1.0, length(q)) * 0.68);
  col = mix(col, deep, smoothstep(0.6, 1.0, r.x) * 0.45);

  // chrome highlight ridges
  let ridge = pow(smoothstep(0.48, 0.52, f) * smoothstep(0.62, 0.52, f), 2.0);
  col += ridge * vec3f(0.35, 0.40, 0.48);
  return vec4f(col, 1.0);
}
`,reflection:{bindings:[{group:0,binding:0,name:`params`,mangledName:`params`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_a86368c0__Params`},kind:`buffer`,addressSpace:`uniform`,struct:{name:`Params`,mangledName:`_vgsl_a86368c0__Params`,members:[{name:`time`,type:{kind:`scalar`,name:`f32`}},{name:`aspect`,type:{kind:`scalar`,name:`f32`}},{name:`pointer`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}},{name:`texel`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}}]},layout:{name:`params`,mangledName:`params`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_a86368c0__Params`},align:8,size:24,members:[{name:`time`,offset:0,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`time`,mangledName:`time`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`aspect`,offset:4,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`aspect`,mangledName:`aspect`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`pointer`,offset:8,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`pointer`,mangledName:`pointer`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}},{name:`texel`,offset:16,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`texel`,mangledName:`texel`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}}]},bindingLayout:{kind:`buffer`,buffer:{type:`uniform`,hasDynamicOffset:!1,minBindingSize:24}}}],entryPoints:[{name:`fs_main`,mangledName:`fs_main`,stage:`fragment`,bindings:[{group:0,binding:0}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:`Params`,mangledName:`_vgsl_a86368c0__Params`,members:[{name:`time`,type:{kind:`scalar`,name:`f32`}},{name:`aspect`,type:{kind:`scalar`,name:`f32`}},{name:`pointer`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}},{name:`texel`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}}]}],hostShareableLayouts:[{name:`params`,mangledName:`params`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_a86368c0__Params`},align:8,size:24,members:[{name:`time`,offset:0,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`time`,mangledName:`time`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`aspect`,offset:4,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`aspect`,mangledName:`aspect`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`pointer`,offset:8,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`pointer`,mangledName:`pointer`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}},{name:`texel`,offset:16,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`texel`,mangledName:`texel`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}}]}]},sourceChecksum:`fnv1a64-utf16le-v1:8e37987f5c93b907`,producer:`@vgpu/wgsl/prepare-v2`,functionExports:[]}),l=e=>(typeof e==`object`&&e&&Object.values(Object.freeze(e)).forEach(l),e),u={holo:o,liquid:c,core:l({version:2,wgsl:`// Energy core — pulsing reactor heart, machined rings, electric blue on pearl.
struct Params { time: f32, aspect: f32, pointer: vec2f, texel: vec2f }
@group(0) @binding(0) var<uniform> params: Params;

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  var p = uv - vec2f(0.5);
  p.x *= params.aspect;
  // core leans gently toward the pointer
  let lean = (params.pointer - vec2f(0.5)) * 0.10;
  p -= vec2f(lean.x * params.aspect, lean.y);

  let r = length(p);
  let ang = atan2(p.y, p.x);
  let t = params.time;

  let pearl = vec3f(0.945, 0.96, 0.98);
  let blue  = vec3f(0.08, 0.40, 0.98);
  let cyan  = vec3f(0.25, 0.75, 1.00);
  let steel = vec3f(0.55, 0.62, 0.74);

  var col = pearl;

  // faint machined grid rings in the background
  let grid = smoothstep(0.012, 0.0, abs(fract(r * 14.0) - 0.5) / 14.0);
  col = mix(col, steel, grid * 0.10);

  // rotating segmented rings
  for (var i = 0; i < 3; i++) {
    let fi = f32(i);
    let ringR = 0.17 + fi * 0.095;
    let speed = (0.55 - fi * 0.16) * select(-1.0, 1.0, i % 2 == 0);
    let seg = smoothstep(0.25, 0.45, sin(ang * (10.0 + fi * 6.0) + t * speed * 3.0));
    let ring = smoothstep(0.016, 0.004, abs(r - ringR)) * (0.35 + 0.65 * seg);
    col = mix(col, mix(blue, cyan, fi / 2.0), ring * 0.85);
  }

  // radial energy spokes
  let spokes = pow(abs(sin(ang * 18.0 + t * 0.8)), 24.0) * smoothstep(0.42, 0.16, r) * smoothstep(0.05, 0.16, r);
  col += spokes * cyan * 0.35;

  // pulsing core
  let pulse = 0.5 + 0.5 * sin(t * 2.4);
  let coreR = 0.098 + pulse * 0.014;
  let core = smoothstep(coreR, coreR * 0.35, r);
  col = mix(col, mix(blue, vec3f(0.85, 0.95, 1.0), core * 0.75), core);
  col += exp(-r * r * 18.0) * (0.42 + pulse * 0.34) * cyan;

  // expanding shockwave ring
  let wave = fract(t * 0.28);
  let shock = smoothstep(0.010, 0.0, abs(r - (0.10 + wave * 0.36))) * (1.0 - wave);
  col += shock * blue * 0.5;

  return vec4f(col, 1.0);
}
`,reflection:{bindings:[{group:0,binding:0,name:`params`,mangledName:`params`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_6320c11a__Params`},kind:`buffer`,addressSpace:`uniform`,struct:{name:`Params`,mangledName:`_vgsl_6320c11a__Params`,members:[{name:`time`,type:{kind:`scalar`,name:`f32`}},{name:`aspect`,type:{kind:`scalar`,name:`f32`}},{name:`pointer`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}},{name:`texel`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}}]},layout:{name:`params`,mangledName:`params`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_6320c11a__Params`},align:8,size:24,members:[{name:`time`,offset:0,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`time`,mangledName:`time`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`aspect`,offset:4,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`aspect`,mangledName:`aspect`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`pointer`,offset:8,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`pointer`,mangledName:`pointer`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}},{name:`texel`,offset:16,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`texel`,mangledName:`texel`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}}]},bindingLayout:{kind:`buffer`,buffer:{type:`uniform`,hasDynamicOffset:!1,minBindingSize:24}}}],entryPoints:[{name:`fs_main`,mangledName:`fs_main`,stage:`fragment`,bindings:[{group:0,binding:0}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:`Params`,mangledName:`_vgsl_6320c11a__Params`,members:[{name:`time`,type:{kind:`scalar`,name:`f32`}},{name:`aspect`,type:{kind:`scalar`,name:`f32`}},{name:`pointer`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}},{name:`texel`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}}}]}],hostShareableLayouts:[{name:`params`,mangledName:`params`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`identifier`,name:`Params`,mangledName:`_vgsl_6320c11a__Params`},align:8,size:24,members:[{name:`time`,offset:0,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`time`,mangledName:`time`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`aspect`,offset:4,align:4,size:4,type:{kind:`scalar`,name:`f32`},layout:{name:`aspect`,mangledName:`aspect`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`scalar`,name:`f32`},align:4,size:4}},{name:`pointer`,offset:8,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`pointer`,mangledName:`pointer`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}},{name:`texel`,offset:16,align:8,size:8,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},layout:{name:`texel`,mangledName:`texel`,layoutMode:`wgsl-host-shareable-v1`,type:{kind:`vector`,width:2,element:{kind:`scalar`,name:`f32`}},align:8,size:8}}]}]},sourceChecksum:`fnv1a64-utf16le-v1:28ffd146938b84c4`,producer:`@vgpu/wgsl/prepare-v2`,functionExports:[]})},d=Array.from(document.querySelectorAll(`.gpu-panel[data-effect]`)),f=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;function p(e,t){for(let n of d){let r=n.querySelector(`.gpu-status`);if(r){r.classList.toggle(`live`,e);let n=r.querySelector(`.gpu-status-text`);n&&(n.textContent=t)}n.classList.toggle(`gpu-live`,e),n.classList.toggle(`gpu-static`,!e)}document.body.classList.toggle(`webgpu-live`,e),document.body.classList.toggle(`no-webgpu`,!e)}async function m(){if(!d.length)return;if(f){p(!1,`Static finish · reduced motion`);return}if(!(`gpu`in navigator))throw Error(`WebGPU not exposed by this browser`);let a=await Promise.race([r(),new Promise((e,t)=>setTimeout(()=>t(Error(`WebGPU init timed out`)),4e3))]),o=e(a),s=[];for(let e of d){let r=e.querySelector(`canvas.gpu-canvas`);if(!r)continue;let i=t(a,r,{dpr:[1,1.75]}),o=n(a,u[e.dataset.effect],{set:{params:{time:0,aspect:i.size[0]/Math.max(1,i.size[1]),pointer:[.5,.5],texel:i.texelSize}}});i.onResize(()=>o.set({params:{aspect:i.size[0]/Math.max(1,i.size[1]),texel:i.texelSize}}));let c={surf:i,fx:o,stage:e,visible:!1,touched:!1,target:[.5,.5],pointer:[.5,.5],phase:Math.random()*Math.PI*2},l=t=>{let n=e.getBoundingClientRect();c.target=[Math.min(1,Math.max(0,(t.clientX-n.left)/n.width)),Math.min(1,Math.max(0,1-(t.clientY-n.top)/n.height))],c.touched=!0};e.addEventListener(`pointermove`,l,{passive:!0}),e.addEventListener(`pointerdown`,l,{passive:!0}),s.push(c)}if(!s.length)throw Error(`No GPU panels mounted`);let c=new IntersectionObserver(e=>{for(let t of e){let e=s.find(e=>e.stage===t.target);e&&(e.visible=t.isIntersecting)}},{rootMargin:`80px`});s.forEach(e=>c.observe(e.stage)),i(a,e=>{if(document.hidden)return;let t=o.time;for(let n of s)n.visible&&(n.touched||(n.target=[.5+Math.cos(t*.45+n.phase)*.28,.5+Math.sin(t*.6+n.phase)*.28]),n.pointer[0]+=(n.target[0]-n.pointer[0])*.08,n.pointer[1]+=(n.target[1]-n.pointer[1])*.08,n.fx.set({params:{time:t,pointer:n.pointer}}),e.pass(n.surf,n.fx))}),p(!0,`WebGPU live · vgpu shader`)}var h=!1;function g(){h||(h=!0,m().catch(e=>{console.warn(`[abso v5] WebGPU unavailable, static finish shown:`,e&&e.message),p(!1,`Static finish · WebGPU unavailable here`)}))}if(d.length&&`IntersectionObserver`in window){let e=new IntersectionObserver(t=>{t.some(e=>e.isIntersecting)&&(e.disconnect(),g())},{rootMargin:`700px`});d.forEach(t=>e.observe(t))}else g();