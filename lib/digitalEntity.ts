// @ts-nocheck
// The intro uses 2D canvas. Load Three.js only when warming the visor.
let THREE: typeof import("three");

const CONFIG = {
  colors: { mid: 0x44ff99, hot: 0xd9ffe8, dust: 0x389571 },
  particles: { headDesktop: 42000, headMobile: 15000, dustDesktop: 940, dustMobile: 360 },
  mouse: { smoothing: 8, clamp: 1.55 },
  head: { rotStrength: 0.41, rotSmoothing: 3.5, baseYaw: -0.365, basePitch: 0.005 },
  scan: { distance: 1.6, intensity: 1, speed: 0.27, auto: [6, 12] },
  render: { maxDPR: 2, fov: 34, cameraZ: 5.15 },
  anim: {
    blinkEvery: [2.2, 6.5], blinkDur: 0.17, doubleBlink: 0.18,
    saccadeEvery: [0.5, 2.2], saccadeSpeed: 22,
    jawBreath: 0.30, jawTension: 0.26,
  },
};

const PALETTE = {
  dark:  { ...CONFIG.colors, invert: 0 },
  light: { mid: 0x30bf81, hot: 0x086344, dust: 0x539474, invert: 1 },
};

const clamp = (x, a, b) => Math.min(Math.max(x, a), b);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function randn() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

// The visor, case and headphones share one lighting model. Use object-space
// coordinates for the display so its pixels follow the surface as it turns.
const SHELL_VERT = /* glsl */`
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vPos = position;
  vNormal = normalMatrix * normal;
  vec4 eye = modelViewMatrix * vec4(position, 1.);
  vView = -eye.xyz;
  gl_Position = projectionMatrix * eye;
}
`;

const SHELL_FRAG = /* glsl */`
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;
uniform float uBlink, uJaw, uScanY, uScanIntensity, uInvert, uTime;
uniform vec2 uGaze;
uniform vec3 uMouse;
uniform float uMouseActive;

float box(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius;
}
float fill(float d) {
  float w = max(.0005, fwidth(d) * .6);
  return 1. - smoothstep(-w, w, d);
}
float glow(float d, float width) { return exp(-abs(d) / width); }
float glint(vec3 r, vec3 source, float power) {
  return pow(max(0., dot(r, normalize(source))), power);
}
const vec3 mint = vec3(.63, 1., .84);
const vec3 green = vec3(.09, 1., .43);
const vec3 jade = vec3(.09, .57, .38);

vec3 display(vec2 p, vec3 reflection, float rim) {
  // Soft-box reflection on smoked glass, with a second narrow light strip.
  vec3 glass = vec3(.009, .036, .042) + vec3(.02,.06,.065) * (p.y+.5);
  float softbox = smoothstep(.32,.49,reflection.y) * (1.-smoothstep(-.65,.7,reflection.x));
  glass += vec3(.16,.24,.26) * softbox;
  glass += mint * .17 * glint(reflection,vec3(-.85,.68,.15),30.);
  glass += jade * .25 * glow(reflection.x-.81+.16*reflection.y,.032) * max(reflection.y,0.);
  glass += jade * .37 * rim;

  vec2 gaze = uGaze * vec2(.083,.055);
  vec2 eye = vec2(abs(p.x-gaze.x)-.346, p.y-.047-gaze.y);
  float height = mix(.157, .021, uBlink);
  float eyes = box(eye,vec2(.069,height),min(.061,height));
  // A gently curved mouth flexes with the original jaw animation.
  vec2 lip = p - vec2(gaze.x*.32, -.155 + gaze.y*.23);
  lip.y -= (2.2 + uJaw) * lip.x * lip.x;
  float smile = box(lip,vec2(.105,.014 + .007*uJaw),.014);
  float leds = min(eyes,smile);
  vec2 cell = fract(p*53.)-.5;
  float grid = 1. - smoothstep(.32,.5,max(abs(cell.x), abs(cell.y)));
  glass += green * (.25 * glow(leds,.045) + .11 * glow(leds,.145));
  glass += mix(green, mint, .35+grid*.6) * fill(leds) * (.82+.18*grid);
  glass += jade * .055 * grid;
  return glass;
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 view = normalize(vView);
  vec3 r = reflect(-view,n);
  float fresnel = pow(1.-clamp(dot(view,n),0.,1.), 2.7);
  float key = max(dot(n,normalize(vec3(-.6,.95,.16))),0.);
  float kick = max(dot(n,normalize(vec3(.9,.35,-.56))),0.);
  float bounce = max(dot(n, normalize(vec3(-.05,-.88,-.4))),0.);
  vec3 color = vec3(.015,.056,.056) + vec3(.16,.31,.31)*key*key;
  color += mint * (.4*glint(r,vec3(-.67,.85,-.2),7.) + .63*glint(r,vec3(-.67,.85,-.2),65.));
  color += green * (.85*kick*kick + .29*bounce*bounce);
  color += vec3(.52,.81,.89) * glint(r,vec3(.72,.97,-.95),14.);
  color += mix(mint,green,smoothstep(-.6,.4,n.x)) * (.64-uInvert*.37)*fresnel;
  #ifdef EAR
    // Radial aluminium face, rubber inner seal and a luminous ring.
    float d = length(vPos.xz);
    color *= .55;
    color += mint * .33 * glow(d-.274,.004);
    color *= 1.-.85*fill(d-.238);
    color += green * (.16*glow(d-.219,.024)+.82*fill(abs(d-.219)-.008));
    color += vec3(.06,.15,.14) * fill(d-.19);
    vec2 slots = vPos.xz;
    slots.x = abs(slots.x);
    float vent = box(vec2(min(slots.x,abs(slots.x-.064)),slots.y),vec2(.014,.082),.014);
    color += mint * .7 * fill(vent);
  #else
    float scan = glow(vPos.y-uScanY,.035)*uScanIntensity;
    float mouse = uMouseActive * (1.-smoothstep(0.,.9,distance(vPos,uMouse)));
    vec2 p = vPos.xy - vec2(0.,.012);
    float visor = box(p,vec2(.893,.519),.355);
    float seam = abs(p.x) - .72 + .14*(p.y-.5);
    color *= 1.-.75*fill(abs(seam)-.006);
    color += mint * .22*glow(seam-.012,.004);
    if (vPos.z > .08) {
      // Stack the glass, gasket and polished bezel as signed distance bands.
      color *= 1.-.62*fill(visor-.051);
      color += mint * (.14+key*.68) * glow(visor-.052,.007);
      color *= 1.-.8*fill(visor-.033);
      color += green * (.14+.42*max(-n.y,0.)) * glow(visor-.018,.008);
      vec3 glass = display(p,r,fresnel) + jade*.26*glow(visor,.022);
      color = mix(color,glass,fill(visor));
      vec2 vents = vec2(abs(p.x) - .52 + .45*(p.y+.63),p.y+.63);
      vents.x = abs(vents.x);
      float cuts = box(vec2(min(vents.x,abs(vents.x-.055)),vents.y),vec2(.012,.048),.009);
      color *= 1.-.82*fill(cuts);
      color += green * .32 * fill(cuts) * scan;
    }
    color += green * (.076*scan + .065*mouse);
  #endif
  gl_FragColor = vec4(color,1.);
}
`;

