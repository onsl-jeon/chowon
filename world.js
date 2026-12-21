// 초원 메타버스: three.js로 그리는 걸어 다니는 초원.
// start(host, api)로 들어가고, 돌려받은 stop()으로 나온다. 화면 글자와 단추는 index.html의 #world 안에 있다.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';

const $ = i => document.getElementById(i), TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mixN = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const turn = (a, b, t) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * t };

/* ---------- 땅의 모양. 자바스크립트와 셰이더가 같은 식을 쓴다 ---------- */
const TREE = [-10, 2], FIRE = [22, 2], CROSS = [-10, -36], BR = { x: 9.76, z: 2, h: 3.5 }, WATER = -.42, SW = 2.1;
const sx = z => 5 + 6 * Math.sin(z * .075 + .6) + 2 * Math.sin(z * .17);
function ground(x, z) {
  const d = x - sx(z), v = 1 - Math.exp(-d * d / 34), r = Math.hypot(x, z), a = Math.atan2(z, x);
  let y = (.35 * Math.sin(x * .13 + 1) * Math.cos(z * .11) + .2 * Math.sin(x * .27 - z * .21)) * v;
  y += 7.5 * Math.exp(-((x + 10) ** 2 + (z + 38) ** 2) / 120) * v;
  y += smooth(44, 98, r) * (8 + 4 * Math.sin(a * 3 + .8) + 2.5 * Math.sin(x * .06) * Math.cos(z * .05)) * v;
  return y - 1.1 * Math.exp(-((Math.abs(d) / SW) ** 4) * .9);
}
const onBridge = (x, z) => Math.abs(z - BR.z) < 1.15 && Math.abs(x - BR.x) < BR.h;
const floorY = (x, z) => { const y = ground(x, z); return onBridge(x, z) ? Math.max(y, .12 + .62 * Math.cos((x - BR.x) / BR.h * 1.45)) : y };
const PATHS = [[-1, 30, -8, 5.2], [-10, -1, -10, -24], [-7, 2, 19.5, 2]];
const segD = (x, z, [a, b, c, d]) => { const ux = c - a, uz = d - b, t = clamp(((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(x - a - ux * t, z - b - uz * t) };
const pathD = (x, z) => Math.min(...PATHS.map(p => segD(x, z, p)), Math.abs(Math.hypot(x - TREE[0], z - TREE[1]) - 3.3), Math.max(0, Math.hypot(x - FIRE[0], z - FIRE[1]) - 1.7));
const GL = `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float sx(float z){return 5.+6.*sin(z*.075+.6)+2.*sin(z*.17);}
float gy(vec2 p){float x=p.x,z=p.y,d=x-sx(z),v=1.-exp(-d*d/34.),r=length(p),a=atan(z,x);
 float y=(.35*sin(x*.13+1.)*cos(z*.11)+.2*sin(x*.27-z*.21))*v;y+=7.5*exp(-((x+10.)*(x+10.)+(z+38.)*(z+38.))/120.)*v;
 y+=smoothstep(44.,98.,r)*(8.+4.*sin(a*3.+.8)+2.5*sin(x*.06)*cos(z*.05))*v;return y-1.1*exp(-pow(abs(d)/${SW},4.)*.9);}
float sg(vec2 p,vec2 a,vec2 b){vec2 u=b-a;return length(p-a-u*clamp(dot(p-a,u)/dot(u,u),0.,1.));}
float pd(vec2 p){float d=min(sg(p,vec2(-1,30),vec2(-8,5.2)),min(sg(p,vec2(-10,-1),vec2(-10,-24)),sg(p,vec2(-7,2),vec2(19.5,2))));
 d=min(d,abs(length(p-vec2(${TREE}))-3.3));return min(d,max(0.,length(p-vec2(${FIRE}))-1.7))+(ns(p*1.7)-.5)*.55;}
vec3 grassC(vec2 p){float n=ns(p*.09)*.6+ns(p*.35)*.4;vec3 c=mix(vec3(.075,.27,.045),vec3(.19,.42,.075),n);return mix(c,vec3(.33,.52,.10),smoothstep(.62,.9,ns(p*.16+7.))*.55);}
`;
/* ---------- 도형 합치기: 색을 정점에 넣어 한 덩어리로 ---------- */
const M4 = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s));
function merge(parts) {
  const P = [], N = [], C = [], v = new T.Vector3, n3 = new T.Matrix3, c = new T.Color;
  for (const [g0, col, m, shade] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; m && n3.getNormalMatrix(m); c.set(col);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const k = shade ? shade(v) : 1; if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); C.push(c.r * k, c.g * k, c.b * k)
    }
  }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
const sph = (r, w = 20, h = 14, ...a) => new T.SphereGeometry(r, w, h, ...a), box = (x, y, z) => new T.BoxGeometry(x, y, z), cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 12), tor = (R, r, a = TAU, n = 24) => new T.TorusGeometry(R, r, 10, n, a);
const JOC = ['', '#e5483a', '#ff9a3d', '#ffc928', '#5fb84d', '#22a39a', '#3f78e0', '#8a5fd0', '#f27fb0', '#8a6240'];
export const COLORS = ['#f4efe2', '#e5483a', '#ffb02e', '#5fa84d', '#3f78e0', '#8a5fd0', '#f27fb0', '#39454f'];

