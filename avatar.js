// 초원 메타버스의 사람 모습: 얼굴은 캔버스에 그려 머리에 입히고, 머리카락·옷·소품은 도형을 합쳐 만든다.
// 모습은 짧은 글자열(k)로 줄여 저장하고, 다른 사람에게도 그 글자열로 보낸다.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';

const TAU = Math.PI * 2;
export const SKIN = ['#ffe6d4', '#f8d3b4', '#ecb991', '#d39a6e', '#a96f4a', '#734530'];
export const HAIRC = ['#1b1412', '#3d2a20', '#6a4128', '#a2703f', '#d9b56e', '#8e8b93'];
export const EYEC = ['#2a1b17', '#5a3a26', '#2f5a80', '#3c6a3c'];
export const TOPC = ['#f4efe2', '#e5483a', '#ff9a3d', '#ffcf3a', '#5fa84d', '#22a39a', '#3f78e0', '#2c3e6b', '#8a5fd0', '#f27fb0', '#39454f', '#8a6240'];
export const BOTC = ['#5a6b86', '#2c3442', '#c9b48a', '#6b4f3a', '#3d5a3c', '#ece6d8', '#7a2f3a', '#4a4a52'];
export const SHOEC = ['#3a2b24', '#f2efe8', '#1f2a44', '#a0522d'];
export const JOC = ['#f4efe2', '#e5483a', '#ff9a3d', '#ffc928', '#5fb84d', '#22a39a', '#3f78e0', '#8a5fd0', '#f27fb0', '#8a6240'];

// 고를 수 있는 것들. [필드, 개수] (hs는 남녀가 따로 쓰는 머리 모양 번호)
export const FIELDS = [['g', 2], ['sk', 6], ['eb', 5], ['ey', 6], ['ec', 4], ['no', 4], ['mo', 6], ['bl', 2], ['fr', 2], ['bd', 3], ['hs', 8], ['hc', 6], ['ou', 6], ['c1', 12], ['c2', 8], ['sh', 4], ['gl', 3], ['ht', 5], ['sf', 2], ['bg', 2], ['lb', 2], ['fs', 5]];
export const HAIR = [['짧은 머리', '투블럭', '가르마', '내린 앞머리', '올백', '펌', '묶은 장발'], ['단발', '긴 생머리', '포니테일', '똥머리', '양갈래', '긴 웨이브', '숏컷', '반묶음']];
export const NAMES = {
  g: ['남자', '여자'], eb: ['부드러운 눈썹', '일자 눈썹', '가는 눈썹', '순한 눈썹', '씩씩한 눈썹'],
  ey: ['동그란 눈', '반짝이는 눈', '아몬드 눈', '웃는 눈', '졸린 눈', '순한 눈'], ec: ['흑갈색', '갈색', '파란색', '초록색'],
  no: ['점 코', '동그란 코', '오똑한 코', '콧구멍 코'], mo: ['작은 미소', '활짝 웃음', '고양이 입', '차분한 입', '놀란 입', '이 보이는 웃음'],
  bd: ['없음', '거뭇한 수염', '짧은 수염'], fs: ['둥근형', '계란형', '갸름한형', '각진형', '하트형'],
  ou: ['후드티', '셔츠와 조끼', '니트', '원피스', '목자 옷', '코트'], gl: ['없음', '동그란 안경', '네모 안경'],
  ht: ['없음', '털모자', '밀짚모자', '야구모자', '꽃관'], sk: ['피부 1', '피부 2', '피부 3', '피부 4', '피부 5', '피부 6']
};
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
export function enc(L) { return 'v3' + FIELDS.map(([f, n]) => B36[Math.max(0, Math.min(n - 1, L[f] | 0))]).join('') }
export function dec(s, seed = 0) {
  if (typeof s !== 'string' || !/^v[23]/.test(s)) return defLook(seed);
  const L = {}; FIELDS.forEach(([f, n], i) => { const v = B36.indexOf(s[2 + i] || '0'); L[f] = v >= 0 && v < n ? v : 0 }); if (L.g === 0 && L.hs > 6) L.hs = 0; if (s[1] === '2') L.fs = L.g ? 1 : 0; return L;
}
// 남자와 여자는 처음 모습부터 다르다 (얼굴형, 머리, 몸)
export function genderLook(L, g) { L.g = g; if (g) { L.fs = [1, 2, 4][L.fs % 3] ?? 1; L.hs = Math.min(L.hs, 7); L.bd = 0; L.bl = 1 } else { L.fs = [0, 3, 1][L.fs % 3] ?? 0; L.hs = Math.min(L.hs, 6); L.bl = 0; if (L.ou === 3) L.ou = 0 } return L }
export function defLook(seed = 0, g = -1) {
  let s = seed | 0; const r = n => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s % n };
  const G = g >= 0 ? g : r(2);
  return { g: G, fs: G ? [1, 2, 4][r(3)] : [0, 3, 1][r(3)], sk: r(3) + (r(4) ? 0 : 2), eb: G ? [0, 2, 3][r(3)] : [0, 1, 4][r(3)], ey: r(6), ec: r(2), no: r(4), mo: [0, 1, 2, 3, 5][r(5)], bl: G ? 1 : 0, fr: r(4) ? 0 : 1, bd: 0, hs: G ? r(8) : r(7), hc: r(3), ou: G ? [0, 1, 2, 3, 5][r(5)] : [0, 1, 2, 5][r(4)], c1: r(12), c2: r(5), sh: r(4), gl: r(5) ? 0 : 1 + r(2), ht: 0, sf: 1, bg: r(3) ? 0 : 1, lb: 0 };
}

