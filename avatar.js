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

// 고를 수 있는 것들. [필드, 개수]
export const FIELDS = [['g', 2], ['sk', 6], ['eb', 5], ['ey', 6], ['ec', 4], ['no', 4], ['mo', 6], ['bl', 2], ['fr', 2], ['bd', 3], ['hs', 8], ['hc', 6], ['ou', 6], ['c1', 12], ['c2', 8], ['sh', 4], ['gl', 3], ['ht', 5], ['sf', 2], ['bg', 2], ['lb', 2]];
export const NAMES = {
  g: ['남자', '여자'], eb: ['부드러운 눈썹', '일자 눈썹', '가는 눈썹', '순한 눈썹', '씩씩한 눈썹'],
  ey: ['동그란 눈', '반짝이는 눈', '아몬드 눈', '웃는 눈', '졸린 눈', '순한 눈'], ec: ['흑갈색', '갈색', '파란색', '초록색'],
  no: ['점 코', '동그란 코', '오똑한 코', '콧구멍 코'], mo: ['작은 미소', '활짝 웃음', '고양이 입', '차분한 입', '놀란 입', '이 보이는 웃음'],
  bd: ['없음', '거뭇한 수염', '짧은 수염'], hs: ['짧은 머리', '세운 머리', '단발', '긴 생머리', '포니테일', '똥머리', '곱슬머리', '양갈래'],
  ou: ['후드티', '셔츠와 조끼', '니트', '원피스', '목자 옷', '코트'], gl: ['없음', '동그란 안경', '네모 안경'],
  ht: ['없음', '털모자', '밀짚모자', '야구모자', '꽃관'], sk: ['피부 1', '피부 2', '피부 3', '피부 4', '피부 5', '피부 6']
};
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
export function enc(L) { return 'v2' + FIELDS.map(([f, n]) => B36[Math.max(0, Math.min(n - 1, L[f] | 0))]).join('') }
export function dec(s, seed = 0) {
  if (typeof s !== 'string' || !s.startsWith('v2')) return defLook(seed);
  const L = {}; FIELDS.forEach(([f, n], i) => { const v = B36.indexOf(s[2 + i]); L[f] = v >= 0 && v < n ? v : 0 }); return L;
}
// 이름에서 나온 숫자로 처음 모습을 고른다
export function defLook(seed = 0, g = -1) {
  let s = seed | 0; const r = n => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s % n };
  const G = g >= 0 ? g : r(2);
  return { g: G, sk: r(3) + (r(4) ? 0 : 2), eb: r(5), ey: r(6), ec: r(2), no: r(4), mo: [0, 1, 2, 3, 5][r(5)], bl: G ? 1 : r(2), fr: r(4) ? 0 : 1, bd: 0, hs: G ? [2, 3, 4, 5, 7][r(5)] : [0, 1, 6][r(3)], hc: r(3), ou: [0, 1, 2, 5][r(4)], c1: r(12), c2: r(5), sh: r(4), gl: r(5) ? 0 : 1 + r(2), ht: 0, sf: 1, bg: r(3) ? 0 : 1, lb: 0 };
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
  const cv = document.createElement('canvas'), s = 112; cv.width = cv.height = s; const c = cv.getContext('2d');
  c.fillStyle = SKIN[L.sk] || SKIN[0]; c.fillRect(0, 0, s, s);
  const box = { eb: [.36, 1.38, .3], ey: [.36, 1.58, .3], no: [0, 1.72, .26], mo: [0, 1.9, .3], bd: [0, 1.92, .6], whole: [0, 1.6, 1.1] }[part];
  const k = s / box[2]; c.setTransform(k, 0, 0, k, s / 2 - box[0] * k, s / 2 - box[1] * k);
  const S = CW / FW; c.scale(1 / S, 1 / S); c.translate(-CW / 2, F0 * S);
  const t = document.createElement('canvas'); t.width = CW; t.height = CH; drawFace(t.getContext('2d'), L); c.drawImage(t, 0, 0);
  return cv.toDataURL();
}