/* ---------- 캐릭터 ---------- */
let SKIN;
class Actor {
  constructor(scene, o) {
    Object.assign(this, { x: 0, z: 0, y: 0, a: 0, vy: 0, sp: 0, ph: Math.random() * 6, act: '', at: 0, sit: null, tx: null, scale: 1 }, o);
    this.g = new T.Group; scene.add(this.g); this.build(); this.y = floorY(this.x, this.z);
  }
  part(parts, pos, parent = this.rig) { const m = new T.Mesh(merge(parts), SKIN); m.castShadow = true; m.position.set(...pos); parent.add(m); return m }
  build() {
    if (this.rig) { this.rig.traverse(o => o.geometry?.dispose()); this.g.remove(this.rig) }
    this.rig = new T.Group; this.g.add(this.rig); this.g.scale.setScalar(this.scale); this.lamb ? this.buildLamb() : this.buildMan();
  }
  buildMan() {
    const c = this.color, skin = '#ffd9bd', hair = this.hair || '#4a2f22', pants = '#5a6b86', jo = JOC[this.jo] || '#f4efe2', L = (p, s) => p.map(q => new T.Vector2(...q));
    const dark = v => .82 + .18 * smooth(.34, .7, v.y);
    const body = [[new T.LatheGeometry(L([[.0, .33], [.19, .33], [.245, .36], [.255, .44], [.235, .58], [.2, .7], [.14, .79], [.08, .83], [0, .84]]), 24), c, null, dark], [tor(.245, .028), c, M4([0, .36, 0], [Math.PI / 2, 0, 0])],
    [tor(.125, .05), jo, M4([0, .82, .005], [Math.PI / 2, 0, 0], [1.08, 1.05, 1.1])], [cap(.042, .13), jo, M4([.09, .70, .185], [.25, 0, .18])], [cyl(.047, .047, .03), '#ffffff', M4([.103, .625, .205], [.25, 0, .18])],
    // 등짐: 가죽 가방과 돌돌 만 담요
    [new T.SphereGeometry(.17, 16, 12), '#a8673a', M4([0, .58, -.235], [0, 0, 0], [1, 1.08, .62])], [box(.2, .1, .05), '#8a5230', M4([0, .52, -.33])], [cyl(.06, .06, .34, 16), '#f3e3c2', M4([0, .78, -.24], [0, 0, Math.PI / 2])], [cyl(.063, .063, .035, 16), '#c9563f', M4([.09, .78, -.24], [0, 0, Math.PI / 2])], [cyl(.063, .063, .035, 16), '#c9563f', M4([-.09, .78, -.24], [0, 0, Math.PI / 2])],
    [tor(.2, .018, Math.PI), '#8a5230', M4([.13, .62, -.05], [0, Math.PI / 2, 0], [1, 1, 1])], [tor(.2, .018, Math.PI), '#8a5230', M4([-.13, .62, -.05], [0, Math.PI / 2, 0], [1, 1, 1])]];
    this.body = this.part(body, [0, 0, 0]);
    const head = [[sph(.285, 28, 20), skin, M4([0, 0, 0], [0, 0, 0], [1.03, .95, .97])], [sph(.302, 28, 18, 0, TAU, 0, Math.PI * .6), hair, M4([0, .012, -.03], [-.52, 0, 0], [1.04, 1, 1.02])],
    ...(this.hat === 'none' ? [[sph(.1, 14, 10), hair, M4([-.12, .175, .2], [.5, .2, .5], [1.5, .62, .7])], [sph(.1, 14, 10), hair, M4([.1, .185, .205], [.5, -.2, -.4], [1.6, .6, .7])]] : []), [sph(.05), skin, M4([.292, -.02, 0])], [sph(.05), skin, M4([-.292, -.02, 0])],
    [sph(.034, 12, 10), '#2b1c18', M4([.098, -.005, .262], [0, 0, 0], [.85, 1.25, .5])], [sph(.034, 12, 10), '#2b1c18', M4([-.098, -.005, .262], [0, 0, 0], [.85, 1.25, .5])], [sph(.011, 8, 6), '#ffffff', M4([.108, .012, .279])], [sph(.011, 8, 6), '#ffffff', M4([-.088, .012, .279])],
    [sph(.045, 12, 8), '#ffb1a0', M4([.168, -.082, .212], [0, .6, 0], [1, .6, .3])], [sph(.045, 12, 8), '#ffb1a0', M4([-.168, -.082, .212], [0, -.6, 0], [1, .6, .3])], [tor(.036, .0085, Math.PI, 12), '#8a3b2f', M4([0, -.075, .268], [0, 0, Math.PI])]];
    if (this.hat === 'beanie') head.push([sph(.318, 28, 16, 0, TAU, 0, Math.PI * .46), jo, M4([0, .045, -.035], [-.3, 0, 0])], [tor(.307, .042, TAU, 32), '#fffaf0', M4([0, .082, -.048], [Math.PI / 2 - .3, 0, 0])], [sph(.085, 14, 12), '#fffaf0', M4([0, .385, -.13])]);
    if (this.hat === 'straw') head.push([sph(.235, 24, 14, 0, TAU, 0, Math.PI * .5), '#f0cd7a', M4([0, .125, -.04], [-.22, 0, 0], [1, .9, 1])], [cyl(.47, .49, .022, 32), '#f5d88f', M4([0, .135, -.04], [-.22, 0, 0])], [cyl(.242, .242, .06, 24), jo, M4([0, .165, -.047], [-.22, 0, 0])]);
    this.head = this.part(head, [0, 1.08, 0]);
    const arm = [[cap(.066, .17), c, M4([0, -.11, 0])], [cyl(.073, .073, .04), c, M4([0, -.215, 0])], [sph(.058, 14, 10), skin, M4([0, -.27, 0])]];
    this.aR = this.part(arm, [-.2, .73, 0]); this.aL = this.part(arm, [.2, .73, 0]);
    const leg = [[cap(.08, .12), pants, M4([0, -.11, 0])], [sph(.095, 16, 12), '#fffaf0', M4([0, -.265, .035], [0, 0, 0], [.92, .7, 1.35])], [box(.16, .03, .25), jo, M4([0, -.322, .035])]];
    this.lR = this.part(leg, [-.105, .37, 0]); this.lL = this.part(leg, [.105, .37, 0]); this.top = 1.62; this.seatY = .33;
  }
  buildLamb() {
    const w = this.color && this.player ? this.color : '#fff8ea', f = '#5b463a', r = rng(this.jo * 9 + 3), jo = JOC[this.jo] || '#ffc928', B = [[sph(.3, 18, 14), w, M4([0, .52, -.04], [0, 0, 0], [.92, .86, 1.28])]];
    for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, q = Math.sqrt(1 - y * y), a = i * 2.39996; B.push([sph(.092 + r() * .03, 10, 8), w, M4([Math.cos(a) * q * .27, .53 + y * .235, -.04 + Math.sin(a) * q * .385]), v => .93 + .07 * v.y * 9]) }
    B.push([sph(.085, 12, 10), w, M4([0, .58, -.47])]);
    this.body = this.part(B, [0, 0, 0]);
    const H = [[sph(.17, 20, 16), f, M4([0, 0, .06], [.25, 0, 0], [.86, .92, 1.16])], [sph(.052, 12, 8), f, M4([.17, .05, -.01], [0, 0, -.5], [1.7, .62, .8])], [sph(.052, 12, 8), f, M4([-.17, .05, -.01], [0, 0, .5], [1.7, .62, .8])], [sph(.036, 10, 8), '#ffffff', M4([.085, .055, .185])], [sph(.036, 10, 8), '#ffffff', M4([-.085, .055, .185])], [sph(.021, 8, 8), '#17110e', M4([.092, .055, .211])], [sph(.021, 8, 8), '#17110e', M4([-.092, .055, .211])], [sph(.03, 10, 8), '#f0a59a', M4([0, -.035, .262], [0, 0, 0], [1.2, .7, .6])]];
    for (const [x, y, z, s] of [[0, .15, -.02, .1], [.085, .125, -.02, .08], [-.085, .125, -.02, .08], [0, .125, .065, .075], [.05, .16, -.08, .085], [-.05, .16, -.08, .085]]) H.push([sph(s, 10, 8), w, M4([x, y, z])]);
    this.head = this.part(H, [0, .73, .37]); this.part([[tor(.155, .03), jo, M4([0, .63, .3], [.9, 0, 0])], [sph(.045, 12, 10), '#ffd23f', M4([0, .52, .4])]], [0, 0, 0]);
    const l = [[cap(.05, .14), f, M4([0, -.12, 0])], [cyl(.058, .062, .06), '#3a2b24', M4([0, -.24, 0])]];
    this.aR = this.part(l, [-.14, .3, .2]); this.aL = this.part(l, [.14, .3, .2]); this.lR = this.part(l, [-.14, .3, -.26]); this.lL = this.part(l, [.14, .3, -.26]); this.top = 1.12; this.seatY = .16;
  }
  do(act) { this.act = act; this.at = 0; if (act === 'jump' && this.y <= floorY(this.x, this.z) + .02 && !this.sit) this.vy = 4.6 }
  update(dt, t) {
    this.at += dt; const A = this.act, s = this.sit, w = clamp(this.sp / 3.4, 0, 1.3); this.ph += dt * (this.sp * (this.lamb ? 3.6 : 2.75));
    const fy = s ? s.y - this.seatY * this.scale + .03 : Math.max(floorY(this.x, this.z), WATER - .38);
    if (this.vy || this.y > fy + .03 && !s) { this.vy -= 13 * dt; this.y += this.vy * dt; if (this.y <= fy) { this.y = fy; this.vy = 0 } } else this.y += (fy - this.y) * Math.min(1, dt * 16);
    this.g.position.set(this.x, this.y, this.z); this.g.rotation.y = this.a;
    const S = Math.sin(this.ph), C = Math.cos(this.ph), R = this.rig, k = Math.min(1, dt * 12), br = Math.sin(t * 1.9 + this.x) * .5 + .5, set = (o, x, z = 0, y = 0) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k; o.rotation.y += (y - o.rotation.y) * k };
    R.position.y = Math.abs(C) * .055 * w; R.rotation.z = S * .035 * w; R.rotation.x += ((this.vy ? -.1 : .09 * w) - R.rotation.x) * k;
    if (this.lamb) {
      set(this.aR, s ? -1.35 : S * .75 * w, 0); set(this.aL, s ? -1.35 : -S * .75 * w, 0); set(this.lR, s ? 1.35 : -S * .75 * w, 0); set(this.lL, s ? 1.35 : S * .75 * w, 0);
      let hx = -.05 + br * .05 + S * .06 * w, hz = 0; if (A === 'graze') hx = 1.05 + Math.sin(t * 7) * .08; if (A === 'pray') hx = .8; if (A === 'pet') { hz = Math.sin(t * 11) * .16; hx = -.25 } if (A === 'wave') { set(this.aR, -1.4 + Math.sin(t * 12) * .35); hx = -.25 } if (A === 'bless') { hx = -.3; R.position.y += Math.abs(Math.sin(t * 8)) * .16 } set(this.head, hx, hz); this.head.position.y = A === 'graze' ? mixN(this.head.position.y, .52, k) : mixN(this.head.position.y, .73, k);
    } else {
      let aR = [-S * .8 * w, -.14], aL = [S * .8 * w, .14], hx = br * .03, hz = 0, hy = 0, lR = S * .78 * w, lL = -S * .78 * w;
      if (s) { lR = lL = s.y - floorY(this.x, this.z) > .25 ? -1.4 : -1.5; aR = [-.55, -.02]; aL = [-.55, .02] }
      if (this.vy) { aR = [-.5, -1.1]; aL = [-.5, 1.1]; lR = .5; lL = -.35 }
      if (A === 'wave') { aR = [-.12, -2.1 + Math.sin(t * 11) * .34]; hz = .12 } if (A === 'pray') { aR = [-1.42, .62]; aL = [-1.42, -.62]; hx = .42 } if (A === 'bless') { aR = [-.25, -2.35 - br * .2]; aL = [-.25, 2.35 + br * .2]; hx = -.2 } if (A === 'pet') { aR = [-1.25 + Math.sin(t * 9) * .18, .1]; hx = .25 }
      set(this.aR, ...aR); set(this.aL, ...aL); set(this.lR, lR); set(this.lL, lL); set(this.head, hx, hz, hy); this.body.scale.y = 1 + br * .012;
    }
    const D = { wave: 2.4, pray: 9, bless: 3, pet: 2.2, jump: .8 }[A]; if (D && this.at > D || A === 'pray' && this.sp > .4) this.act = '';
  }
  remove() { this.rig.traverse(o => o.geometry?.dispose()); this.g.removeFromParent(); this.el?.remove() }
}