// Emit particles from the same superellipsoid as the case. The glass stays
// clear, while the back and lower edges break up into drifting pixels.
const HEAD_VERT = /* glsl */`
uniform float uTime, uMouseActive, uScanY, uScanIntensity, uReveal, uPointScale;
uniform vec3 uMouse;
attribute float aRand;
attribute float aSize;
varying float vAlpha;
varying float vHot;
void main() {
  vec3 pos = position;
  float seed = aRand * 143.12;
  float scan = exp(-abs(pos.y-uScanY)*10.) * uScanIntensity;
  vec3 offset = pos-uMouse;
  float pull = (1.-smoothstep(.0,.88,length(offset))) * uMouseActive;
  float loose = pow(aRand, 10.);
  pos += normal * (.004 + .17*loose + .09*scan*aRand + .38*(1.-uReveal));
  pos.x += loose * (.18 + .21*sin(seed+uTime*.4));
  pos.y += loose * .14*cos(seed*3.+uTime*.63);
  pos += normalize(offset+.0001)*pull*.27;
  vec4 mv = modelViewMatrix * vec4(pos,1.);
  float edge = 1.-clamp(dot(normalMatrix*normal, normalize(-mv.xyz)),0.,1.);
  vAlpha = (.11+.52*edge+.58*scan+pull+.24*loose)*uReveal;
  vHot = .24+.5*scan+.6*pull+.19*sin(seed+uTime);
  gl_PointSize = clamp(aSize*(1.+scan+pull)*uPointScale/-mv.z,1.,7.);
  gl_Position = projectionMatrix * mv;
}
`;

const HEAD_FRAG = /* glsl */`
uniform vec3 uColorMid, uColorHot;
uniform float uInvert;
varying float vAlpha, vHot;
void main() {
  float coverage = mix(.83, .38, uInvert);
  gl_FragColor = vec4(mix(uColorMid, uColorHot, vHot), vAlpha * coverage);
}
`;