/* ---------- 몸 만들기 ---------- */
// H: world.js의 도형 도우미 {merge, sph, box, cyl, cap, tor, M4, MAT}
export function buildPerson(a, L, H) {
  const { sph, box, cyl, cap, tor, M4 } = H, fem = L.g === 1, skin = SKIN[L.sk] || SKIN[0], hair = HAIRC[L.hc] || HAIRC[0];
  const c1 = TOPC[L.c1] ?? TOPC[0], c2 = BOTC[L.c2] ?? BOTC[0], shoe = SHOEC[L.sh] ?? SHOEC[0], jo = a.joColor || JOC[a.jo] || '#f4efe2', ou = L.ou | 0;
  const V = (p) => p.map(q => new T.Vector2(...q)), dark = v => .82 + .18 * Math.min(1, Math.max(0, (v.y - .34) / .36));
  const torso = fem ? [[0, .33], [.18, .33], [.235, .36], [.24, .44], [.2, .56], [.19, .66], [.14, .78], [.08, .83], [0, .84]] : [[0, .33], [.19, .33], [.245, .36], [.255, .44], [.235, .58], [.2, .7], [.14, .79], [.08, .83], [0, .84]];
  const shirt = ou === 1 ? '#f7f4ec' : c1, body = [[new T.LatheGeometry(V(torso), 28), shirt, null, dark]];
  const skirt = (top, bot, y0, y1, col) => { const g = new T.CylinderGeometry(top, bot, y0 - y1, 28, 1, true); body.push([g, col, M4([0, (y0 + y1) / 2, 0])], [tor(bot, .022, TAU, 28), shade(col, .85), M4([0, y1, 0], [Math.PI / 2, 0, 0])]) };
  if (ou === 0) body.push([tor(.245, .03), c1, M4([0, .36, 0], [Math.PI / 2, 0, 0])], [tor(.13, .07, TAU, 20), shade(c1, .9), M4([0, .8, -.07], [1.25, 0, 0], [1.1, 1, 1])], [box(.27, .12, .03), shade(c1, .92), M4([0, .47, .238], [-.12, 0, 0])], [cyl(.008, .008, .12, 6), '#ffffff', M4([.05, .7, .2], [.2, 0, 0])], [cyl(.008, .008, .12, 6), '#ffffff', M4([-.05, .7, .2], [.2, 0, 0])]);
  if (ou === 1) { body.push([new T.LatheGeometry(V([[.205, .37], [.262, .39], [.262, .45], [.24, .58], [.205, .7], [.15, .78]]), 28, .42, TAU - .84), c1, null, dark], [tor(.245, .028), c2, M4([0, .37, 0], [Math.PI / 2, 0, 0])]); for (const s of [-1, 1]) body.push([box(.08, .05, .02), '#ffffff', M4([s * .045, .8, .085], [.5, s * .5, s * .3])]); for (const y of [.5, .58, .66]) body.push([sph(.014, 8, 6), shade(c1, .6), M4([.072, y, .232])]) }
  if (ou === 2) { body.push([tor(.248, .04), shade(c1, .88), M4([0, .37, 0], [Math.PI / 2, 0, 0])], [cyl(.1, .115, .09, 18), shade(c1, .92), M4([0, .82, 0])], [tor(.104, .03, TAU, 20), shade(c1, .88), M4([0, .86, 0], [Math.PI / 2, 0, 0])]); for (const x of [-.07, .07]) body.push([cyl(.016, .016, .38, 8), shade(c1, 1.12), M4([x, .58, .222], [-.07, 0, 0])]) }
  if (ou === 3) { skirt(.2, .33, .4, .14, c1); body.push([sph(.05, 12, 8), '#ffffff', M4([.05, .8, .09], [0, 0, 0], [1.2, .5, .7])], [sph(.05, 12, 8), '#ffffff', M4([-.05, .8, .09], [0, 0, 0], [1.2, .5, .7])], [tor(.205, .022), shade(c1, .75), M4([0, .5, 0], [Math.PI / 2, 0, 0])], [sph(.035, 10, 8), shade(c1, .75), M4([0, .5, .21], [0, 0, 0], [1.6, 1, .7])]) }
  if (ou === 4) { skirt(.22, .34, .4, .06, c1); body.push([tor(.235, .035), jo, M4([0, .5, 0], [Math.PI / 2, 0, 0])], [cap(.03, .16), jo, M4([.1, .38, .2], [.1, 0, .15])], [sph(.27, 24, 12, 0, TAU, 0, Math.PI * .32), shade(c1, .86), M4([0, .66, -.01], [0, 0, 0], [1, 1, 1])]) }
  if (ou === 5) { skirt(.25, .3, .42, .17, c1); body.push([tor(.24, .03), shade(c1, .7), M4([0, .5, 0], [Math.PI / 2, 0, 0])], [box(.06, .05, .02), '#c9a24a', M4([0, .5, .245])]); for (const s of [-1, 1]) body.push([box(.08, .2, .02), shade(c1, .85), M4([s * .06, .72, .19], [-.25, s * .3, s * .25])]); for (const y of [.62, .38, .28]) body.push([sph(.016, 8, 6), '#2b2420', M4([.06, y, y > .45 ? .228 : .27])]) }
  if (L.sf && ou !== 2 && ou !== 0) body.push([tor(.125, .05), jo, M4([0, .82, .005], [Math.PI / 2, 0, 0], [1.08, 1.05, 1.1])], [cap(.042, .13), jo, M4([.09, .7, .185], [.25, 0, .18])], [cyl(.047, .047, .03), '#ffffff', M4([.103, .625, .205], [.25, 0, .18])]);
  else if (L.sf) body.push([sph(.04, 12, 10), jo, M4([-.12, .7, .215])]);
  if (L.bg) body.push([sph(.17, 16, 12), '#a8673a', M4([0, .58, -.235], [0, 0, 0], [1, 1.08, .62])], [box(.2, .1, .05), '#8a5230', M4([0, .52, -.33])], [cyl(.06, .06, .34, 16), '#f3e3c2', M4([0, .78, -.24], [0, 0, Math.PI / 2])], [cyl(.063, .063, .035, 16), '#c9563f', M4([.09, .78, -.24], [0, 0, Math.PI / 2])], [cyl(.063, .063, .035, 16), '#c9563f', M4([-.09, .78, -.24], [0, 0, Math.PI / 2])], [tor(.2, .018, Math.PI), '#8a5230', M4([.13, .62, -.05], [0, Math.PI / 2, 0])], [tor(.2, .018, Math.PI), '#8a5230', M4([-.13, .62, -.05], [0, Math.PI / 2, 0])]);
  a.body = a.part(body, [0, 0, 0]);

  // 머리
  const hs = L.hs | 0, hat = L.ht | 0, head = [[sph(.285, 32, 22), skin, M4([0, 0, 0], [0, 0, 0], [1.03, .95, .97])], [sph(.05), skin, M4([.292, -.02, 0])], [sph(.05), skin, M4([-.292, -.02, 0])]];
  const HS = [1.04, 1, 1.02], shell = (r, th, tilt = -.52) => [sph(r, 30, 18, 0, TAU, 0, Math.PI * th), hair, M4([0, .012, -.03], [tilt, 0, 0], HS)];
  const sides = (r, th, open = .78) => [sph(r, 30, 20, Math.PI / 2 + open, TAU - 2 * open, 0, Math.PI * th), hair, M4([0, .012, 0], [0, 0, 0], HS)];
  const bangs = (side) => { const p = []; for (let i = -3; i <= 3; i++) { const an = i * .19 + (side ? .12 : 0), r = .3; p.push([cap(.045, .11), hair, M4([Math.sin(an) * r, .14 - Math.abs(i) * .012, Math.cos(an) * r * .97 - .02], [-.95 + Math.abs(i) * .05, an * .6, -an * .5 + (side ? -.35 : 0)])]) } return p };
  const hatOn = hat === 1 || hat === 3;
  if (hs === 0) { head.push(shell(.302, .6)); if (!hatOn) head.push([sph(.1, 14, 10), hair, M4([-.12, .175, .2], [.5, .2, .5], [1.5, .62, .7])], [sph(.1, 14, 10), hair, M4([.1, .185, .205], [.5, -.2, -.4], [1.6, .6, .7])]) }
  if (hs === 1) { head.push(shell(.298, .56)); if (!hatOn) for (let i = 0; i < 7; i++) { const an = (i - 3) * .32; head.push([new T.ConeGeometry(.07, .2, 8), hair, M4([Math.sin(an) * .17, .27 - Math.abs(i - 3) * .02, Math.cos(an) * .12 + .02], [-.55, 0, -an * .6])]) } }
  if (hs === 2) head.push(shell(.305, .42, -.3), sides(.312, .7), ...(hatOn ? [] : bangs(0)));
  if (hs === 3) head.push(shell(.305, .42, -.3), sides(.312, .74), [cap(.21, .42), hair, M4([0, -.36, -.17], [.12, 0, 0], [1.25, 1, .45])], ...(hatOn ? [] : bangs(1)));
  if (hs === 4) head.push(shell(.302, .62, -.42), [tor(.045, .02, TAU, 12), jo, M4([0, .14, -.29], [.7, 0, 0])], [cap(.075, .3), hair, M4([0, -.08, -.38], [.4, 0, 0])], [sph(.09, 12, 10), hair, M4([0, .1, -.32])], ...(hatOn ? [] : bangs(1)));
  if (hs === 5) head.push(shell(.302, .62, -.42), ...(hat ? [] : [[sph(.12, 16, 12), hair, M4([0, .28, -.15])], [tor(.075, .022, TAU, 16), jo, M4([0, .22, -.13], [1.2, 0, 0])]]), ...(hatOn ? [] : bangs(0)));
  if (hs === 6) { head.push(shell(.29, .58)); for (let i = 0; i < 46; i++) { const y = 1 - 1.25 * (i + .5) / 46, q = Math.sqrt(Math.max(0, 1 - y * y)), an = i * 2.39996, x = Math.cos(an) * q, z = Math.sin(an) * q; if (z > .55 && y < .45) continue; if (hatOn && y > .3) continue; head.push([sph(.075 + (i % 3) * .01, 10, 8), shade(hair, .92 + (i % 4) * .04), M4([x * .3, y * .29 + .02, z * .3 - .02])]) } }
  if (hs === 7) head.push(shell(.302, .58, -.42), ...[-1, 1].flatMap(s => [[sph(.085, 12, 10), hair, M4([s * .27, .1, -.12])], [cap(.07, .24), hair, M4([s * .32, -.12, -.12], [0, 0, s * .25])], [tor(.04, .018, TAU, 12), jo, M4([s * .28, .06, -.12], [0, 0, Math.PI / 2 + s * .2])]]), ...(hatOn ? [] : bangs(0)));
  if (L.bd === 2) head.push([sph(.2, 20, 12, Math.PI / 2 + .1 - 1.25, 2.5, Math.PI * .52, Math.PI * .4), hair, M4([0, -.06, .03], [0, 0, 0], [1.3, 1.1, 1.25])]);
  if (hat === 1) head.push([sph(.318, 28, 16, 0, TAU, 0, Math.PI * .46), jo, M4([0, .045, -.035], [-.3, 0, 0])], [tor(.307, .042, TAU, 32), '#fffaf0', M4([0, .082, -.048], [Math.PI / 2 - .3, 0, 0])], [sph(.085, 14, 12), '#fffaf0', M4([0, .385, -.13])]);
  if (hat === 2) head.push([sph(.235, 24, 14, 0, TAU, 0, Math.PI * .5), '#f0cd7a', M4([0, .125, -.04], [-.22, 0, 0], [1, .9, 1])], [cyl(.47, .49, .022, 32), '#f5d88f', M4([0, .135, -.04], [-.22, 0, 0])], [cyl(.242, .242, .06, 24), jo, M4([0, .165, -.047], [-.22, 0, 0])]);
  if (hat === 3) head.push([sph(.312, 28, 14, 0, TAU, 0, Math.PI * .45), c1 === '#f4efe2' ? '#3f78e0' : c1, M4([0, .05, -.03], [-.32, 0, 0])], [cyl(.18, .18, .02, 20, 1), shade(c1 === '#f4efe2' ? '#3f78e0' : c1, .8), M4([0, .2, .27], [.25, 0, 0], [1, 1, .9])], [sph(.025, 8, 6), '#ffffff', M4([0, .35, -.08])]);
  if (hat === 4) { head.push([tor(.27, .028, TAU, 36), '#5f9a45', M4([0, .17, -.02], [Math.PI / 2 - .3, 0, 0])]); for (let i = 0; i < 9; i++) { const an = i / 9 * TAU, col = ['#ffffff', '#ffc2d6', '#ffd23f'][i % 3]; head.push([sph(.045, 10, 8), col, M4([Math.cos(an) * .27, .17 + Math.sin(an) * .08 + .01, Math.sin(an) * .25 - .02], [0, 0, 0], [1, .6, 1])], [sph(.018, 8, 6), '#e8a13a', M4([Math.cos(an) * .27, .2 + Math.sin(an) * .08, Math.sin(an) * .25 - .02])]) } }
  if (L.gl) { const sq = L.gl === 2, fr = '#2b2420'; for (const s of [-1, 1]) head.push([sq ? new T.TorusGeometry(.083, .009, 6, 4) : tor(.068, .009, TAU, 22), fr, M4([s * .1, -.01, .292], [0, s * .18, sq ? Math.PI / 4 : 0], sq ? [1.05, .78, 1] : [1, 1, 1])], [box(.012, .012, .26), fr, M4([s * .245, 0, .16], [0, s * .12, 0])]); head.push([tor(.03, .007, Math.PI, 10), fr, M4([0, .012, .3])]) }
  a.head = a.part(head, [0, 1.08, 0]);
  // 얼굴 그림
  const ft = faceTex(L); a.ftex = ft;
  const fm = new T.MeshLambertMaterial({ map: ft, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const face = new T.Mesh(new T.SphereGeometry(.2875, 40, 28, Math.PI / 2 - FW / 2, FW, F0, FH), fm); face.scale.set(1.03, .95, .97); face.renderOrder = 2; a.head.add(face); a.faceM = fm;

  // 팔과 다리
  const sl = ou === 1 ? '#f7f4ec' : c1, short = ou === 3, robe = ou === 4;
  const arm = short ? [[cap(.06, .17), skin, M4([0, -.11, 0])], [cyl(.078, .072, .09, 14), c1, M4([0, -.02, 0])], [sph(.058, 14, 10), skin, M4([0, -.27, 0])]]
    : [[cap(.066, .17), sl, M4([0, -.11, 0])], robe ? [cyl(.07, .1, .09, 14), shade(c1, .95), M4([0, -.2, 0])] : [cyl(.073, .073, .04), ou === 0 || ou === 2 ? shade(c1, .88) : sl, M4([0, -.215, 0])], [sph(.058, 14, 10), skin, M4([0, -.27, 0])]];
  a.aR = a.part(arm, [-.2, .73, 0]); a.aL = a.part(arm, [.2, .73, 0]);
  const legC = short || robe ? (short ? c2 : skin) : c2, sole = shade(shoe, .7);
  const leg = [[cap(.08, .12), legC, M4([0, -.11, 0])], [sph(.095, 16, 12), robe ? '#a0784a' : shoe, M4([0, -.265, .035], [0, 0, 0], [.92, .7, 1.35])], [box(.16, .03, .25), robe ? '#6b4a2a' : sole, M4([0, -.322, .035])]];
  a.lR = a.part(leg, [-.105, .37, 0]); a.lL = a.part(leg, [.105, .37, 0]); a.top = 1.62; a.seatY = .33;
}