/* ---------- 나무, 풀, 냇물, 하늘 ---------- */
function leafy(blobs, n, size, lo, hi, r) {
  const P = [], N = [], C = [], a = new T.Color(lo), b = new T.Color(hi), c = new T.Color, v = new T.Vector3, t = new T.Vector3, u = new T.Vector3; let y0 = 1e9, y1 = -1e9, vol = 0;
  for (const [, y, , R] of blobs) { y0 = Math.min(y0, y - R); y1 = Math.max(y1, y + R); vol += R * R }
  for (const [x, y, z, R] of blobs) for (let i = 0, m = Math.round(n * R * R / vol); i < m; i++) {
    const q = 1 - 2 * (i + .5) / m, s = Math.sqrt(1 - q * q), an = i * 2.39996; v.set(Math.cos(an) * s, q, Math.sin(an) * s); const k = R * (.9 + r() * .16), px = x + v.x * k, py = y + v.y * k, pz = z + v.z * k;
    t.set(r() - .5, r() - .5, r() - .5).cross(v).normalize(); u.crossVectors(v, t).addScaledVector(v, (r() - .3) * .9).normalize(); const w = size * (.7 + r() * .6), h = w * .62, Q = [[-w, 0], [0, -h], [w, 0], [0, h]].map(([i, j]) => [px + t.x * i + u.x * j, py + t.y * i + u.y * j, pz + t.z * i + u.z * j]);
    c.lerpColors(a, b, clamp((py - y0) / (y1 - y0) * .75 + r() * .3 - .05, 0, 1)); const ao = .62 + .38 * smooth(-.75, .5, v.y);
    for (const j of [0, 1, 2, 0, 2, 3]) { P.push(...Q[j]); N.push(v.x, v.y * .8 + .35, v.z); C.push(c.r * ao, c.g * ao, c.b * ao) }
  }
  return [P, N, C];
}
function treeGeo(blobs, n, size, lo, hi, trunk, r) {
  const core = merge([...blobs.map(([x, y, z, R]) => [sph(R * .88, 14, 10), lo, M4([x, y, z]), () => .55]), ...trunk]), [P, N, C] = leafy(blobs, n, size, lo, hi, r), g = new T.BufferGeometry;
  for (const [k, A] of [['position', P], ['normal', N], ['color', C]]) { const o = core.attributes[k].array, f = new Float32Array(o.length + A.length); f.set(o); f.set(A, o.length); g.setAttribute(k, new T.BufferAttribute(f, 3)) } return g;
}
const U = { t: { value: 0 }, c: { value: new T.Vector2 }, wind: { value: 1 }, rug: { value: Array.from({ length: 9 }, () => new T.Vector2(999, 999)) } };
const flatN = s => s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
function leafMat() {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uT = U.t; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;
   #ifdef USE_INSTANCING
   vec3 o=instanceMatrix[3].xyz;
   #else
   vec3 o=modelMatrix[3].xyz;
   #endif
   float k=smoothstep(1.2,3.5,position.y);transformed.x+=k*(sin(uT*1.1+o.x+position.y)*.05+sin(uT*3.1+position.x*4.+position.z*3.)*.018);transformed.z+=k*cos(uT*.9+o.z+position.x)*.04;`); flatN(s) }; return m;
}
function landMesh() {
  const n = 230, P = [], I = [], f = u => Math.sign(u) * (Math.abs(u) * 34 + Math.abs(u) ** 3 * 96); for (let j = 0; j <= n; j++)for (let i = 0; i <= n; i++) { const x = f(i / n * 2 - 1), z = f(j / n * 2 - 1); P.push(x, ground(x, z), z); if (i < n && j < n) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2) } }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.MeshLambertMaterial; m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;vP=position;');
    s.fragmentShader = 'varying vec3 vP;\n' + GL + s.fragmentShader.replace('#include <color_fragment>', `vec2 p=vP.xz;vec3 c=grassC(p)*(.86+.28*ns(p*3.1));float d=pd(p);
     vec3 sand=mix(vec3(.60,.42,.22),vec3(.74,.56,.33),ns(p*2.3))*(.9+.2*ns(p*11.));c=mix(sand,c,smoothstep(.72,1.12,d));
     float b=abs(p.x-sx(p.y));c=mix(vec3(.62,.50,.30)*(.85+.3*ns(p*6.)),c,smoothstep(${(SW * .98).toFixed(2)},${(SW * 1.3).toFixed(2)},b+(ns(p*1.3)-.5)*.7));diffuseColor.rgb=c;`)
  };
  const o = new T.Mesh(g, m); o.receiveShadow = true; return o;
}
function grassMesh(n, S) {
  const g = new T.InstancedBufferGeometry, P = [], K = [], r = rng(5), O = new Float32Array(n * 4);
  for (let b = 0; b < 5; b++) { const a = r() * TAU, d = r() * .13, x = Math.cos(b * 2.4) * d, z = Math.sin(b * 2.4) * d, w = .021 + r() * .01, h = .55 + r() * .45, l = .1 + r() * .22, la = r() * TAU, ca = Math.cos(a) * w, sa = Math.sin(a) * w, V = [[-1, 0], [1, 0], [-.72, .5], [.72, .5], [0, 1]].map(([s, t]) => [x + ca * s + Math.cos(la) * l * t * t, h * t, z + sa * s + Math.sin(la) * l * t * t, t]); for (const i of [0, 1, 3, 0, 3, 2, 2, 3, 4]) { P.push(V[i][0], V[i][1], V[i][2]); K.push(V[i][3]) } }
  for (let i = 0; i < n; i++)O.set([r() * S, r() * S, r() * TAU, .65 + r() * .7], i * 4);
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('k', new T.Float32BufferAttribute(K, 1)); g.setAttribute('off', new T.InstancedBufferAttribute(O, 4)); g.instanceCount = n;
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide }); m.onBeforeCompile = s => {
    s.uniforms.uT = U.t; s.uniforms.uC = U.c; s.uniforms.uW = U.wind; s.uniforms.uJ = U.rug; s.vertexShader = `attribute float k;attribute vec4 off;uniform float uT,uW;uniform vec2 uC;uniform vec2 uJ[9];varying vec3 vG;\n` + GL + s.vertexShader.replace('#include <begin_vertex>', `
     vec2 b=mod(off.xy-uC+${S / 2}.,${S}.)-${S / 2}.;vec2 w=b+uC;float q=length(b),e=1.-smoothstep(${(S * .36).toFixed(2)},${(S * .5).toFixed(2)},q);
     float cut=smoothstep(.95,1.35,pd(w))*smoothstep(${(SW * 1.12).toFixed(2)},${(SW * 1.45).toFixed(2)},abs(w.x-sx(w.y)));for(int i=0;i<9;i++)cut*=smoothstep(1.7,1.95,length(w-uJ[i]));float sc=off.w*e*cut*(.30+.20*ns(w*.4));
     float cs=cos(off.z),sn=sin(off.z);vec3 v=vec3(position.x*cs-position.z*sn,position.y,position.x*sn+position.z*cs);v.xz*=.55+.45*sc;v.y*=sc;
     float g=sin(uT*1.3+w.x*.35+w.y*.22)*.5+sin(uT*2.7+w.x*.9)*.22;v.x+=k*k*g*.11*uW*step(.02,sc);v.z+=k*k*g*.05*uW*step(.02,sc);
     vec2 pu=w-uC;float pl=length(pu);v.xz+=k*normalize(pu+.001)*.16*(1.-smoothstep(.2,.75,pl));v.y*=mix(.45,1.,smoothstep(.1,.7,pl));
     vec3 transformed=vec3(w.x+v.x,gy(w)+v.y-.02,w.y+v.z)*(sc>.02?1.:0.);vec3 gc=grassC(w);vG=mix(gc*.62,gc*1.28+vec3(.035,.06,.0),k);`);
    s.fragmentShader = 'varying vec3 vG;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vG;'); flatN(s)
  };
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; return o;
}
function waterMesh() {
  const P = [], I = [], Q = [], n = 240; for (let i = 0; i <= n; i++) { const z = -95 + 190 * i / n, c = sx(z); for (const s of [-1, 1]) { P.push(c + s * SW * 1.25, WATER, z); Q.push(s, z) } if (i < n) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(Q, 2)); g.setIndex(I);
  const u = T.UniformsUtils.merge([T.UniformsLib.fog, { sky: { value: new T.Color }, sunc: { value: new T.Color }, lum: { value: 1 } }]); u.uT = U.t;
  return new T.Mesh(g, new T.ShaderMaterial({
    uniforms: u, fog: true, transparent: true, depthWrite: false, vertexShader: `attribute vec2 q;varying vec2 vQ;varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vQ=q;vW=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `uniform float uT,lum;uniform vec3 sky,sunc;varying vec2 vQ;varying vec3 vW;\n#include <fog_pars_fragment>\n${GL}
    void main(){vec2 p=vec2(vQ.x*2.6,vW.z*.9-uT*1.15);float a=ns(p*1.1),b=ns(p*2.7+vec2(uT*.3,3.)),c=ns(p*vec2(5.,2.2)+9.);float w=a*.5+b*.35+c*.15;
     vec3 V=normalize(cameraPosition-vW);float f=pow(1.-clamp(V.y,0.,1.),2.2);vec3 deep=mix(vec3(.02,.20,.30),vec3(.05,.42,.50),w)*lum;vec3 col=mix(deep,sky,clamp(f*.75+w*.16,0.,.85));
     float sp=smoothstep(.70,.80,w+f*.05);col+=sunc*sp*.55;float e=smoothstep(.62,.9,abs(vQ.x)+(b-.5)*.35);col=mix(col,vec3(1.)*mix(.35,1.,lum),e*.55*smoothstep(.35,.7,c));
     gl_FragColor=vec4(col,mix(.86,.5,smoothstep(.75,1.,abs(vQ.x))));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` }));
}
// 시간대별 빛
const C3 = h => new T.Color(h), SKY = {
  day: { name: '낮', top: C3('#3f9be8'), hor: C3('#d8f0fb'), sun: C3('#fff0d2'), si: 3.1, dir: [-.5, .78, .42], hs: C3('#cfe8ff'), hg: C3('#7f9a55'), hi: 1.5, fog: C3('#cfe9f2'), star: 0, lum: 1, fire: .5 },
  dusk: { name: '노을', top: C3('#5b62b8'), hor: C3('#ffb37d'), sun: C3('#ff9a52'), si: 3.3, dir: [-.78, .42, .3], hs: C3('#ffd9d2'), hg: C3('#b08a62'), hi: 1.55, fog: C3('#f3b596'), star: .15, lum: .75, fire: 1 },
  night: { name: '별밤', top: C3('#0a1440'), hor: C3('#3a5590'), sun: C3('#a9c4ff'), si: 1.7, dir: [.42, .7, .35], hs: C3('#5f7cc4'), hg: C3('#28402f'), hi: 1.45, fog: C3('#2c4474'), star: 1, lum: .3, fire: 1.6 }
};
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t }