// Round a sphere into a soft rectangular shell. Taking the gradient of the
// implicit surface gives continuous normals at the poles and around the rim.
function shapeShell(geometry) {
  const { position, normal } = geometry.attributes;
  const curve = x => Math.sign(x) * Math.pow(Math.abs(x), .72);
  const slope = x => Math.sign(x) * Math.pow(Math.abs(x), 1.28);
  const n = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    position.setXYZ(i, curve(x), .814*curve(y), .855*curve(z));
    n.set(slope(x), slope(y)/.814, slope(z)/.855).normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  return geometry;
}

function createHead(group, count) {
  const uniforms = {
    uTime: { value: 0 }, uReveal: { value: 0 }, uPointScale: { value: 1 },
    uMouse: { value: new THREE.Vector3(0, 0, 10) }, uMouseActive: { value: 0 },
    uScanY: { value: -1.4 }, uScanIntensity: { value: 0 }, uProximity: { value: 0 },
    uBlink: { value: 0 }, uGaze: { value: new THREE.Vector2() }, uJaw: { value: 0 },
    uInvert: { value: 0 }, uColorMid: { value: new THREE.Color() }, uColorHot: { value: new THREE.Color() },
  };
  const shell = new THREE.ShaderMaterial({ vertexShader: SHELL_VERT, fragmentShader: SHELL_FRAG, uniforms });
  group.add(new THREE.Mesh(shapeShell(new THREE.SphereGeometry(1, 112, 80)), shell));

  const earShader = new THREE.ShaderMaterial({
    vertexShader: SHELL_VERT, fragmentShader: SHELL_FRAG, uniforms, defines: { EAR: 1 },
  });
  const ear = new THREE.CylinderGeometry(.293, .344, .2, 80);
  for (const side of [-1, 1]) {
    const cup = new THREE.Mesh(ear, earShader);
    cup.rotation.z = -side * Math.PI / 2;
    cup.position.set(side*.985, -.035, -.045);
    group.add(cup);
  }

  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const size = new Float32Array(count);
  // Evenly spaced latitudes follow the curvature like a scanned point cloud.
  const rows = Math.round(Math.sqrt(count*.45));
  const cols = Math.ceil(count / rows);
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i/cols);
    const y = (row+.5)/rows*2-1;
    const r = Math.sqrt(1-y*y);
    const theta = (i%cols + (row%2)*.5) * Math.PI*2/cols;
    const x = r*Math.cos(theta), z = r*Math.sin(theta);
    pos[3*i] = x;
    pos[3*i+1] = y;
    pos[3*i+2] = z;
    seed[i] = Math.random();
    size[i] = .003 + .009 * Math.pow(Math.random(), 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count*3),3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(seed,1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size,1));
  shapeShell(geo);
  const visible = [];
  for (let i = 0; i < count; i++) {
    const x = Math.abs(pos[3*i]), y = Math.abs(pos[3*i+1]-.012);
    if (pos[3*i+2] < 0 || Math.hypot(Math.max(0,x-.538),Math.max(0,y-.164)) > .428) visible.push(i);
  }
  geo.setIndex(visible);
  const material = new THREE.ShaderMaterial({
    vertexShader: HEAD_VERT, fragmentShader: HEAD_FRAG, uniforms,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, material);
  group.add(points);
  return { points, uniforms, material };
}

const DUST_VERT = /* glsl */`
uniform float uTime;
uniform vec3  uMouseWorld;
uniform float uMouseActive;
uniform float uProximity;
uniform float uReveal;
uniform float uPointScale;
uniform float uRing;        // 0 = dust, 1 = scanning ring trace
uniform float uArcOffset;

attribute float aSeed;
attribute float aSize;

varying float vAlpha;
varying float vGlow;

#define TAU 6.28318530718

void main() {
  vec3 pos = position;
  float t = uTime;
  float glow = 0.0;
  float alpha = 1.0;

  if (uRing > 0.5) {
    // faint circular trace with a scanning arc travelling along it
    float ang = atan(position.z, position.x);
    float da = abs(mod(ang - t * 0.45 + uArcOffset + 3.14159265, TAU) - 3.14159265);
    glow = exp(-da * da * 2.5);
    alpha = 0.05 + glow * 0.30 * (0.4 + 0.6 * uProximity);
  } else {
    // slow ambient drift
    pos.x += sin(t * 0.10 + aSeed * 21.0) * 0.16;
    pos.y += sin(t * 0.07 + aSeed * 13.0) * 0.12 + sin(t * 0.31 + aSeed * 41.0) * 0.02;
    pos.z += cos(t * 0.09 + aSeed * 17.0) * 0.16;

    // gentle cursor reaction
    vec3 toP = pos - uMouseWorld;
    float dist = length(toP);
    float f = clamp(1.0 - dist / 1.1, 0.0, 1.0);
    f = f * f * (3.0 - 2.0 * f) * uMouseActive;
    pos += (toP / max(dist, 0.0001)) * f * 0.22;
    glow = f * 0.8;

    float pulse = 0.5 + 0.5 * sin(t * (0.4 + aSeed * 0.7) + aSeed * TAU);
    float r = length(position);
    alpha = (0.12 + 0.55 * pulse) * (1.0 - smoothstep(1.5, 5.2, r));
    alpha *= 0.5 + 0.5 * uProximity;
  }

  alpha *= uReveal;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * (1.0 + glow) * uPointScale / max(-mv.z, 0.001);

  vAlpha = alpha * (1.0 - smoothstep(3.0, 9.0, -mv.z));
  vGlow = glow;
}
`;