/* ---------- 얼굴: 머리 앞쪽 구면에 붙이는 그림 ---------- */
// 그림 좌표는 라디안: x는 정면에서 좌우 각도, y는 정수리에서 내려온 각도
const FW = 1.8, F0 = .95, FH = 1.3, CW = 1024, CH = Math.round(CW * FH / FW);
const shade = (h, k) => { const c = new T.Color(h); c.multiplyScalar(k); return '#' + c.getHexString() };
export function drawFace(c, L, crop) {
  const S = CW / FW; c.setTransform(S, 0, 0, S, CW / 2, -F0 * S); c.clearRect(-1, 0, 3, 3);
  const ink = '#3a2420', eyeC = EYEC[L.ec] || EYEC[0], hair = shade(HAIRC[L.hc] || HAIRC[0], .82), skin = SKIN[L.sk] || SKIN[0], fem = L.g === 1;
  c.lineCap = c.lineJoin = 'round';
  const ell = (x, y, rx, ry, f) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = f; c.fill() };
  // 볼터치와 주근깨
  if (L.bl) for (const s of [-1, 1]) { const g = c.createRadialGradient(s * .6, 1.8, 0, s * .6, 1.8, .11); g.addColorStop(0, '#ff8a8a88'); g.addColorStop(1, '#ff8a8a00'); c.fillStyle = g; c.beginPath(); c.ellipse(s * .6, 1.8, .13, .08, 0, 0, TAU); c.fill() }
  if (L.fr) for (const s of [-1, 1]) for (const [x, y] of [[.46, 1.73], [.53, 1.7], [.5, 1.77], [.58, 1.75], [.42, 1.78]]) ell(s * x, y, .009, .008, '#8a4b2a88');
  // 수염 그림자
  if (L.bd === 1) { const g = c.createLinearGradient(0, 1.78, 0, 2.15); g.addColorStop(0, hair + '00'); g.addColorStop(.4, hair + '55'); g.addColorStop(1, hair + '66'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 1.98, .42, .26, 0, 0, Math.PI); c.fill() }
  // 눈썹
  c.strokeStyle = hair;
  for (const s of [-1, 1]) {
    const i = .25, o = .49, y = 1.37; c.beginPath();
    if (L.eb === 0) { c.lineWidth = .03; c.moveTo(s * i, y); c.quadraticCurveTo(s * .38, y - .045, s * o, y + .005) }
    if (L.eb === 1) { c.lineWidth = .045; c.moveTo(s * i, y - .01); c.lineTo(s * o, y - .01) }
    if (L.eb === 2) { c.lineWidth = .017; c.moveTo(s * i, y - .02); c.quadraticCurveTo(s * .37, y - .085, s * o, y - .02) }
    if (L.eb === 3) { c.lineWidth = .028; c.moveTo(s * i, y - .045); c.quadraticCurveTo(s * .37, y - .03, s * o, y + .02) }
    if (L.eb === 4) { c.lineWidth = .04; c.moveTo(s * i, y + .02); c.lineTo(s * o, y - .04) }
    c.stroke();
  }
  // 눈
  for (const s of [-1, 1]) {
    const x = s * .36, y = 1.59, hl = (dx, dy, r) => ell(x + dx, y + dy, r, r, '#ffffff'), lash = () => { if (!fem) return; c.strokeStyle = ink; c.lineWidth = .016; for (const [a, b, d, e] of [[.07, -.07, .11, -.1], [.085, -.035, .125, -.05]]) { c.beginPath(); c.moveTo(x + s * a, y + b); c.lineTo(x + s * d, y + e); c.stroke() } };
    c.strokeStyle = ink;
    if (L.ey === 0) { ell(x, y, .07, .095, ink); ell(x, y + .02, .05, .06, eyeC); hl(.022, -.038, .027); hl(-.022, .035, .012); lash() }
    if (L.ey === 1) { const g = c.createLinearGradient(0, y - .12, 0, y + .12); g.addColorStop(0, ink); g.addColorStop(1, eyeC); ell(x, y, .085, .115, g); ell(x, y + .01, .04, .055, '#120b0a'); hl(.026, -.045, .034); hl(-.03, .042, .016); hl(.035, .03, .008); c.lineWidth = .03; c.beginPath(); c.ellipse(x, y + .01, .095, .12, 0, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); lash() }
    if (L.ey === 2) { c.save(); c.beginPath(); c.moveTo(x - .11, y); c.quadraticCurveTo(x, y - .12, x + .11, y); c.quadraticCurveTo(x, y + .09, x - .11, y); c.closePath(); c.fillStyle = '#fffdf8'; c.fill(); c.clip(); ell(x, y, .056, .056, eyeC); ell(x, y, .027, .027, '#120b0a'); hl(.018, -.02, .015); c.restore(); c.lineWidth = .026; c.beginPath(); c.moveTo(x - .115, y + .005); c.quadraticCurveTo(x, y - .125, x + .115, y + .005); c.stroke(); lash() }
    if (L.ey === 3) { c.lineWidth = .028; c.beginPath(); c.moveTo(x - .08, y + .025); c.quadraticCurveTo(x, y - .07, x + .08, y + .025); c.stroke(); if (fem) { c.lineWidth = .014; c.beginPath(); c.moveTo(x + s * .075, y + .01); c.lineTo(x + s * .11, y - .02); c.stroke() } }
    if (L.ey === 4) { c.save(); c.beginPath(); c.rect(x - .1, y - .01, .2, .12); c.clip(); ell(x, y, .07, .085, ink); ell(x, y + .02, .05, .055, eyeC); hl(.02, .02, .014); c.restore(); c.lineWidth = .026; c.beginPath(); c.moveTo(x - .085, y - .005); c.quadraticCurveTo(x, y - .03, x + .085, y - .005); c.stroke(); lash() }
    if (L.ey === 5) { ell(x, y + .005, .075, .09, ink); ell(x, y + .025, .055, .06, eyeC); hl(.024, -.03, .028); hl(-.02, .04, .012); c.lineWidth = .024; c.beginPath(); c.moveTo(x - s * .05, y - .095); c.quadraticCurveTo(x + s * .06, y - .1, x + s * .11, y - .03); c.stroke(); lash() }
  }
  // 코
  const ny = 1.72;
  if (L.no === 0) ell(0, ny, .022, .014, '#8a4b3a66');
  if (L.no === 1) { const g = c.createRadialGradient(-.01, ny - .02, 0, 0, ny, .05); g.addColorStop(0, '#ffffff66'); g.addColorStop(.5, '#ffffff11'); g.addColorStop(1, '#b0604a33'); ell(0, ny, .05, .04, g); ell(0, ny + .025, .03, .01, '#9a5a4044') }
  if (L.no === 2) { c.strokeStyle = '#9a5a40aa'; c.lineWidth = .014; c.beginPath(); c.moveTo(.01, ny - .08); c.quadraticCurveTo(.03, ny, -.01, ny + .02); c.stroke() }
  if (L.no === 3) { ell(-.022, ny + .005, .011, .008, '#7a3e2e88'); ell(.022, ny + .005, .011, .008, '#7a3e2e88') }
  // 입
  const my = 1.88, lip = '#9b3b34'; c.strokeStyle = lip; c.lineWidth = .02;
  if (L.mo === 0) { c.beginPath(); c.moveTo(-.065, my - .01); c.quadraticCurveTo(0, my + .045, .065, my - .01); c.stroke() }
  if (L.mo === 1) { c.beginPath(); c.moveTo(-.08, my - .02); c.quadraticCurveTo(0, my - .03, .08, my - .02); c.quadraticCurveTo(.07, my + .09, 0, my + .095); c.quadraticCurveTo(-.07, my + .09, -.08, my - .02); c.fillStyle = '#6d2427'; c.fill(); c.save(); c.clip(); ell(0, my + .085, .05, .035, '#ef7d84'); c.fillStyle = '#fffaf2'; c.fillRect(-.08, my - .04, .16, .035); c.restore() }
  if (L.mo === 2) { c.beginPath(); c.moveTo(-.07, my - .015); c.quadraticCurveTo(-.035, my + .045, 0, my); c.quadraticCurveTo(.035, my + .045, .07, my - .015); c.stroke() }
  if (L.mo === 3) { c.beginPath(); c.moveTo(-.05, my + .005); c.quadraticCurveTo(0, my + .02, .05, my + .005); c.stroke() }
  if (L.mo === 4) { ell(0, my + .015, .03, .038, '#6d2427'); ell(0, my + .03, .018, .014, '#d9646c') }
  if (L.mo === 5) { c.beginPath(); c.roundRect(-.085, my - .025, .17, .075, .035); c.fillStyle = '#fffaf2'; c.fill(); c.lineWidth = .016; c.stroke(); c.beginPath(); c.moveTo(-.08, my + .01); c.lineTo(.08, my + .01); c.lineWidth = .008; c.stroke() }
  if (crop) return;
  c.setTransform(1, 0, 0, 1, 0, 0);
}
const FC = new Map;
export function faceTex(L) {
  const key = [L.g, L.ec, L.hc, L.sk, L.eb, L.ey, L.no, L.mo, L.bl, L.fr, L.bd].join('');
  let t = FC.get(key); if (t) { t.n++; return t }
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; drawFace(cv.getContext('2d'), L);
  t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.n = 1; t.key = key; FC.set(key, t); return t;
}
export function dropTex(t) { if (t && --t.n <= 0) { FC.delete(t.key); t.dispose() } }
// 꾸미기 단추에 쓸 얼굴 조각 그림
export function thumb(L, part) {
  if (part === 'fs') return faceShapeThumb(L);
  const cv = document.createElement('canvas'), s = 112; cv.width = cv.height = s; const c = cv.getContext('2d');
  c.fillStyle = SKIN[L.sk] || SKIN[0]; c.fillRect(0, 0, s, s);
  const box = { eb: [.36, 1.38, .3], ey: [.36, 1.58, .3], no: [0, 1.72, .26], mo: [0, 1.9, .3], bd: [0, 1.92, .6], whole: [0, 1.6, 1.1] }[part];
  const k = s / box[2]; c.setTransform(k, 0, 0, k, s / 2 - box[0] * k, s / 2 - box[1] * k);
  const S = CW / FW; c.scale(1 / S, 1 / S); c.translate(-CW / 2, F0 * S);
  const t = document.createElement('canvas'); t.width = CW; t.height = CH; drawFace(t.getContext('2d'), L); c.drawImage(t, 0, 0);
  return cv.toDataURL();
}

