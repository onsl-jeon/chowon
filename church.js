// 초원교회 안: 실제 건물 사진과 영상을 보고 지은 1층과 2층.
// 1층은 CX에, 2층은 CX+OFF에 나란히 짓고 계단 층계참에서 자리를 옮겨 이어 붙인다.
// 1층: 정문 → 넓은 거실 → 로비(성탄 나무, 아일랜드 식탁) → 옆문 로비(엘리베이터, 계단, 교역자실)
// 2층: 계단 → 2층 로비(라운지, 엘리베이터, Ark 회의실) → 복도(신발장, 벤치) → 기도실, Tube 2·3·4, 예배실, 사랑홀

export function buildChurch(K) {
  const { T, M4, merge, box, cyl, sph, lathe2, canvasTex, SKIN, scene, CX } = K, TAU = Math.PI * 2, PI = Math.PI;
  const OFF = 70, H1 = 3.5, F2 = 4.4, H2 = 3.3, TOP = F2 + H2;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- 재질 ---------- */
  const rep = (w, h, f, S = 2.4, fit = 0) => { const t = canvasTex(w, h, f); t.wrapS = t.wrapT = T.RepeatWrapping; t.userData = { S, fit }; return t };
  const lam = (map, o = {}) => { const m = new T.MeshLambertMaterial({ map, ...o }); m.userData = map?.userData || {}; return m };
  const bas = (map, o = {}) => { const m = new T.MeshBasicMaterial({ map, ...o }); m.userData = map?.userData || {}; return m };
  const veins = (c, x0, y0, w, h, n, col, lw = 1.5) => { c.strokeStyle = col; c.lineWidth = lw; for (let v = 0; v < n; v++) { c.beginPath(); let x = x0 + rnd() * w, y = y0 + rnd() * h * .2; c.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (rnd() - .5) * w * .35; y += h * .17; c.lineTo(x, y) } c.stroke() } };
  // 회색 돌무늬 타일(1층 거실) 80cm
  const stoneT = rep(1024, 1024, (c, w) => { const n = 3, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = ['#8c908c', '#959994', '#878b87', '#90948f'][(i * 2 + j * 3) % 4]; c.fillRect(i * s, j * s, s, s); veins(c, i * s, j * s, s, s, 4, '#ffffff22', 2); veins(c, i * s, j * s, s, s, 3, '#5e625e44', 2.5) } c.fillStyle = '#6c706c'; for (let i = 0; i <= n; i++) { c.fillRect(i * s - 1, 0, 2, w); c.fillRect(0, i * s - 1, w, 2) } });
  // 분홍빛 화강석(로비 통로) 60cm
  const graniteT = rep(1024, 1024, (c, w) => { c.fillStyle = '#b9aea4'; c.fillRect(0, 0, w, w); for (let k = 0; k < 26000; k++) { c.fillStyle = ['#8e8681', '#d8cdc4', '#a39890', '#c7a79a', '#6f6a68', '#ece4dc'][k % 6]; c.fillRect(rnd() * w, rnd() * w, 2 + rnd() * 2, 2 + rnd() * 2) } c.fillStyle = '#ffffff30'; for (let i = 0; i < 4; i++) c.fillRect(i * w / 4 + 6, 6, w / 4 - 30, 10); c.fillStyle = '#7d746e'; for (let i = 0; i <= 4; i++) { c.fillRect(i * w / 4 - 1, 0, 2, w); c.fillRect(0, i * w / 4 - 1, w, 2) } });
  // 밝은 베이지 큰 타일(로비 식탁 자리, 2층 로비) 120cm
  const beigeT = rep(512, 512, (c, w) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = ['#e9e3d9', '#e4ddd2'][(i + j) % 2]; c.fillRect(i * w / 2, j * w / 2, w / 2, w / 2); veins(c, i * w / 2, j * w / 2, w / 2, w / 2, 2, '#c9bfb21c', 3) } c.fillStyle = '#cfc6ba'; for (let i = 0; i <= 2; i++) { c.fillRect(i * w / 2 - 1, 0, 2, w); c.fillRect(0, i * w / 2 - 1, w, 2) } });
  // 베이지 대리석 벽(로비)
  const marbleT = rep(1024, 512, (c, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = ['#efe7da', '#ebe2d3', '#f3ece1'][(i * 2 + j) % 3]; c.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); veins(c, i * w / 2, j * h / 2, w / 2, h / 2, 3, '#c7a98066', 1.5); for (let k = 0; k < 400; k++) { c.fillStyle = '#d2c2a826'; c.fillRect(i * w / 2 + rnd() * w / 2, j * h / 2 + rnd() * h / 2, 3, 3) } } c.fillStyle = '#cbbda7'; for (let i = 0; i <= 2; i++) { c.fillRect(i * w / 2 - 1, 0, 2, h); c.fillRect(0, i * h / 2 - 1, w, 2) } c.fillStyle = '#ffffff40'; c.fillRect(0, 8, w, 6) }, 2.4);
  // 밝은 나무 마루(2층 복도와 방)
  const woodT = rep(512, 512, (c, w) => { const n = 8; c.fillStyle = '#b8966f'; c.fillRect(0, 0, w, w); for (let j = 0; j < n; j++) { let x = -rnd() * 200, k = j; while (x < w) { const l = 140 + rnd() * 180; c.fillStyle = ['#cfae86', '#c6a47c', '#d6b791', '#c0a07a'][k++ % 4]; c.fillRect(x, j * w / n, l - 2, w / n - 2); c.fillStyle = '#ffffff14'; for (let k = 0; k < 4; k++) c.fillRect(x + rnd() * l, j * w / n + rnd() * w / n, 30 + rnd() * 50, 1); x += l } } }, 2.4);
  // 2층 복도 흰 몰딩 벽: 가운데 띠 몰딩과 위아래 액자 몰딩, 벽 높이에 맞춰 늘린다
  const wainT = rep(512, 704, (c, w, h) => { c.fillStyle = '#f4f0e8'; c.fillRect(0, 0, w, h); const mold = (x, y, ww, hh) => { c.strokeStyle = '#fffdf8'; c.lineWidth = 7; c.strokeRect(x, y, ww, hh); c.strokeStyle = '#d9d2c4'; c.lineWidth = 2; c.strokeRect(x + 4, y + 4, ww, hh) }; const rail = h * (1 - .92 / H2); c.fillStyle = '#fffdf8'; c.fillRect(0, rail - 6, w, 10); c.fillStyle = '#d6cfc1'; c.fillRect(0, rail + 4, w, 3); mold(26, 40, w - 52, rail - 90); mold(26, rail + 34, w - 52, h - rail - 74); c.fillStyle = '#e8e1d4'; c.fillRect(0, h - 16, w, 16) }, 1.6, 1);
  const plasterT = rep(512, 512, (c, w) => { c.fillStyle = '#e9e0d1'; c.fillRect(0, 0, w, w); for (let k = 0; k < 5000; k++) { c.fillStyle = rnd() < .5 ? '#ddd2c108' : '#f6efe31c'; c.fillRect(rnd() * w, rnd() * w, 6, 6) } }, 3);
  const concT = rep(512, 512, (c, w) => { c.fillStyle = '#a6a7a6'; c.fillRect(0, 0, w, w); for (let k = 0; k < 9000; k++) { c.fillStyle = ['#9a9b9a18', '#c1c2c022', '#8b8c8b14'][k % 3]; const r = 3 + rnd() * 14; c.fillRect(rnd() * w, rnd() * w, r, r) } }, 3);
  const carpetT = rep(256, 256, (c, w) => { c.fillStyle = '#8f908f'; c.fillRect(0, 0, w, w); for (let k = 0; k < 6000; k++) { c.fillStyle = rnd() < .5 ? '#82838222' : '#a5a6a522'; c.fillRect(rnd() * w, rnd() * w, 2, 2) } c.fillStyle = '#7b7c7b'; c.fillRect(0, 0, w, 2); c.fillRect(0, 0, 2, w) }, .6);
  const M = { stone: lam(stoneT), granite: lam(graniteT), beige: lam(beigeT), marble: lam(marbleT), wood: lam(woodT), wain: lam(wainT), plaster: lam(plasterT), conc: lam(concT), carpet: lam(carpetT), gray: lam(null, { color: '#85827e' }) };
  M.white = lam(null, { color: '#f3f0ea' }); M.ceil = lam(null, { color: '#f6f4ef', emissive: '#4f4a43', emissiveIntensity: .5 }); M.ceilB = lam(null, { color: '#1c1c1f' }); M.stair = lam(null, { color: '#cbd2d8' });
  // 창: 바깥 풍경. 블라인드 창, 큰 통유리 창(공원), 1층 별 창(주차장)
  const sky = (c, w, h, g0 = '#cfe2ec', g1 = '#eef3f0') => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, g0); gr.addColorStop(1, g1); c.fillStyle = gr; c.fillRect(0, 0, w, h) };
  const trees = (c, w, h, base, n, col) => { for (let k = 0; k < n; k++) { const x = rnd() * w, r = h * (.12 + rnd() * .14); c.fillStyle = col[k % col.length]; c.beginPath(); c.arc(x, base - r * .6, r, 0, TAU); c.fill(); c.fillStyle = '#5b4a3e'; c.fillRect(x - 2, base - r * .4, 4, r * .8) } };
  const parkT = rep(1024, 512, (c, w, h) => { sky(c, w, h, '#c4d8e4', '#e9efe9'); c.fillStyle = '#e8ece8'; c.fillRect(0, h * .2, w * .3, h * .45); c.fillStyle = '#d2d8d8'; for (let i = 0; i < 6; i++) c.fillRect(w * .02 + i * 46, h * .26, 30, 18); trees(c, w, h, h * .8, 22, ['#6f7d5e', '#7f8a66', '#596d4e', '#8b8f6e']); c.fillStyle = '#8b8a7c'; c.fillRect(0, h * .78, w, h * .22); c.fillStyle = '#5d4b40'; for (let x = 0; x < w; x += 90) c.fillRect(x, h * .7, 8, h * .12); c.fillRect(0, h * .72, w, 6); c.fillRect(0, h * .78, w, 5) }, 4, 1);
  const blindT = rep(512, 512, (c, w, h) => { sky(c, w, h, '#bcd3e0', '#e9eee9'); trees(c, w, h, h * .9, 10, ['#6e7d60', '#7d8868', '#5e7050']); c.fillStyle = '#d7dfe1'; c.fillRect(0, h * .45, w * .35, h * .3); for (let y = 0; y < h * .62; y += 34) { c.fillStyle = '#f7f7f4ee'; c.fillRect(0, y, w, 17); c.fillStyle = '#f2f2ee66'; c.fillRect(0, y + 17, w, 17) } c.fillStyle = '#3b3c3e'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); c.fillRect(0, h * .63, w, 6); c.fillRect(0, 0, 8, h); c.fillRect(w - 8, 0, 8, h) }, 2, 1);
  const starWinT = rep(512, 512, (c, w, h) => { sky(c, w, h, '#d8e2e6', '#a9aaa6'); c.fillStyle = '#7d7f80'; c.fillRect(0, h * .62, w, h * .38); c.fillStyle = '#ece9e4'; for (let x = 20; x < w; x += 130) c.fillRect(x, h * .5, 70, h * .14); c.fillStyle = '#ffffff55'; c.fillRect(0, h * .55, w, 6); c.fillStyle = '#2b2c2e'; c.fillRect(0, 0, w, 10); c.fillRect(0, h * .4, w, 16); c.fillRect(0, h - 10, w, 10); c.fillRect(0, 0, 10, h); c.fillRect(w - 10, 0, 10, h); c.fillRect(w / 2 - 6, h * .4, 12, h * .6) }, 1.25, 1);
  const parkM = bas(parkT), blindM = bas(blindT);
  const tint = lam(null, { color: '#2f3c45', emissive: '#1d272e', emissiveIntensity: .6 }), clear = new T.MeshLambertMaterial({ color: '#d9ecf2', transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide });
  const frontM = new T.MeshLambertMaterial({ vertexColors: true }), glowM = new T.MeshBasicMaterial({ vertexColors: true }), paperM = new T.MeshLambertMaterial({ color: '#fbf6ec', emissive: '#ffcf8a', emissiveIntensity: .75 });

  /* ---------- 한 층을 담는 그릇 ---------- */
  const reg = (ox, base, H) => { const g = new T.Group; g.position.set(ox, 0, 0); g.visible = false; scene.add(g); return { ox, base, H, g, P: [], F: [], D: [], DM: [], GL: [], PP: [], TX: new Map, walls: [], segs: [], sol: [], seats: [] } };
  const R1 = reg(CX, 0, H1), R2 = reg(CX + OFF, F2, H2);
  const at = (x, y, z, ry = 0, s = 1) => M4([x, y, z], [0, ry, 0], s);
  // 가구는 자기 자리(0,0)에서 만들고 at()으로 옮긴다
  const put = (R, parts, m, bag = 'P') => { for (const [g, col, l, sh] of parts) R[bag].push([g, col, l ? m.clone().multiply(l) : m, sh]) };
  const tx = (R, mat, geo, m) => { if (!R.TX.has(mat)) R.TX.set(mat, []); R.TX.get(mat).push([geo, m]) };
  const uvPlane = (w, h, u0, v0, S, fitH) => { const g = new T.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, (u0 + u * w) / S, fitH ? (v0 + v * h) / fitH : (v0 + v * h) / S) } return g };
  function mergeUV(list) { const P = [], N = [], U = [], v = new T.Vector3, n3 = new T.Matrix3; for (const [g0, m] of list) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; n3.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0) } } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g }
  const flat = (R, x1, z1, x2, z2, mat, y) => { const w = x2 - x1, d = z2 - z1, S = mat.userData.S || 2.4; tx(R, mat, uvPlane(w, d, x1, -z2, S), M4([(x1 + x2) / 2, y, (z1 + z2) / 2], [-PI / 2, 0, 0])) };
  const roof = (R, x1, z1, x2, z2, y, mat = M.ceil) => tx(R, mat, new T.PlaneGeometry(x2 - x1, z2 - z1), M4([(x1 + x2) / 2, y, (z1 + z2) / 2], [PI / 2, 0, 0]));
  // 벽: (x1,z1)→(x2,z2). gaps: [시작, 끝, 윗선, 아랫선, 지나갈 수 있음]. A면은 진행 방향의 오른쪽(가로벽이면 +z 쪽)
  function wall(R, x1, z1, x2, z2, o = {}) {
    const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, y0 = o.y0 ?? R.base, h = o.h ?? R.H, t = o.t ?? .16, col = o.col ?? '#f3f0ea';
    const grp = new T.Group; grp.position.set(x1, 0, z1); grp.rotation.y = Math.atan2(-dz, dx); R.g.add(grp);
    const gaps = (o.gaps || []).map(([s, e, top = 2.3, sill = 0, pass = sill === 0]) => ({ s, e, top, sill, pass })).sort((a, b) => a.s - b.s), pcs = []; let u = 0;
    for (const q of gaps) { if (q.s > u) pcs.push([u, q.s, 0, h]); if (q.sill > 0) pcs.push([q.s, q.e, 0, q.sill]); if (q.top < h) pcs.push([q.s, q.e, q.top, h]); u = q.e } if (u < L) pcs.push([u, L, 0, h]);
    const P = [], F = new Map; for (const [a, b, ya, yb] of pcs) { P.push([box(b - a, yb - ya, t), col, M4([(a + b) / 2, y0 + (ya + yb) / 2, 0])]); if (ya === 0 && o.base !== null) P.push([box(b - a, .09, t + .03), o.base || '#c8b89f', M4([(a + b) / 2, y0 + .045, 0])]); for (const [s, mat] of [[1, o.A], [-1, o.B]]) if (mat) { const S = mat.userData.S || 2.4, fit = mat.userData.fit ? h : 0; if (!F.has(mat)) F.set(mat, []); F.get(mat).push([uvPlane(b - a, yb - ya, s > 0 ? a : L - b, ya + (fit ? 0 : y0), S, fit), M4([(a + b) / 2, y0 + (ya + yb) / 2, s * (t / 2 + .004)], [0, s > 0 ? 0 : PI, 0])]) } }
    const body = new T.Mesh(merge(P), frontM); body.receiveShadow = true; grp.add(body); for (const [mat, l] of F) { const m = new T.Mesh(mergeUV(l), mat); m.receiveShadow = true; grp.add(m) }
    if (o.coll !== false) { let s0 = 0; const seg = (a, b) => b - a > .01 && R.segs.push([R.ox + x1 + ux * a, z1 + uz * a, R.ox + x1 + ux * b, z1 + uz * b]); for (const q of gaps) if (q.pass) { seg(s0, q.s); s0 = q.e } seg(s0, L) }
    R.walls.push({ a: [x1, z1], b: [x2, z2], o: grp, y0, h }); return grp;
  }
  const block = (R, x1, z1, x2, z2) => R.segs.push([R.ox + x1, z1, R.ox + x2, z2]);
  const solid = (R, x, z, r) => R.sol.push([R.ox + x, z, r]);
  const seat = (R, x, y, z, a, w, floor) => R.seats.push({ x: R.ox + x, y, z, a, w, ...(floor ? { floor: 1 } : {}) });
  // 창 유리 그림: 벽 위치와 같은 선에서 안쪽으로 조금 띄운다. n은 안쪽 방향
  const pane = (R, mat, cx, cz, w, y, h, ry, push = .1) => { const S = mat.userData.S || 2; tx(R, mat, uvPlane(w, h, 0, 0, S, mat.userData.fit ? h : 0), M4([cx + Math.sin(ry) * push, y + h / 2, cz + Math.cos(ry) * push], [0, ry, 0])) };
  const sign = (R, text, sub, x, y, z, ry, w = .7, hgt = .24, bg = '#2c2826', fg = '#f4efe6') => { let m; const tex = canvasTex(512, Math.round(512 * hgt / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.font = `600 ${Math.round(H * (sub ? .46 : .6))}px "IBM Plex Sans KR",sans-serif`; c.fillText(text, W / 2, H * (sub ? .52 : .7)); if (sub) { c.font = `400 ${Math.round(H * .2)}px "IBM Plex Sans KR",sans-serif`; c.fillText(sub, W / 2, H * .84) } }); m = new T.Mesh(new T.PlaneGeometry(w, hgt), new T.MeshLambertMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .25 })); m.position.set(x, y, z); m.rotation.y = ry; R.g.add(m); R.DM.push(m); return m };
  const picture = (R, draw, x, y, z, ry, w, h, frame = '#b08a5c') => { put(R, [[box(w + .08, h + .08, .04), frame]], at(x - Math.sin(ry) * .02, y, z - Math.cos(ry) * .02, ry), 'D'); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: canvasTex(256, Math.round(256 * h / w), draw) })); m.position.set(x + Math.sin(ry) * .002, y, z + Math.cos(ry) * .002); m.rotation.y = ry; R.g.add(m); R.DM.push(m) };

  /* ---------- 가구 (앉는 쪽이 +z) ---------- */
  const legs4 = (w, d, h, col, r = .018) => [-1, 1].flatMap(a => [-1, 1].map(b => [cyl(r, r, h, 6), col, M4([a * w / 2, h / 2, b * d / 2])]));
  const CH = {
    taupe: () => [[box(.5, .09, .48), '#a08d7a', M4([0, .45, .02])], [box(.5, .44, .07), '#9a8774', M4([0, .72, -.22], [-.08, 0, 0])], [box(.07, .24, .44), '#9a8774', M4([.26, .6, 0])], [box(.07, .24, .44), '#9a8774', M4([-.26, .6, 0])], ...legs4(.42, .4, .42, '#8d7b69', .025)],
    orange: () => [[cyl(.23, .22, .06, 16), '#c56a3c', M4([0, .47, 0])], [sph(.25, 14, 8, 0, PI, 0, PI / 2), '#c56a3c', M4([0, .5, -.02], [0, PI, 0], [1, 1.25, .62])], ...legs4(.3, .3, .46, '#2b2420', .014)],
    white: () => [[box(.44, .05, .42), '#ebe8e1', M4([0, .46, .02])], [cyl(.19, .19, .025, 14), '#2e2f33', M4([0, .5, .03])], [box(.42, .3, .04), '#ebe8e1', M4([0, .8, -.2], [-.1, 0, 0])], ...legs4(.38, .38, .46, '#d6d2ca', .012)],
    rope: () => [[box(.46, .05, .44), '#8b877d', M4([0, .46, 0])], ...[0, 1, 2, 3].map(k => [box(.46, .03, .03), '#7b776e', M4([0, .58 + k * .09, -.21])]), ...legs4(.4, .4, .46, '#3d3a36', .015)],
    gray: () => [[box(.46, .07, .44), '#8d9093', M4([0, .46, 0])], [box(.44, .36, .06), '#8d9093', M4([0, .76, -.22], [-.1, 0, 0])], [box(.03, .5, .03), '#3a3a3a', M4([.22, .25, .18], [.25, 0, 0])], [box(.03, .5, .03), '#3a3a3a', M4([-.22, .25, .18], [.25, 0, 0])], [box(.03, .78, .03), '#3a3a3a', M4([.22, .39, -.2], [-.2, 0, 0])], [box(.03, .78, .03), '#3a3a3a', M4([-.22, .39, -.2], [-.2, 0, 0])]],
    shell: () => [[box(.46, .06, .44), '#f1efea', M4([0, .46, 0])], [sph(.26, 14, 8, 0, PI, 0, PI / 2), '#f1efea', M4([0, .5, 0], [0, PI, 0], [1, 1.1, .7])], [cyl(.16, .16, .02, 12), '#3b4a5c', M4([0, .5, .02])], ...legs4(.36, .36, .46, '#d8cbb4', .016)],
    mustard: () => [[box(.5, .08, .48), '#c49a3a', M4([0, .45, 0])], [box(.5, .38, .06), '#c49a3a', M4([0, .74, -.23], [-.15, 0, 0])], ...legs4(.44, .42, .44, '#2b2b2b', .014)],
    sling: () => [[box(.6, .06, .55), '#4a4d51', M4([0, .38, 0], [-.12, 0, 0])], [box(.6, .55, .06), '#4a4d51', M4([0, .7, -.28], [-.2, 0, 0])], [box(.03, .03, .7), '#222', M4([.3, .03, 0])], [box(.03, .03, .7), '#222', M4([-.3, .03, 0])], [box(.03, .62, .03), '#222', M4([.3, .5, -.3])], [box(.03, .62, .03), '#222', M4([-.3, .5, -.3])], [box(.03, .3, .03), '#222', M4([.3, .35, .2])], [box(.03, .3, .03), '#222', M4([-.3, .35, .2])]],
    lounge: () => [[box(.56, .06, .5), '#e6e2da', M4([0, .4, .02])], [box(.6, .03, .54), '#c36a33', M4([0, .37, .02])], [box(.56, .42, .05), '#e6e2da', M4([0, .74, -.26], [-.2, 0, 0])], [box(.62, .46, .03), '#c36a33', M4([0, .74, -.28], [-.2, 0, 0])], ...legs4(.5, .44, .38, '#1f1f1f', .014)]
  };
  const sitH = { taupe: .5, orange: .51, white: .49, rope: .49, gray: .5, shell: .5, mustard: .49, sling: .42, lounge: .44 };
  const chair = (R, kind, x, z, a, w, sr = .22) => { put(R, CH[kind](), at(x, R.base, z, a)); seat(R, x, R.base + sitH[kind], z, a, w); if (sr) solid(R, x, z, sr) };
  const sqTable = (R, x, z, ry = 0) => { put(R, [[box(.9, .04, .9), '#26221f', M4([0, .74, 0])], [box(.08, .72, .08), '#1f1c1a', M4([0, .36, 0])], [box(.7, .04, .08), '#1f1c1a', M4([0, .03, 0], [0, PI / 4, 0])], [box(.7, .04, .08), '#1f1c1a', M4([0, .03, 0], [0, -PI / 4, 0])]], at(x, R.base, z, ry)); solid(R, x, z, .5); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + ry; chair(R, 'taupe', x - Math.sin(a) * .72, z - Math.cos(a) * .72, a, '팔걸이 의자') } };
  const roundT = (R, x, z, r = .33, col = '#26221f', h = .74) => { put(R, [[cyl(r, r, .03, 20), col, M4([0, h, 0])], [cyl(.025, .025, h, 8), '#222', M4([0, h / 2, 0])], [cyl(.18, .2, .02, 14), '#222', M4([0, .01, 0])]], at(x, R.base, z)); solid(R, x, z, r + .05) };
  const sofa = (R, x, z, a, L, col = '#ebe7df', cush = ['#f2efe8'], w = '소파') => { const p = [[box(L, .4, .88), col, M4([0, .22, .04])], [box(L, .5, .22), col, M4([0, .62, -.34])], [box(.2, .58, .9), col, M4([L / 2 - .1, .3, 0])], [box(.2, .58, .9), col, M4([-L / 2 + .1, .3, 0])]]; const n = Math.round(L / .7); for (let k = 0; k < n; k++) p.push([box(.42, .4, .14), cush[k % cush.length], M4([-L / 2 + .45 + k * (L - .9) / Math.max(1, n - 1), .66, -.18], [-.2, 0, (k % 2 - .5) * .2])]); put(R, p, at(x, R.base, z, a)); for (let k = 0; k < Math.max(1, Math.floor(L / .75)); k++) { const q = -L / 2 + .5 + k * .75; seat(R, x + Math.cos(a) * q, R.base + .46, z - Math.sin(a) * q, a, w) } for (const q of [-L / 3, 0, L / 3]) solid(R, x + Math.cos(a) * q, z - Math.sin(a) * q, .45) };
  const plant = (R, x, z, k = 'leaf', s = 1) => { const p = [[cyl(.2 * s, .15 * s, .36 * s, 14), '#f1ede6', M4([0, .18 * s, 0])]]; if (k === 'poin') p.push([sph(.3 * s, 10, 8), '#2f5a2c', M4([0, .55 * s, 0], [0, 0, 0], [1, .8, 1])], ...[0, 1, 2, 3, 4, 5, 6].map(i => [sph(.12 * s, 8, 6), '#c4202f', M4([Math.cos(i * .9) * .2 * s, .7 * s + (i % 2) * .06, Math.sin(i * .9) * .2 * s], [0, 0, 0], [1, .4, 1])])); else if (k === 'palm') for (let i = 0; i < 9; i++) p.push([box(.04, .7 * s, .02), '#4c7a3a', M4([0, .75 * s, 0], [Math.cos(i * .7) * .7, i, Math.sin(i * .7) * .7])]); else p.push([cyl(.02, .03, .9 * s, 6), '#6b4f3a', M4([0, .75 * s, 0])], [sph(.32 * s, 10, 8), '#3f6c38', M4([0, 1.25 * s, 0], [0, 0, 0], [1, 1.2, 1])], [sph(.22 * s, 8, 6), '#4d7d43', M4([.18 * s, 1.0 * s, .1 * s])]); put(R, p, at(x, R.base, z)); solid(R, x, z, .26 * s) };
  const lampShade = (R, x, z) => { put(R, [[cyl(.15, .17, .02, 14), '#202020', M4([0, .01, 0])], [cyl(.015, .015, 1.5, 6), '#202020', M4([0, .75, 0])]], at(x, R.base, z)); put(R, [[cyl(.19, .24, .32, 16, 1, true), '#fff4dc', M4([0, 1.55, 0])]], at(x, R.base, z), 'GL'); solid(R, x, z, .2) };
  const lampDisc = (R, x, y, z, hgt = 1.2) => { put(R, [[cyl(.014, .014, hgt, 6), '#f2f0eb', M4([0, hgt / 2, 0])], [cyl(.28, .28, .04, 20), '#f2f0eb', M4([0, hgt, 0])]], at(x, y, z)); put(R, [[cyl(.25, .25, .005, 18), '#fff8e8', M4([0, hgt - .023, 0])]], at(x, y, z), 'GL') };
  const pouf = (R, x, z, col = '#2f4870') => { put(R, [[box(.55, .4, .55), col, M4([0, .2, 0])]], at(x, R.base, z, rnd())); solid(R, x, z, .3); seat(R, x, R.base + .42, z, 0, '스툴') };
  const wreath = (R, x, y, z, ry, s = 1) => put(R, [[new T.TorusGeometry(.26 * s, .08 * s, 8, 20), '#2c5a33', M4([0, 0, 0])], [sph(.06 * s, 8, 6), '#b8202c', M4([0, -.25 * s, .06])], [box(.18 * s, .08 * s, .03), '#b8202c', M4([0, -.25 * s, .07])]], at(x, y, z, ry), 'D');
  function xtree(R, x, z, s = 1, orn = ['#e5483a', '#ffd23f', '#ffffff', '#c9c9d4'], skirt = true) {
    const y = R.base, p = [[cyl(.08 * s, .1 * s, .5 * s, 8), '#5a3b26', M4([0, .25 * s, 0])]];
    for (let k = 0; k < 5; k++) p.push([new T.ConeGeometry((.95 - k * .17) * s, .8 * s, 18), ['#264e31', '#2c5a37', '#23472d'][k % 3], M4([0, (.75 + k * .45) * s, 0])]);
    if (skirt) p.push([cyl(.9 * s, 1.0 * s, .06, 20), '#f8f6f2', M4([0, .03, 0])]);
    for (let k = 0; k < 34; k++) { const yy = .45 + k * .075, rr = Math.max(.08, (1 - (yy - .35) / 2.6)) * .9 * s, a = k * 2.39; p.push([sph(.05 * s, 8, 6), orn[k % orn.length], M4([Math.cos(a) * rr, yy * s, Math.sin(a) * rr])]) }
    put(R, p, at(x, y, z)); const g = [[new T.OctahedronGeometry(.16 * s), '#fff1b0', M4([0, 3.0 * s, 0])]];
    for (let k = 0; k < 70; k++) { const yy = .4 + k * .036, rr = Math.max(.06, (1 - (yy - .35) / 2.6)) * .97 * s, a = k * 1.7 + 1; g.push([sph(.022 * s, 5, 4), '#fff3c4', M4([Math.cos(a) * rr, yy * s, Math.sin(a) * rr])]) }
    put(R, g, at(x, y, z), 'GL'); solid(R, x, z, .8 * s);
  }
  const paperStar = (R, x, y, z, s = 1) => { const g = []; for (const r of [[0, 0, 0], [0, 0, PI / 2], [PI / 2, 0, 0], [0, PI / 4, PI / 4]]) g.push([new T.OctahedronGeometry(.2 * s), '#fff', M4([0, 0, 0], r, [.55, 1.5, .55])]); put(R, g, at(x, y, z, rnd() * PI), 'PP'); put(R, [[cyl(.004, .004, .6, 3), '#cfcfcf', M4([0, .5, 0])]], at(x, y, z)) };
  const downlights = (R, x1, z1, x2, z2, y, step = 1.8) => { for (let x = x1 + step / 2; x < x2; x += step) for (let z = z1 + step / 2; z < z2; z += step) R.GL.push([new T.CircleGeometry(.085, 12), '#fffaf0', M4([x, y - .006, z], [PI / 2, 0, 0])]) };
  const cove = (R, x, z, rx, rz, y, col = '#ffd79a') => { const s = new T.Shape; s.absellipse(0, 0, rx + .22, rz + .22, 0, TAU); const hole = new T.Path; hole.absellipse(0, 0, rx, rz, 0, TAU, true); s.holes.push(hole); R.GL.push([new T.ShapeGeometry(s, 48), col, M4([x, y - .02, z], [PI / 2, 0, 0])]); R.P.push([new T.ShapeGeometry((() => { const q = new T.Shape; q.absellipse(0, 0, rx, rz, 0, TAU); return q })(), 48), '#f8f5ee', M4([x, y + .12, z], [PI / 2, 0, 0])]) };
  const rectCove = (R, x1, z1, x2, z2, y, col = '#ffd99e') => { for (const [a, b, c, d] of [[x1, z1, x2, z1 + .14], [x1, z2 - .14, x2, z2], [x1, z1, x1 + .14, z2], [x2 - .14, z1, x2, z2]]) R.GL.push([new T.PlaneGeometry(c - a, d - b), col, M4([(a + c) / 2, y - .015, (b + d) / 2], [PI / 2, 0, 0])]) };
  const aircon = (R, x, z, y) => { R.P.push([box(.9, .04, .9), '#f4f4f2', M4([x, y - .02, z])], [box(.5, .045, .5), '#c9c9c6', M4([x, y - .025, z])]) };
  const sconce = (R, x, y, z, ry) => { put(R, [[new T.CylinderGeometry(.07, .07, .2, 12, 1, false, 0, PI), '#b66a45', M4([0, 0, 0], [0, -PI / 2, 0])], [cyl(.05, .07, .02, 10), '#ffe6bf', M4([0, .11, .04])], [cyl(.07, .05, .02, 10), '#ffe6bf', M4([0, -.11, .04])]], at(x, y, z, ry), 'D') };
  const exitSign = (R, x, y, z, ry) => put(R, [[box(.36, .16, .04), '#1a1a1a'], [box(.32, .12, .005), '#3fe27a', M4([0, 0, .023])]], at(x, y, z, ry), 'D');
  // 유리문(검은 틀): 열린 길이 아니라 그림만
  const doorTex = (cap) => canvasTex(256, 384, (c, w, h) => { c.fillStyle = '#26282b'; c.fillRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c9dbe2'); gr.addColorStop(1, '#a9b6b8'); c.fillStyle = gr; c.fillRect(10, 10, w / 2 - 14, h - 20); c.fillRect(w / 2 + 4, 10, w / 2 - 14, h - 20); c.fillStyle = '#ffffff99'; c.fillRect(10, h * .5, w - 20, 22); c.fillStyle = '#7a8a8c'; c.font = '600 13px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'center'; if (cap) c.fillText(cap, w / 2, h * .5 + 16); c.fillStyle = '#9a6b3f'; c.fillRect(w / 2 - 18, h * .3, 7, h * .4); c.fillRect(w / 2 + 11, h * .3, 7, h * .4); c.fillStyle = '#d0c46a'; c.fillRect(10, h - 26, w - 20, 8) });
  const glassDoor = (R, x, z, w, hgt, ry, cap = 'CHOWON CHURCH') => { const m = new T.Mesh(new T.PlaneGeometry(w, hgt), new T.MeshLambertMaterial({ map: doorTex(cap), emissive: '#ffffff', emissiveIntensity: .12 })); m.position.set(x, R.base + hgt / 2, z); m.rotation.y = ry; R.g.add(m); R.DM.push(m) };
  const archDoorTex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#d8bf97'; c.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { c.fillStyle = '#c7aa7e44'; c.fillRect(rnd() * w, 0, 2, h) } c.fillStyle = '#c5a97f'; c.fillRect(0, 0, w, 10); c.fillRect(0, 0, 10, h); c.fillRect(w - 10, 0, 10, h); c.fillStyle = '#b9cfd6'; c.beginPath(); c.moveTo(56, 300); c.lineTo(56, 140); c.arc(w / 2, 140, w / 2 - 56, PI, 0); c.lineTo(w - 56, 300); c.closePath(); c.fill(); c.strokeStyle = '#a98c63'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#c5a97f'; c.strokeRect(56, 340, w - 112, 120); c.fillStyle = '#e8e8e6'; c.fillRect(w - 50, 270, 30, 10) });
  // 열어 둔 나무문: 문짝이 안쪽으로 젖혀져 있다. hinge는 문틀 한쪽 끝
  const openLeaf = (R, hx, hz, ry, w = .95, hgt = 2.2, tex = archDoorTex) => { const m = new T.Mesh(new T.BoxGeometry(w, hgt, .045), [lam(null, { color: '#cdb38b' }), lam(null, { color: '#cdb38b' }), lam(null, { color: '#cdb38b' }), lam(null, { color: '#cdb38b' }), new T.MeshLambertMaterial({ map: tex }), new T.MeshLambertMaterial({ map: tex })]); m.geometry.translate(w / 2, hgt / 2, 0); m.position.set(hx, R.base, hz); m.rotation.y = ry; m.castShadow = true; R.g.add(m); R.DM.push(m) };
  const frame = (R, x, z, w, hgt, ry, col = '#c8a978', d = .24) => put(R, [[box(.08, hgt, d), col, M4([-w / 2 - .04, hgt / 2, 0])], [box(.08, hgt, d), col, M4([w / 2 + .04, hgt / 2, 0])], [box(w + .16, .08, d), col, M4([0, hgt + .04, 0])]], at(x, R.base, z, ry), 'D');
  const tvSet = (R, x, z, ry, scene2) => { put(R, [[box(1.25, .74, .05), '#141414', M4([0, 1.45, 0])], [cyl(.03, .03, 1.1, 6), '#cfcfcf', M4([-.25, .55, -.12], [.2, 0, 0])], [cyl(.03, .03, 1.1, 6), '#cfcfcf', M4([.25, .55, -.12], [.2, 0, 0])], [cyl(.03, .03, 1.1, 6), '#cfcfcf', M4([0, .55, .15], [-.25, 0, 0])]], at(x, R.base, z, ry)); const m = new T.Mesh(new T.PlaneGeometry(1.17, .66), new T.MeshBasicMaterial({ map: canvasTex(468, 264, scene2) })); m.position.set(x + Math.sin(ry) * .03, R.base + 1.45, z + Math.cos(ry) * .03); m.rotation.y = ry; R.g.add(m); solid(R, x, z, .4) };
  const cozy = (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b2035'); gr.addColorStop(1, '#5a3a2a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb35a55'; c.beginPath(); c.arc(w * .2, h * .7, 60, 0, TAU); c.fill(); c.fillStyle = '#21482c'; c.beginPath(); c.moveTo(w * .8, h * .2); c.lineTo(w * .7, h * .85); c.lineTo(w * .9, h * .85); c.fill(); c.fillStyle = '#ffe6a6'; for (let k = 0; k < 40; k++) c.fillRect(w * .7 + rnd() * w * .2, h * .3 + rnd() * h * .5, 3, 3); c.fillStyle = '#f3e9d8'; c.font = '500 22px Hahmlet,serif'; c.fillText('Calm My Soul', 24, 40) };
  const dunes = (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3e4a57'); gr.addColorStop(.45, '#6d6a62'); gr.addColorStop(1, '#2d2a26'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (const [y, col] of [[.55, '#9a8457'], [.66, '#c4a462'], [.76, '#7e6a45'], [.86, '#4a3f2e']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * y + Math.sin(x * .03 + y * 9) * 10 + Math.sin(x * .011) * 14); c.lineTo(w, h); c.fill() } };
  const tidy = (c, w, h, a, b) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(rnd() * w, rnd() * h, 20 + rnd() * 40, 0, TAU); c.fill() } };

  /* ===================== 1층 ===================== */
  { const R = R1, H = H1;
    // 바닥과 천장
    flat(R, -16, -3, 8, 8, M.stone, 0); flat(R, 0, -13, 9.4, -7, M.beige, .002); flat(R, 0, -7, 12, -3, M.granite, 0); flat(R, 9.4, -9, 12, -7, M.granite, 0); flat(R, 12, -13, 20, -3, M.granite, 0); flat(R, 12, -3, 20, 4, M.carpet, 0); flat(R, 14.4, -22.6, 18.6, -13, M.granite, 0);
    for (const [a, b, c, d] of [[12, -13, 20, -12.85], [12, -3.15, 20, -3], [19.85, -13, 20, -3], [0, -7.08, 9.4, -6.92]]) R.P.push([box(c - a, .006, d - b), '#b58f80', M4([(a + c) / 2, .004, (b + d) / 2])]);
    for (const [a, b, c, d] of [[-16, -3, 8, 8], [0, -13, 12, -3], [12, -13, 20, -3], [12, -3, 20, 4]]) roof(R, a, b, c, d, H);
    // 둘레벽과 칸막이
    wall(R, -16, 8, 8, 8, { gaps: [[2.6, 18.8, 2.95, .95], [19.4, 22.6, 2.9, 0, false]] });
    wall(R, -16, -3, -16, 8); wall(R, 8, 8, 8, -3);
    wall(R, -16, -3, 0, -3, { gaps: [[11.2, 15.2, 3.05, .02, false]] });
    wall(R, 0, -3, 20, -3, { B: M.marble, gaps: [[3.6, 6.0, 2.6], [15.5, 16.9, 2.45]] });
    wall(R, 0, -3, 0, -13, { A: M.marble });
    wall(R, 0, -13, 9.4, -13, { A: M.marble, gaps: [[.6, 4.4, 3.2, .04, false], [5.0, 8.8, 3.2, .04, false]] });
    wall(R, 9.4, -13, 9.4, -9, { A: M.marble, gaps: [[.6, 2.4, 2.6, .05, false]] }); wall(R, 9.4, -9, 12, -9, { A: M.marble });
    wall(R, 12, -9, 12, -13, { A: M.marble }); wall(R, 12, -4.2, 12, -3, { A: M.marble, B: M.marble });
    wall(R, 12, -13, 20, -13, { A: M.marble, gaps: [[.4, 2.2, 2.4, .02, false], [3.9, 6.1, 2.45]] });
    wall(R, 20, -13, 20, -3, { A: M.marble, gaps: [[.8, 3.0, 2.7, .02, false], [5.4, 7.6, 2.7, .02, false]] });
    wall(R, 12, -3, 12, 4, { B: M.plaster }); wall(R, 20, 4, 20, -3, { B: M.plaster, gaps: [[1, 6, 2.8, .9]] }); wall(R, 20, 4, 12, 4, { A: M.plaster, gaps: [[1, 7, 2.8, .9]] });

    /* 거실 */
    // 앞창: 낮은 턱, 아래 작은 창, 위 큰 창, 종이 별
    pane(R, bas(starWinT), -5.0, 8, 16.2, .95, 2.0, PI, .095);
    R.P.push([box(16.4, .06, .5), '#f6f4ef', M4([-5.0, .97, 7.72])], [box(16.4, .9, .06), '#f6f4ef', M4([-5.0, .5, 7.5])]); block(R, -13.4, 7.48, 2.8, 7.48);
    for (let k = 0; k < 12; k++) paperStar(R, -12.6 + k * 1.32, 2.55 - (k % 2) * .22, 7.7, .95);
    // 정문 유리문과 매트, 계단 두 단(바깥)
    glassDoor(R, 5.0, 7.93, 3.2, 2.9, PI); R.P.push([box(2.2, .012, 1.2), '#2c2c2c', M4([5.0, .006, 7.1])]);
    // 기둥(나뭇결)
    const slat = (x, z, r = .42) => { const p = [[cyl(r, r, H, 28), '#cdb193', M4([x, H / 2, z])]]; for (let k = 0; k < 30; k++) { const a = k / 30 * TAU; p.push([box(.035, H, .05), '#b8987a', M4([x + Math.cos(a) * (r + .005), H / 2, z + Math.sin(a) * (r + .005)], [0, -a, 0])]) } p.push([cyl(r + .03, r + .03, .1, 28), '#d9c3a6', M4([x, .05, z])]); R.P.push(...p); solid(R, x, z, r + .05) };
    slat(2.0, 5.2); slat(-5.8, 1.0); slat(.9, -2.1); slat(7.4, -1.9, .5);
    // 천장: 타원 간접등, 다운라이트, 냉난방기
    cove(R, -2, 2.8, 3.2, 2.0, H); cove(R, 4.8, 4.6, 2.2, 1.5, H); cove(R, 5.2, .2, 1.4, .9, H); rectCove(R, -16, -3, -9.6, 8, H);
    downlights(R, -16, -3, 8, 8, H, 1.7); for (const [x, z] of [[-2, 2.8], [3.2, .4], [-9, 1.5]]) aircon(R, x, z, H);
    // 창가: 주황 의자와 둥근 탁자
    for (let k = 0; k < 5; k++) { const x = -11.5 + k * 3; roundT(R, x, 7.1, .3); chair(R, 'orange', x - .62, 7.05, 0, '창가 의자'); chair(R, 'orange', x + .62, 7.05, 0, '창가 의자') }
    for (const x of [-13.1, -7.2, -1.3]) R.P.push([box(.34, .55, .34), '#d8bd92', M4([x, .28, 7.45])]), R.GL.push([box(.26, .08, .26), '#ffcf86', M4([x, .57, 7.45])]);
    // 공부 자리: 흰 긴 탁자 둘, 원판 조명, 흰 의자
    for (const x of [-13.4, -11.0]) { put(R, [[box(2.4, .05, 1.0), '#f6f5f2', M4([0, .74, 0])], [box(.06, .72, .9), '#c46a3e', M4([-.95, .37, 0], [0, 0, .12])], [box(.06, .72, .9), '#c46a3e', M4([.95, .37, 0], [0, 0, -.12])]], at(x, 0, 2.5)); lampDisc(R, x - .7, .76, 2.5) }
    block(R, -14.6, 2.05, -9.8, 2.05); block(R, -14.6, 2.95, -9.8, 2.95); block(R, -14.6, 2.05, -14.6, 2.95); block(R, -9.8, 2.05, -9.8, 2.95);
    for (let k = 0; k < 5; k++) { const x = -14.3 + k * .96; chair(R, 'white', x, 1.62, 0, '공부 자리 의자'); chair(R, 'white', x, 3.38, PI, '공부 자리 의자') }
    // 나무 탁자와 줄 의자
    R.P.push([box(1.7, .07, .9), '#b8a184', M4([-8.4, .74, 4.9])], ...legs4(1.5, .75, .72, '#a58e70', .04).map(([g, c, m]) => [g, c, M4([-8.4, 0, 4.9]).multiply(m)])); solid(R, -8.4, 4.9, .7); solid(R, -8.9, 4.9, .5); solid(R, -7.9, 4.9, .5);
    for (const dx of [-.45, .45]) { chair(R, 'rope', -8.4 + dx, 4.15, 0, '나무 탁자 의자'); chair(R, 'rope', -8.4 + dx, 5.65, PI, '나무 탁자 의자') }
    // 소파 자리: 흰 소파, 그림, 주황 라운지 의자, 둥근 협탁, 파란 스툴
    sofa(R, -15.45, .4, PI / 2, 3.1, '#e9e5dd', ['#f3f0ea', '#e2ddd3']); sofa(R, -15.45, 4.4, PI / 2, 3.1, '#e9e5dd', ['#f3f0ea', '#e2ddd3']);
    picture(R, dunes, -15.9, 2.0, 2.4, PI / 2, 2.3, 1.45);
    chair(R, 'lounge', -13.3, 1.0, -PI / 2 + .3, '라운지 의자'); chair(R, 'lounge', -13.4, 3.9, -PI / 2 - .2, '라운지 의자'); chair(R, 'lounge', -12.8, 5.6, -PI / 2 - .5, '라운지 의자');
    for (const [x, z] of [[-14.2, 2.4], [-14.3, 6.6]]) { R.P.push([cyl(.36, .3, .05, 24), '#cbb999', M4([x, .45, z])], [cyl(.22, .26, .42, 20), '#c2af90', M4([x, .21, z])]); solid(R, x, z, .38) }
    pouf(R, -12.4, 6.9); put(R, [[sph(.28, 12, 10), '#2a2826', M4([0, .3, 0])], [cyl(.12, .2, .6, 12), '#6e6152', M4([0, .8, 0])]], at(-15.5, 0, 7.5)); for (let k = 0; k < 24; k++) R.GL.push([sph(.025, 5, 4), '#fff3c4', M4([-15.5 + (rnd() - .5) * .6, 1.2 + rnd() * .9, 7.5 + (rnd() - .5) * .6])]);
    R.GL.push([box(.32, .32, .32), '#fff1d8', M4([-15.5, .16, -2.5])]); R.P.push([box(.06, .34, .34), '#b52030', M4([-15.5, .17, -2.5])]); plant(R, -14.8, -2.5, 'poin');
    for (const x of [-10.0, -8.2]) { R.P.push([box(1.0, .05, .4), '#f3efe7', M4([x, .45, -2.7])], ...legs4(.9, .32, .44, '#d9c3a3', .02).map(([g, c, m]) => [g, c, M4([x, 0, -2.7]).multiply(m)])); solid(R, x, -2.7, .4) } plant(R, -10.1, -2.7, 'leaf', .8); put(R, [[cyl(.09, .12, .3, 12), '#e8f0ee', M4([0, .62, 0])], [sph(.2, 8, 6), '#9a1f33', M4([0, .9, 0])], [sph(.14, 8, 6), '#3d6c39', M4([.1, .82, .05])]], at(-8.0, 0, -2.7));
    // 가운데 흰 천 탁자
    const cloth = (x, z, ry) => { put(R, [[box(2.4, .05, .85), '#f5f1e6', M4([0, .76, 0])], [box(2.44, .42, .02), '#f2ede1', M4([0, .55, .44])], [box(2.44, .42, .02), '#f2ede1', M4([0, .55, -.44])], [box(.02, .42, .86), '#f2ede1', M4([1.22, .55, 0])], [box(.02, .42, .86), '#f2ede1', M4([-1.22, .55, 0])], [box(.05, .34, .05), '#1f1f1f', M4([.9, .17, .3])], [box(.05, .34, .05), '#1f1f1f', M4([.9, .17, -.3])], [box(.05, .34, .05), '#1f1f1f', M4([-.9, .17, .3])], [box(.05, .34, .05), '#1f1f1f', M4([-.9, .17, -.3])]], at(x, 0, z, ry)); for (const q of [-.8, 0, .8]) solid(R, x + Math.cos(ry) * q, z - Math.sin(ry) * q, .5) };
    cloth(-1.2, 3.4, 0);
    // 커피 자리: 흰 위 수납장, 검은 상판, 커피 머신
    { const cx = -6.4, p = [[box(2.6, .9, .6), '#f4f2ee', M4([cx, .45, -2.66])], [box(2.7, .05, .66), '#1d1d1f', M4([cx, .92, -2.64])], [box(2.6, 1.0, .36), '#f4f2ee', M4([cx, 2.35, -2.8])], [box(2.6, .03, .02), '#d8d4cd', M4([cx, 1.84, -2.62])]]; for (const [dx, w, h, col] of [[-.95, .3, .5, '#1c1c1c'], [-.5, .3, .42, '#dcdcda'], [-.05, .34, .38, '#c9c9c7'], [.4, .34, .38, '#c9c9c7'], [.85, .2, .14, '#b9b9b6']]) p.push([box(w, h, .38), col, M4([cx + dx, .95 + h / 2, -2.68])]); for (const dx of [-1.55, 1.55]) p.push([box(.5, H, .1), '#c9ab8a', M4([cx + dx, H / 2, -2.9])]); R.P.push(...p); block(R, cx - 1.35, -2.3, cx + 1.35, -2.3) }
    // 유리 칸막이와 회색 라운지
    pane(R, tint, -2.8, -3, 4.0, .02, 3.03, 0, .09); for (let k = 0; k <= 4; k++) R.P.push([box(.05, 3.05, .07), '#2b2b2d', M4([-4.8 + k, 1.52, -2.9])]); R.P.push([box(4.05, .06, .07), '#2b2b2d', M4([-2.8, 2.45, -2.9])]);
    sofa(R, -2.8, -2.35, 0, 2.0, '#45484c', ['#9c1e2c', '#2f4a32', '#9c1e2c']);
    for (const x of [-4.1, -3.3, -2.3, -1.5]) chair(R, 'sling', x, -.55, PI, '라운지 의자');
    for (const x of [-3.7, -1.9]) { R.P.push([cyl(.38, .38, .03, 24), '#f6f6f4', M4([x, .42, -1.45], [0, 0, 0], [1.3, 1, 1])], [cyl(.015, .015, .42, 6), '#222', M4([x, .21, -1.45])]); solid(R, x, -1.45, .4) }
    pouf(R, -4.9, -1.6); lampShade(R, -5.0, -2.55); lampShade(R, -.45, -2.5); plant(R, -.35, -1.5, 'palm', 1.2); R.GL.push([box(.3, .3, .3), '#fff1d8', M4([.05, .15, -2.6])]);
    // 로비 문 옆 둥근 탁자와 의자 둘, 포인세티아
    roundT(R, 2.3, -2.45, .3); chair(R, 'taupe', 1.75, -2.35, PI / 2, '의자'); chair(R, 'taupe', 2.85, -2.35, -PI / 2, '의자'); R.P.push([box(.24, .14, .13), '#2a2a2a', M4([2.3, .82, -2.45])]); plant(R, 6.6, -2.6, 'poin');
    // 검은 네모 탁자와 팔걸이 의자, TV와 시계
    sqTable(R, 4.3, 1.4); sqTable(R, 6.3, 3.9); tvSet(R, 7.3, .5, -PI / 2, cozy); lampShade(R, 7.3, 2.4);
    put(R, [[cyl(.22, .22, .04, 24), '#f4f2ee', M4([0, 0, 0], [PI / 2, 0, 0])], [box(.02, .14, .01), '#222', M4([0, .04, .03])], [box(.1, .02, .01), '#222', M4([.04, 0, .03])]], at(7.35, 2.3, -1.38, 0));

    /* 로비: 성탄 나무, 선반 벽감, 아일랜드 식탁, 나무 식탁, 공원 창 */
    roof(R, 0, -13, 9.4, -3, H); downlights(R, 0, -13, 12, -3, H, 1.6); rectCove(R, 0, -13, 9.4, -7.2, H, '#ffe3b0');
    pane(R, parkM, 2.5, -13, 3.8, .04, 3.16, 0, .1); pane(R, parkM, 6.9, -13, 3.8, .04, 3.16, 0, .1);
    for (const x of [.6, 4.4, 5.0, 8.8]) R.P.push([box(.06, 3.2, .1), '#2e2f31', M4([x, 1.6, -12.9])]); R.P.push([box(8.8, .06, .1), '#2e2f31', M4([4.7, 2.6, -12.9])], [box(.6, 3.2, .3), '#e3d9c8', M4([4.7, 1.6, -12.9])]);
    xtree(R, 7.4, -11.9, 1.0, ['#e9e7e0', '#c9c9d4', '#ffffff', '#d4c7a3']); plant(R, 1.0, -12.4, 'poin', 1.1); put(R, [[cyl(.25, .18, .5, 14), '#f2f0ea', M4([0, .25, 0])]], at(1.0, 0, -12.4));
    // 벽감 선반(따뜻한 조명, Merry Christmas)
    { const p = [[box(.1, 2.6, 1.8), '#f3e6cf', M4([9.95, 1.3, -11.5])], [box(.55, .05, 1.8), '#e9dfcf', M4([9.67, .025, -11.5])], [box(.55, .05, 1.8), '#e9dfcf', M4([9.67, 2.6, -11.5])], [box(.55, 2.6, .05), '#e9dfcf', M4([9.67, 1.3, -12.42])], [box(.55, 2.6, .05), '#e9dfcf', M4([9.67, 1.3, -10.58])]]; for (const y of [.95, 1.55]) p.push([box(.42, .04, 1.7), '#9a958d', M4([9.55, y, -11.5])]); R.P.push(...p); R.GL.push([box(.02, 2.5, 1.7), '#ffe2b0', M4([9.89, 1.3, -11.5])]); for (let k = 0; k < 5; k++) R.P.push([box(.04, .26, .19), ['#d36b4c', '#3e5e3a', '#d34b78', '#e7c54a', '#f0f0ec'][k], M4([9.45, 1.1, -12.1 + k * .3], [0, 0, -.15])]); sign(R, 'Merry Christmas', null, 9.36, 1.7, -11.6, -PI / 2, 1.1, .17, '#6a2020', '#f6ecd8'); put(R, [[cyl(.12, .12, .03, 20), '#f2f0ea', M4([0, 0, 0], [0, 0, PI / 2])]], at(9.42, 1.78, -12.35)); pouf(R, 8.3, -12.3); put(R, [[cyl(.22, .2, .4, 16), '#caa152', M4([0, .2, 0])]], at(8.9, 0, -10.6)); plant(R, 8.9, -9.6, 'leaf', .9) }
    // 아일랜드 식탁(싱크대, 난초), 정수기, 화환
    R.P.push([box(1.0, .88, 2.0), '#eceeec', M4([2.2, .44, -8.6])], [box(1.06, .05, 2.06), '#f8f8f6', M4([2.2, .9, -8.6])], [box(.5, .02, .4), '#4b4b4b', M4([2.2, .925, -9.2])], [cyl(.02, .02, .42, 8), '#b9b9b9', M4([1.95, 1.13, -9.2])], [box(.03, .03, .3), '#b9b9b9', M4([2.05, 1.33, -9.2])], [cyl(.12, .1, .14, 14), '#f6f6f4', M4([2.25, .99, -8.2])]); for (let k = 0; k < 6; k++) R.P.push([sph(.06, 8, 6), '#8f7ad1', M4([2.25 + Math.cos(k) * .1, 1.25 + k * .04, -8.2 + Math.sin(k) * .1])]);
    block(R, 1.65, -9.65, 1.65, -7.55); block(R, 2.75, -9.65, 2.75, -7.55); block(R, 1.65, -9.65, 2.75, -9.65); block(R, 1.65, -7.55, 2.75, -7.55);
    R.P.push([box(.3, .45, .4), '#f4f4f2', M4([.2, 1.15, -6.3])], [box(.4, .9, .45), '#ece9e2', M4([.2, .45, -6.3])]); wreath(R, .1, 2.0, -8.6, PI / 2, 1.3);
    // 나무 식탁과 의자 여덟
    R.P.push([box(2.4, .06, 1.0), '#a8835f', M4([4.6, .74, -11.1])], ...legs4(2.2, .85, .72, '#9a7653', .04).map(([g, c, m]) => [g, c, M4([4.6, 0, -11.1]).multiply(m)])); for (const q of [-.8, 0, .8]) solid(R, 4.6 + q, -11.1, .52);
    for (const dx of [-.8, 0, .8]) { chair(R, 'taupe', 4.6 + dx, -11.85, 0, '식탁 의자'); chair(R, 'taupe', 4.6 + dx, -10.35, PI, '식탁 의자') }
    R.P.push([cyl(.05, .04, .22, 10), '#f0f8f6', M4([4.6, .88, -11.1])], [sph(.06, 8, 6), '#f29a7a', M4([4.6, 1.05, -11.1])]);
    // 화장실 문(어두운 유리 두 짝)과 안내
    { const m = new T.Mesh(new T.PlaneGeometry(1.8, 2.5), new T.MeshLambertMaterial({ map: canvasTex(256, 360, (c, w, h) => { c.fillStyle = '#1d1e20'; c.fillRect(0, 0, w, h); c.fillStyle = '#30363a'; c.fillRect(12, 12, w / 2 - 16, h - 24); c.fillRect(w / 2 + 4, 12, w / 2 - 16, h - 24); c.fillStyle = '#b88a4a'; c.fillRect(w / 2 - 16, h * .35, 6, h * .3); c.fillRect(w / 2 + 10, h * .35, 6, h * .3) }) })); m.position.set(.02, 1.25, -5.0); m.rotation.y = PI / 2; R.g.add(m); sign(R, '← 화장실', 'Restroom', .03, 1.7, -3.7, PI / 2, .5, .16, '#e6dccb', '#3b3530') }
    for (const [x, z] of [[4.0, -6.2], [6.5, -8.2]]) put(R, [[box(1.4, .02, .04), '#1d1d1d', M4([0, 0, 0])], [cyl(.03, .04, .1, 8), '#1d1d1d', M4([-.4, -.06, 0])], [cyl(.03, .04, .1, 8), '#1d1d1d', M4([.4, -.06, 0])]], at(x, H - .05, z, .3));
    // 거실과 로비 사이 미닫이 유리문(검은 틀, 열어 둠)
    for (const s of [-1, 1]) R.D.push([box(.06, 2.6, .08), '#25272a', M4([4.8 + s * 1.2, 1.3, -3])]); R.D.push([box(2.5, .08, .1), '#25272a', M4([4.8, 2.62, -3])]); pane(R, clear, 3.0, -3.1, 1.0, 0, 2.55, 0, 0); pane(R, clear, 6.6, -3.1, 1.0, 0, 2.55, 0, 0); exitSign(R, 4.8, 2.85, -2.9, 0);

    /* 옆문 로비: 타원 천장과 화환 샹들리에, 거리로 나가는 유리문, 엘리베이터, 계단, 교역자실 */
    roof(R, 12, -13, 20, -3, H); downlights(R, 12, -13, 20, -3, H, 1.6); cove(R, 16, -8, 2.4, 1.9, H, '#ffd08a');
    put(R, [[new T.TorusGeometry(.42, .09, 8, 24), '#5b4a37', M4([0, 0, 0], [PI / 2, 0, 0])], ...Array.from({ length: 10 }, (_, k) => [sph(.05, 8, 6), ['#d8d4c4', '#b8202c', '#c9c9d4'][k % 3], M4([Math.cos(k / 10 * TAU) * .42, -.14 - (k % 3) * .1, Math.sin(k / 10 * TAU) * .42])]), [cyl(.005, .005, .4, 3), '#aaa', M4([0, .2, 0])]], at(16, H - .45, -8)); for (let k = 0; k < 24; k++) R.GL.push([sph(.018, 5, 4), '#fff3c4', M4([16 + Math.cos(k * .7) * .44, H - .45 + Math.sin(k * 1.3) * .06, -8 + Math.sin(k * .7) * .44])]);
    for (const z of [-11.1, -6.5]) { glassDoor(R, 19.9, z, 2.2, 2.7, -PI / 2); R.P.push([box(1.2, .012, 2.0), '#2c2c2c', M4([19.2, .006, z])], [box(.3, .008, 2.0), '#d8c35a', M4([19.75, .004, z])]); exitSign(R, 19.88, 2.9, z, -PI / 2) }
    R.P.push([box(.6, H, .7), '#e3d8c6', M4([19.7, H / 2, -8.8])]); solid(R, 19.7, -8.8, .4);
    // 엘리베이터(검은 판과 베이지 띠, 스테인리스 문)
    R.P.push([box(2.2, H, .12), '#121214', M4([13.3, H / 2, -12.88])], [box(2.2, .5, .13), '#e1d6c3', M4([13.3, 2.95, -12.87])], [box(2.2, .5, .13), '#e1d6c3', M4([13.3, .9, -12.87])], [box(1.2, 2.2, .04), '#b9bcbe', M4([13.15, 1.1, -12.8])], [box(.01, 2.2, .045), '#7d8082', M4([13.15, 1.1, -12.79])], [box(.14, .36, .03), '#c9cbcd', M4([14.05, 1.1, -12.8])], [box(.9, .006, .5), '#e3c440', M4([13.15, .004, -12.4])]);
    // 계단 입구(나무 문틀)와 게시물
    frame(R, 17.0, -13.0, 2.2, 2.45, 0, '#c19b6a', .3);
    picture(R, (c, w, h) => { tidy(c, w, h, '#e9e4d8', '#3a5f7a22'); c.fillStyle = '#2b3a46'; c.font = '700 30px Hahmlet,serif'; c.fillText('2027', 20, 60); c.font = '500 22px "IBM Plex Sans KR",sans-serif'; c.fillText('성경 통독', 20, 100); c.fillText('함께 읽어요', 20, 132) }, 18.7, 1.7, -12.9, 0, .5, .72, '#ffffff');
    picture(R, (c, w, h) => { c.fillStyle = '#f7f7f5'; c.fillRect(0, 0, w, h); c.fillStyle = '#9aa3aa'; for (let y = 30; y < h; y += 16) c.fillRect(16, y, w - 32, 3) }, 19.35, 1.7, -12.9, 0, .5, .72, '#ffffff');
    // 교역자실 유리문과 화환, 화분
    frame(R, 16.2, -3.0, 1.4, 2.45, 0, '#2b2c2e', .22); pane(R, clear, 17.55, -3.0, .9, 0, 2.45, PI, .1); wreath(R, 14.9, 1.6, -3.1, PI); sign(R, '교역자실', null, 14.95, 2.0, -3.1, PI, .6, .2);
    plant(R, 13.6, -3.5, 'poin'); put(R, [[box(.4, .7, .4), '#2a2826', M4([0, .35, 0])]], at(18.0, 0, -3.4)); plant(R, 18.0, -3.4, 'leaf', .6); for (const x of [17.1, 17.5]) R.GL.push([sph(.14, 10, 8), '#fff1d6', M4([x, .14, -3.5])]);
    // 교역자실 안: 칸막이 책상, 흰 회의 탁자
    roof(R, 12, -3, 20, 4, H); downlights(R, 12, -3, 20, 4, H, 1.8); pane(R, blindM, 20, -.5, 5, .9, 1.9, -PI / 2, .1); pane(R, blindM, 16, 4, 6, .9, 1.9, PI, .1);
    for (const [x, z] of [[13.2, -.4], [13.2, 1.6], [14.9, -.4], [14.9, 1.6]]) { R.P.push([box(1.4, .04, .7), '#f2f0ea', M4([x, .74, z])], [box(1.4, .5, .04), '#9aa0a4', M4([x, 1.0, z + .36])], [box(.04, .7, .7), '#c9c9c6', M4([x - .68, .37, z])], [box(.04, .7, .7), '#c9c9c6', M4([x + .68, .37, z])], [box(.45, .3, .03), '#1f2124', M4([x, .92, z + .2])]); solid(R, x, z, .6); chair(R, 'gray', x, z - .6, 0, '교역자실 의자') }
    R.P.push([box(1.8, .04, .9), '#f4f4f2', M4([18.2, .74, 1.6])], ...legs4(1.6, .7, .72, '#bdbdbd', .02).map(([g, c, m]) => [g, c, M4([18.2, 0, 1.6]).multiply(m)]), [box(.32, .55, .32), '#f2f2f0', M4([19.5, .28, -2.4])]); solid(R, 18.2, 1.6, .7); solid(R, 18.7, 1.6, .5); solid(R, 17.7, 1.6, .5);
    for (const dx of [-.55, .55]) { chair(R, 'white', 18.2 + dx, .9, 0, '회의 탁자 의자'); chair(R, 'white', 18.2 + dx, 2.3, PI, '회의 탁자 의자') }
  }

  /* ===================== 계단 (두 층 모두 같은 자리) ===================== */
  // 1단: x 16.5~18.6, z -15 → -20 (0 → 2.2), 층계참 z -20 → -22.6 (2.2), 2단: x 14.4~16.5, z -20 → -15 (2.2 → 4.4)
  const flight = (R, xa, xb, z0, z1, y0, y1) => { const n = 14, run = (z1 - z0) / n, rise = (y1 - y0) / n, p = []; for (let i = 0; i < n; i++) { const zc = z0 + run * (i + .5), top = y0 + rise * (i + 1); p.push([box(xb - xa, rise + .22, Math.abs(run)), i % 2 ? '#b4aea6' : '#bbb5ad', M4([(xa + xb) / 2, top - (rise + .22) / 2, zc])], [box(xb - xa, .012, .03), '#8d8781', M4([(xa + xb) / 2, top + .004, zc + run / 2 - Math.sign(run) * .02])]) } R.F.push(...p) };
  const rail = (R, x, z0, z1, y0, y1, side = 1) => { const n = 6, p = []; for (let i = 0; i <= n; i++) { const t = i / n, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; p.push([box(.05, .95, .05), '#c7c9cb', M4([x, y + .48, z])]) } const L = Math.hypot(z1 - z0, y1 - y0), an = Math.atan2(y1 - y0, z1 - z0); for (const h of [.25, .45, .65, .82]) p.push([cyl(.012, .012, L, 6), '#d4d6d8', M4([x, (y0 + y1) / 2 + h, (z0 + z1) / 2], [PI / 2 - an, 0, 0])]); p.push([box(.07, .05, L + .1), '#9a6a3c', M4([x, (y0 + y1) / 2 + 1.0, (z0 + z1) / 2], [-an, 0, 0])]); R.P.push(...p) };
  const landingWin = (R, y) => { pane(R, parkM, 16.5, -22.6, 2.2, y + .9, 1.5, 0, .1); for (let k = 0; k < 4; k++) R.P.push([cyl(.02, .02, 2.2, 6), '#cfd1d3', M4([16.5, y + 1.1 + k * .35, -22.45], [0, 0, PI / 2])]) };
  function stairs(R, top) {
    flight(R, 16.5, 18.6, -15, -20, 0, 2.2); R.F.push([box(4.2, .3, 2.6), '#b8b2aa', M4([16.5, 2.05, -21.3])]); flight(R, 14.4, 16.5, -20, -15, 2.2, 4.4);
    rail(R, 16.5, -15, -20, 0, 2.2); rail(R, 16.42, -20, -15, 2.2, 4.4); landingWin(R, 2.2); R.F.push([box(4.2, .3, 2.0), '#b8b2aa', M4([16.5, F2 - .15, -14])]);
    for (const [x1, z1, x2, z2] of [[14.4, -13, 14.4, -22.6], [18.6, -22.6, 18.6, -13], [14.4, -22.6, 18.6, -22.6]]) wall(R, x1, z1, x2, z2, { y0: 0, h: top, col: '#cbd2d8', base: '#3d3f42' });
    roof(R, 14.4, -22.6, 18.6, -13, top);
    block(R, 16.5, -14.95, 16.5, -20); exitSign(R, 15.0, 2.3, -13.12, PI);
  }
  stairs(R1, TOP); wall(R1, 14.4, -13, 18.6, -13, { y0: H1, h: TOP - H1, col: '#cbd2d8', base: null, coll: false, gaps: [[.2, 2.4, F2 + 2.45 - H1, F2 - H1, false]] });
  // 1층: 2단 아래 쓰레기통, 소화기. 층계참으로 바로 올라가지 못하게 막는다
  block(R1, 14.4, -19.9, 16.5, -19.9); for (let k = 0; k < 3; k++) { R1.P.push([box(.45, .75, .45), '#1c1d1f', M4([14.75, .38, -16.0 - k * .55])], [box(.47, .06, .47), '#2b2c2f', M4([14.75, .78, -16.0 - k * .55])]) } solid(R1, 14.75, -16.5, .5);
  R1.P.push([cyl(.08, .08, .5, 10), '#c62828', M4([18.4, .25, -14.2])]);
  // 1층 계단 위쪽 끝: 2층 로비로 이어지는 문(빛)
  pane(R1, bas(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#efe2cb'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(30, 20, w - 60, 30) })), 15.7, -13, 2.2, F2, 2.45, PI, .05);
  stairs(R2, TOP); wall(R2, 14.4, -13, 18.6, -13, { y0: 0, h: F2, col: '#cbd2d8', coll: false, gaps: [[1.5, 3.7, 2.45, 0, false]] });
  // 2층: 3층 계단(준비 중), 1층으로 내려가는 바닥, 2층 문
  { const p = []; for (let i = 0; i < 3; i++) p.push([box(2.1, .157 * (i + 1), .357), '#b8b2aa', M4([17.55, F2 + .157 * (i + 1) / 2, -15.18 - i * .357])]); R2.F.push(...p) }
  R2.P.push([box(.04, .9, .04), '#c9a24a', M4([16.6, F2 + .45, -15.05])], [box(.04, .9, .04), '#c9a24a', M4([18.5, F2 + .45, -15.05])], [cyl(.02, .02, 1.9, 6), '#b8202c', M4([17.55, F2 + .8, -15.05], [0, 0, PI / 2])]); sign(R2, '3층은 곧 열려요', null, 17.55, F2 + 1.15, -15.0, 0, .9, .22, '#f6f1e6', '#3b3530'); block(R2, 16.5, -15.05, 18.6, -15.05);
  pane(R2, bas(canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2e7d2'); gr.addColorStop(1, '#c9b8a6'); c.fillStyle = gr; c.fillRect(0, 0, w, h) })), 17.0, -13, 2.2, 0, 2.45, PI, .05);
  frame(R2, 15.7, -13.0, 2.2, 2.45, 0, '#cbb08a', .3); openLeaf(R2, 16.8, -13.02, PI * .55, 1.0, 2.35, canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#d9bf98'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c2a47b'; c.lineWidth = 6; c.strokeRect(16, 20, w - 32, h * .4); c.strokeRect(16, h * .5, w - 32, h * .42) }));
  R2.P.push([box(.5, .8, .45), '#1c1d1f', M4([18.25, F2 + .4, -14.0])], [box(.5, .8, .45), '#1c1d1f', M4([18.25, F2 + .4, -14.5])]); solid(R2, 18.25, -14.25, .45); wreath(R2, 15.0, F2 + 1.9, -13.12, PI);

  /* ===================== 2층 ===================== */
  { const R = R2, y = F2, H = H2, Y = TOP;
    flat(R, 10, -13, 20, -4, M.beige, y); flat(R, 10, -4, 15, 8, M.beige, y); flat(R, 15, -4, 20, 8, M.carpet, y); flat(R, -16, -4, 10, -1.6, M.wood, y); flat(R, -16, -1.6, -2, 8, M.gray, y); flat(R, -2, -1.6, 10, 8, M.wood, y); flat(R, -16, -13, 4, -4, M.wood, y); flat(R, 14.4, -15, 18.6, -13, M.granite, y);
    for (const [a, b, c, d] of [[10, -13, 20, -4], [10, -4, 15, 8], [15, -4, 20, 8], [-16, -4, 10, -1.6], [-2, -1.6, 10, 8], [-16, -13, 4, -4]]) roof(R, a, b, c, d, Y); roof(R, -16, -1.6, -2, 8, Y, M.ceilB);
    // 둘레벽(블라인드 창)
    wall(R, -16, -13, 10, -13, { gaps: [[1.2, 5.3, 2.7, .9], [7.2, 10.0, 2.7, .9], [11.7, 14.5, 2.7, .9], [16.2, 19.0, 2.7, .9]] });
    for (const [a, w] of [[-12.75, 4.1], [-7.4, 2.8], [-2.9, 2.8], [1.6, 2.8]]) pane(R, blindM, a, -13, w, y + .9, 1.8, 0, .1);
    wall(R, 10, -13, 20, -13, { A: M.plaster, gaps: [[2.4, 4.2, 2.4, .02, false], [4.6, 6.8, 2.45]] });
    wall(R, 20, -13, 20, 8, { gaps: [[1.5, 7.5, 2.9, .5], [9.6, 14.6, 2.9, .7], [15.4, 20.4, 2.9, .7]] });
    pane(R, blindM, 20, -8.5, 6, y + .5, 2.4, -PI / 2, .1); pane(R, blindM, 20, -.9, 5, y + .7, 2.2, -PI / 2, .1); pane(R, blindM, 20, 4.9, 5, y + .7, 2.2, -PI / 2, .1);
    wall(R, -16, 8, 20, 8, { gaps: [[2.5, 5.5, 2.7, 1.0], [8.5, 11.5, 2.7, 1.0], [15.0, 23.0, 2.8, .9], [31.0, 35.0, 2.8, .8]] });
    for (const [a, w] of [[-12, 3], [-6, 3], [3, 8], [17, 4]]) pane(R, blindM, a, 8, w, y + .95, 1.8, PI, .1);
    wall(R, -16, 8, -16, -13, { gaps: [[13, 20, 2.7, .9]] }); pane(R, blindM, -16, -8.5, 7, y + .9, 1.8, PI / 2, .1);
    // 방 칸막이
    for (const x of [-9.5, -5, -.5, 4]) wall(R, x, -13, x, -4);
    wall(R, 10, -13, 10, -4, { B: M.plaster });
    wall(R, -16, -4, 10, -4, { A: M.wain, gaps: [[4.2, 5.2, 2.3], [7.4, 8.4, 2.3], [11.9, 12.9, 2.3], [16.4, 17.4, 2.3]] });
    wall(R, -16, -1.6, 10, -1.6, { B: M.wain, gaps: [[8.8, 10.6, 2.5]] });
    wall(R, -2, -1.6, -2, 8); wall(R, 10, -1.6, 10, 8, { B: M.conc, gaps: [[6.2, 7.4, 2.3]] });
    wall(R, 15, -4, 20, -4, { t: .06, col: '#2b2c2e', base: null, gaps: [[.1, 4.9, 3.0, .02, false]] }); pane(R, clear, 17.5, -4, 4.8, y, 3.0, 0, 0);
    wall(R, 15, -4, 15, 8, { t: .06, col: '#2b2c2e', base: null, gaps: [[.6, 1.6, 2.3], [1.8, 5.8, 3.0, .02, false], [6.6, 7.6, 2.3], [7.8, 11.8, 3.0, .02, false]] }); pane(R, clear, 15, -.2, 4, y, 3.0, PI / 2, 0); pane(R, clear, 15, 5.8, 4, y, 3.0, PI / 2, 0);
    wall(R, 15, 2, 20, 2);
    // 복도 A: 마루, 몰딩 벽, 구리 벽등, 신발장, 벤치, 그림, 화장실 문
    downlights(R, -16, -4, 10, -1.6, Y, 1.5); for (const x of [-13.6, -10.0, -6.2, -2.4, 2.4, 6.6]) sconce(R, x, y + 2.05, -3.9, 0);
    { const p = []; for (let k = 0; k < 26; k++) { const x = -3.4 + k * .5; p.push([box(.03, 1.05, .38), '#d8c3a0', M4([x, y + .53, -1.8])]) } p.push([box(13, .03, .38), '#d8c3a0', M4([3.1, y + .53, -1.8])], [box(13, .04, .4), '#cfb894', M4([3.1, y + 1.06, -1.8])], [box(13, .03, .38), '#d8c3a0', M4([3.1, y + .02, -1.8])], [box(13, 1.05, .02), '#e3d1b0', M4([3.1, y + .53, -1.62])]); for (let k = 0; k < 14; k++) p.push([box(.16, .07, .24), k % 3 ? '#e9e9e7' : '#2b2b2b', M4([-3.2 + k * .9, y + .58, -1.8])]); R.P.push(...p); block(R, -3.5, -2.05, 9.6, -2.05) }
    const art = [(c, w, h) => { tidy(c, w, h, '#dfe8ef', '#7aa1c455'); c.fillStyle = '#e4b4c4'; c.fillRect(20, h * .5, w - 40, h * .3) }, (c, w, h) => { tidy(c, w, h, '#f1e9dc', '#d1694e44') }, (c, w, h) => { tidy(c, w, h, '#e6ecef', '#3f6f9a33'); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(w / 2, 20); c.lineTo(w * .2, h - 20); c.lineTo(w * .8, h - 20); c.fill() }];
    for (let k = 0; k < 5; k++) picture(R, art[k % 3], -2.4 + k * 2.6, y + 1.75, -1.7, PI, .55, .42, '#b9a27f');
    for (const x of [-6.6, -1.8, 2.9]) { R.P.push([box(1.4, .38, .42), '#5b4336', M4([x, y + .22, -3.7])]); seat(R, x - .35, y + .44, -3.72, PI, '복도 벤치'); seat(R, x + .35, y + .44, -3.72, PI, '복도 벤치'); solid(R, x - .35, -3.7, .3); solid(R, x + .35, -3.7, .3) }
    for (const x of [5.6, 8.3]) { put(R, [[box(1.0, 2.3, .04), '#1d1e20', M4([0, 1.15, 0])], [box(1.12, .06, .06), '#1d1e20', M4([0, 2.33, 0])]], at(x, y, -3.9), 'D'); sign(R, x < 7 ? '남' : '여', null, x + .72, y + 1.75, -3.89, 0, .2, .26, '#f3efe8', '#3b3530') }
    // 복도 끝 아치와 성탄 장식, 유리문
    put(R, [[box(.3, .5, 2.4), '#f4f0e8', M4([0, H - .25, 0])], [box(.3, H, .25), '#f4f0e8', M4([0, H / 2, -1.12])], [box(.3, H, .25), '#f4f0e8', M4([0, H / 2, 1.12])]], at(9.9, y, -2.8)); R.GL.push([box(.32, .04, 2.2), '#ffd99e', M4([9.9, Y - .5, -2.8])]);
    for (let k = 0; k < 6; k++) put(R, [[sph(.06 + (k % 2) * .025, 12, 10), ['#e5483a', '#5fb84d', '#ffd23f', '#3f78e0', '#f27fb0', '#e5483a'][k], M4([0, 0, 0])], [cyl(.004, .004, .3, 3), '#999', M4([0, .2, 0])]], at(9.75, Y - .3 - (k % 3) * .1, k < 3 ? -3.75 + k * .2 : -1.85 - (k - 3) * .2));
    for (const z of [-3.95, -1.65]) R.P.push([box(.07, 2.6, .07), '#26282a', M4([-4.0, y + 1.3, z])]); R.P.push([box(.07, .07, 2.4), '#26282a', M4([-4.0, y + 2.6, -2.8])]); pane(R, clear, -4.0, -3.55, .7, y, 2.55, PI / 2, 0); pane(R, clear, -4.0, -2.05, .7, y, 2.55, PI / 2, 0);
    // 방 이름표와 아치창 문
    const tube = (n, x0, dx) => { sign(R, `Tube ${n}`, null, dx + .95, y + 1.95, -3.89, 0, .26, .34, '#2f2a28', '#efe7da'); openLeaf(R, dx - .5, -4.05, PI * .42); frame(R, dx, -4.0, 1.0, 2.3, 0, '#c8a978'); wreath(R, dx + 1.6, y + 1.95, -3.89, 0, .8) };
    // 기도실
    { const dx = -11.3; sign(R, '기도실', null, dx + 1.05, y + 1.95, -3.89, 0, .5, .2); openLeaf(R, dx - .5, -4.05, PI * .42); frame(R, dx, -4.0, 1.0, 2.3, 0, '#c8a978');
      const p = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = -14.2 + i * 1.55, z = -9.6 + j * 1.6; p.push([box(1.4, .05, 1.2), '#7d8590', M4([x, y + .025, z])], [box(1.36, .012, 1.16), '#8f97a1', M4([x, y + .055, z])]); seat(R, x, y + .2, z, -PI / 2, '기도 방석', 1) } R.P.push(...p);
      R.P.push([box(.05, 1.0, .08), '#d9bf98', M4([-15.9, y + 1.9, -8.6])], [box(.05, .08, .5), '#d9bf98', M4([-15.9, y + 2.1, -8.6])], [box(4.0, .5, .4), '#d8c3a0', M4([-12.6, y + .25, -12.6])], [box(1.2, .04, .7), '#f3f2ef', M4([-10.6, y + .7, -11.2])], [box(.04, .7, .7), '#e5e3df', M4([-11.15, y + .35, -11.2])], [box(.04, .7, .7), '#e5e3df', M4([-10.05, y + .35, -11.2])]); solid(R, -12.6, -12.6, .4); solid(R, -10.6, -11.2, .6);
      for (let k = 0; k < 8; k++) R.P.push([box(.06, .3, .22), ['#e46f5b', '#3e78c4', '#f2c84b', '#6ab06a'][k % 4], M4([-14.3 + k * .22, y + .65, -12.6])]); R.GL.push([sph(.1, 8, 6), '#fff6e0', M4([-15.4, y + 1.0, -12.6])]) }
    for (const [n, x0] of [[2, -9.5], [3, -5], [4, -.5]]) { const dx = x0 + 1.4; tube(n, x0, dx); const cx = x0 + 2.25; R.P.push([box(2.6, .04, 1.0), '#f4f3ef', M4([cx, y + .74, -9.2])], ...legs4(2.4, .85, .72, '#c9c9c6', .02).map(([g, c, m]) => [g, c, M4([cx, y, -9.2]).multiply(m)]), [box(1.8, 1.0, .03), '#fbfbfa', M4([cx, y + 1.5, -12.9])], [box(1.84, .05, .06), '#bdbdbd', M4([cx, y + .98, -12.88])]); solid(R, cx - .7, -9.2, .55); solid(R, cx, -9.2, .55); solid(R, cx + .7, -9.2, .55); for (const q of [-.8, 0, .8]) { chair(R, 'gray', cx + q, -9.95, 0, `Tube ${n} 의자`); chair(R, 'gray', cx + q, -8.45, PI, `Tube ${n} 의자`) } downlights(R, x0, -13, x0 + 4.5, -4, Y, 1.5) }
    downlights(R, -16, -13, -9.5, -4, Y, 1.6); downlights(R, 4, -13, 10, -4, Y, 9);
    // 2층 로비: 따뜻한 천장, 엘리베이터, 라운지 의자와 둥근 탁자, 성탄 나무
    rectCove(R, 10.6, -12.4, 19.4, -4.6, Y, '#ffd99e'); downlights(R, 10, -13, 20, -4, Y, 1.7);
    R.P.push([box(2.2, 2.6, .08), '#c9ccce', M4([13.3, y + 1.3, -12.92])], [box(1.2, 2.2, .04), '#b4b8bb', M4([13.3, y + 1.1, -12.86])], [box(.01, 2.2, .05), '#7a7e81', M4([13.3, y + 1.1, -12.85])], [box(.12, .3, .03), '#d3d5d7', M4([14.15, y + 1.1, -12.86])], [box(.9, .006, .5), '#e3c440', M4([13.3, y + .004, -12.4])]);
    for (const [x, z] of [[18.2, -10.4], [18.0, -7.3]]) { roundT(R, x, z, .36, '#f2efe9'); chair(R, 'mustard', x - .7, z + .1, PI / 2 + .2, '라운지 의자'); chair(R, 'gray', x + .1, z - .72, .1, '라운지 의자'); chair(R, 'mustard', x + .7, z + .3, -PI / 2, '라운지 의자') }
    sofa(R, 15.6, -10.6, PI / 2, 2.2, '#cbb9a3', ['#d6c7b2'], '라운지 소파'); xtree(R, 11.2, -5.0, .95, ['#f2a7c3', '#ffffff', '#e5483a', '#c9b6e4']); plant(R, 12.2, -12.3, 'poin'); plant(R, 19.4, -12.4, 'poin'); plant(R, 19.4, -4.6, 'palm', 1.1);
    // Ark 회의실 1, 2: 유리벽, 긴 흰 탁자, 흰 의자, 작은 성탄 나무
    for (const [n, zc] of [[1, -1], [2, 5]]) { sign(R, `Ark ${n}`, null, 14.9, y + 2.0, zc - 2.0, -PI / 2, .42, .3, '#3a332c', '#efe7da'); R.P.push([box(1.2, .05, 3.0), '#f5f4f1', M4([17.8, y + .74, zc])], [box(.08, .7, 2.2), '#d6c7ad', M4([17.8, y + .37, zc])]); for (const q of [-.9, .9]) R.P.push([new T.ConeGeometry(.1, .3, 10), '#2c5a37', M4([17.8, y + .91, zc + q])]); solid(R, 17.8, zc - 1, .65); solid(R, 17.8, zc, .65); solid(R, 17.8, zc + 1, .65); for (const q of [-1, 0, 1]) { chair(R, 'shell', 17.0, zc + q, PI / 2, `Ark ${n} 의자`); chair(R, 'shell', 18.6, zc + q, -PI / 2, `Ark ${n} 의자`) } downlights(R, 15, zc - 3, 20, zc + 3, Y, 1.6) }
    // 복도 B: 회색 곡면 벽, 사랑홀 문, 소화전, 아래로 내려가는 다른 계단(검은 난간)
    downlights(R, 10, -4, 15, 8, Y, 1.6); rectCove(R, 10.2, -3.8, 14.8, 7.8, Y, '#ffe1aa');
    frame(R, 10.0, 5.2, 1.2, 2.3, PI / 2, '#c8a978'); openLeaf(R, 10.0, 4.6, -2.79, 1.2, 2.3, canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#d9bf98'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8eef0'; c.fillRect(w * .55, h * .2, w * .2, h * .55) }));
    sign(R, '사랑홀', 'Sarang Hall', 10.12, y + 1.9, 6.6, PI / 2, .5, .24, '#ece6da', '#3b3530'); wreath(R, 10.12, y + 1.6, 5.6, PI / 2, .9);
    R.P.push([box(.06, .9, .6), '#f2f2f0', M4([10.1, y + .75, 1.0])], [box(.07, .2, .2), '#d32f2f', M4([10.12, y + .95, .82])]); exitSign(R, 12.5, Y - .25, 7.9, PI);
    { const p = []; for (let k = 0; k < 6; k++) p.push([box(4.2, .18, .3), '#b8b2aa', M4([12.6, y - .18 * (k + 1), 6.9 + k * .3])]); for (let k = 0; k <= 8; k++) p.push([box(.03, .95, .03), '#1d1d1d', M4([10.5 + k * .52, y + .48, 6.7])]); p.push([box(4.3, .05, .05), '#1d1d1d', M4([12.6, y + .97, 6.7])]); R.P.push(...p); block(R, 10, 6.7, 15, 6.7) }
    // 예배실: 검게 칠한 노출 천장, 밝은 나무 긴 의자, 단상, 빛 십자가, 성탄 나무, 나무 양문
    { const p = []; for (let k = 0; k < 10; k++) p.push([box(.2, .3, 9.6), '#141416', M4([-15.2 + k * 1.45, Y - .2, 3.2])]); for (const z of [.6, 5.8]) p.push([cyl(.22, .22, 14, 12), '#2a2a2d', M4([-9, Y - .55, z], [0, 0, PI / 2])]); R.P.push(...p); for (let k = 0; k < 6; k++) R.GL.push([cyl(.1, .1, .05, 10), '#ffe3b0', M4([-13 + k * 2.2, Y - .45, 3.2])]);
      R.P.push([box(2.3, .3, 9.6), '#8b7b6b', M4([-14.85, y + .15, 3.2])], [box(.75, 1.15, .5), '#dcc7a4', M4([-14.7, y + .88, 1.7], [0, PI / 2, 0])], [box(.85, .06, .55), '#cdb38b', M4([-14.65, y + 1.48, 1.7], [.25, PI / 2, 0])]); block(R, -13.7, -1.6, -13.7, 8);
      const cr = new T.Mesh(merge([[box(.04, 1.3, .07), '#fff', M4([0, 0, 0])], [box(.04, .07, .7), '#fff', M4([0, .3, 0])]]), new T.MeshBasicMaterial({ color: '#fffaf0' })); cr.position.set(-15.88, y + 1.95, 3.2); R.g.add(cr);
      const gw = new T.Mesh(new T.PlaneGeometry(1.5, 1.9), new T.MeshBasicMaterial({ map: canvasTex(256, 280, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * .5); gr.addColorStop(0, '#fff2cf'); gr.addColorStop(1, '#fff2cf00'); c.fillStyle = gr; c.fillRect(0, 0, w, h) }), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .35 })); gw.position.set(-15.9, y + 1.95, 3.2); gw.rotation.y = PI / 2; R.g.add(gw);
      for (let r = 0; r < 7; r++) for (const zc of [.9, 5.5]) { const x = -12.6 + r * 1.2; put(R, [[box(.42, .07, 3.0), '#ecdcc0', M4([0, .45, 0])], [box(.06, .5, 3.0), '#e6d4b4', M4([.24, .82, 0])], [box(.1, .06, 3.0), '#dcc7a2', M4([.26, 1.08, 0])], ...[-1.5, 0, 1.5].map(q => [box(.5, 1.05, .07), '#e0cca8', M4([.05, .52, q])])], at(x, y, zc)); for (const q of [-1, 0, 1]) seat(R, x - .02, y + .49, zc + q, -PI / 2, '예배실 의자'); block(R, x + .24, zc - 1.5, x + .24, zc + 1.5) }
      xtree(R, -13.0, 7.1, .95); sign(R, '예배실', null, -6.3, y + 2.72, -1.69, PI, .6, .2); for (const s of [-1, 1]) put(R, [[box(.9, 2.4, .05), '#dcc7a4', M4([s * .45, 1.2, 0])], [box(.03, 1.0, .06), '#3b3634', M4([s * .1, 1.15, .04])]], at(-6.3 + s * 1.15, y, -1.2, s * .9));
      R.P.push([box(1.6, .012, .9), '#2b2b2b', M4([-6.3, y + .006, -2.8])]) }
    // 사랑홀: 회색 접이식 의자, 강대상, TV, 십자가, 흰 탁자
    { rectCove(R, -1.6, -1.2, 9.6, 7.6, Y, '#fff0d0'); downlights(R, -2, -1.6, 10, 8, Y, 1.6); aircon(R, 4, 3.2, Y);
      R.P.push([box(.05, 1.0, .08), '#f6f3ec', M4([-1.9, y + 1.95, 3.4])], [box(.05, .08, .55), '#f6f3ec', M4([-1.9, y + 2.15, 3.4])]); put(R, [[box(.6, 1.1, .5), '#b88a5a', M4([0, .55, 0])], [box(.7, .05, .55), '#a87c50', M4([0, 1.12, 0], [.2, 0, 0])]], at(-.9, y, 1.9, PI / 2)); solid(R, -.9, 1.9, .45); tvSet(R, -1.3, 6.3, PI / 2, cozy);
      for (let r = 0; r < 7; r++) for (const z0 of [-.8, 4.0]) { for (let k = 0; k < 4; k++) chair(R, 'gray', 1.0 + r * .95, z0 + k * .85, -PI / 2, '사랑홀 의자', 0); block(R, 1.25 + r * .95, z0 - .3, 1.25 + r * .95, z0 + 2.85) }
      for (const z of [.6, 5.6]) { R.P.push([box(.8, .04, 1.8), '#f2f1ed', M4([8.9, y + .74, z])], ...legs4(.6, 1.6, .72, '#bdbdbd', .02).map(([g, c, m]) => [g, c, M4([8.9, y, z]).multiply(m)])); solid(R, 8.9, z - .5, .5); solid(R, 8.9, z + .5, .5) } }
  }

  /* ---------- 한 덩어리로 합치기 ---------- */
  const segD = (px, pz, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * t, pz - az - dz * t) };
  const wallOf = (R, x, z, yy) => { let best = null, bd = .42; for (const w of R.walls) { if (yy < w.y0 - .2 || yy > w.y0 + w.h + .2) continue; const d = segD(x, z, w.a, w.b); if (d < bd) { bd = d; best = w } } return best };
  for (const R of [R1, R2]) {
    R.g.updateMatrixWorld(true); const byW = new Map;
    for (const p of R.D) { const e = p[2].elements, w = wallOf(R, e[12], e[14], e[13]); if (!w) { R.P.push(p); continue } if (!byW.has(w)) byW.set(w, []); byW.get(w).push(p) }
    for (const [w, l] of byW) { const m = new T.Mesh(merge(l), SKIN); R.g.add(m); w.o.attach(m) }
    for (const m of R.DM) { const w = wallOf(R, m.position.x, m.position.z, m.position.y); if (w) w.o.attach(m) }
    if (R.F.length) { const fm = new T.Mesh(merge(R.F), frontM); fm.castShadow = fm.receiveShadow = true; R.g.add(fm) }
    const solidM = new T.Mesh(merge(R.P), SKIN); solidM.castShadow = solidM.receiveShadow = true; R.g.add(solidM);
    if (R.GL.length) R.g.add(new T.Mesh(merge(R.GL), glowM)); if (R.PP.length) R.g.add(new T.Mesh(merge(R.PP), paperM));
    for (const [mat, l] of R.TX) { const m = new T.Mesh(mergeUV(l), mat); m.receiveShadow = true; R.g.add(m) }
    R.P = R.GL = R.PP = R.F = R.D = R.DM = null; R.TX.clear();
  }

  /* ---------- 움직임: 바닥 높이, 층 옮김, 부딪힘 ---------- */
  const inR2 = x => x > CX + OFF / 2, loc = x => x - (inR2(x) ? CX + OFF : CX);
  const y = (x, z) => { const r2 = inR2(x), lx = loc(x); if (lx > 16.5 && lx < 18.7 && z < -15 && z > -20) return 2.2 * (-15 - z) / 5; if (z <= -20 && lx > 14.3 && lx < 18.7) return 2.2; if (r2 && lx > 14.3 && lx <= 16.5 && z < -15 && z > -20) return 2.2 + 2.2 * (z + 20) / 5; return r2 ? F2 : 0 };
  const hop = a => { const lx = loc(a.x); if (!inR2(a.x) && lx > 14.3 && lx < 18.7 && a.z < -20.3) return OFF; if (inR2(a.x) && lx > 16.5 && lx < 18.7 && a.z > -19.2 && a.z < -15) return -OFF; return 0 };
  function collide(a, rad) {
    const R = inR2(a.x) ? R2 : R1, r = rad + .06;
    for (let it = 0; it < 2; it++) for (const [x1, z1, x2, z2] of R.segs) { const dx = x2 - x1, dz = z2 - z1, l2 = dx * dx + dz * dz || 1e-6, t = Math.max(0, Math.min(1, ((a.x - x1) * dx + (a.z - z1) * dz) / l2)), px = x1 + dx * t, pz = z1 + dz * t, ex = a.x - px, ez = a.z - pz, d = Math.hypot(ex, ez); if (d < r) { if (d > 1e-4) { a.x = px + ex / d * r; a.z = pz + ez / d * r } else { a.x += -dz / Math.sqrt(l2) * r } } }
    for (const [x, z, s] of R.sol) { const dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz), m = s + rad; if (d < m && d > .001) { a.x += dx / d * (m - d); a.z += dz / d * (m - d) } }
    a.x = Math.max(R.ox - 15.8, Math.min(R.ox + 19.8, a.x)); a.z = Math.max(-22.4, Math.min(7.8, a.z));
  }
  const zone = (x, z) => { const lx = loc(x); if (lx > 14.3 && lx < 18.7 && z < -13) return '초원교회 계단';
    if (!inR2(x)) { if (z > -3) return lx > 12 ? '초원교회 교역자실' : '초원교회 1층 거실'; if (lx > 12) return '초원교회 옆문 로비'; return '초원교회 1층 로비' }
    if (lx > 15 && z > -4) return z > 2 ? '초원교회 Ark 2' : '초원교회 Ark 1'; if (lx > 10) return z > -4 ? '초원교회 2층 복도' : '초원교회 2층 로비';
    if (z > -1.6) return lx < -2 ? '초원교회 예배실' : '초원교회 사랑홀'; if (z > -4) return '초원교회 2층 복도'; if (lx < -9.5) return '초원교회 기도실'; if (lx < 4) return `초원교회 Tube ${lx < -5 ? 2 : lx < -.5 ? 3 : 4}`; return '초원교회 2층 복도' };
  const spots = [
    { k: 'out', x: CX + 5.0, z: 7.0, d: 1.3, t: '밖으로 나가기' }, { k: 'side', x: CX + 19.1, z: -11.1, d: 1.3, t: '옆문으로 나가기' }, { k: 'side', x: CX + 19.1, z: -6.5, d: 1.3, t: '옆문으로 나가기' },
    { k: 'up', x: CX + 13.3, z: -12.3, d: 1.2, t: '엘리베이터 타고 2층 가기' }, { k: 'down', x: CX + OFF + 13.3, z: -12.3, d: 1.2, t: '엘리베이터 타고 1층 가기' },
    { k: 'tea', x: CX - 6.4, z: -1.9, d: 1.5, t: '따뜻한 차 한 잔 받기' }, { k: 'water', x: CX + 1.0, z: -6.3, d: 1.2, t: '시원한 물 한 잔 마시기' }, { k: 'tree', x: CX + 7.4, z: -11.0, d: 1.6, t: '성탄 나무 앞에서 사진 찍기' },
    { k: 'third', x: CX + OFF + 17.55, z: -14.6, d: 1.0, t: '3층은 곧 열려요' }, { k: 'kneel', x: CX + OFF - 13.2, z: 3.2, d: 1.6, t: '무릎 꿇고 조용히 기도하기' }, { k: 'office', x: CX + 16.2, z: -3.6, d: 1.0, t: '교역자실에 인사하기' }];
  const near = a => spots.find(s => Math.hypot(a.x - s.x, a.z - s.z) < s.d);
  // 카메라와 나 사이를 가리는 벽은 숨긴다
  const cross = (ax, az, bx, bz, cx, cz, dx, dz) => { const rx = bx - ax, rz = bz - az, qx = dx - cx, qz = dz - cz, den = rx * qz - rz * qx; if (Math.abs(den) < 1e-9) return false; const t = ((cx - ax) * qz - (cz - az) * qx) / den, u = ((cx - ax) * rz - (cz - az) * rx) / den; return t > 0 && t < 1 && u > -.02 && u < 1.02 };
  let act = 0; const light = new T.PointLight('#ffe4bd', 1.8, 11, 1.4); light.visible = false; scene.add(light);
  function tick(me, cam, on) {
    const r = !on ? 0 : inR2(me.x) ? 2 : 1; if (r !== act) { act = r; R1.g.visible = r === 1; R2.g.visible = r === 2; light.visible = !!r } if (!r) return;
    const R = r === 2 ? R2 : R1, px = me.x - R.ox, pz = me.z, cx = cam.position.x - R.ox, cz = cam.position.z, ex = cx + (cx - px) * .08, ez = cz + (cz - pz) * .08, cy = cam.position.y;
    for (const w of R.walls) w.o.visible = !cross(px, pz, ex, ez, w.a[0], w.a[1], w.b[0], w.b[1]);
    light.position.set(me.x, me.y + 2.4, me.z);
  }
  const clampEye = (e, l) => { const R = inR2(l.x) ? R2 : R1, x0 = R.ox - 15.75, x1 = R.ox + 19.75, z0 = -22.4, z1 = 7.75, dx = e.x - l.x, dz = e.z - l.z; let t = 1; if (e.x > x1 && dx > 0) t = Math.min(t, (x1 - l.x) / dx); if (e.x < x0 && dx < 0) t = Math.min(t, (x0 - l.x) / dx); if (e.z > z1 && dz > 0) t = Math.min(t, (z1 - l.z) / dz); if (e.z < z0 && dz < 0) t = Math.min(t, (z0 - l.z) / dz); t = Math.max(.15, t); if (t < 1) { e.x = l.x + dx * t; e.z = l.z + dz * t; e.y = l.y + (e.y - l.y) * Math.max(t, .45) } };
  const hemiAt = (x, z) => { const w = zone(x, z); return w.includes('예배실') ? .62 : w.includes('계단') ? .95 : w.includes('기도실') ? .9 : 1.25 };
  const entry = k => k === 'side' ? [CX + 18.6, -8.4, -PI / 2, PI / 2] : k === 'up' ? [CX + OFF + 13.3, -11.6, 0, PI] : k === 'down' ? [CX + 13.3, -11.6, 0, PI] : [CX + 5.0, 5.4, PI, 0];
  return { OFF, F2, y, hop, collide, zone, near, tick, hemiAt, entry, clampEye, seats: [...R1.seats, ...R2.seats], regions: [R1, R2] };
}