const DUST_FRAG = /* glsl */`
uniform vec3  uColor;
uniform vec3  uColorHot;
uniform float uInvert;
varying float vAlpha;
varying float vGlow;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float disc = 1.0 - smoothstep(0.08, 0.5, d);
  if (disc < 0.004) discard;
  vec3 color = mix(uColor, uColorHot, vGlow * 0.7);
  gl_FragColor = vec4(color, disc * vAlpha * mix(1.0, 0.7, uInvert));
}
`;

function createDustMaterial(cfg, isRing, arcOffset) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: DUST_VERT, fragmentShader: DUST_FRAG,
    uniforms: {
      uTime:        { value: 0 },
      uMouseWorld:  { value: new THREE.Vector3(0, 0, 10) },
      uMouseActive: { value: 0 },
      uProximity:   { value: 0 },
      uReveal:      { value: 0 },
      uPointScale:  { value: 1000 },
      uRing:        { value: isRing ? 1 : 0 },
      uArcOffset:   { value: arcOffset || 0 },
      uInvert:      { value: 0 },
      uColor:       { value: new THREE.Color(isRing ? cfg.colors.mid : cfg.colors.dust) },
      uColorHot:    { value: new THREE.Color(cfg.colors.hot) },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  mat.userData.isRing = !!isRing;
  return mat;
}

function createBackground(cfg, isMobile) {
  const group = new THREE.Group();
  const materials = [];

  // --- digital dust shell (denser near the head)
  const dustCount = isMobile ? cfg.particles.dustMobile : cfg.particles.dustDesktop;
  const dp = new Float32Array(dustCount * 3);
  const ds = new Float32Array(dustCount);
  const dz = new Float32Array(dustCount);
  const dv = new THREE.Vector3();
  for (let i = 0; i < dustCount; i++) {
    do { dv.set(randn(), randn(), randn()); } while (dv.lengthSq() < 1e-8);
    dv.normalize();
    const r = 1.25 + Math.pow(Math.random(), 1.7) * 3.4;
    dp[i * 3] = dv.x * r;
    dp[i * 3 + 1] = dv.y * r * 0.8;
    dp[i * 3 + 2] = dv.z * r;
    ds[i] = Math.random();
    dz[i] = 0.005 + Math.random() * 0.010;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(ds, 1));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dz, 1));
  const dustMat = createDustMaterial(cfg, false, 0);
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  group.add(dust);
  materials.push(dustMat);

  // --- two faint scanning ring traces
  const rings = [];
  const ringSpecs = [
    { radius: 1.38, tiltX: .40, tiltZ:  0.20, arc: 0.0 },
    { radius: 1.56, tiltX: .22, tiltZ: -0.45, arc: 2.4 },
  ];
  for (const spec of ringSpecs) {
    const seg = 220;
    const rp = new Float32Array(seg * 3);
    const rs = new Float32Array(seg);
    const rz = new Float32Array(seg);
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      rp[i * 3] = Math.cos(a) * spec.radius;
      rp[i * 3 + 1] = 0;
      rp[i * 3 + 2] = Math.sin(a) * spec.radius;
      rs[i] = i / seg;
      rz[i] = 0.005 + Math.random() * 0.004;
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
    rg.setAttribute('aSeed', new THREE.BufferAttribute(rs, 1));
    rg.setAttribute('aSize', new THREE.BufferAttribute(rz, 1));
    const rm = createDustMaterial(cfg, true, spec.arc);
    const ring = new THREE.Points(rg, rm);
    ring.frustumCulled = false;
    ring.rotation.x = spec.tiltX;
    ring.rotation.z = spec.tiltZ;
    ring.userData.baseTiltX = spec.tiltX;
    group.add(ring);
    rings.push(ring);
    materials.push(rm);
  }

  return {
    group, materials,
    uniformsList: materials.map((m) => m.uniforms),
    update(dt, t) {
      rings[0].rotation.x = rings[0].userData.baseTiltX + Math.sin(t * 0.10) * 0.05;
      rings[1].rotation.x = rings[1].userData.baseTiltX + Math.cos(t * 0.08) * 0.05;
    },
  };
}