/* ---------- 얼굴형 ---------- */
// 머리 중심에서 본 방향에 따라 가로·세로·앞뒤 비율을 바꾼다. 머리, 얼굴 그림, 머리카락이 같은 식을 쓴다.
function shapeK(fs, x, y, z) {
  const lo = Math.max(0, -y); let sx = 1, sy = 1.1, sz = 1.03;
  if (fs === 0) { sx = 1.04; sy = 1.04; sz = 1.03; sx *= 1 + .03 * Math.max(0, .4 - Math.abs(y)) }
  if (fs === 1) { sy = 1.13; sx *= 1 - .12 * lo * lo; sz *= 1 - .05 * lo }
  if (fs === 2) { sy = 1.15; sx *= 1 - .3 * Math.pow(lo, 1.3); sz *= 1 - .1 * lo }
  if (fs === 3) { sy = 1.07; sx *= 1 + .07 * Math.min(1, lo * 2.2); if (y < -.5) sy *= 1 - .4 * (-y - .5) }
  if (fs === 4) { sy = 1.11; sx *= 1 + .06 * Math.max(0, 1 - lo * 2) - .34 * Math.max(0, lo - .3) }
  return [sx, sy, sz];
}
function deform(g, fs) { const p = g.attributes.position, v = new T.Vector3; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = v.length() || 1, [a, b, c] = shapeK(fs, v.x / l, v.y / l, v.z / l); p.setXYZ(i, v.x * a, v.y * b, v.z * c) } g.computeVertexNormals(); return g }
function faceShapeThumb(L) {
  const cv = document.createElement('canvas'), s = 112; cv.width = cv.height = s; const c = cv.getContext('2d'); c.fillStyle = '#f3efe6'; c.fillRect(0, 0, s, s);
  c.beginPath(); for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, x = Math.cos(t), y = Math.sin(t), [a, b] = shapeK(L.fs, x, y, 0), X = s / 2 + x * a * 34, Y = s / 2 + 2 - y * b * 34; i ? c.lineTo(X, Y) : c.moveTo(X, Y) } c.fillStyle = SKIN[L.sk] || SKIN[0]; c.fill(); c.strokeStyle = '#0002'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#3a2420'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(s / 2 + d * 12, s / 2 + 2, 3.2, 4.4, 0, 0, TAU); c.fill() } c.strokeStyle = '#9b3b34'; c.lineWidth = 2.2; c.beginPath(); c.arc(s / 2, s / 2 + 12, 6, .25 * Math.PI, .75 * Math.PI); c.stroke();
  return cv.toDataURL();
}