export async function start(host, api) {
  const phone = matchMedia('(pointer:coarse)').matches || innerWidth < 700, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, still = [], on = (t, e, f, o) => { t.addEventListener(e, f, o); still.push(() => t.removeEventListener(e, f, o)) };
  await Promise.all(['700 40px Hahmlet', '500 30px Hahmlet', '700 40px "IBM Plex Sans KR"'].map(f => document.fonts.load(f, '초원조말씀나무').catch(() => 0)));
  const old = $('wcv'), cv = old.cloneNode(); old.replaceWith(cv); const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); let pr = Math.min(devicePixelRatio || 1, phone ? 1.75 : 2);
  R.setPixelRatio(pr); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02;
  const scene = new T.Scene, cam = new T.PerspectiveCamera(50, 1, .1, 260), r = rng(21); scene.fog = new T.Fog('#cfe9f2', 34, 118); SKIN = new T.MeshLambertMaterial({ vertexColors: true });
  const hemi = new T.HemisphereLight, sun = new T.DirectionalLight; sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1536 : 2048); Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 90 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; scene.add(hemi, sun, sun.target);
  const add = (g, m = SKIN, c = 1, rec = 1) => { const o = new T.Mesh(g, m); o.castShadow = !!c; o.receiveShadow = !!rec; scene.add(o); return o };
  scene.add(landMesh()); const G = 46, grass = grassMesh(phone ? 14000 : 34000, G); scene.add(grass); const water = waterMesh(); scene.add(water);
  // 하늘과 구름, 별, 반딧불
  const skyU = { top: { value: new T.Color }, hor: { value: new T.Color }, sun: { value: new T.Vector3 }, sc: { value: new T.Color }, star: { value: 0 }, uT: U.t }, sky = new T.Mesh(new T.SphereGeometry(230, 32, 20), new T.ShaderMaterial({
    uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 top,hor,sun,sc;uniform float star,uT;varying vec3 d;${GL}
    void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(n,sun),0.);c+=sc*(pow(s,900.)*3.+pow(s,24.)*.16+pow(s,5.)*.07);
     vec2 g=vec2(atan(n.z,n.x)*46.,asin(n.y)*52.);vec2 i=floor(g),f=fract(g)-.5;float r=hs(i);f+=vec2(hs(i+3.)-.5,hs(i+9.)-.5)*.6;c+=star*step(.86,r)*smoothstep(.16*r,.0,length(f))*(.6+.4*sin(uT*2.+r*80.))*smoothstep(.02,.25,n.y);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` })); sky.frustumCulled = false; scene.add(sky);
  const cloudM = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#a9c8e6', emissiveIntensity: .42, fog: false }), clouds = []; for (let i = 0; i < 11; i++) { const p = []; for (let j = 0; j < 11; j++) { const q = r() * 2 - 1, s = (1 - Math.abs(q) * .6) * (2.6 + r() * 2); p.push([sph(s, 14, 10), '#fff', M4([q * 9, s * .45, (r() - .5) * 4], [0, 0, 0], [1.15, .72, 1])]) } const o = add(merge(p), cloudM, 0, 0), a = i / 11 * TAU + r() * .4, d = 120 + r() * 50; o.position.set(Math.cos(a) * d, 34 + r() * 24, Math.sin(a) * d); o.lookAt(0, o.position.y, 0); clouds.push(o) }
  const ffN = 70, ffP = new Float32Array(ffN * 3); for (let i = 0; i < ffN; i++) { const x = -38 + r() * 72, z = -34 + r() * 62; ffP.set([x, ground(x, z) + .5 + r() * 1.6, z], i * 3) } const ffG = new T.BufferGeometry; ffG.setAttribute('position', new T.BufferAttribute(ffP, 3));
  const ff = new T.Points(ffG, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: U.t, a: { value: 0 }, s: { value: 1 } }, vertexShader: 'uniform float uT,s;varying float b;void main(){vec3 p=position;p.x+=sin(uT*.5+position.z)*.9;p.y+=sin(uT*.8+position.x*2.)*.35;b=.5+.5*sin(uT*2.2+position.x*7.);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=s*62./-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float a;varying float b;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.86,.42,1.)*smoothstep(.5,.0,d)*smoothstep(.5,.0,d)*b*a;}' })); ff.frustumCulled = false; scene.add(ff);

  const solid = [], near = (x, z, d) => solid.some(s => Math.hypot(x - s[0], z - s[1]) < s[2] + d);
  // 나무들
  const LM = leafMat(), wood = '#7a5236', kinds = [
    treeGeo([[0, 2.7, 0, 1.05], [.75, 2.3, .1, .75], [-.7, 2.35, -.1, .8], [.1, 2.15, .65, .7], [-.05, 3.45, 0, .75]], 620, .22, '#2c7a2c', '#a9d24a', [[cyl(.13, .22, 1.9), wood, M4([0, .9, 0])]], r),
    treeGeo([[0, 2.5, 0, .95], [0, 3.35, .05, .8], [.1, 4.1, 0, .55]], 520, .2, '#1f6b3a', '#74bd55', [[cyl(.11, .18, 1.9), wood, M4([0, .9, 0])]], r),
    treeGeo([[0, 2.4, 0, 1.1], [.95, 2.15, -.2, .7], [-.9, 2.1, .2, .72], [.2, 3.05, .1, .78]], 600, .22, '#4c8f2d', '#d3df5f', [[cyl(.14, .24, 1.8), '#6a4630', M4([0, .85, 0])]], r)], spots = [[], [], []];
  const clear = (x, z) => pathD(x, z) > 2.6 && Math.abs(x - sx(z)) > 3.6 && Math.hypot(x - TREE[0], z - TREE[1]) > 18 && Math.hypot(x - FIRE[0], z - FIRE[1]) > 7.5 && !(Math.abs(x + 10) < 10.5 && z < -10 && z > -47) && !(z < -44 && Math.abs(x + 10 + (z + 36) * .17) < 13);
  for (let i = 0, k = 0; i < 2600 && k < (phone ? 68 : 96); i++) { const a = r() * TAU, d = 20 + r() ** .8 * 74, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!clear(x, z) || near(x, z, 2.1 + d * .02)) continue; const s = .95 + r() * .75 + d * .006; spots[k % 3].push(M4([x, ground(x, z) - .08, z], [0, r() * TAU, 0], [s, s * (.92 + r() * .25), s])); solid.push([x, z, .34 * s]); k++ }
  kinds.forEach((g, i) => { const m = new T.InstancedMesh(g, LM, spots[i].length); spots[i].forEach((q, j) => m.setMatrixAt(j, q)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m) });
  // 말씀나무
  { const g = treeGeo([[0, 6.1, 0, 2.3], [2.1, 5.2, .3, 1.6], [-2.1, 5.3, -.2, 1.65], [.4, 5, 1.9, 1.5], [-.3, 5.1, -1.9, 1.55], [1.3, 6.9, -.8, 1.4], [-1.2, 7.1, .6, 1.4]], phone ? 2300 : 3400, .3, '#2f7d2a', '#b7dc55', [[cyl(.42, .78, 4.2, 18), '#7b5438', M4([0, 1.9, 0])], ...[0, 1, 2, 3, 4].map(i => [cyl(.07, .3, 1.5, 10), '#70492f', M4([Math.cos(i * 1.257) * .72, .12, Math.sin(i * 1.257) * .72], [Math.sin(i * 1.257) * 1.15, 0, -Math.cos(i * 1.257) * 1.15])]), [cyl(.16, .3, 2.2, 10), '#70492f', M4([.8, 3.9, .1], [0, 0, -.75])], [cyl(.16, .3, 2.2, 10), '#70492f', M4([-.8, 4, -.1], [0, 0, .75])]], r), o = add(g, LM); o.position.set(TREE[0], ground(...TREE) - .05, TREE[1]); solid.push([...TREE, 1.05]) }
  // 말씀 판
  const P = api.passage, board = (w, h, tex, x, z, ry, y0 = .75) => { const y = ground(x, z), o = add(merge([[box(w + .22, h + .22, .1), '#8f6238', null], [cyl(.06, .07, y0 + h + .35), '#6d4628', M4([-w / 2 - .02, -h / 2 - y0 / 2 + .15, -.02])], [cyl(.06, .07, y0 + h + .35), '#6d4628', M4([w / 2 + .02, -h / 2 - y0 / 2 + .15, -.02])], [box(w + .62, .09, .42), '#b5793f', M4([0, h / 2 + .24, .02], [.16, 0, 0])]])); o.position.set(x, y + y0 + h / 2, z); o.rotation.y = ry; const m = new T.MeshLambertMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .42 }); for (const k of [1, -1]) { const f = new T.Mesh(new T.PlaneGeometry(w, h), m); f.position.z = .056 * k; if (k < 0) f.rotation.y = Math.PI; o.add(f) } return o };
  board(2.5, 1.55, canvasTex(1000, 620, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#1f7a43'; c.font = '700 44px "IBM Plex Sans KR",sans-serif'; c.fillText('오늘의 말씀', w / 2, 105); c.fillStyle = '#133020'; let s = 106; do c.font = `700 ${s}px Hahmlet,serif`; while (c.measureText(P.title).width > w - 90 && (s -= 4)); c.fillText(P.title, w / 2, 258); c.font = '500 47px Hahmlet,serif'; let L = [''], i = 0; for (const q of P.verse.split(' ')) { if (c.measureText(L[i] + ' ' + q).width > w - 150) L[++i] = ''; L[i] = (L[i] + ' ' + q).trim() } L.slice(0, 3).forEach((q, j) => c.fillText(q, w / 2, 368 + j * 66)); c.fillStyle = '#50695a'; c.font = '500 36px "IBM Plex Sans KR",sans-serif'; c.fillText(P.ref, w / 2, 368 + Math.min(L.length, 3) * 66 + 8) }), TREE[0] + 2.2, TREE[1] + 2.9, .42); solid.push([TREE[0] + 2.2, TREE[1] + 2.9, .9]);
  // 언덕의 십자가와 긴 의자
  const crossM = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#ffbf6b', emissiveIntensity: 0 }); { const [x, z] = CROSS, y = ground(x, z), o = add(merge([[box(.46, 6.4, .4), '#8a5c38', M4([0, 2.9, 0]), v => .85 + .06 * v.y], [box(3.4, .46, .4), '#8a5c38', M4([0, 4.35, 0])], ...[0, 1, 2, 3, 4, 5, 6].map(i => [new T.DodecahedronGeometry(.28 + (i % 3) * .08), '#b9b5a6', M4([Math.cos(i * .9) * .55, .05, Math.sin(i * .9) * .5], [i, i * 2, 0])])]), crossM); o.position.set(x, y, z); solid.push([x, z, .8]) }
  const seats = []; { const p = []; for (const [k, z] of [-21.5, -24.4, -27.3].entries()) for (const s of [-1, 1]) { const x = -10 + s * 2.9, y = ground(x, z); p.push([box(3, .09, .46), '#a8723f', M4([x, y + .44, z])], [box(3, .34, .07), '#b57d47', M4([x, y + .76, z + .25], [.14, 0, 0])], ...[-1.25, 1.25].map(q => [box(.11, .5, .42), '#7d5330', M4([x + q, y + .2, z])])); for (const q of [-.85, 0, .85]) seats.push({ x: x + q, z: z - .02, y: y + .49, a: Math.PI, w: '언덕 예배터' }); solid.push([x - 1, z, .5], [x, z, .5], [x + 1, z, .5]) } add(merge(p)) }
  // 모닥불
  const fy = ground(...FIRE), fireL = new T.PointLight('#ff8a3c', 0, 13, 1.6); fireL.position.set(FIRE[0], fy + .9, FIRE[1]); scene.add(fireL); { const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; p.push([new T.DodecahedronGeometry(.2), i % 2 ? '#a9a598' : '#8e8a7e', M4([FIRE[0] + Math.cos(a) * .72, fy + .07, FIRE[1] + Math.sin(a) * .72], [a, a * 3, 0])]) } for (let i = 0; i < 5; i++) { const a = i * 1.257; p.push([cyl(.075, .085, .95, 10), '#5d3b25', M4([FIRE[0] + Math.cos(a) * .2, fy + .3, FIRE[1] + Math.sin(a) * .2], [Math.sin(a) * .75, 0, -Math.cos(a) * -.75])]) } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52, x = FIRE[0] + Math.cos(a) * 2.75, z = FIRE[1] + Math.sin(a) * 2.75, y = ground(x, z); p.push([cyl(.24, .24, 1.5, 16), '#8a5f3c', M4([x, y + .2, z], [0, -a + Math.PI / 2, 0]).multiply(M4([0, 0, 0], [0, 0, Math.PI / 2]))], [cyl(.205, .205, 1.52, 16), '#e3bd86', M4([x, y + .2, z], [0, -a + Math.PI / 2, 0]).multiply(M4([0, 0, 0], [0, 0, Math.PI / 2]))]); seats.push({ x: x - Math.cos(a) * .02, z: z - Math.sin(a) * .02, y: y + .45, a: Math.atan2(-Math.cos(a), -Math.sin(a)), w: '나눔 모닥불' }); solid.push([x, z, .42]) } add(merge(p)); solid.push([...FIRE, .95]) }
  const flame = new T.Mesh(new T.PlaneGeometry(1.25, 1.7), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: U.t }, vertexShader: 'varying vec2 v;void main(){v=uv;vec4 m=modelViewMatrix*vec4(0,0,0,1);m.xy+=position.xy;gl_Position=projectionMatrix*m;}', fragmentShader: `varying vec2 v;uniform float uT;${GL}void main(){vec2 p=vec2((v.x-.5)*2.,v.y);float n=ns(vec2(p.x*2.6,p.y*2.8-uT*2.4))*.6+ns(vec2(p.x*6.,p.y*6.-uT*4.))*.4;float w=(1.-p.y)*.72+.04;float f=smoothstep(w,w*.15,abs(p.x+(n-.5)*.55*p.y))*smoothstep(1.,.25,p.y+(n-.5)*.75)*smoothstep(0.,.08,p.y);gl_FragColor=vec4(mix(vec3(1.,.28,.04),vec3(1.,.88,.42),f*f)*f*1.5,f);}` })); flame.position.set(FIRE[0], fy + 1.02, FIRE[1]); scene.add(flame);
  // 다리
  { const p = [], n = 17; for (let i = 0; i < n; i++) { const x = BR.x - BR.h + (i + .5) * BR.h * 2 / n, y = .12 + .62 * Math.cos((x - BR.x) / BR.h * 1.45), sl = -.62 * 1.45 / BR.h * Math.sin((x - BR.x) / BR.h * 1.45); p.push([box(BR.h * 2 / n * .93, .085, 2.3), i % 3 ? '#b07a47' : '#9c6a3b', M4([x, y - .04, BR.z], [0, 0, Math.atan(sl)])]); if (i % 4 === 0) for (const s of [-1, 1]) p.push([cyl(.055, .06, .95, 10), '#7d5330', M4([x, y + .42, BR.z + s * 1.12])], [sph(.085, 10, 8), '#ffd23f', M4([x, y + .92, BR.z + s * 1.12])]); if (i < n - 1) { const x2 = x + BR.h * 2 / n, y2 = .12 + .62 * Math.cos((x2 - BR.x) / BR.h * 1.45); for (const s of [-1, 1]) for (const h of [.72, .4]) p.push([cyl(.032, .032, Math.hypot(x2 - x, y2 - y) * 1.06, 8), '#c9935a', M4([(x + x2) / 2, (y + y2) / 2 + h, BR.z + s * 1.12], [0, 0, Math.atan2(y2 - y, x2 - x) - Math.PI / 2])]) } } add(merge(p)) }
  // 물가의 돌
  { const p = []; for (let i = 0; i < 90; i++) { const z = -60 + r() * 112, s = r() < .5 ? -1 : 1, x = sx(z) + s * SW * (.92 + r() * .3); if (onBridge(x, z)) continue; const q = .1 + r() * .24; p.push([new T.IcosahedronGeometry(q, 1), ['#b6b2a4', '#98958a', '#cfcabb'][i % 3], M4([x, ground(x, z) + q * .25, z], [r() * 3, r() * 3, 0], [1.3, .75, 1])]) } add(merge(p)) }
  // 통독조 자리 아홉 곳
  const TL = new T.TextureLoader, joAt = []; [120, 150, 180, 210, 240, 300, 330, 14, 45].forEach((d, i) => {
    const n = i + 1, a = d * Math.PI / 180, x = TREE[0] + Math.cos(a) * 12, z = TREE[1] + Math.sin(a) * 12, y = ground(x, z), mine = n === api.me.jo && api.me.role !== '강도사님'; joAt[n] = [x, z]; U.rug.value[i].set(x, z);
    const rug = new T.Mesh(new T.CircleGeometry(1.75, 48).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: canvasTex(512, 512, (c, w) => { const q = w / 2; [[q, JOC[n]], [q * .93, '#fffaf0'], [q * .84, JOC[n]], [q * .62, '#fffaf0'], [q * .56, JOC[n]]].forEach(([R, f]) => { c.fillStyle = f; c.beginPath(); c.arc(q, q, R, 0, 7); c.fill() }); c.fillStyle = '#fffaf0'; for (let k = 0; k < 24; k++) { const b = k / 24 * TAU; c.beginPath(); c.arc(q + Math.cos(b) * q * .73, q + Math.sin(b) * q * .73, q * .035, 0, 7); c.fill() } }) }));
    { const q = rug.geometry.attributes.position; for (let k = 0; k < q.count; k++)q.setY(k, ground(x + q.getX(k), z + q.getZ(k)) - y + .07); rug.geometry.computeVertexNormals() } rug.position.set(x, y, z); rug.receiveShadow = true; scene.add(rug);
    const p = []; for (let k = 0; k < 4; k++) { const b = a + .8 + k * 1.57, cx = x + Math.cos(b) * 1.12, cz = z + Math.sin(b) * 1.12, cy = ground(cx, cz) + .13; p.push([sph(.31, 20, 12), k % 2 ? '#fffaf0' : '#ffe2a0', M4([cx, cy, cz], [0, 0, 0], [1, .36, 1])]); seats.push({ x: cx, z: cz, y: cy + .1, a: Math.atan2(x - cx, z - cz), w: n + '조 자리', jo: n }) } add(merge(p));
    const bx = x + Math.cos(a) * 2.05, bz = z + Math.sin(a) * 2.05, face = Math.atan2(TREE[0] - bx, TREE[1] - bz), im = new Image; const s = board(1.05, 1.05, canvasTex(420, 420, c => { c.fillStyle = JOC[n]; c.fillRect(0, 0, 420, 420) }), bx, bz, face, .62), mt = s.children[0].material; solid.push([bx, bz, .5]);
    im.onload = () => { mt.map.dispose(); mt.emissiveMap = mt.map = canvasTex(420, 420, c => { c.drawImage(im, 0, 0, 420, 420); c.fillStyle = JOC[n]; c.fillRect(0, 300, 420, 120); c.fillStyle = n === 3 || n === 2 ? '#2b2300' : '#fff'; c.font = '700 84px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'center'; c.fillText(n + '조', 210, 391) }) }; im.src = `img/sheep-${(n + api.day) % 9 + 1}.jpg`;
    if (mine) { const m = add(merge([[new T.ConeGeometry(.2, .34, 4), '#ffd23f', M4([0, 0, 0], [Math.PI, 0, 0])]]), SKIN, 0); m.position.set(bx, ground(bx, bz) + 2.45, bz); m.userData.b = m.position.y; s.userData.mark = m; scene.userData.mark = m }
  });
  // 오늘 메인에서 피운 꽃이 이 초원에도 심긴다
  const atlas = TL.load('img/flowers.webp'); atlas.colorSpace = T.SRGBColorSpace; atlas.anisotropy = 4; { const list = []; api.flowers.forEach((n, f) => { for (let i = 0; i < n; i++)list.push(f) }); for (let i = list.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[list[i], list[j]] = [list[j], list[i]] } const O = [], F = [], g = new T.InstancedBufferGeometry, b = new T.PlaneGeometry(.64, .9).translate(0, .44, 0); let tries = 0; for (const f of list.slice(0, 200)) { let x, z, d; do { const a = r() * TAU; d = 4.6 + r() ** .8 * 15; x = TREE[0] + Math.cos(a) * d; z = TREE[1] + Math.sin(a) * d } while (++tries < 9000 && (pathD(x, z) < 1.25 || Math.abs(x - sx(z)) < 3 || joAt.some(q => q && Math.hypot(q[0] - x, q[1] - z) < 2.7) || near(x, z, .3))); for (let i = 0; i < 3; i++) { const a = i * 2.2 + r(), q = i ? .3 + r() * .25 : 0, u = x + Math.cos(a) * q, w = z + Math.sin(a) * q; O.push(u, ground(u, w) - .03, w, (i ? .58 : .85) + r() * .3); F.push(f, r() * 3 | 0) } } g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.uv = b.attributes.uv; g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('o', new T.InstancedBufferAttribute(new Float32Array(O), 4)); g.setAttribute('f', new T.InstancedBufferAttribute(new Float32Array(F), 2)); g.instanceCount = F.length / 2; const m = new T.MeshLambertMaterial({ map: atlas, alphaTest: .42, side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = U.t; s.vertexShader = 'attribute vec4 o;attribute vec2 f;uniform float uT;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vec2((uv.x*.98+.01+f.x)/6.,1.-(1.-uv.y+f.y)/3.);').replace('#include <begin_vertex>', 'vec3 e=normalize(cameraPosition-o.xyz);vec2 q=normalize(vec2(e.z,-e.x));vec3 transformed=o.xyz+vec3(q.x*position.x,position.y,q.y*position.x)*o.w;transformed.x+=uv.y*uv.y*sin(uT*1.4+o.x)*.05;'); flatN(s) }; const o = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; if (F.length) scene.add(o) }
  // 이동 목표 표시
  const mark = new T.Mesh(new T.RingGeometry(.24, .34, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff6c9', transparent: true, opacity: 0, depthWrite: false })); scene.add(mark);

  /* ---------- 사람과 양 ---------- */
  const av = Object.assign({ lamb: false, color: COLORS[3], hat: 'beanie' }, api.prefs), me = new Actor(scene, { player: 1, name: api.me.name, jo: api.me.role === '강도사님' ? 0 : api.me.jo, role: api.me.role, lamb: av.lamb, color: av.color, hat: av.hat, x: api.pos?.[0] ?? -1.6, z: api.pos?.[1] ?? 23, a: api.pos?.[2] ?? Math.PI + .17 });
  if (me.lamb) me.scale = 1.12, me.g.scale.setScalar(1.12);
  const flock = [], friends = [], peers = new Map, labs = $('wlab'); labs.textContent = '';
  const label = (a, sub, cls = '') => { const e = document.createElement('div'), b = document.createElement('b'); e.className = 'wl ' + cls; b.textContent = a.name; e.append(b); if (sub) { const s = document.createElement('span'); s.textContent = sub; e.append(s) } labs.append(e); a.el = e; a.cls = cls };
  label(me, me.role || me.jo + '조', 'me');
  const say = (a, t, sec = 6) => { if (!a.el) return; a.bub?.remove(); const b = document.createElement('p'); b.textContent = t; a.el.prepend(b); a.bub = b; a.bt = sec };
  for (let n = 1; n <= 9; n++) { const [x, z] = joAt[n], s = new Actor(scene, { lamb: true, jo: n, name: n + '조 양', x: x + (r() - .5) * 5, z: z + (r() - .5) * 5, a: r() * TAU, scale: .92 + r() * .2, home: [x, z], wait: r() * 5 }); label(s, '', 'sh'); flock.push(s) }
  for (const [name, jo, role, hat, color, hair, x, z] of (api.demo ? [['민서', 1, '', 'straw', COLORS[6], '#2b1d18', -6, 9], ['도윤', 7, '', 'beanie', COLORS[4], '#3a2a22', -14, -3], ['하은', 3, '섬김이', 'none', COLORS[2], '#6b4128', -20, 6], ['서연', 3, '', 'beanie', COLORS[0], '#1f1714', 19.5, 4], ['유진', 4, '', 'straw', COLORS[5], '#4a2f22', -9, -17]] : [])) { const f = new Actor(scene, { name, jo, role, hat, color, hair, x, z, a: r() * TAU, wait: 1 + r() * 6, npc: 1 }); label(f, jo + '조 · 예시', 'npc'); friends.push(f) }
  const hearts = []; function heart(a, n = 5) { for (let i = 0; i < n; i++)setTimeout(() => { if (dead) return; const e = document.createElement('i'); e.className = 'ht'; e.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.6A5 5 0 0 1 22 8c0 4-3 7.500-10 13Z"/></svg>'; labs.append(e); hearts.push({ e, x: a.x + (Math.random() - .5) * .8, y: a.y + a.top * a.scale * .8, z: a.z + (Math.random() - .5) * .5, t: 0 }) }, i * 130) }

  /* ---------- 실시간 접속 ---------- */
  let room = null, off = null, lastSent = '', sentAt = 0, seq = { e: 0, t: 0 }, myE = null, myT = null; const num = (v, a, b, d = 0) => Number.isFinite(v) ? clamp(v, a, b) : d;
  function publish(now) { if (!room || now - sentAt < (api.rate || 90)) return; const w = { n: me.name, j: me.jo, r: me.role, x: +me.x.toFixed(2), z: +me.z.toFixed(2), a: +(me.a % TAU).toFixed(2), m: +me.sp.toFixed(1), k: [me.lamb ? 1 : 0, me.color, me.hat], s: me.sit ? +me.sit.y.toFixed(2) : null, e: myE, t: myT }, j = JSON.stringify(w); if (j === lastSent) return; lastSent = j; sentAt = now; room.presence({ w }).catch(() => { }) }
  function hearPeers({ peers: all }) {
    const seen = new Set; for (const p of all) {
      const w = p.presence?.w; if (p.sameTab || p.kind !== 'viewer' || !w || typeof w !== 'object') continue; seen.add(p.peer); const k = Array.isArray(w.k) ? w.k : [], name = String(w.n || '친구').slice(0, 12), jo = num(w.j, 0, 9) | 0, role = ['섬김이', '강도사님'].includes(w.r) ? w.r : '', look = [!!k[0], COLORS.includes(k[1]) ? k[1] : COLORS[0], ['beanie', 'straw', 'none'].includes(k[2]) ? k[2] : 'none'], id = JSON.stringify([name, jo, role, look]); let a = peers.get(p.peer);
      if (!a || a.id !== id) { const o = a; a = new Actor(scene, { name, jo, role, lamb: look[0], color: look[1], hat: look[2], player: 1, x: o?.x ?? num(w.x, -48, 48), z: o?.z ?? num(w.z, -48, 48), id, eS: w.e?.[1], tS: w.t?.[1] }); o?.remove(); label(a, role || jo + '조', 'peer'); peers.set(p.peer, a) }
      a.nx = num(w.x, -48, 48); a.nz = num(w.z, -48, 48); a.na = num(w.a, -7, 7); a.ns = num(w.m, 0, 8); a.sit = Number.isFinite(w.s) ? { y: num(w.s, -2, 9) } : null;
      if (Array.isArray(w.e) && w.e[1] !== a.eS) { a.eS = w.e[1]; if (['wave', 'pray', 'bless', 'jump'].includes(w.e[0])) { a.do(w.e[0]); if (w.e[0] === 'bless') heart(a) } } if (Array.isArray(w.t) && w.t[1] !== a.tS) { a.tS = w.t[1]; say(a, String(w.t[0]).slice(0, 60)); log(a.name, String(w.t[0]).slice(0, 60)) }
    } for (const [k, a] of peers) if (!seen.has(k)) { a.remove(); peers.delete(k) } people();
  }
  api.room.then(q => { if (!q || dead) return; room = q; off = q.onPeers(hearPeers, () => { room = null; for (const a of peers.values()) a.remove(); peers.clear(); people() }); people() });

  /* ---------- 화면 위 글자와 단추 ---------- */
  let dead = false, yaw = api.pos?.[3] ?? .17, pit = .2, dist = phone ? 6.4 : 6.8, zoom = dist, keys = {}, stick = null, stickV = [0, 0], goal = null, then = null, use = null, skyK = SKY[api.prefs?.sky] ? api.prefs.sky : 'day', L = null, panel = '';
  const W = { tree: ['말씀나무', TREE[0] + 2.6, TREE[1] + 5.2, .2], hill: ['언덕 예배터', -10, -19, 0], fire: ['나눔 모닥불', FIRE[0] - 3.9, FIRE[1] + .2, -1.4], bridge: ['냇물 다리', BR.x, BR.z, -1.1] }; const jo = me.jo; if (jo) { const [x, z] = joAt[jo], a = Math.atan2(TREE[1] - z, TREE[0] - x); W.jo = [`${jo}조 자리`, x + Math.cos(a) * 2.5, z + Math.sin(a) * 2.5, Math.atan2(Math.cos(a), Math.sin(a))] }
  const where = () => { const d = (x, z) => Math.hypot(me.x - x, me.z - z); if (onBridge(me.x, me.z)) return '냇물 다리'; if (d(...TREE) < 7) return '말씀나무'; if (d(...FIRE) < 6) return '나눔 모닥불'; if (Math.abs(me.x + 10) < 8 && me.z < -17 && me.z > -42) return '언덕 예배터'; for (let n = 1; n < 10; n++)if (d(...joAt[n]) < 3.6) return n + '조 자리'; if (Math.abs(me.x - sx(me.z)) < 5) return '냇가'; return '초원' };
  const chatL = []; function log(n, t) { chatL.push([n, t]); if (chatL.length > 40) chatL.shift(); if (panel === 'people') open('people') }
  function people() { $('wN').textContent = 1 + peers.size; if (panel === 'people') open('people') }
  const row = (a, b, btn, f) => { const d = document.createElement('div'); d.className = 'wrow'; const s = document.createElement('span'), x = document.createElement('b'), y = document.createElement('small'); x.textContent = a; y.textContent = b; s.append(x, y); d.append(s); if (btn) { const c = document.createElement('button'); c.className = 'line'; c.textContent = btn; c.onclick = f; d.append(c) } return d }, h3 = t => { const e = document.createElement('h3'); e.textContent = t; return e }, para = t => { const e = document.createElement('p'); e.className = 'sm'; e.textContent = t; return e };
  function open(k) {
    panel = k; const b = $('wpB'); b.textContent = ''; $('wp').hidden = !k; if (!k) { cv.focus(); return } $('wpT').textContent = { go: '어디로 갈까요?', people: '함께 있는 사람', look: '꾸미기', share: '함께 나누어요', help: '움직이는 법' }[k];
    if (k === 'go') for (const [n, x, z, y] of Object.values(W)) b.append(row(n, { 말씀나무: '오늘 본문이 걸려 있어요', '언덕 예배터': '십자가를 보며 앉아 기도해요', '나눔 모닥불': '나눈 글을 같이 읽어요', '냇물 다리': '초원에 흐르는 생수를 건너요' }[n] || '우리 조 방석에 앉아요', '가기', () => { stand(); me.x = x; me.z = z; yaw = y; me.a = y + Math.PI; goal = null; me.y = floorY(x, z) + .5; open('') }));
    if (k === 'people') { b.append(row(me.name, (me.role || me.jo + '조') + ', 나')); for (const a of peers.values()) b.append(row(a.name, a.role || a.jo + '조', '찾아가기', () => { walk(a.x, a.z, 1.4, () => { }); open('') })); if (!peers.size) b.append(para(room ? '지금은 혼자 있어요. 다른 청년이 초원에 들어오면 여기에 보여요.' : '지금은 나만 보여요. 인터넷에 다시 연결되면 함께 있는 사람이 보여요.')); if (friends.length) b.append(h3('예시 친구'), para('베타에서 초원이 비어 보이지 않도록 둔 가상의 친구예요.')); for (const a of friends) b.append(row(a.name, a.jo + '조', '찾아가기', () => { walk(a.x, a.z, 1.4, () => greet(a)); open('') })); if (chatL.length) { b.append(h3('최근 대화')); for (const [n, t] of chatL.slice(-8)) b.append(row(n, t)) } }
    if (k === 'look') { const g = (l, c) => { const d = document.createElement('div'); d.className = 'wopt'; d.append(...l.map(c)); return d }, bt = (t, on, f) => { const e = document.createElement('button'); e.className = 'line'; e.textContent = t; e.setAttribute('aria-pressed', on); e.onclick = () => { f(); dress() }; return e }; b.append(h3('모습'), g([['목동', false], ['양', true]], ([t, v]) => bt(t, av.lamb === v, () => { if (av.lamb !== v) { av.lamb = v; av.color = COLORS[v ? 0 : 3] } })), h3(av.lamb ? '털 색' : '옷 색'), g(COLORS, c => { const e = bt('', av.color === c, () => av.color = c); e.className = 'dot'; e.style.background = c; e.ariaLabel = '색 ' + (COLORS.indexOf(c) + 1); return e })); if (!av.lamb) b.append(h3('모자'), g([['털모자', 'beanie'], ['밀짚모자', 'straw'], ['없음', 'none']], ([t, v]) => bt(t, av.hat === v, () => av.hat = v))); b.append(para('목도리와 모자는 우리 조 색이에요.')) }
    if (k === 'share') { const l = api.posts(); if (!l.length) b.append(para('오늘 올라온 글이 아직 없어요.')); for (const p of l) b.append(row(p.n, p.t)); const e = document.createElement('button'); e.className = 'go'; e.textContent = '글쓰러 가기'; e.onclick = () => api.go(api.me.role === '강도사님' ? 'groups' : 'jo-' + api.me.jo); b.append(e) }
    if (k === 'help') for (const [a, c] of phone ? [['걷기', '왼쪽 아래 원을 밀거나, 가고 싶은 바닥을 눌러요'], ['둘러보기', '화면을 손가락으로 쓸어요'], ['가까이 보기', '두 손가락을 벌려요'], ['말 걸기', '친구나 양을 눌러요']] : [['걷기', '방향키나 WASD, 또는 바닥 클릭. Shift를 누르면 뛰어요'], ['둘러보기', '마우스로 끌고, 휠로 가까이 보기'], ['뛰어오르기', '스페이스바'], ['행동하기', 'E 키. 화면에 뜨는 노란 단추와 같아요'], ['대화', 'Enter를 누르고 써요']]) b.append(row(a, c));
  }
  const keep = () => api.save({ ...av, sky: skyK }), dress = () => { Object.assign(me, { lamb: av.lamb, color: av.color, hat: av.hat, scale: av.lamb ? 1.12 : 1 }); me.build(); keep(); open('look') };
  const stand = () => { if (me.sit) { const s = me.sit; me.sit = null; me.x += Math.sin(s.a) * .55; me.z += Math.cos(s.a) * .55 } };
  const walk = (x, z, d, f) => { stand(); goal = [x, z, d, 0]; then = f };
  const emote = k => { if (k === 'sit') { if (me.sit) { stand(); return } const free = s => !friends.some(f => f.seat === s), s = seats.filter(free).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; walk(s.x + Math.sin(s.a) * .6, s.z + Math.cos(s.a) * .6, .25, () => { me.sit = s; me.x = s.x; me.z = s.z; me.a = s.a; me.act = ''; api.toast(`${s.w}에 앉았어요. 움직이면 일어나요.`) }); return } if (me.sit && k === 'jump') stand(); me.do(k); myE = [k, ++seq.e]; if (k === 'bless') heart(me, 7); if (k === 'wave' || k === 'bless') for (const f of friends) if (Math.hypot(f.x - me.x, f.z - me.z) < 7) setTimeout(() => dead || greet(f, k), 500 + Math.random() * 700) };
  const LINES = ['안녕하세요! 오늘 본문 읽으셨어요?', '어서 와요. 같이 걸어요!', '냇물 소리 참 좋죠?', '모닥불 쪽에서 같이 나눠요.', '평안한 하루 보내세요!']; let li = 0;
  function greet(f, k = 'wave') { if (f.seat) { f.seat = null; f.sit = null } f.tx = null; f.wait = 5; f.face = Math.atan2(me.x - f.x, me.z - f.z); f.do(k); if (k === 'bless') heart(f, 4); say(f, LINES[li++ % LINES.length]) }
  function pet(s) { s.tx = null; s.wait = 4; s.act = ''; me.a = Math.atan2(s.x - me.x, s.z - me.z); me.do('pet'); s.face = me.a + Math.PI; s.do('pet'); heart(s, 4); say(s, api.lines[(s.jo + api.day) % 9]); baa(1 + s.jo * .05) }

  /* ---------- 소리: 냇물, 새, 풀벌레, 양 ---------- */
  let AC = null, mast, brook, snd = false, nextB = 0; function sound(v) { snd = v; $('wS').setAttribute('aria-pressed', v); $('wS').classList.toggle('on', v); if (v && !AC) try { AC = new (window.AudioContext || window.webkitAudioContext); mast = AC.createGain(); mast.gain.value = 0; mast.connect(AC.destination); const n = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1; for (const [f, q, g] of [[700, .7, .5], [1900, 1.1, .22]]) { const s = AC.createBufferSource(); s.buffer = n; s.loop = true; const b = AC.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const h = AC.createGain(); h.gain.value = g; brook ||= AC.createGain(); const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = .35 + g; lg.gain.value = f * .25; l.connect(lg).connect(b.frequency); l.start(); s.connect(b).connect(h).connect(brook); s.start() } brook.connect(mast); brook.gain.value = 0 } catch { AC = null } if (AC) { AC.resume(); mast.gain.setTargetAtTime(v ? .55 : 0, AC.currentTime, .3) } }
  function tone(f0, f1, len, vol, type = 'sine', at = 0) { if (!snd || !AC) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .25); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g).connect(mast); o.start(t); o.stop(t + len + .05) }
  function baa(p) { if (!snd || !AC) return; const t = AC.currentTime, o = AC.createOscillator(), v = AC.createOscillator(), vg = AC.createGain(), am = AC.createGain(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330 * p, t); o.frequency.linearRampToValueAtTime(270 * p, t + .75); v.frequency.value = 12; vg.gain.value = .45; am.gain.value = .6; v.connect(vg).connect(am.gain); f.type = 'bandpass'; f.frequency.value = 1050; f.Q.value = 1.3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .07); g.gain.linearRampToValueAtTime(0, t + .8); o.connect(am).connect(f).connect(g).connect(mast); o.start(); v.start(); o.stop(t + .85); v.stop(t + .85) }

  /* ---------- 조작 ---------- */
  const ptr = new Map; let moved = 0, pinch = 0;
  on(cv, 'pointerdown', e => { cv.setPointerCapture?.(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = ptr.size > 1 ? 99 : 0; cv.focus({ preventScroll: true }) });
  on(cv, 'pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (ptr.size > 1) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom = clamp(zoom * pinch / d, 2.6, 14); pinch = d; return } if (moved > 7) { yaw -= dx * .0058; pit = clamp(pit + dy * .0042, -.12, 1.15) } });
  const up = e => { if (!ptr.delete(e.pointerId)) return; pinch = 0; if (moved < 8 && e.type === 'pointerup') tap(e.clientX, e.clientY) }; on(cv, 'pointerup', up); on(cv, 'pointercancel', up); on(cv, 'wheel', e => { e.preventDefault(); zoom = clamp(zoom * (1 + Math.sign(e.deltaY) * .09), 2.6, 14) }, { passive: false }); on(cv, 'contextmenu', e => e.preventDefault());
  const v3 = new T.Vector3, scr = (x, y, z) => { v3.set(x, y, z).project(cam); return v3.z < 1 && [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh] };
  function tap(cx, cy) {
    const b = cv.getBoundingClientRect(), px = cx - b.left, py = cy - b.top; let best = null, bd = 46; for (const a of [...friends, ...flock, ...peers.values()]) { const q = scr(a.x, a.y + a.top * a.scale * .55, a.z), d = q && Math.hypot(q[0] - px, q[1] - py); if (q && d < bd) { bd = d; best = a } }
    if (best) { walk(best.x, best.z, 1.35, () => { if (flock.includes(best)) pet(best); else { me.a = Math.atan2(best.x - me.x, best.z - me.z); emote('wave') } }); return }
    v3.set(px / vw * 2 - 1, 1 - py / vh * 2, .5).unproject(cam).sub(cam.position).normalize(); const o = cam.position; let t = 0; for (let i = 0; i < 400; i++) { t += .12 + t * .012; const x = o.x + v3.x * t, y = o.y + v3.y * t, z = o.z + v3.z * t; if (t > 70) return; if (y <= floorY(x, z)) { if (Math.hypot(x, z) > 46) return; walk(x, z, .15, null); mark.position.set(x, floorY(x, z) + .06, z); mark.material.opacity = 1; return } }
  }
  const K = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ShiftLeft: 'run', ShiftRight: 'run' };
  on(window, 'keydown', e => { if (e.target.closest?.('input,textarea,select,dialog') || e.metaKey || e.ctrlKey || e.altKey) return; const k = K[e.code]; if (k) { keys[k] = 1; if (k !== 'run') e.preventDefault() } else if (e.code === 'Space' && !e.target.closest?.('button')) { e.preventDefault(); emote('jump') } else if (e.code === 'KeyE') use?.f(); else if (e.key === 'Enter' && !e.target.closest?.('button,a')) { e.preventDefault(); $('wT').focus() } else if (e.key === 'Escape') panel ? open('') : 0 }); on(window, 'keyup', e => { const k = K[e.code]; if (k) keys[k] = 0 }); on(window, 'blur', () => keys = {});
  const sk = $('wstick'), nub = sk.firstElementChild, sm = e => { const b = sk.getBoundingClientRect(), R0 = b.width / 2, x = e.clientX - b.left - R0, y = e.clientY - b.top - R0, d = Math.hypot(x, y) || 1, m = Math.min(d, R0 * .8); stickV = [x / d * m / (R0 * .8), y / d * m / (R0 * .8)]; nub.style.transform = `translate(${x / d * m}px,${y / d * m}px)` }, se = () => { stick = null; stickV = [0, 0]; nub.style.transform = '' };
  on(sk, 'pointerdown', e => { stick = e.pointerId; sk.setPointerCapture?.(stick); sm(e); e.preventDefault() }); on(sk, 'pointermove', e => { if (e.pointerId === stick) sm(e) }); on(sk, 'pointerup', se); on(sk, 'pointercancel', se); sk.hidden = !phone;
  for (const b of $('wem').querySelectorAll('button')) on(b, 'click', () => emote(b.dataset.e)); on($('wU'), 'click', () => use?.f());
  on($('wgo'), 'click', () => open(panel === 'go' ? '' : 'go')); on($('wpp'), 'click', () => open(panel === 'people' ? '' : 'people')); on($('wL'), 'click', () => open(panel === 'look' ? '' : 'look')); on($('wH'), 'click', () => open(panel === 'help' ? '' : 'help')); on($('wpX'), 'click', () => open('')); on($('wS'), 'click', () => sound(!snd)); on($('wX'), 'click', () => api.go('today'));
  on($('wK'), 'click', () => { const l = Object.keys(SKY); skyK = l[(l.indexOf(skyK) + 1) % 3]; keep(); api.toast(`${SKY[skyK].name} 초원이에요.`) });
  on($('wchat'), 'submit', e => { e.preventDefault(); const i = $('wT'), t = i.value.trim().slice(0, 60); i.value = ''; cv.focus(); if (!t) return; say(me, t); log(me.name, t); myT = [t, ++seq.t]; const f = friends.filter(f => Math.hypot(f.x - me.x, f.z - me.z) < 6)[0]; if (f && !peers.size) setTimeout(() => dead || greet(f), 1100) });

  /* ---------- 매 순간 ---------- */
  function wander(a, dt, home, rad, sp) {
    if (a.sit) { a.sp = 0; if ((a.wait -= dt) < 0) { a.sit = null; a.seat = null; a.x += Math.sin(a.a) * .6; a.z += Math.cos(a.a) * .6; a.wait = 1 } return }
    if (a.tx == null) { a.sp += (0 - a.sp) * Math.min(1, dt * 8); if (a.face != null) a.a = turn(a.a, a.face, Math.min(1, dt * 7)); if ((a.wait -= dt) < 0) { a.face = null; for (let i = 0; i < 12; i++) { const an = Math.random() * TAU, d = Math.sqrt(Math.random()) * rad, x = home[0] + Math.cos(an) * d, z = home[1] + Math.sin(an) * d; if (Math.abs(x - sx(z)) > 3.4 && !near(x, z, .7)) { a.tx = [x, z]; a.act = ''; a.due = 14; break } } } return }
    const dx = a.tx[0] - a.x, dz = a.tx[1] - a.z, d = Math.hypot(dx, dz); if (d < .3 || (a.due -= dt) < 0) { a.tx = null; a.wait = 3 + Math.random() * 8; if (a.lamb && Math.random() < .7) a.do('graze'); else if (a.npc && Math.random() < .45) { const s = seats.filter(s => s !== me.sit && !friends.some(f => f.seat === s)).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; if (s && Math.hypot(s.x - a.x, s.z - a.z) < 5) { a.seat = a.sit = s; a.x = s.x; a.z = s.z; a.a = s.a; a.wait = 12 + Math.random() * 14 } } return }
    a.a = turn(a.a, Math.atan2(dx, dz), Math.min(1, dt * 5)); a.sp += (sp - a.sp) * Math.min(1, dt * 4); a.x += Math.sin(a.a) * a.sp * dt; a.z += Math.cos(a.a) * a.sp * dt; push(a, .3)
  }
  function push(a, rad) { for (const s of solid) { const dx = a.x - s[0], dz = a.z - s[1], d = Math.hypot(dx, dz), m = s[2] + rad; if (d < m && d > .001) { a.x += dx / d * (m - d); a.z += dz / d * (m - d) } } const q = Math.hypot(a.x, a.z); if (q > 47) { a.x *= 47 / q; a.z *= 47 / q } }
  let vw = 1, vh = 1; const size = () => { vw = host.clientWidth || 1; vh = host.clientHeight || 1; R.setPixelRatio(pr); R.setSize(vw, vh, false); cam.aspect = vw / vh; cam.fov = vw < vh ? 64 : 50; cam.updateProjectionMatrix(); ff.material.uniforms.s.value = pr }; const ro = new ResizeObserver(size); ro.observe(host); size();
  const light = k => { const s = SKY[skyK]; if (!L) { L = {}; for (const i in s) L[i] = s[i].clone ? s[i].clone() : Array.isArray(s[i]) ? [...s[i]] : s[i] } for (const i in s) if (s[i].isColor) L[i].lerp(s[i], k); else if (Array.isArray(s[i])) L[i] = L[i].map((v, j) => mixN(v, s[i][j], k)); else if (typeof s[i] === 'number') L[i] = mixN(L[i], s[i], k); sun.color.copy(L.sun); sun.intensity = L.si; hemi.color.copy(L.hs); hemi.groundColor.copy(L.hg); hemi.intensity = L.hi; scene.fog.color.copy(L.fog); skyU.top.value.copy(L.top); skyU.hor.value.copy(L.hor); skyU.sc.value.copy(L.sun); skyU.star.value = L.star; skyU.sun.value.set(...L.dir).normalize(); cloudM.color.copy(L.hor).lerp(C3('#ffffff'), .6 * L.lum); cloudM.emissive.copy(L.hor); cloudM.emissiveIntensity = .14 + .56 * L.lum; const w = water.material.uniforms; w.sky.value.copy(L.hor).lerp(L.top, .35); w.sunc.value.copy(L.sun).multiplyScalar(.3 + .7 * L.lum); w.lum.value = L.lum; ff.material.uniforms.a.value = L.star; crossM.emissiveIntensity = L.star * .62 };
  const place = (a, far) => { if (!a.el) return; if (a.bub && (a.bt -= lastDt) < 0) { a.bub.remove(); a.bub = null } const d = Math.hypot(a.x - cam.position.x, a.z - cam.position.z), show = d < far || a.bub, q = show && scr(a.x, a.y + a.top * a.scale + .14, a.z); if (!q || q[0] < -80 || q[0] > vw + 80 || q[1] < -20 || q[1] > vh + 60) { a.el.style.display = 'none'; return } a.el.style.display = ''; a.el.style.zIndex = 1000 - d * 5 | 0; a.el.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%) scale(${clamp(8.5 / d, .72, 1).toFixed(2)})` };
  let last = performance.now(), T0 = last, lastDt = 0, raf = 0, slow = 0, cnt = 0, wh = '', um = '', splash = 0; const eye = new T.Vector3, look = new T.Vector3(me.x, me.y + 1.2, me.z);
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame); const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; lastDt = dt; const t = (now - T0) / 1000; U.t.value = calm ? 1 : t;
    // 나
    let ix = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + stickV[0], iy = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - stickV[1], im = Math.hypot(ix, iy), want = 0;
    if (im > .12) { stand(); goal = null; const a = Math.atan2(-Math.sin(yaw) * iy + Math.cos(yaw) * ix, -Math.cos(yaw) * iy - Math.sin(yaw) * ix); me.a = turn(me.a, a, Math.min(1, dt * 11)); want = Math.min(1, im) * (keys.run ? 6 : 3.9); if (stick != null && iy > -.3) yaw -= ix * dt * .9 }
    else if (goal) { const dx = goal[0] - me.x, dz = goal[1] - me.z, d = Math.hypot(dx, dz); goal[3] += dt; if (d < goal[2] || goal[3] > 22) { const f = then; goal = null; then = null; if (d < goal?.[2] + 2 || f) f?.() } else { me.a = turn(me.a, Math.atan2(dx, dz), Math.min(1, dt * 9)); want = Math.min(d > 9 ? 5.4 : 3.9, 1 + d * 2.2); yaw = turn(yaw, me.a + Math.PI, Math.min(1, dt * (ptr.size ? 0 : .7))) } }
    const wet = !onBridge(me.x, me.z) && ground(me.x, me.z) < WATER - .12; if (wet) want *= .55; me.sp += (want - me.sp) * Math.min(1, dt * 9); if (!me.sit) { me.x += Math.sin(me.a) * me.sp * dt; me.z += Math.cos(me.a) * me.sp * dt; push(me, .28) } else me.sp = 0;
    if (wet && me.sp > .6 && (splash -= dt) < 0) { splash = .42; tone(500 + Math.random() * 300, 220, .16, .1, 'triangle') }
    me.update(dt, t); for (const a of flock) { wander(a, dt, a.home, 5.2, .85); a.update(dt, t) } for (const a of friends) { wander(a, dt, a.name === '서연' ? [20, 5] : a.name === '유진' ? [-10, -19] : [-10, 4], 10, 1.9); a.update(dt, t) }
    for (const a of peers.values()) { const k = Math.min(1, dt * 9); a.x += (a.nx - a.x) * k; a.z += (a.nz - a.z) * k; a.a = turn(a.a, a.na, k); a.sp = a.ns; a.update(dt, t) } publish(now);
    // 카메라
    dist += (zoom - dist) * Math.min(1, dt * 8); const hy = me.y + (me.lamb ? .95 : 1.28); look.x += (me.x - look.x) * Math.min(1, dt * 14); look.z += (me.z - look.z) * Math.min(1, dt * 14); look.y += (hy - look.y) * Math.min(1, dt * 7); eye.set(look.x + Math.sin(yaw) * Math.cos(pit) * dist, look.y + Math.sin(pit) * dist, look.z + Math.cos(yaw) * Math.cos(pit) * dist); eye.y = Math.max(eye.y, Math.max(floorY(eye.x, eye.z), WATER) + .45); cam.position.copy(eye); cam.lookAt(look.x, look.y + (vw < vh ? -.1 : .25), look.z); sky.position.set(cam.position.x, 0, cam.position.z);
    light(Math.min(1, dt * 1.8)); const sn = v => Math.round(v * 8) / 8; sun.target.position.set(sn(me.x - Math.sin(yaw) * 6), 0, sn(me.z - Math.cos(yaw) * 6)); v3.set(...L.dir).normalize(); sun.position.copy(sun.target.position).addScaledVector(v3, 45); U.c.value.set(me.x - Math.sin(yaw) * 7, me.z - Math.cos(yaw) * 7);
    fireL.intensity = (7 + Math.sin(t * 11) * 1.2 + Math.sin(t * 17) * .8) * L.fire; for (const c of clouds) c.position.applyAxisAngle(T.Object3D.DEFAULT_UP, dt * .0016); const mk = scene.userData.mark; if (mk) { mk.rotation.y = t * 1.6; mk.position.y = mk.userData.b + Math.sin(t * 2.4) * .12 } if (mark.material.opacity > 0) { mark.material.opacity = goal ? .55 + .35 * Math.sin(t * 6) : Math.max(0, mark.material.opacity - dt * 3); mark.scale.setScalar(1 + .12 * Math.sin(t * 6)) }
    R.render(scene, cam); // 글자
    place(me, 99); for (const a of friends) place(a, 26); for (const a of peers.values()) place(a, 60); for (const a of flock) place(a, Math.hypot(a.x - me.x, a.z - me.z) < 3.4 ? 60 : 0);
    for (let i = hearts.length; i--;) { const h = hearts[i]; h.t += dt; const q = scr(h.x + Math.sin(h.t * 4 + i) * .1, h.y + h.t * .85, h.z); if (h.t > 1.7 || !q) { h.e.remove(); hearts.splice(i, 1) } else { h.e.style.transform = `translate(${q[0]}px,${q[1]}px) translate(-50%,-50%) scale(${Math.min(1, h.t * 5)})`; h.e.style.opacity = clamp(3.4 - h.t * 2, 0, 1) } }
    if (++cnt % 12 === 0) { const w = where(); if (w !== wh) $('wW').textContent = wh = w; use = action(w); const u = use?.t || ''; if (u !== um) { um = u; $('wU').hidden = !u; $('wU').textContent = u } if (AC && snd) { brook.gain.setTargetAtTime(clamp(1.15 - Math.abs(me.x - sx(me.z)) / 15, .03, 1), AC.currentTime, .3); if (t > nextB) { nextB = t + 1.5 + Math.random() * 4; if (skyK === 'night') for (let i = 0; i < 4; i++)tone(4300, 4400, .05, .035, 'sine', i * .085); else { const f = 2300 + Math.random() * 1500; for (let i = 0, n = 2 + Math.random() * 4; i < n; i++)tone(f * (1 + Math.random() * .25), f * (.8 + Math.random() * .5), .09, .06, 'sine', i * .13) } } } }
    // 느린 기기에서는 해상도와 풀을 줄인다
    if (t > 3 && !document.hidden) { slow = slow * .97 + Math.min(raw, .2) * .03; if (cnt % 90 === 0 && slow > .031) { if (pr > 1) { pr = Math.max(1, pr - .35); size() } else if (grass.geometry.instanceCount > 6000) grass.geometry.instanceCount = grass.geometry.instanceCount * .6 | 0; slow = .02 } }
  }
  function action(w) {
    const s = flock.filter(a => Math.hypot(a.x - me.x, a.z - me.z) < 1.9)[0]; if (me.sit) return w === '언덕 예배터' ? { t: '두 손 모아 기도하기', f: () => emote('pray') } : w === '나눔 모닥불' ? { t: '나눈 글 같이 보기', f: () => open('share') } : null;
    if (s) return { t: `${s.name} 쓰다듬기`, f: () => pet(s) }; if (w === '말씀나무') return { t: '오늘 말씀 읽기', f: () => api.go('today') }; if (w === '나눔 모닥불') return { t: '나눈 글 같이 보기', f: () => open('share') }; if (w === '언덕 예배터') return { t: '긴 의자에 앉기', f: () => emote('sit') };
    const m = /^(\d)조/.exec(w); if (m) return +m[1] === me.jo ? { t: '우리 조 나눔 보기', f: () => api.go('jo-' + me.jo) } : { t: `${m[1]}조 방석에 앉기`, f: () => emote('sit') }; return null;
  }
  light(1); people(); open(''); if (!api.prefs?.seen) { av.seen = 1; keep(); api.toast(phone ? '왼쪽 아래 원을 밀거나 바닥을 눌러 걸어 보세요.' : '방향키를 누르거나 바닥을 눌러 걸어 보세요.') } $('wW').textContent = where(); raf = requestAnimationFrame(frame);
  on(document, 'visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); last = performance.now() });
  return {
    me, get info() { return R.info.render }, peek: { me, flock, friends, peers, set: (x, z, y, p = .2, d = 6.8) => { stand(); goal = null; me.x = x; me.z = z; me.y = floorY(x, z); yaw = y; me.a = y + Math.PI; pit = p; zoom = dist = d; look.set(x, me.y + 1.2, z) }, sky: k => { skyK = k; light(1) } },
    stop() { if (dead) return; dead = true; cancelAnimationFrame(raf); const p = [me.x, me.z, me.a, yaw]; still.forEach(f => f()); ro.disconnect(); off?.(); room?.presence({ w: null }).catch(() => { }); AC?.close(); labs.textContent = ''; scene.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose() } }); R.dispose(); R.forceContextLoss(); return p }
  };
}