/* ============================================================
   MOUSE — normalized against the STAGE (not the window), so the
   ray still lands on the head while the cursor roams the whole page.
   ============================================================ */
class MouseTracker {
  constructor(stage, cfg, signal) {
    this.stage = stage;
    this.cfg = cfg;
    this.rect = stage.getBoundingClientRect();
    this.target = new THREE.Vector2(0, 0);
    this.smooth = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.presence = 0;
    this._presenceTarget = 0;
    this.lastInput = -10;

    const lim = cfg.mouse.clamp;
    const onMove = (x, y) => {
      if (!this.active) return;
      if (this.moved) this.measure();
      const r = this.rect;
      if (!r.width || !r.height) return;
      // Outside the stage the coordinates run past ±1; clamp so a cursor parked
      // on the far side of the copy doesn't crank the head all the way around.
      this.target.set(
        clamp(((x - r.left) / r.width) * 2 - 1, -lim, lim),
        clamp(-((y - r.top) / r.height) * 2 + 1, -lim, lim));
      this.lastInput = performance.now() / 1000;
      this._presenceTarget = 1;
    };

    window.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY), { passive: true, signal });
    window.addEventListener('pointerdown', (e) => onMove(e.clientX, e.clientY), { passive: true, signal });
    window.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (t) onMove(t.clientX, t.clientY);
    }, { passive: true, signal });
    window.addEventListener('touchend', () => { this._presenceTarget = 0; }, { signal });
    document.documentElement.addEventListener('pointerleave', () => { this._presenceTarget = 0; }, { signal });
  }

  measure() {
    this.rect = this.stage.getBoundingClientRect();
    this.moved = false;
  }

  update(dt, t, camera, cfg) {
    // idle: the entity slowly looks around on its own
    if (performance.now() / 1000 - this.lastInput > 5) {
      this.target.set(Math.sin(t * 0.24) * 0.32, Math.cos(t * 0.19) * 0.27);
      this._presenceTarget = 0;
    }
    const k = 1 - Math.exp(-cfg.mouse.smoothing * dt);
    this.smooth.x += (this.target.x - this.smooth.x) * k;
    this.smooth.y += (this.target.y - this.smooth.y) * k;
    this.presence += (this._presenceTarget - this.presence) * (1 - Math.exp(-2.5 * dt));
    this.raycaster.setFromCamera(this.smooth, camera);
  }
}

/* ============================================================
   ENTITY CONTROLLER — gaze, force field, scan state machine,
   blink / saccade / jaw
   ============================================================ */
class EntityController {
  constructor(group, headU, dustU, cfg) {
    this.group = group;
    this.headU = headU;
    this.dustU = dustU;
    this.cfg = cfg;
    this.rx = cfg.head.basePitch; this.ry = cfg.head.baseYaw;
    this.prox = 0;
    this.reveal = 0;
    this.scanI = 0;
    this.phase = 0.999;
    this.autoScan = false;
    this.nextAuto = 4;

    // micro-animation state
    this.blink = 0;
    this.blinkPhase = -1;
    this.nextBlink = 2.0;
    this.gaze = new THREE.Vector2(0, 0);
    this.gazeTarget = new THREE.Vector2(0, 0);
    this.nextSaccade = 1.0;
    this.jaw = 0;

    this._wp = new THREE.Vector3();
    this._lp = new THREE.Vector3();
  }

  // eyelids: quick close, quick open, occasional double blink
  _updateBlink(dt, t) {
    const a = this.cfg.anim;
    if (this.blinkPhase < 0 && t > this.nextBlink) this.blinkPhase = 0;
    if (this.blinkPhase >= 0) {
      this.blinkPhase += dt / a.blinkDur;
      if (this.blinkPhase >= 1) {
        this.blinkPhase = -1;
        this.nextBlink = t + (Math.random() < a.doubleBlink
          ? 0.16
          : lerp(a.blinkEvery[0], a.blinkEvery[1], Math.random()));
      }
    }
    this.blink = this.blinkPhase < 0
      ? 0
      : Math.pow(Math.sin(Math.PI * clamp(this.blinkPhase, 0, 1)), 0.6);
  }

  // eyeballs flick toward the cursor in short jumps rather than tracking smoothly
  _updateSaccade(dt, t, mx, my) {
    const a = this.cfg.anim;
    if (t > this.nextSaccade) {
      this.gazeTarget.set(
        clamp(mx * 1.1 + (Math.random() - 0.5) * 0.25, -1, 1),
        clamp(my * 0.8 + (Math.random() - 0.5) * 0.20, -1, 1));
      this.nextSaccade = t + lerp(a.saccadeEvery[0], a.saccadeEvery[1], Math.random());
    }
    const k = 1 - Math.exp(-a.saccadeSpeed * dt);
    this.gaze.x += (this.gazeTarget.x - this.gaze.x) * k;
    this.gaze.y += (this.gazeTarget.y - this.gaze.y) * k;
  }