/* ---------- 몸 만들기 ---------- */
// 머리 하나에 키 네 칸 반 정도: 너무 사람 같지 않으면서 사람 몸에 가깝게.
// 관절: 어깨(aR, aL) - 팔꿈치(eR, eL), 골반(lR, lL) - 무릎(kR, kL), 목(head)
export const HEAD_R = .2, NECK_Y = 1.34, HIP_Y = .82;
const lathe = (pts, n = 32, a = 0, b = TAU) => { const p = pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts; return new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(Math.max(0, r), y)), n, a, b) };
const grow = (pts, d) => pts.map(([r, y]) => [r ? r + d : 0, y]);
const panel = (r, h, a, b, seg = 12) => new T.CylinderGeometry(r, r, h, seg, 1, true, a, b);
export function buildPerson(a, L, H) {
  const { sph, box, cyl, cap, tor, M4 } = H, fem = L.g === 1, skin = SKIN[L.sk] || SKIN[0], hair = HAIRC[L.hc] || HAIRC[0], hairD = shade(hair, .8);
  const c1 = TOPC[L.c1] ?? TOPC[0], c2 = BOTC[L.c2] ?? BOTC[0], shoe = SHOEC[L.sh] ?? SHOEC[0], jo = a.joColor || JOC[a.jo] || '#f4efe2', ou = L.ou | 0, fs = L.fs | 0, R = HEAD_R;
  const ZS = [1, 1, .74], body = [], put = (g, c, m, sh) => body.push([g, c, m, sh]);
  const soft = v => .86 + .14 * Math.min(1, Math.max(0, (v.y - .8) / .5));
  // 몸통 모양: 남자는 어깨가 넓고, 여자는 허리가 들어가고 골반이 조금 넓다
  const torso = fem ? [[0, .8], [.168, .8], [.182, .86], [.168, .94], [.142, 1.01], [.152, 1.08], [.168, 1.15], [.164, 1.22], [.142, 1.27], [.09, 1.305], [.05, 1.32], [0, 1.322]]
    : [[0, .8], [.158, .8], [.166, .86], [.162, .95], [.158, 1.03], [.18, 1.13], [.196, 1.2], [.19, 1.26], [.13, 1.305], [.06, 1.328], [0, 1.33]];
  const hips = fem ? [[0, .7], [.13, .7], [.172, .76], [.182, .84], [0, .84]] : [[0, .7], [.13, .7], [.16, .76], [.164, .84], [0, .84]];
  const shirt = ou === 1 ? '#f7f4ec' : c1, robe = ou === 4, dress = ou === 3;
  // 목과 어깨
  put(cyl(.052, .058, .12, 16), skin, M4([0, NECK_Y - .03, .005]));
  // 아랫도리
  put(lathe(hips), dress || robe ? c1 : c2, M4([0, 0, 0], [0, 0, 0], ZS), soft);
  // 윗옷 몸통
  const top = grow(torso, ou === 0 || ou === 2 ? .014 : ou === 5 ? .016 : .006);
  put(lathe(top), shirt, M4([0, 0, 0], [0, 0, 0], ZS), soft);
  const sw = fem ? .175 : .2; for (const s of [-1, 1]) put(sph(.07, 16, 12), shirt, M4([s * sw, 1.245, 0], [0, 0, 0], [1, .85, .9]));
  const hem = (y, r, col, t = .016) => put(tor(r, t, TAU, 36), col, M4([0, y, 0], [Math.PI / 2, 0, 0], [1, .74, 1]));
  if (ou === 0) { // 후드티: 모자, 앞주머니, 끈, 밑단
    put(sph(.13, 20, 12, 0, TAU, Math.PI * .35, Math.PI * .55), shade(c1, .92), M4([0, 1.3, -.1], [-.5, 0, 0], [1.1, 1, .8]));
    put(tor(.085, .03, TAU, 24), shade(c1, .9), M4([0, 1.31, -.01], [Math.PI / 2 - .25, 0, 0], [1.2, 1.1, 1]));
    put(panel(.176, .15, -.62, 1.24), shade(c1, .93), M4([0, .9, 0], [0, 0, 0], [1, 1, .78]));
    for (const s of [-1, 1]) put(cyl(.006, .006, .14, 6), '#ffffff', M4([s * .035, 1.2, .12], [.15, 0, 0])), put(sph(.011, 8, 6), '#ffffff', M4([s * .035, 1.125, .132]));
    hem(.81, .172, shade(c1, .88), .02);
  }
  if (ou === 1) { // 셔츠와 조끼
    put(lathe(grow(torso, .02).filter(([, y]) => y >= .84 && y <= 1.27), 32, .42, TAU - .84), c1, M4([0, 0, 0], [0, 0, 0], ZS), soft);
    for (const s of [-1, 1]) put(box(.075, .045, .012), '#ffffff', M4([s * .04, 1.3, .09], [.55, s * .45, s * .35]));
    for (const y of [.92, 1.0, 1.08]) put(sph(.011, 8, 6), shade(c1, .55), M4([.06, y, .135]));
    put(box(.035, .2, .01), fem ? '#c9563f' : '#2c3e6b', M4([0, 1.17, .14], [-.1, 0, 0]));
    hem(.84, .175, c2, .018);
  }
  if (ou === 2) { // 니트: 목폴라, 꽈배기, 밑단
    put(cyl(.07, .078, .09, 20), shade(c1, .93), M4([0, 1.33, .004])); put(tor(.072, .016, TAU, 20), shade(c1, .88), M4([0, 1.375, .004], [Math.PI / 2, 0, 0]));
    for (const x of [-.06, .06]) for (let k = 0; k < 7; k++) put(sph(.016, 8, 6), shade(c1, 1.12), M4([x + (k % 2 ? .008 : -.008), .88 + k * .055, .132 - Math.abs(x) * .1], [0, 0, k % 2 ? .5 : -.5], [1, 1.6, .5]));
    hem(.81, .17, shade(c1, .86), .022);
  }
  if (dress) { // 원피스: 둥근 깃, 허리 리본, 퍼지는 치마
    put(lathe([[.146, 1.0], [.16, .95], [.19, .86], [.23, .74], [.27, .62], [.29, .54], [.292, .52]], 36), c1, M4([0, 0, 0], [0, 0, 0], [1, 1, .86]));
    put(tor(.29, .014, TAU, 40), shade(c1, .8), M4([0, .525, 0], [Math.PI / 2, 0, 0], [1, .86, 1]));
    put(tor(.15, .016, TAU, 32), shade(c1, .7), M4([0, 1.0, 0], [Math.PI / 2, 0, 0], [1, .76, 1]));
    for (const s of [-1, 1]) put(sph(.03, 10, 8), shade(c1, .7), M4([s * .03, 1.0, .118], [0, 0, s * .6], [1.5, .9, .6])), put(sph(.04, 12, 8), '#ffffff', M4([s * .04, 1.31, .065], [0, 0, 0], [1.3, .45, .8]));
  }
  if (robe) { // 목자 옷: 긴 옷, 허리띠, 어깨 망토
    put(lathe([[.16, 1.0], [.18, .9], [.2, .7], [.23, .45], [.26, .2], [.27, .1], [.272, .08]], 36), c1, M4([0, 0, 0], [0, 0, 0], [1, 1, .84]), v => .82 + .18 * v.y);
    put(tor(.27, .014, TAU, 40), shade(c1, .8), M4([0, .085, 0], [Math.PI / 2, 0, 0], [1, .84, 1]));
    put(tor(.162, .022, TAU, 32), jo, M4([0, .99, 0], [Math.PI / 2, 0, 0], [1, .76, 1])); put(sph(.03, 10, 8), jo, M4([.09, .99, .1])); for (const d of [-1, 1]) put(cap(.012, .2), jo, M4([.09 + d * .02, .86, .12], [.08, 0, d * .08]));
    put(lathe([[.0, 1.36], [.08, 1.34], [.17, 1.29], [.235, 1.2], [.25, 1.1], [.252, 1.06]], 32, Math.PI * .15, Math.PI * 1.7), shade(c1, .86), M4([0, 0, 0], [0, 0, 0], [1, 1, .8]));
  }
  if (ou === 5) { // 코트: 깃, 단추 두 줄, 허리띠, 긴 자락
    put(lathe([[.184, .86], [.19, .74], [.2, .6], [.215, .46], [.22, .42]], 36, .14, TAU - .28), c1, M4([0, 0, 0], [0, 0, 0], [1, 1, .8]));
    put(tor(.186, .018, TAU, 32), shade(c1, .68), M4([0, .9, 0], [Math.PI / 2, 0, 0], [1, .76, 1])); put(box(.05, .04, .015), '#c9a24a', M4([0, .9, .148]));
    for (const s of [-1, 1]) { put(box(.06, .17, .014), shade(c1, .85), M4([s * .055, 1.2, .135], [-.2, s * .25, s * .32])); for (const y of [.98, 1.06, 1.14]) put(sph(.012, 8, 6), '#2b2420', M4([s * .045, y, .148])) }
  }
  // 목도리와 가방
  if (L.sf && ou !== 0 && ou !== 2) put(tor(.08, .03, TAU, 24), jo, M4([0, 1.31, .005], [Math.PI / 2, 0, 0], [1.08, 1.05, 1])), put(cap(.026, .14), jo, M4([.05, 1.2, .115], [.15, 0, .12])), put(box(.05, .012, .01), '#ffffff', M4([.058, 1.12, .128], [.15, 0, .12]));
  else if (L.sf) put(sph(.022, 10, 8), jo, M4([-.08, 1.18, .14]));
  if (L.bg) { put(box(.24, .28, .1), '#a8673a', M4([0, 1.06, -.16])); put(box(.2, .1, .03), '#8a5230', M4([0, .98, -.215])); put(cyl(.04, .04, .26, 14), '#f3e3c2', M4([0, 1.24, -.16], [0, 0, Math.PI / 2])); for (const s of [-1, 1]) put(tor(.15, .012, Math.PI, 12), '#8a5230', M4([s * .1, 1.12, -.02], [0, Math.PI / 2, Math.PI / 2], [1, .9, 1])) }
  a.body = a.part(body, [0, 0, 0]);

  // 머리: 목에서 돌아간다
  const hs = L.hs | 0, hat = L.ht | 0, HC = [0, .2, .012], hp = (x, y, z) => [HC[0] + x, HC[1] + y, HC[2] + z];
  const head = [[deform(sph(R, 40, 28), fs), skin, M4(HC)]];
  for (const s of [-1, 1]) head.push([sph(.038, 12, 10), skin, M4(hp(s * R * 1.02, -.01, -.005), [0, 0, 0], [.55, 1, .85])]);
  const shell = (r, th, tilt = -.45, col = hair) => [deform(sph(R * r, 36, 20, 0, TAU, 0, Math.PI * th), fs), col, M4(hp(0, .006, -.012), [tilt, 0, 0])];
  const sides = (r, th, open = .82) => [deform(sph(R * r, 36, 22, Math.PI / 2 + open, TAU - 2 * open, 0, Math.PI * th), fs), hair, M4(hp(0, .004, -.004))];
  const fringe = (n, spread, side = 0, len = .06, y0 = .1) => { const p = []; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - .5 : 0, an = t * spread + side * .25; p.push([cap(.026, len), i % 2 ? hairD : hair, M4(hp(Math.sin(an) * R * 1.02, y0 - Math.abs(t) * .03, Math.cos(an) * R * 1.0 - .005), [-1.15 + Math.abs(t) * .2, an * .5, -an * .55 - side * .5])]) } return p };
  const bang = (d = .37, side = 0, w = 1.0, r = 1.09) => [deform(sph(R * r, 36, 14, Math.PI / 2 - w, w * 2, 0, Math.PI * d), fs), hair, M4(hp(0, .004, -.006), [-.06, side * .22, side * .09])];
  const strand = (x, y, len, rz) => [cap(.016, len), hairD, M4(hp(x, y, R * 1.04), [-.25, 0, rz])];
  const hatOn = hat === 1 || hat === 3, long = (len, w = 1.2) => [cap(R * .95, len), hair, M4(hp(0, -len / 2 - .06, -R * .62), [.1, 0, 0], [w, 1, .42])];
  if (!fem) {
    if (hs === 0) { head.push(shell(1.07, .55, -.4)); if (!hatOn) head.push(bang(.34, 0, .9, 1.1), strand(-.04, .09, .03, .3), strand(.05, .09, .03, -.3)) }
    if (hs === 1) { head.push(shell(1.03, .6, -.15, hairD), shell(1.11, .36, -.3)); if (!hatOn) for (let i = 0; i < 6; i++) { const t = i / 5 - .5; head.push([new T.ConeGeometry(.04, .09, 8), hair, M4(hp(t * .2, R * 1.02, .1 - Math.abs(t) * .1), [-.7, 0, -t * .8])]) } }
    if (hs === 2) { head.push(shell(1.08, .56, -.4)); if (!hatOn) head.push(bang(.38, 1, .95, 1.12), [cap(.03, .12), hair, M4(hp(-.07, .16, .14), [.2, .3, 1.2])]) }
    if (hs === 3) { head.push(shell(1.08, .56, -.4)); if (!hatOn) head.push(bang(.4, 0, 1.05, 1.11), strand(-.06, .06, .04, .2), strand(.07, .06, .04, -.2)) }
    if (hs === 4) { head.push(shell(1.07, .55, -.5)); if (!hatOn) head.push([sph(.13, 20, 12), hair, M4(hp(0, .16, .04), [-.3, 0, 0], [1.25, .6, 1.15])], [tor(.12, .006, Math.PI, 16), hairD, M4(hp(0, .2, .02), [Math.PI / 2 - .4, 0, 0])]) }
    if (hs === 5) { head.push(shell(1.03, .56, -.25)); for (let i = 0; i < 40; i++) { const y = 1 - 1.15 * (i + .5) / 40, q = Math.sqrt(Math.max(0, 1 - y * y)), an = i * 2.39996, x = Math.cos(an) * q, z = Math.sin(an) * q; if (z > .5 && y < .35) continue; if (hatOn && y > .25) continue; head.push([sph(.048 + (i % 3) * .006, 10, 8), shade(hair, .9 + (i % 4) * .05), M4(hp(x * R * 1.05, y * R * 1.08 + .01, z * R * 1.05 - .01))]) } }
    if (hs === 7) head.push(shell(1.08, .42, -.3), sides(1.1, .62), long(.14, 1.25), [sph(.06, 12, 8), hair, M4(hp(.06, .14, .14), [.3, 0, -.6], [1.4, .5, .7])], [sph(.06, 12, 8), hair, M4(hp(-.06, .14, .14), [.3, 0, .6], [1.4, .5, .7])]);
    if (hs === 6) { head.push(shell(1.07, .6, -.25), [sph(.06, 14, 10), hair, M4(hp(0, .02, -R * 1.05))], [tor(.03, .01, TAU, 12), jo, M4(hp(0, .03, -R * .98), [0, 0, 0])]); if (!hatOn) head.push(bang(.32, 1, .8, 1.1)) }
  } else {
    if (hs === 0) head.push(shell(1.08, .4, -.3), sides(1.1, .66), ...(hatOn ? [] : [bang(.37, 0, 1.1)]));
    if (hs === 1) head.push(shell(1.08, .4, -.3), sides(1.1, .7), long(.42), ...(hatOn ? [] : [bang(.35, 1, 1.0)]));
    if (hs === 2) head.push(shell(1.07, .6, -.4), [tor(.03, .012, TAU, 12), jo, M4(hp(0, .1, -R * 1.02), [.7, 0, 0])], [cap(.05, .26), hair, M4(hp(0, -.08, -R * 1.25), [.35, 0, 0])], [sph(.06, 12, 10), hair, M4(hp(0, .07, -R * 1.1))], ...(hatOn ? [] : [bang(.33, 1, .95)]));
    if (hs === 3) head.push(shell(1.07, .6, -.4), ...(hat ? [] : [[sph(.085, 16, 12), hair, M4(hp(0, R * 1.1, -.08))], [tor(.05, .014, TAU, 16), jo, M4(hp(0, R * .98, -.07), [1.2, 0, 0])]]), ...(hatOn ? [] : [bang(.34, 0, .95)]));
    if (hs === 4) head.push(shell(1.07, .58, -.4), ...[-1, 1].flatMap(s => [[sph(.055, 12, 10), hair, M4(hp(s * R * 1.0, .05, -.07))], [cap(.045, .2), hair, M4(hp(s * R * 1.12, -.11, -.08), [0, 0, s * .2])], [tor(.028, .011, TAU, 12), jo, M4(hp(s * R * 1.03, .02, -.07), [0, 0, Math.PI / 2 + s * .2])]]), ...(hatOn ? [] : [bang(.36, 0, 1.05)]));
    if (hs === 5) { head.push(shell(1.08, .4, -.3), sides(1.1, .7), long(.38, 1.3), ...(hatOn ? [] : [bang(.35, 1, 1.0)])); for (let i = 0; i < 12; i++) { const an = (i / 11 - .5) * 2.6, rr = R * 1.0; head.push([sph(.055, 10, 8), shade(hair, .92 + (i % 3) * .05), M4(hp(Math.sin(an) * rr, -.34 - (i % 2) * .05, -Math.cos(an) * rr * .7 - .02))]) } }
    if (hs === 6) { head.push(shell(1.07, .56, -.4)); if (!hatOn) head.push(bang(.31, 1, 1.0)); for (const s of [-1, 1]) head.push([cap(.025, .05), hair, M4(hp(s * R * .98, -.02, .04), [0, 0, s * .1])]) }
    if (hs === 7) head.push(shell(1.08, .4, -.3), sides(1.1, .7), long(.36), [sph(.045, 12, 10), hair, M4(hp(0, .1, -R * 1.08))], [tor(.028, .01, TAU, 12), jo, M4(hp(0, .1, -R * 1.04), [0, 0, 0])], ...(hatOn ? [] : [bang(.36, 0, 1.05)]));
  }
  if (L.bd === 2) head.push([deform(sph(R * 1.03, 30, 14, Math.PI / 2 - 1.2, 2.4, Math.PI * .56, Math.PI * .4), fs), hair, M4(HC)]);
  // 모자
  const tilt = -.22;
  if (hat === 1) { head.push([lathe([[0, R * 1.18], [R * .5, R * 1.12], [R * .85, R * .9], [R * 1.08, R * .45], [R * 1.12, R * .2], [R * 1.12, R * .12]], 32), jo, M4(hp(0, 0, -.01), [tilt, 0, 0])], [tor(R * 1.12, .03, TAU, 36), '#fffaf0', M4(hp(0, .02, -.005), [Math.PI / 2 + tilt, 0, 0])], [sph(.05, 14, 12), '#fffaf0', M4(hp(0, R * 1.22, -.06))]); }
  if (hat === 2) head.push([lathe([[0, R * 1.05], [R * .7, R * 1.0], [R * .86, R * .75], [R * .9, R * .45], [R * .92, R * .35]], 28), '#f0cd7a', M4(hp(0, .02, -.02), [tilt, 0, 0])], [cyl(R * 2.0, R * 2.05, .012, 40), '#f5d88f', M4(hp(0, R * .38, -.035), [tilt, 0, 0])], [cyl(R * .93, R * .93, .035, 32), jo, M4(hp(0, R * .44, -.033), [tilt, 0, 0])]);
  if (hat === 3) { const cc = c1 === '#f4efe2' ? '#3f78e0' : c1; head.push([sph(R * 1.12, 30, 14, 0, TAU, 0, Math.PI * .48), cc, M4(hp(0, .0, -.01), [-.3, 0, 0])], [new T.CylinderGeometry(R * .95, R * .95, .012, 24, 1, false, -1.1, 2.2), shade(cc, .78), M4(hp(0, R * .4, R * .62), [.18, 0, 0], [1, 1, .85])], [sph(.018, 8, 6), '#ffffff', M4(hp(0, R * 1.12, -.07))]) }
  if (hat === 4) { head.push([tor(R * 1.02, .016, TAU, 40), '#5f9a45', M4(hp(0, R * .55, -.03), [Math.PI / 2 - .3, 0, 0])]); for (let i = 0; i < 11; i++) { const an = i / 11 * TAU, x = Math.cos(an) * R * 1.03, z = Math.sin(an) * R * 1.0 - .03, y = R * .55 + Math.sin(an) * R * .3, col = ['#ffffff', '#ffc2d6', '#ffd23f'][i % 3]; for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; head.push([sph(.016, 8, 6), col, M4(hp(x + Math.cos(b) * .016, y + .006, z + Math.sin(b) * .016))]) } head.push([sph(.011, 8, 6), '#e8a13a', M4(hp(x, y + .014, z))]) } }
  if (L.gl) { const sq = L.gl === 2, fr = '#2b2420'; for (const s of [-1, 1]) head.push([sq ? new T.TorusGeometry(.05, .006, 6, 4) : tor(.041, .006, TAU, 22), fr, M4(hp(s * .07, -.01, R * 1.07), [0, s * .2, sq ? Math.PI / 4 : 0], sq ? [1.05, .78, 1] : [1, 1, 1])], [box(.008, .008, .19), fr, M4(hp(s * .17, 0, .11), [0, s * .14, 0])]); head.push([tor(.021, .005, Math.PI, 10), fr, M4(hp(0, .008, R * 1.1))]) }
  a.head = a.part(head, [0, NECK_Y, 0]);
  // 얼굴 그림
  const ft = faceTex(L); a.ftex = ft;
  const fm = new T.MeshLambertMaterial({ map: ft, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const face = new T.Mesh(deform(new T.SphereGeometry(R * 1.006, 48, 32, Math.PI / 2 - FW / 2, FW, F0, FH), fs), fm); face.position.set(...HC); face.renderOrder = 2; a.head.add(face); a.faceM = fm;

  // 팔: 위팔과 아래팔, 손
  const sl = ou === 1 ? '#f7f4ec' : c1, cuff = ou === 0 || ou === 2 ? shade(c1, .88) : sl, ax = fem ? .19 : .215;
  const up = dress ? [[cap(.044, .2), skin, M4([0, -.13, 0])], [sph(.062, 14, 10), c1, M4([0, -.02, 0], [0, 0, 0], [1, 1.05, 1])]]
    : [[lathe([[0, 0], [.058, -.01], [.055, -.14], [.048, -.27], [0, -.28]], 18), sl], ...(robe ? [[lathe([[.06, -.05], [.07, -.2], [.082, -.3], [0, -.3]], 18), shade(c1, .95)]] : [])];
  const low = dress ? [[cap(.04, .17), skin, M4([0, -.12, 0])]] : [[lathe([[0, 0], [.048, -.01], [.044, -.13], [.04, -.2], [0, -.21]], 18), sl], [cyl(.045, .043, .035, 16), cuff, M4([0, -.2, 0])], ...(robe ? [[lathe([[.05, 0], [.07, -.12], [.085, -.2], [0, -.2]], 18), shade(c1, .95)]] : [])];
  const elbow = dress ? [[sph(.04, 12, 10), skin]] : [[sph(.046, 12, 10), sl]], hand = [[sph(.04, 14, 10), skin, M4([0, -.25, .005], [0, 0, 0], [.85, 1.15, .65])], [cap(.012, .035), skin, M4([0, -.23, .03], [-.5, 0, 0])]];
  a.aR = a.part(up, [-ax, 1.25, 0]); a.aL = a.part(up, [ax, 1.25, 0]);
  a.eR = a.part([...elbow, ...low, ...hand], [0, -.28, 0], a.aR); a.eL = a.part([...elbow, ...low, ...hand], [0, -.28, 0], a.aL);
  // 다리: 넓적다리와 정강이, 신발
  const legC = dress ? c2 : robe ? skin : c2, ly = HIP_Y, lx = fem ? .09 : .088, th = dress ? .058 : .068;
  const thigh = [[lathe([[0, .02], [th + .006, 0], [th, -.18], [th - .012, -.38], [0, -.4]], 18), legC]];
  const shin = [[lathe([[0, 0], [th - .012, -.01], [th - .018, -.16], [th - .03, -.34], [0, -.36]], 18), legC]];
  const foot = robe ? [[box(.085, .02, .2), '#7a5236', M4([0, -.385, .04])], [box(.09, .012, .02), '#5a3a1a', M4([0, -.36, .06])], [box(.07, .05, .06), skin, M4([0, -.35, .07])]]
    : [[sph(.058, 16, 12), shoe, M4([0, -.355, .05], [0, 0, 0], [.85, .62, 1.65])], [box(.1, .022, .2), shade(shoe, L.sh === 1 ? .82 : .6), M4([0, -.385, .045])], ...(L.sh === 1 ? [] : [[box(.05, .006, .05), '#ffffff', M4([0, -.322, .085], [-.4, 0, 0])]])];
  a.lR = a.part(thigh, [-lx, ly, 0]); a.lL = a.part(thigh, [lx, ly, 0]);
  const knee = [[sph(th - .008, 12, 10), legC]]; a.kR = a.part([...knee, ...shin, ...foot], [0, -.4, 0], a.lR); a.kL = a.part([...knee, ...shin, ...foot], [0, -.4, 0], a.lL);
  a.top = 1.8; a.seatY = .74; a.headY = NECK_Y;
}