  update(dt, t, mouse) {
    const cfg = this.cfg, g = this.group, hu = this.headU;

    // the raycast wants the raw (possibly off-stage) cursor; the neck does not
    const mx = clamp(mouse.smooth.x, -1, 1);
    const my = clamp(mouse.smooth.y, -1, 1);

    // --- gaze: damped rotation toward the cursor
    const tx = -my * cfg.head.rotStrength * 0.62 + cfg.head.basePitch;
    const ty =  mx * cfg.head.rotStrength + cfg.head.baseYaw;
    const k = 1 - Math.exp(-cfg.head.rotSmoothing * dt);
    this.ry += (ty - this.ry) * k;
    this.rx += (tx - this.rx) * k;
    g.rotation.y = this.ry + Math.sin(t * 0.21) * 0.012;
    g.rotation.x = this.rx + Math.cos(t * 0.17) * 0.008;
    g.rotation.z = 0.085 + Math.sin(t * 0.48) * 0.034;
    g.position.y = Math.sin(t * 1.32) * 0.047;
    g.scale.setScalar((1 + Math.sin(t * 0.9) * 0.004) * (0.96 + 0.04 * this.reveal));
    g.updateMatrixWorld(true);

    // --- cursor ray → analytic sphere intersection → head-local point
    const ray = mouse.raycaster.ray;
    const o = ray.origin, dir = ray.direction;
    const b = o.dot(dir);
    const c = o.lengthSq() - 1.3 * 1.3;
    const disc = b * b - c;
    let closestDist;
    if (disc > 0) {
      const tt = Math.max(-b - Math.sqrt(disc), 0);
      this._wp.copy(dir).multiplyScalar(tt).add(o);
      closestDist = 0;
    } else {
      const tt = Math.max(-b, 0);
      this._wp.copy(dir).multiplyScalar(tt).add(o);
      closestDist = this._wp.length();
    }

    const proxTarget = mouse.presence * clamp(1 - Math.max(closestDist - 1.15, 0) / cfg.scan.distance, 0, 1);
    this.prox += (proxTarget - this.prox) * (1 - Math.exp(-3 * dt));

    this._lp.copy(this._wp);
    g.worldToLocal(this._lp);
    hu.uMouse.value.copy(this._lp);
    hu.uMouseActive.value = mouse.presence;
    hu.uProximity.value = this.prox;
    for (const u of this.dustU) {
      u.uMouseWorld.value.copy(this._wp);
      u.uMouseActive.value = mouse.presence;
      u.uProximity.value = this.prox;
    }

    // --- micro-animation
    this._updateBlink(dt, t);
    this._updateSaccade(dt, t, mx, my);
    const breathe = 0.5 + 0.5 * Math.sin(t * 0.55);
    const tension = this.prox * (0.5 + 0.5 * Math.sin(t * 1.4 + Math.sin(t * 0.7) * 1.3));
    const jawTarget = breathe * cfg.anim.jawBreath + tension * cfg.anim.jawTension;
    this.jaw += (jawTarget - this.jaw) * (1 - Math.exp(-8 * dt));
    hu.uBlink.value = this.blink;
    hu.uGaze.value.copy(this.gaze);
    hu.uJaw.value = this.jaw;

    // --- scan state machine
    if (!this.autoScan && t > this.nextAuto && this.prox < 0.12) {
      this.autoScan = true;
      this.phase = 0;
    }
    const engaged = this.prox > 0.06;
    if (engaged || this.autoScan) {
      this.phase += dt * cfg.scan.speed;
      if (this.phase >= 1) {
        this.phase %= 1;
        if (this.autoScan) {
          this.autoScan = false;
          this.nextAuto = t + lerp(cfg.scan.auto[0], cfg.scan.auto[1], Math.random());
        }
      }
    }
    const p = this.phase;
    const env = sstep(0, 0.10, p) * (1 - sstep(0.88, 1, p));
    const target = (this.autoScan && !engaged) ? 0.35 : this.prox * cfg.scan.intensity;
    this.scanI += (target - this.scanI) * (1 - Math.exp(-4 * dt));
    hu.uScanIntensity.value = this.scanI * env;
    hu.uScanY.value = lerp(1.30, -1.40, p);

    // --- intro reveal + time
    this.reveal = Math.min(1, this.reveal + dt / 1.1);
    const rev = 1 - Math.pow(1 - this.reveal, 3);
    hu.uReveal.value = rev;
    hu.uTime.value = t;
    for (const u of this.dustU) {
      u.uReveal.value = rev;
      u.uTime.value = t;
    }
  }
}

function initEntity(stage, signal) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: false });
  let dpr = Math.min(window.devicePixelRatio || 1, CONFIG.render.maxDPR);
  renderer.setPixelRatio(dpr);
  renderer.domElement.className = 'stage__canvas';
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CONFIG.render.fov, 1, .1, 60);
  camera.position.z = CONFIG.render.cameraZ;
  const group = new THREE.Group();
  scene.add(group);
  const count = mobile ? CONFIG.particles.headMobile : CONFIG.particles.headDesktop;
  const head = createHead(group, count);
  const bg = createBackground(CONFIG, mobile);
  scene.add(bg.group);
  const mouse = new MouseTracker(stage, CONFIG, signal);
  const controller = new EntityController(group, head.uniforms, bg.uniformsList, CONFIG);

  // Only one visor is live. The hero has priority whenever both the
  // original stage and the small projects mark are in the viewport.
  const hosts = [stage, ...document.querySelectorAll('[data-entity-host]')];
  const onscreen = new Set<Element>();
  let host = stage;
  let visible = false;
  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    camera.aspect = w / h;
    camera.zoom = Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    for (const u of [head.uniforms, ...bg.uniformsList]) {
      u.uPointScale.value = .5 * renderer.domElement.height * camera.projectionMatrix.elements[5];
    }
    mouse.measure();
    if (visible) draw();
  };
  const sizing = new ResizeObserver(resize);
  sizing.observe(stage);
  // A pointer sample needs the new bounds, a scroll event itself doesn't.
  window.addEventListener('scroll', () => { mouse.moved = true; }, { passive: true, signal });
  resize();

  const applyTheme = (mode) => {
    const p = PALETTE[mode] || PALETTE.dark;
    const blending = p.invert ? THREE.NormalBlending : THREE.AdditiveBlending;
    head.uniforms.uColorMid.value.setHex(p.mid);
    head.uniforms.uColorHot.value.setHex(p.hot);
    head.uniforms.uInvert.value = p.invert;
    head.material.blending = blending;
    for (const m of bg.materials) {
      m.uniforms.uColor.value.setHex(m.userData.isRing ? p.mid : p.dust);
      m.uniforms.uColorHot.value.setHex(p.hot);
      m.uniforms.uInvert.value = p.invert;
      m.blending = blending;
    }
    if (visible) draw();
  };

  if (new URLSearchParams(location.search).has('debug')) {
    window.__ENTITY = { CONFIG, scene, camera, renderer, head, bg, mouse, controller };
  }

  let last = 0, elapsed = 0, ema = 16, frames = 0;
  const frame = (now) => {
    const dt = last ? Math.min((now-last)/1000, .05) : 1/60;
    last = now;
    elapsed += dt;
    mouse.update(dt, elapsed, camera, CONFIG);
    controller.update(dt, elapsed, mouse);
    bg.update(dt, elapsed);
    ema += (dt * 1000 - ema) * .03;
    if (++frames % 120 === 0 && ema > 24 && dpr > 1.2) {
      dpr = Math.max(1.2, dpr - .25);
      renderer.setPixelRatio(dpr);
      resize();
    }
    draw();
  };

  // Draw one complete still for reduced motion. Suspend the animation loop
  // while the visitor reads projects or scrolls away from the portrait.
  const syncPlayback = () => {
    last = 0;
    renderer.setAnimationLoop(visible && !reduced.matches ? frame : null);
    if (visible && reduced.matches) {
      controller.blinkPhase = -1;
      controller.nextBlink = elapsed + 2;
      controller.scanI = 0;
      controller.reveal = 1;
      controller.update(0, 0, mouse);
      draw();
    }
  };
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) onscreen.add(entry.target);
      else onscreen.delete(entry.target);
    }
    const next = hosts.find(el => onscreen.has(el));
    visible = Boolean(next);
    mouse.active = visible;
    if (next && host !== next) {
      sizing.unobserve(host);
      host = next;
      host.appendChild(renderer.domElement);
      mouse.stage = host;
      sizing.observe(host);
      resize();
    }
    syncPlayback();
  });
  // Keep the static portrait in place during compilation. The browser can
  // prepare all materials together instead of stalling on each first draw.
  async function prepare() {
    await renderer.compileAsync(scene, camera);
    if (signal.aborted) return;
    draw();
    stage.classList.add('is-ready');
    hosts.forEach(el => visibility.observe(el));
  }
  reduced.addEventListener('change', syncPlayback, { signal });
  signal.addEventListener('abort', () => {
    visibility.disconnect();
    sizing.disconnect();
    renderer.setAnimationLoop(null);
    scene.traverse(obj => {
      obj.geometry?.dispose();
      obj.material?.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
    stage.classList.remove('is-ready');
    if (window.__ENTITY?.renderer === renderer) delete window.__ENTITY;
  });
  return { applyTheme, prepare };
}

export function initDigitalEntity(root: HTMLElement) {
  const events = new AbortController();
  const { signal } = events;
  const stage = root.querySelector('#stage');
  const themeBtn = root.querySelector('#themeBtn');
  const nav = root.querySelector('#nav');
  const navInd = root.querySelector('#navInd');
  const burger = root.querySelector('#burger');
  let entity = null;
  let theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  try { theme = localStorage.getItem('tz-theme') || theme; } catch {}

  function setTheme(mode) {
    theme = mode;
    document.documentElement.setAttribute('data-theme', mode);
    themeBtn.setAttribute('aria-label', document.documentElement.lang === 'fa'
      ? (mode === 'light' ? 'تغییر به حالت تاریک' : 'تغییر به حالت روشن')
      : `Switch to ${mode === 'light' ? 'dark' : 'light'} theme`);
    try { localStorage.setItem('tz-theme', mode); } catch {}
    entity?.applyTheme(mode);
  }
  setTheme(theme);
  themeBtn.addEventListener('click', () => setTheme(theme === 'dark' ? 'light' : 'dark'), { signal });

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', document.documentElement.lang === 'fa'
      ? (open ? 'بستن منو' : 'باز کردن منو')
      : open ? 'Close menu' : 'Open menu');
    if (open) nav.querySelector('.nav__link')?.focus({ preventScroll: true });
  }
  const links = [...nav.querySelectorAll('.nav__link')];
  function moveIndicator(el) {
    if (!el || signal.aborted || getComputedStyle(navInd).display === 'none') return;
    navInd.style.width = `${el.offsetWidth}px`;
    navInd.style.transform = `translateX(${el.offsetLeft}px)`;
  }
  const restore = () => moveIndicator(nav.querySelector('.is-active'));
  for (const link of links) {
    link.addEventListener('mouseenter', () => moveIndicator(link), { signal });
    link.addEventListener('focus', () => moveIndicator(link), { signal });
    link.addEventListener('click', () => {
      links.forEach(el => { el.classList.remove('is-active'); el.removeAttribute('aria-current'); });
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'location');
      setOpen(false);
      moveIndicator(link);
    }, { signal });
  }
  nav.addEventListener('mouseleave', restore, { signal });
  nav.addEventListener('focusout', restore, { signal });
  window.addEventListener('resize', () => {
    if (getComputedStyle(burger).display === 'none') setOpen(false);
    restore();
  }, { signal });
  document.fonts.ready.then(restore);
  restore();
  burger.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')), { signal });
  document.addEventListener('click', e => {
    if (!nav.classList.contains('is-open')) return;
    if (!nav.contains(e.target) && !burger.contains(e.target)) setOpen(false);
  }, { signal });
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      burger.focus();
    }
  }, { signal });

  // Warm one WebGL context between gestures. Initializing it at an
  // intersection threshold previously put first-use work in the scroll path.
  const intro = document.querySelector('.scroll-experience');
  let idle = 0, timer = 0;
  async function start() {
    if (signal.aborted || entity) return;
    window.removeEventListener('scroll', afterScroll);
    try {
      THREE ??= await import("three");
      if (signal.aborted) return;
      entity = initEntity(stage, signal);
      entity.applyTheme(theme);
      await entity.prepare();
    } catch (error) {
      if (!signal.aborted) console.warn('[DIGITAL ENTITY] Using the static portrait', error);
    }
  }
  function cancelWarmup() {
    clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
    idle = 0;
  }
  function queueWarmup() {
    if (window.requestIdleCallback) idle = window.requestIdleCallback(start, { timeout: 650 });
    else timer = window.setTimeout(start, 0);
  }
  function afterScroll() {
    cancelWarmup();
    timer = window.setTimeout(queueWarmup, 130);
  }
  const ready = new MutationObserver(checkIntro);
  function checkIntro() {
    if (intro && !intro.hidden && (!intro.dataset.scene || intro.dataset.enter)) return;
    ready.disconnect();
    window.addEventListener('scroll', afterScroll, { passive: true, signal });
    if (intro && !intro.hidden && scrollY > 0) afterScroll();
    else queueWarmup();
  }
  if (intro) ready.observe(intro, { attributes: true, attributeFilter: ['hidden','data-scene','data-enter'] });
  checkIntro();
  signal.addEventListener('abort', () => {
    ready.disconnect();
    cancelWarmup();
  }, { once: true });
  return () => events.abort();
}
