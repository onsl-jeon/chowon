// 초원교회 안: 실제 건물 사진과 영상을 보고 지은 1·2·3층.
// 1층은 CX에, 2층은 CX+OFF에, 3층은 CX+2·OFF에 나란히 짓고 계단에서 자리를 옮겨 이어 붙인다.
// 1층: 정문 → 넓은 거실(커피 자리 뒤 주방은 롤 블라인드로 이어짐) → 로비(성탄 나무, 아일랜드 식탁) → 옆문 로비(엘리베이터, 계단, 교역자실). 로비 서쪽 유리 양문 → 화장실 복도 → 작은 현관 → 거실
// 2층: 계단 → 2층 로비·라운지 → Ark 1·2·3 → 곡면 벽 복도 → 소망홀, 사랑홀 / 아치 → 키즈튜브 복도 → Tube 1·2·3·4, 기쁨홀
// 3층: 계단·엘리베이터 → 통유리 로비(카페 탁자, 안내 탁자) → 은혜홀(트인 터널 입구, 계단식 뒷좌석, 맨 뒤 통로와 ㄱ자로 들어가는 자모실·방송실, 강단) / 목양실·새가족실(사진 없이 대략)

export function buildChurch(K) {
  const { T, M4, merge, box, cyl, sph, lathe2, canvasTex, SKIN, scene, CX } = K, TAU = Math.PI * 2, PI = Math.PI;
  const OFF = 70, H1 = 3.5, F2 = 4.4, H2 = 3.3, TOP = F2 + H2, F3 = F2 * 2, H3 = 3.2;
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
  // 2층과 1층 뒤편: 연회색 큰 타일, 회갈색 타일, 주방 작은 타일, 밝은 회목 장판, 단풍 마루, 세로 홈 벽, 가로줄 판벽, 아래 판벽
  const paleT = rep(1024, 1024, (c, w) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = ['#dcd7cf', '#d6d1c8', '#e0dbd3', '#d9d4cb'][(i + j * 3) % 4]; c.fillRect(i * s, j * s, s, s); veins(c, i * s, j * s, s, s, 3, '#bfb6a822', 3) } c.fillStyle = '#c4bdb2'; for (let i = 0; i <= n; i++) { c.fillRect(i * s - 1, 0, 2, w); c.fillRect(0, i * s - 1, w, 2) } }, 3.2);
  const greyT = rep(512, 512, (c, w) => { const n = 2, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = ['#9a948c', '#948e86'][(i + j) % 2]; c.fillRect(i * s, j * s, s, s); veins(c, i * s, j * s, s, s, 2, '#b8b1a622', 3) } c.fillStyle = '#7f7a73'; for (let i = 0; i <= n; i++) { c.fillRect(i * s - 1, 0, 2, w); c.fillRect(0, i * s - 1, w, 2) } }, 1.6);
  const kitT = rep(256, 256, (c, w) => { c.fillStyle = '#8f9397'; c.fillRect(0, 0, w, w); const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = ['#6a6e73', '#646870', '#70747a'][(i * 2 + j) % 3]; c.fillRect(i * s + 2, j * s + 2, s - 4, s - 4) } }, 1.2);
  const vinylT = rep(512, 512, (c, w) => { const n = 8; c.fillStyle = '#b9a790'; c.fillRect(0, 0, w, w); for (let j = 0; j < n; j++) { let x = -rnd() * 200, k = j; while (x < w) { const l = 160 + rnd() * 200; c.fillStyle = ['#d2c1aa', '#cbb9a1', '#d8c8b2', '#c5b39b'][k++ % 4]; c.fillRect(x, j * w / n, l - 2, w / n - 2); c.fillStyle = '#ffffff12'; for (let q = 0; q < 5; q++) c.fillRect(x + rnd() * l, j * w / n + rnd() * w / n, 40 + rnd() * 60, 1); x += l } } }, 2.4);
  const mapleT = rep(512, 512, (c, w) => { const n = 6; c.fillStyle = '#cdb89a'; c.fillRect(0, 0, w, w); for (let j = 0; j < n; j++) { let x = -rnd() * 300, k = j; while (x < w) { const l = 260 + rnd() * 260; c.fillStyle = ['#e2d2b9', '#dccab0', '#e7d8c1', '#d8c5a9'][k++ % 4]; c.fillRect(x, j * w / n, l - 2, w / n - 2); x += l } } }, 2.6);
  const fluteT = rep(256, 256, (c, w) => { c.fillStyle = '#f2f1ed'; c.fillRect(0, 0, w, w); for (let x = 0; x < w; x += 32) { c.fillStyle = '#dedcd6'; c.fillRect(x, 0, 5, w); c.fillStyle = '#ffffff'; c.fillRect(x + 5, 0, 3, w) } }, .5);
  const panelT = rep(256, 256, (c, w) => { c.fillStyle = '#f0e9da'; c.fillRect(0, 0, w, w); c.fillStyle = '#dbd2c0'; c.fillRect(0, 0, w, 2); c.fillRect(0, w / 2, w, 2); c.fillRect(0, 0, 2, w / 2); c.fillRect(w / 2, w / 2, 2, w / 2) }, 1.2);
  const wainGT = rep(512, 512, (c, w, h) => { c.fillStyle = '#f1efea'; c.fillRect(0, 0, w, h); const r = h * (1 - 1.1 / H2); c.fillStyle = '#d6d0c6'; c.fillRect(0, r, w, h - r); c.fillStyle = '#c4bdb2'; c.fillRect(0, r, w, 6); for (let x = 0; x < w; x += 128) c.fillRect(x, r, 3, h - r) }, 1.8, 1);
  const tileWT = rep(256, 256, (c, w) => { c.fillStyle = '#eef0f0'; c.fillRect(0, 0, w, w); for (let k = 0; k < 40; k++) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(rnd() * w, rnd() * w, 3 + rnd() * 6, 0, TAU); c.fill() } c.fillStyle = '#d5d9da'; c.fillRect(0, 0, w, 2); c.fillRect(0, w / 2, w, 2); c.fillRect(0, 0, 2, w) }, 1.2);
  const M = { pale: lam(paleT), greyT: lam(greyT), kit: lam(kitT), vinyl: lam(vinylT), maple: lam(mapleT), flute: lam(fluteT), panel: lam(panelT), wainG: lam(wainGT), tileW: lam(tileWT), stone: lam(stoneT), granite: lam(graniteT), beige: lam(beigeT), marble: lam(marbleT), wood: lam(woodT), wain: lam(wainT), plaster: lam(plasterT), conc: lam(concT), carpet: lam(carpetT), gray: lam(null, { color: '#85827e' }) };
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
  const R1 = reg(CX, 0, H1), R2 = reg(CX + OFF, F2, H2), R3 = reg(CX + OFF * 2, F3, H3); R1.bx = [-15.8, 19.8, -22.4, 7.8]; R2.bx = [-15.8, 21.8, -22.4, 22.8]; R3.bx = [-22.3, 28.3, -22.4, 36.3];
  const at = (x, y, z, ry = 0, s = 1) => M4([x, y, z], [0, ry, 0], s);
  // 가구는 자기 자리(0,0)에서 만들고 at()으로 옮긴다
  const put = (R, parts, m, bag = 'P') => { for (const [g, col, l, sh] of parts) R[bag].push([g, col, l ? m.clone().multiply(l) : m, sh]) };
  const tx = (R, mat, geo, m) => { if (!R.TX.has(mat)) R.TX.set(mat, []); R.TX.get(mat).push([geo, m]) };
  const uvPlane = (w, h, u0, v0, S, fitH) => { const g = new T.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, (u0 + u * w) / S, fitH ? (v0 + v * h) / fitH : (v0 + v * h) / S) } return g };
  function mergeUV(list) { const P = [], N = [], U = [], v = new T.Vector3, n3 = new T.Matrix3; for (const [g0, m] of list) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; n3.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0) } } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g }
  const flat = (R, x1, z1, x2, z2, mat, y) => { const w = x2 - x1, d = z2 - z1, S = mat.userData.S || 2.4; tx(R, mat, uvPlane(w, d, x1, -z2, S), M4([(x1 + x2) / 2, y, (z1 + z2) / 2], [-PI / 2, 0, 0])) };
  // 꺾인 모양 바닥과 천장: pts는 [x, z] 목록, down이면 아래를 보는 천장
  const poly = (R, pts, mat, y, down) => { const g = new T.ShapeGeometry(new T.Shape(pts.map(([x, z]) => new T.Vector2(x, down ? z : -z)))), uv = g.attributes.uv, S = mat.userData.S || 2.4; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / S, uv.getY(i) / S); tx(R, mat, g, M4([0, y, 0], [down ? PI / 2 : -PI / 2, 0, 0])) };
  const roof = (R, x1, z1, x2, z2, y, mat = M.ceil) => tx(R, mat, new T.PlaneGeometry(x2 - x1, z2 - z1), M4([(x1 + x2) / 2, y, (z1 + z2) / 2], [PI / 2, 0, 0]));
  // 벽: (x1,z1)→(x2,z2). gaps: [시작, 끝, 윗선, 아랫선, 지나갈 수 있음]. A면은 진행 방향의 오른쪽(가로벽이면 +z 쪽)
  function wall(R, x1, z1, x2, z2, o = {}) {
    const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, y0 = o.y0 ?? R.base, h = o.h ?? R.H, t = o.t ?? .16, col = o.col ?? '#f3f0ea';
    const grp = new T.Group; grp.position.set(x1, 0, z1); grp.rotation.y = Math.atan2(-dz, dx); R.g.add(grp);
    const gaps = (o.gaps || []).map(([s, e, top = 2.3, sill = 0, pass = sill === 0]) => ({ s, e, top, sill, pass })).sort((a, b) => a.s - b.s), pcs = []; let u = 0;
    for (const q of gaps) { if (q.s > u) pcs.push([u, q.s, 0, h]); if (q.sill > 0) pcs.push([q.s, q.e, 0, q.sill]); if (q.top < h) pcs.push([q.s, q.e, q.top, h]); u = q.e } if (u < L) pcs.push([u, L, 0, h]);
    const P = [], F = new Map; for (const [a, b, ya, yb] of pcs) { P.push([box(b - a, yb - ya, t), col, M4([(a + b) / 2, y0 + (ya + yb) / 2, 0])]); if (ya === 0 && o.base !== null) P.push([box(b - a, .09, t + .03), o.base || '#c8b89f', M4([(a + b) / 2, y0 + .045, 0])]); for (const [s, mat] of [[1, o.A], [-1, o.B]]) if (mat) { const S = mat.userData.S || 2.4, fit = mat.userData.fit ? h : 0; if (!F.has(mat)) F.set(mat, []); F.get(mat).push([uvPlane(b - a, yb - ya, s > 0 ? a : L - b, ya + (fit ? 0 : y0), S, fit), M4([(a + b) / 2, y0 + (ya + yb) / 2, s * (t / 2 + .004)], [0, s > 0 ? 0 : PI, 0])]) } }
    const body = new T.Mesh(merge(P), frontM); body.receiveShadow = true; grp.add(body); for (const [mat, l] of F) { const m = new T.Mesh(mergeUV(l), mat); m.receiveShadow = true; grp.add(m) }
    if (o.coll !== false) { let s0 = 0; const seg = (a, b) => b - a > .01 && R.segs.push([R.ox + x1 + ux * a, z1 + uz * a, R.ox + x1 + ux * b, z1 + uz * b, ...(o.lv ? [y0, y0 + h] : [])]); for (const q of gaps) if (q.pass) { seg(s0, q.s); s0 = q.e } seg(s0, L) }
    R.walls.push({ a: [x1, z1], b: [x2, z2], o: grp, y0, h }); return grp;
  }
  const block = (R, x1, z1, x2, z2, ...yr) => R.segs.push([R.ox + x1, z1, R.ox + x2, z2, ...yr]);
  const solid = (R, x, z, r, ...yr) => R.sol.push([R.ox + x, z, r, ...yr]);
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
    charcoal: () => [[box(.5, .08, .48), '#4a4b4e', M4([0, .45, 0])], [box(.5, .38, .06), '#4a4b4e', M4([0, .74, -.23], [-.15, 0, 0])], ...legs4(.44, .42, .44, '#2b2b2b', .014)],
    fold: () => [[box(.44, .07, .42), '#beb7ac', M4([0, .45, .02])], [box(.44, .3, .05), '#a9a49c', M4([0, .8, -.2], [-.1, 0, 0])], [box(.03, .9, .025), '#bab6af', M4([.21, .45, -.08], [.15, 0, 0])], [box(.03, .9, .025), '#bab6af', M4([-.21, .45, -.08], [.15, 0, 0])], [box(.025, .5, .025), '#bab6af', M4([.21, .25, .16], [-.3, 0, 0])], [box(.025, .5, .025), '#bab6af', M4([-.21, .25, .16], [-.3, 0, 0])]],
    mfold: () => [[box(.42, .05, .4), '#8f8b86', M4([0, .45, .02])], [box(.42, .3, .03), '#6b6966', M4([0, .78, -.2], [-.08, 0, 0])], [box(.02, .9, .02), '#4b4a48', M4([.2, .45, -.08], [.12, 0, 0])], [box(.02, .9, .02), '#4b4a48', M4([-.2, .45, -.08], [.12, 0, 0])], [box(.02, .5, .02), '#4b4a48', M4([.2, .25, .16], [-.3, 0, 0])], [box(.02, .5, .02), '#4b4a48', M4([-.2, .25, .16], [-.3, 0, 0])]],
    arm: () => [[box(.66, .14, .62), '#e3dacb', M4([0, .38, .02])], [box(.62, .5, .14), '#e6ddcf', M4([0, .72, -.26], [-.25, 0, 0])], [box(.05, .05, .7), '#b08454', M4([.34, .58, 0])], [box(.05, .05, .7), '#b08454', M4([-.34, .58, 0])], ...legs4(.66, .6, .56, '#b08454', .025)],
    lounge: () => [[box(.56, .06, .5), '#e6e2da', M4([0, .4, .02])], [box(.6, .03, .54), '#c36a33', M4([0, .37, .02])], [box(.56, .42, .05), '#e6e2da', M4([0, .74, -.26], [-.2, 0, 0])], [box(.62, .46, .03), '#c36a33', M4([0, .74, -.28], [-.2, 0, 0])], ...legs4(.5, .44, .38, '#1f1f1f', .014)]
  };
  const sitH = { charcoal: .49, fold: .49, mfold: .48, arm: .46, taupe: .5, orange: .51, white: .49, rope: .49, gray: .5, shell: .5, mustard: .49, sling: .42, lounge: .44 };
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

  const wcIconT = (fem) => canvasTex(128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#1d1d1d'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 34, 16, 0, TAU); c.stroke(); c.beginPath(); if (fem) { c.moveTo(w / 2 - 14, 58); c.lineTo(w / 2 + 14, 58); c.lineTo(w / 2 + 26, 150); c.lineTo(w / 2 - 26, 150); c.closePath() } else { c.moveTo(w / 2 - 20, 58); c.lineTo(w / 2 + 20, 58); c.lineTo(w / 2 + 12, 160); c.lineTo(w / 2 - 12, 160); c.closePath() } c.stroke(); c.beginPath(); c.moveTo(w / 2, 160); c.lineTo(w / 2, 230); c.lineTo(w - 10, 230); c.stroke() });
  const mensDoorT = () => canvasTex(256, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0e6d2'); gr.addColorStop(1, '#e0d3bb'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d1d1d'; c.lineWidth = 14; c.strokeRect(0, 0, w, h); c.fillStyle = '#3a3a3a'; c.fillRect(w * .1, h * .42, 6, 50); c.strokeStyle = '#2b2b2b'; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, 120, 8, 0, TAU); c.moveTo(w / 2 - 9, 132); c.lineTo(w / 2 + 9, 132); c.lineTo(w / 2 + 6, 175); c.lineTo(w / 2 - 6, 175); c.closePath(); c.stroke(); c.fillStyle = '#2b2b2b'; c.textAlign = 'center'; c.font = '600 22px "IBM Plex Sans KR",sans-serif'; c.fillText('남자화장실', w / 2, 212); c.font = '400 13px "IBM Plex Sans KR",sans-serif'; c.fillText("Men's Restroom", w / 2, 232) });
  const tintG = new T.MeshLambertMaterial({ color: '#3a4650', emissive: '#1d272e', emissiveIntensity: .3, transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide });
  /* ===================== 1층 ===================== */
  { const R = R1, H = H1;
    // 바닥과 천장
    flat(R, -16, 2.2, 8, 8, M.stone, 0); flat(R, -5.2, -3, 8, 2.2, M.stone, 0); flat(R, -16, -3, -12.6, 2.2, M.stone, 0); flat(R, -12.6, -3, -5.2, 2.2, M.kit, 0); flat(R, -16, -6, 0, -3, M.greyT, 0); flat(R, 10.05, -13, 12, -9, M.granite, 0); flat(R, 0, -13, 9.4, -7, M.beige, .002); flat(R, 0, -7, 12, -3, M.granite, 0); flat(R, 9.4, -9, 12, -7, M.granite, 0); flat(R, 12, -13, 20, -3, M.granite, 0); flat(R, 12, -3, 20, 4, M.carpet, 0); flat(R, 14.4, -22.6, 18.6, -13, M.granite, 0);
    for (const [a, b, c, d] of [[12, -13, 20, -12.85], [12, -3.15, 20, -3], [19.85, -13, 20, -3], [0, -7.08, 9.4, -6.92]]) R.P.push([box(c - a, .006, d - b), '#b58f80', M4([(a + c) / 2, .004, (b + d) / 2])]);
    for (const [a, b, c, d] of [[-16, -3, 8, 8], [0, -13, 12, -3], [12, -13, 20, -3], [12, -3, 20, 4], [-16, -6, 0, -3]]) roof(R, a, b, c, d, H);
    // 둘레벽과 칸막이
    wall(R, -16, 8, 8, 8, { gaps: [[2.6, 18.8, 2.95, .95], [19.4, 22.6, 2.9, 0, false]] });
    wall(R, -16, -6, -16, 8, { gaps: [[.6, 2.4, 2.3, .02, false]] }); wall(R, 8, 8, 8, -3);
    // 거실 뒤: 회색 라운지 유리 칸막이 → 홈 기둥 → 창고 문 → 주방 문. 커피 자리 벽(x -5.2)이 주방과 거실 사이, 하얀 롤 블라인드로 이어진다
    wall(R, 0, -3, -5.2, -3, { gaps: [[.8, 4.8, 3.05, .02, false]] }); wall(R, -5.2, -3, -7.8, -3, { gaps: [[1.3, 2.2, 2.2, 0, false]] }); wall(R, -7.8, -3, -12.6, -3, { B: M.tileW, gaps: [[2.0, 3.0, 2.3]] }); wall(R, -12.6, -3, -13, -3);
    wall(R, -5.2, -3, -5.2, 2.2, { A: M.tileW, gaps: [[1.6, 4.4, 2.75, .95, false]] }); wall(R, -12.6, 2.2, -5.2, 2.2, { B: M.tileW }); wall(R, -12.6, -3, -12.6, 2.2, { B: M.tileW, gaps: [[1.4, 3.8, 3.05, 2.55, false]] });
    wall(R, -7.8, -3, -7.8, -1.6); wall(R, -7.8, -1.6, -5.2, -1.6, { A: M.tileW });
    // 복도 남쪽: 여자화장실(열림), 남자화장실, 흰 판, 흰 문, 사다리 계단 방. 서쪽 끝 검은 틀 유리 양문, 그 너머 작은 현관
    wall(R, -13, -6, 0, -6, { gaps: [[2.0, 3.4, 2.4, 0, false], [11.4, 12.4, 2.3, 0, false]] }); wall(R, -16, -6, -13, -6); wall(R, -13, -6, -13, -3, { gaps: [[.35, 2.65, 2.6]] });
    wall(R, -1.6, -6, -1.6, -7.6); wall(R, -1.6, -7.6, 0, -7.6); wall(R, -11.2, -6, -11.2, -9.2); wall(R, -11.2, -9.2, -9.4, -9.2); wall(R, -9.4, -9.2, -9.4, -6);
    wall(R, 0, -3, 20, -3, { B: M.marble, gaps: [[3.6, 6.0, 2.6], [15.5, 16.9, 2.45]] });
    wall(R, 0, -3, 0, -13, { A: M.marble, gaps: [[.4, 2.8, 2.6]] });
    wall(R, 0, -13, 9.4, -13, { A: M.marble, gaps: [[.6, 4.4, 3.2, .04, false], [5.0, 8.8, 3.2, .04, false]] });
    wall(R, 9.4, -13, 9.4, -9, { A: M.marble, gaps: [[.6, 2.4, 2.6, .05, false]] }); wall(R, 9.4, -9, 12, -9, { A: M.marble, B: M.marble }); wall(R, 10.05, -13, 10.05, -9, { B: M.marble });
    wall(R, 12, -4.2, 12, -3, { A: M.marble, B: M.marble });
    wall(R, 10.05, -13, 20, -13, { A: M.marble, gaps: [[.55, 1.55, 2.4, .02, false], [2.35, 4.15, 2.4, .02, false], [5.85, 8.05, 2.45]] });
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
    slat(2.0, 5.2); slat(-4.4, 3.0); slat(.9, -2.1); slat(7.4, -1.9, .5);
    // 천장: 타원 간접등, 다운라이트, 냉난방기
    cove(R, -2, 2.8, 3.2, 2.0, H); cove(R, 4.8, 4.6, 2.2, 1.5, H); cove(R, 5.2, .2, 1.4, .9, H); rectCove(R, -16, 2.2, -9.6, 8, H);
    downlights(R, -16, -3, 8, 8, H, 1.7); for (const [x, z] of [[-2, 2.8], [3.2, .4], [-9, 1.5]]) aircon(R, x, z, H);
    // 창가: 주황 의자와 둥근 탁자
    for (let k = 0; k < 5; k++) { const x = -11.5 + k * 3; roundT(R, x, 7.1, .3); chair(R, 'orange', x - .62, 7.05, 0, '창가 의자'); chair(R, 'orange', x + .62, 7.05, 0, '창가 의자') }
    for (const x of [-13.1, -7.2, -1.3]) R.P.push([box(.34, .55, .34), '#d8bd92', M4([x, .28, 7.45])]), R.GL.push([box(.26, .08, .26), '#ffcf86', M4([x, .57, 7.45])]);
    // 공부 자리: 흰 긴 탁자 둘, 원판 조명, 흰 의자
    for (const x of [-11.4, -9.0]) { put(R, [[box(2.4, .05, 1.0), '#f6f5f2', M4([0, .74, 0])], [box(.06, .72, .9), '#c46a3e', M4([-.95, .37, 0], [0, 0, .12])], [box(.06, .72, .9), '#c46a3e', M4([.95, .37, 0], [0, 0, -.12])]], at(x, 0, 4.6)); lampDisc(R, x - .7, .76, 4.6) }
    block(R, -12.6, 4.15, -7.8, 4.15); block(R, -12.6, 5.05, -7.8, 5.05); block(R, -12.6, 4.15, -12.6, 5.05); block(R, -7.8, 4.15, -7.8, 5.05);
    for (let k = 0; k < 5; k++) { const x = -12.3 + k * .96; chair(R, 'white', x, 3.72, 0, '공부 자리 의자'); chair(R, 'white', x, 5.48, PI, '공부 자리 의자') }
    // 나무 탁자와 줄 의자
    R.P.push([box(1.7, .07, .9), '#b8a184', M4([-6.3, .74, 4.9])], ...legs4(1.5, .75, .72, '#a58e70', .04).map(([g, c, m]) => [g, c, M4([-6.3, 0, 4.9]).multiply(m)])); solid(R, -6.3, 4.9, .7); solid(R, -6.8, 4.9, .5); solid(R, -5.8, 4.9, .5);
    for (const dx of [-.45, .45]) { chair(R, 'rope', -6.3 + dx, 4.15, 0, '나무 탁자 의자'); chair(R, 'rope', -6.3 + dx, 5.65, PI, '나무 탁자 의자') }
    // 소파 자리: 흰 소파, 그림, 주황 라운지 의자, 둥근 협탁, 파란 스툴
    sofa(R, -15.45, .4, PI / 2, 3.1, '#e9e5dd', ['#f3f0ea', '#e2ddd3']); sofa(R, -15.45, 4.4, PI / 2, 3.1, '#e9e5dd', ['#f3f0ea', '#e2ddd3']);
    picture(R, dunes, -15.9, 2.0, 2.4, PI / 2, 2.3, 1.45);
    chair(R, 'lounge', -13.3, 1.0, -PI / 2 + .3, '라운지 의자'); chair(R, 'lounge', -13.7, 3.7, -PI / 2 - .2, '라운지 의자'); chair(R, 'lounge', -13.6, 5.6, -PI / 2 - .4, '라운지 의자');
    for (const [x, z] of [[-14.2, 2.4], [-14.3, 6.6]]) { R.P.push([cyl(.36, .3, .05, 24), '#cbb999', M4([x, .45, z])], [cyl(.22, .26, .42, 20), '#c2af90', M4([x, .21, z])]); solid(R, x, z, .38) }
    pouf(R, -13.5, 7.0); put(R, [[sph(.28, 12, 10), '#2a2826', M4([0, .3, 0])], [cyl(.12, .2, .6, 12), '#6e6152', M4([0, .8, 0])]], at(-15.5, 0, 7.5)); for (let k = 0; k < 24; k++) R.GL.push([sph(.025, 5, 4), '#fff3c4', M4([-15.5 + (rnd() - .5) * .6, 1.2 + rnd() * .9, 7.5 + (rnd() - .5) * .6])]);
    R.GL.push([box(.32, .32, .32), '#fff1d8', M4([-15.5, .16, -2.5])]); R.P.push([box(.06, .34, .34), '#b52030', M4([-15.5, .17, -2.5])]); plant(R, -14.6, -2.45, 'poin');
    for (const x of [-10.0, -8.2]) { R.P.push([box(1.0, .05, .4), '#f3efe7', M4([x, .45, 2.62])], ...legs4(.9, .32, .44, '#d9c3a3', .02).map(([g, c, m]) => [g, c, M4([x, 0, 2.62]).multiply(m)])); solid(R, x, 2.62, .4) } plant(R, -11.6, 2.6, 'leaf', .8); put(R, [[cyl(.09, .12, .3, 12), '#e8f0ee', M4([0, .62, 0])], [sph(.2, 8, 6), '#9a1f33', M4([0, .9, 0])], [sph(.14, 8, 6), '#3d6c39', M4([.1, .82, .05])]], at(-8.0, 0, 2.62));
    // 가운데 흰 천 탁자
    const cloth = (x, z, ry) => { put(R, [[box(2.4, .05, .85), '#f5f1e6', M4([0, .76, 0])], [box(2.44, .42, .02), '#f2ede1', M4([0, .55, .44])], [box(2.44, .42, .02), '#f2ede1', M4([0, .55, -.44])], [box(.02, .42, .86), '#f2ede1', M4([1.22, .55, 0])], [box(.02, .42, .86), '#f2ede1', M4([-1.22, .55, 0])], [box(.05, .34, .05), '#1f1f1f', M4([.9, .17, .3])], [box(.05, .34, .05), '#1f1f1f', M4([.9, .17, -.3])], [box(.05, .34, .05), '#1f1f1f', M4([-.9, .17, .3])], [box(.05, .34, .05), '#1f1f1f', M4([-.9, .17, -.3])]], at(x, 0, z, ry)); for (const q of [-.8, 0, .8]) solid(R, x + Math.cos(ry) * q, z - Math.sin(ry) * q, .5) };
    cloth(-1.2, 3.4, 0);
    // 커피 자리: 검은 상판과 커피 머신. 위쪽 하얀 판은 주방과 이어지는 롤 블라인드(주방 쪽에서도 같은 블라인드가 보인다)
    { const p = [[box(.6, .9, 2.6), '#f4f2ee', M4([-4.82, .45, 0])], [box(.66, .05, 2.7), '#1d1d1f', M4([-4.8, .92, 0])]]; for (const [dz, w, h, col] of [[-.95, .3, .5, '#1c1c1c'], [-.5, .3, .42, '#dcdcda'], [-.05, .34, .38, '#c9c9c7'], [.4, .34, .38, '#c9c9c7'], [.85, .2, .14, '#b9b9b6']]) p.push([box(.38, h, w), col, M4([-4.98, .95 + h / 2, dz])]); for (const dz of [-1.55, 1.55]) p.push([box(.1, H, .5), '#c9ab8a', M4([-5.07, H / 2, dz])]); R.P.push(...p); block(R, -4.5, -1.35, -4.5, 1.35);
      const bt = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#efe9dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2dbcb'; for (let y = 0; y < h; y += 10) c.fillRect(0, y, w, 1); c.fillStyle = '#d6cfbf'; c.fillRect(0, h - 8, w, 8) }), bm = new T.MeshLambertMaterial({ map: bt, side: T.DoubleSide });
      for (let k = 0; k < 3; k++) { const m = new T.Mesh(new T.PlaneGeometry(.9, 1.78), bm); m.position.set(-5.2, 1.85, -.93 + k * .93); m.rotation.y = PI / 2; R.g.add(m); R.DM.push(m) } R.D.push([box(.14, .1, 2.8), '#f4f1ea', M4([-5.2, 2.72, 0])]) }
    // 유리 칸막이와 회색 라운지
    pane(R, tintG, -2.8, -3, 4.0, .02, 3.03, 0, 0); for (let k = 0; k <= 4; k++) R.P.push([box(.05, 3.05, .07), '#2b2b2d', M4([-4.8 + k, 1.52, -3])]); R.P.push([box(4.05, .06, .07), '#2b2b2d', M4([-2.8, 2.45, -3])]);
    sofa(R, -2.8, -2.35, 0, 2.0, '#45484c', ['#9c1e2c', '#2f4a32', '#9c1e2c']);
    for (const x of [-4.1, -3.3, -2.3, -1.5]) chair(R, 'sling', x, -.55, PI, '라운지 의자');
    for (const x of [-3.7, -1.9]) { R.P.push([cyl(.38, .38, .03, 24), '#f6f6f4', M4([x, .42, -1.45], [0, 0, 0], [1.3, 1, 1])], [cyl(.015, .015, .42, 6), '#222', M4([x, .21, -1.45])]); solid(R, x, -1.45, .4) }
    pouf(R, -4.25, -1.95); lampShade(R, -4.75, -2.6); lampShade(R, -.45, -2.5); plant(R, -.35, -1.5, 'palm', 1.2); R.GL.push([box(.3, .3, .3), '#fff1d8', M4([.05, .15, -2.6])]);
    // 로비 문 옆 둥근 탁자와 의자 둘, 포인세티아
    roundT(R, 2.3, -2.45, .3); chair(R, 'taupe', 1.75, -2.35, PI / 2, '의자'); chair(R, 'taupe', 2.85, -2.35, -PI / 2, '의자'); R.P.push([box(.24, .14, .13), '#2a2a2a', M4([2.3, .82, -2.45])]); plant(R, 6.6, -2.6, 'poin');
    // 검은 네모 탁자와 팔걸이 의자, TV와 시계
    sqTable(R, 4.3, 1.4); sqTable(R, 6.3, 3.9); tvSet(R, 7.3, .5, -PI / 2, cozy); lampShade(R, 7.3, 2.4);
    put(R, [[cyl(.22, .22, .04, 24), '#f4f2ee', M4([0, 0, 0], [PI / 2, 0, 0])], [box(.02, .14, .01), '#222', M4([0, .04, .03])], [box(.1, .02, .01), '#222', M4([.04, 0, .03])]], at(7.35, 2.3, -1.38, 0));

    /* 화장실 복도: 회색 타일, 거실 쪽 유리 칸막이, 화병·화분·스탠드, 홈 기둥, 창고 문, 주방 문, 높은 둥근 탁자 */
    downlights(R, -13, -6, 0, -3, H, 1.6); downlights(R, -16, -6, -13, -3, H, 1.5);
    R.P.push([box(.42, 1.0, .42), '#1b1b1d', M4([-.9, .5, -3.4])], [cyl(.1, .14, .42, 14), '#f2f2f0', M4([-.9, 1.21, -3.4])]); solid(R, -.9, -3.4, .3);
    for (let k = 0; k < 16; k++) R.P.push([sph(.035, 6, 5), '#7a1f3a', M4([-.9 + Math.cos(k * 1.7) * (.06 + k * .014), 1.48 + k * .045, -3.4 + Math.sin(k * 1.7) * (.06 + k * .014)])]);
    R.P.push([box(.46, .62, .46), '#f4f4f2', M4([-1.7, .31, -3.42])]); put(R, [[cyl(.02, .03, .9, 6), '#6b4f3a', M4([0, 1.05, 0])], [sph(.34, 10, 8), '#3f6c38', M4([0, 1.6, 0], [0, 0, 0], [1, 1.15, 1])], [sph(.24, 8, 6), '#4d7d43', M4([.18, 1.32, .1])]], at(-1.7, 0, -3.42)); solid(R, -1.7, -3.42, .32);
    lampShade(R, -2.5, -3.35);
    { const p = [[cyl(.3, .3, H, 24), '#cdb193', M4([-5.2, H / 2, -3.12])]]; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; p.push([box(.03, H, .04), '#b8987a', M4([-5.2 + Math.cos(a) * .305, H / 2, -3.12 + Math.sin(a) * .305], [0, -a, 0])]) } R.P.push(...p); solid(R, -5.2, -3.12, .34) }
    openLeaf(R, -7.4, -3.02, PI / 2, .9, 2.15, canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#f3f1ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#9a9a96'; c.fillRect(w * .8, h * .5, 6, 16) })); block(R, -7.4, -3.0, -7.4, -3.95);
    R.P.push([box(2.5, 2.8, .02), '#2b2c2e', M4([-6.5, 1.4, -1.7])], [box(.02, 2.8, 1.3), '#2b2c2e', M4([-7.7, 1.4, -2.3])], [box(.02, 2.8, 1.3), '#2b2c2e', M4([-5.3, 1.4, -2.3])], [box(.6, .5, .4), '#6b5a46', M4([-6.0, .25, -2.0])], [box(.5, .9, .4), '#4a4440', M4([-7.2, .45, -2.0])]);
    frame(R, -10.3, -3.0, 1.0, 2.3, 0, '#f2f0ea', .2);
    for (const x of [-12.1, -11.45]) { put(R, [[cyl(.3, .3, .03, 20), '#1d1d1f', M4([0, 1.02, 0])], [cyl(.025, .025, 1.0, 8), '#1d1d1f', M4([0, .5, 0])], [cyl(.2, .22, .02, 14), '#1d1d1f', M4([0, .01, 0])]], at(x, 0, -3.5)); solid(R, x, -3.5, .3) }
    // 남쪽: 여자화장실(열린 청동 틀 문), 남자화장실(불투명 유리), 흰 판, 흰 문, 사다리 계단 방
    const icon = (fem, x) => { const m = new T.Mesh(new T.PlaneGeometry(.18, .36), new T.MeshLambertMaterial({ map: wcIconT(fem), transparent: true, side: T.DoubleSide })); m.position.set(x, 2.42, -5.78); m.rotation.y = PI / 2; R.g.add(m); R.DM.push(m); R.D.push([box(.03, .03, .3), '#1d1d1d', M4([x, 2.66, -5.85])]) };
    icon(true, -.42); icon(false, -2.02);
    R.D.push([box(.06, 2.35, .1), '#6e5236', M4([-1.63, 1.17, -5.95])], [box(.06, 2.35, .1), '#6e5236', M4([-.57, 1.17, -5.95])], [box(1.12, .06, .1), '#6e5236', M4([-1.1, 2.33, -5.95])]);
    openLeaf(R, -.6, -6.05, PI / 2, .95, 2.25, canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#3b2c22'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8d0c2'; c.fillRect(14, 14, w - 28, h - 28) }));
    R.P.push([box(1.5, 2.6, .02), '#e8dcc6', M4([-.8, 1.3, -7.5])], [box(1.5, .02, 1.5), '#cfc3ad', M4([-.8, .01, -6.8])]); roof(R, -1.6, -7.6, 0, -6, 2.8);
    { const m = new T.Mesh(new T.PlaneGeometry(1.0, 2.3), new T.MeshLambertMaterial({ map: mensDoorT() })); m.position.set(-2.7, 1.15, -5.91); R.g.add(m); R.DM.push(m) }
    R.D.push([box(.9, 2.4, .02), '#f6f5f2', M4([-4.1, 1.2, -5.91])], [box(.92, .02, .03), '#dcd8d0', M4([-4.1, 2.41, -5.91])]);
    { const m = new T.Mesh(new T.PlaneGeometry(.95, 2.2), new T.MeshLambertMaterial({ map: canvasTex(128, 300, (c, w, h) => { c.fillStyle = '#f4f3ef'; c.fillRect(0, 0, w, h); c.strokeStyle = '#dcd8d0'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = '#8f8f8b'; c.fillRect(w * .78, h * .5, 6, 18); c.fillStyle = '#e1e5e8'; c.fillRect(w * .3, h * .28, w * .4, h * .08) }) })); m.position.set(-7.1, 1.1, -5.91); R.g.add(m); R.DM.push(m) }
    { const p = [[box(1.8, .02, 3.2), '#55575a', M4([-10.3, .01, -7.6])]]; for (const x of [-10.9, -9.75]) p.push([box(.07, 4.2, .16), '#b28b5e', M4([x, 1.65, -7.7], [-.62, 0, 0])]); for (let k = 0; k < 13; k++) p.push([box(1.1, .04, .2), '#c49a68', M4([-10.32, .2 + k * .25, -6.62 - k * .179])]); R.P.push(...p); roof(R, -11.2, -9.2, -9.4, -6, H) }
    // 서쪽 끝 검은 틀 유리 양문(열림), 비상구 표시. 작은 현관의 흰 양문은 밖으로 나가는 문
    for (const z of [-5.65, -3.35]) R.D.push([box(.08, 2.6, .07), '#26282a', M4([-13, 1.3, z])]); R.D.push([box(.08, .07, 2.4), '#26282a', M4([-13, 2.6, -4.5])]); pane(R, tintG, -12.9, -4.5, 2.3, 2.64, .7, PI / 2, 0); exitSign(R, -12.9, 3.12, -4.5, PI / 2);
    for (const hz of [-5.65, -3.35]) { put(R, [[box(1.1, .07, .05), '#26282a', M4([.55, 2.55, 0])], [box(1.1, .07, .05), '#26282a', M4([.55, .04, 0])], [box(.07, 2.58, .05), '#26282a', M4([1.07, 1.29, 0])], [box(.03, .5, .07), '#b88a4a', M4([.92, 1.1, 0])]], at(-13, 0, hz, PI), 'D'); pane(R, clear, -13.55, hz, 1.0, .07, 2.45, 0, 0) } block(R, -13, -5.65, -14.1, -5.65);
    { const m = new T.Mesh(new T.PlaneGeometry(1.8, 2.3), new T.MeshLambertMaterial({ map: canvasTex(256, 330, (c, w, h) => { c.fillStyle = '#f4f3ef'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d6d2ca'; c.lineWidth = 5; c.strokeRect(4, 4, w / 2 - 6, h - 8); c.strokeRect(w / 2 + 2, 4, w / 2 - 6, h - 8); c.fillStyle = '#8f8f8b'; c.fillRect(w / 2 - 22, h * .48, 8, 26); c.fillRect(w / 2 + 14, h * .48, 8, 26) }) })); m.position.set(-15.91, 1.15, -4.5); m.rotation.y = PI / 2; R.g.add(m); R.DM.push(m); exitSign(R, -15.9, 2.55, -4.5, PI / 2) }

    /* 주방: 짙은 회색 작은 타일, 스테인리스 배수 홈, 흰 무늬 타일 벽, 벽걸이 선풍기, 긴 개수대, 화구와 후드, 선반, 세탁기, 은색 덕트 */
    R.P.push([box(5.6, .006, .16), '#c9ccce', M4([-9.1, .004, .75])], [box(3.8, .006, .16), '#c9ccce', M4([-10.0, .004, -1.85])]);
    for (let k = 0; k < 28; k++) R.P.push([box(.012, .008, .12), '#7d8184', M4([-11.85 + k * .2, .006, .75])]);
    exitSign(R, -5.32, 3.0, 0, -PI / 2); R.D.push([box(.14, .1, 2.8), '#f4f1ea', M4([-5.3, 2.72, 0])]);
    R.P.push([box(.62, .9, .62), '#e9e9e7', M4([-5.72, .45, -1.05])], [cyl(.22, .22, .02, 18), '#4a4d50', M4([-5.72, .905, -1.05])], [box(.58, .04, .5), '#d8d8d6', M4([-5.72, 1.12, -1.4], [-1.25, 0, 0])]); solid(R, -5.72, -1.05, .42);
    R.P.push([cyl(.2, .2, 3.2, 16), '#c9ccd0', M4([-7.2, 3.12, -.9], [0, 0, PI / 2])], [cyl(.2, .2, .9, 16), '#c9ccd0', M4([-5.6, 2.67, -.9])], [sph(.2, 12, 10), '#c9ccd0', M4([-5.6, 3.12, -.9])]);
    { const p = [[box(5.9, .05, .7), '#c3c7ca', M4([-8.95, .87, 1.77])], [box(5.9, .03, .66), '#b8bcbf', M4([-8.95, .2, 1.77])], [box(5.9, .2, .03), '#c3c7ca', M4([-8.95, .97, 2.1])]];
      for (const x of [-11.85, -9.9, -8.0, -6.05]) for (const z of [1.47, 2.07]) p.push([box(.04, .87, .04), '#aeb2b5', M4([x, .435, z])]);
      for (const x of [-10.9, -10.3, -7.2]) p.push([box(.5, .06, .45), '#6f7376', M4([x, .86, 1.75])], [cyl(.015, .015, .35, 6), '#c9ccce', M4([x, 1.07, 2.0])], [box(.03, .03, .2), '#c9ccce', M4([x, 1.24, 1.92])]);
      for (let k = 0; k < 16; k++) p.push([box(.1, .14 + (k % 3) * .06, .1), ['#2e6fd1', '#e8e8e6', '#d84c4c', '#f2c84b', '#5fb84d'][k % 5], M4([-11.6 + k * .34, .29 + (k % 3) * .03, 1.75])]);
      R.P.push(...p); block(R, -11.95, 1.4, -5.95, 1.4) }
    for (const [x, z, ry] of [[-10.6, 2.08, PI], [-7.4, 2.08, PI], [-12.5, -2.2, PI / 2]]) put(R, [[cyl(.24, .24, .03, 20), '#e9e9e7', M4([0, 0, .2], [PI / 2, 0, 0])], [cyl(.07, .07, .14, 10), '#dcdcda', M4([0, 0, .1], [PI / 2, 0, 0])], [box(.06, .25, .06), '#dcdcda', M4([0, -.1, .02])]], at(x, 2.65, z, ry), 'D');
    { const p = [[box(.75, .82, 1.7), '#bfc2c5', M4([-12.12, .41, -.4])], [box(.77, .03, 1.72), '#9ea2a5', M4([-12.12, .835, -.4])]]; for (const dz of [-.55, 0, .55]) p.push([cyl(.17, .17, .05, 16), '#1d1d1f', M4([-12.12, .87, -.4 + dz])]);
      p.push([cyl(.22, .2, .38, 16), '#b9bcbf', M4([-12.12, 1.08, -.95])], [box(.95, .45, 2.0), '#c9ccce', M4([-12.05, 2.25, -.4])], [box(.9, .05, 1.95), '#9fa3a6', M4([-12.03, 2.02, -.4])]); R.P.push(...p); block(R, -11.72, -1.3, -11.72, .5) }
    { const wm = bas(canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#4b5258'; c.fillRect(0, 0, w, h); c.fillStyle = '#6f7a82'; c.fillRect(6, 6, w / 2 - 9, h - 12); c.fillRect(w / 2 + 3, 6, w / 2 - 9, h - 12); c.fillStyle = '#1d1e20'; c.fillRect(0, 0, w, 4); c.fillRect(0, h - 4, w, 4); c.fillRect(w / 2 - 3, 0, 6, h) })); wm.userData = { S: 2.4, fit: 1 }; pane(R, wm, -12.6, -.4, 2.4, 2.55, .5, PI / 2, .1) }
    put(R, [[box(1.6, .04, .7), '#c3c7ca', M4([0, .86, 0])], [box(1.6, .03, .66), '#b8bcbf', M4([0, .22, 0])], ...legs4(1.52, .62, .86, '#aeb2b5', .02), [box(.4, .25, .3), '#e8e2d6', M4([-.4, 1.0, 0])], [cyl(.14, .14, .2, 12), '#d8dadc', M4([.4, .98, 0])]], at(-9.4, 0, -.4)); solid(R, -9.9, -.4, .45); solid(R, -8.9, -.4, .45);
    { const p = []; for (const h of [.15, .6, 1.05, 1.5, 1.9]) p.push([box(1.2, .03, .45), '#c3c7ca', M4([-8.8, h, -2.66])]); for (const [x, z] of [[-9.38, -2.86], [-8.22, -2.86], [-9.38, -2.46], [-8.22, -2.46]]) p.push([box(.03, 1.95, .03), '#aeb2b5', M4([x, .975, z])]);
      for (let k = 0; k < 12; k++) { const hh = .16 + (k % 2) * .1; p.push([box(.2 + (k % 3) * .05, hh, .3), ['#c8a06a', '#e8e2d6', '#d8573a', '#f2f2f0', '#b98a55'][k % 5], M4([-9.2 + (k % 4) * .27, [.15, .6, 1.05, 1.5][(k >> 2) % 4] + .015 + hh / 2, -2.66])]) }
      R.P.push(...p); block(R, -9.42, -2.42, -8.18, -2.42) }
    R.P.push([cyl(.22, .2, .7, 14), '#1d1d1f', M4([-11.9, .35, -2.55])], [box(.5, .4, .4), '#e07a2f', M4([-8.8, .2, -2.15])]); solid(R, -11.9, -2.55, .3); solid(R, -8.8, -2.15, .3);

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
    R.P.push([box(.28, .42, .36), '#f4f4f2', M4([2.2, 1.13, -7.95])], [box(.09, .06, .05), '#9aa0a4', M4([2.2, 1.0, -8.15])]); wreath(R, .13, 2.0, -8.6, PI / 2, 1.3); for (let k = 0; k < 22; k++) R.GL.push([sph(.02, 5, 4), '#fff3c4', M4([.2, 2.0 + Math.sin(k * .29) * .36, -8.6 + Math.cos(k * .29) * .36])]);
    // 나무 식탁과 의자 여덟
    R.P.push([box(2.4, .06, 1.0), '#a8835f', M4([4.6, .74, -11.1])], ...legs4(2.2, .85, .72, '#9a7653', .04).map(([g, c, m]) => [g, c, M4([4.6, 0, -11.1]).multiply(m)])); for (const q of [-.8, 0, .8]) solid(R, 4.6 + q, -11.1, .52);
    for (const dx of [-.8, 0, .8]) { chair(R, 'taupe', 4.6 + dx, -11.85, 0, '식탁 의자'); chair(R, 'taupe', 4.6 + dx, -10.35, PI, '식탁 의자') }
    R.P.push([cyl(.05, .04, .22, 10), '#f0f8f6', M4([4.6, .88, -11.1])], [sph(.06, 8, 6), '#f29a7a', M4([4.6, 1.05, -11.1])]);
    // 로비 서쪽 끝: 나무 판 속 검은 틀 유리 양문(위 창, 옆 고정창) → 화장실 복도. 오른쪽에 화장실 안내, 북쪽 벽엔 나무 틀 거울
    { const p = [[box(.03, H, .55), '#c9ab8a', M4([.09, H / 2, -6.1])], [box(.03, H, .3), '#c9ab8a', M4([.09, H / 2, -3.2])], [box(.03, H - 2.6, 3.2), '#c9ab8a', M4([.09, 2.6 + (H - 2.6) / 2, -4.6])]];
      for (const z of [-3.4, -3.95, -5.25, -5.8]) p.push([box(.08, 2.6, .07), '#26282a', M4([.0, 1.3, z])]); p.push([box(.08, .07, 2.47), '#26282a', M4([.0, 2.6, -4.6])], [box(.08, .05, 2.47), '#26282a', M4([.1, 3.25, -4.6])]); R.D.push(...p);
      pane(R, clear, .0, -3.675, .5, 0, 2.6, PI / 2, 0); pane(R, clear, .0, -5.525, .5, 0, 2.6, PI / 2, 0); pane(R, tintG, .11, -4.6, 2.4, 2.64, .6, PI / 2, 0); block(R, 0, -3.4, 0, -3.95); block(R, 0, -5.25, 0, -5.8);
      const leaf = (hz, s2) => { put(R, [[box(1.3, .07, .05), '#26282a', M4([.65, 2.55, 0])], [box(1.3, .07, .05), '#26282a', M4([.65, .04, 0])], [box(.07, 2.58, .05), '#26282a', M4([1.27, 1.29, 0])], [box(.03, .5, .07), '#b88a4a', M4([1.12, 1.1, s2 * .04])]], at(0, 0, hz, PI), 'D'); pane(R, clear, -.65, hz, 1.2, .07, 2.45, 0, 0) };
      leaf(-3.95, 1); leaf(-5.25, -1); block(R, 0, -3.95, -1.3, -3.95); block(R, 0, -5.25, -1.3, -5.25);
      sign(R, '← 화장실', 'Restroom', .1, 1.75, -6.7, PI / 2, .5, .18, '#e6dccb', '#3b3530'); exitSign(R, .1, 2.95, -6.0, PI / 2);
      const mt = canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5d6266'); gr.addColorStop(.5, '#8a9096'); gr.addColorStop(1, '#4e5357'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff18'; for (let k = 0; k < 4; k++) c.fillRect(w * (.15 + k * .22), 0, 10, h) });
      const mm = new T.Mesh(new T.PlaneGeometry(2.9, 2.7), new T.MeshLambertMaterial({ map: mt, emissive: '#ffffff', emissiveMap: mt, emissiveIntensity: .2 })); mm.position.set(1.8, 1.45, -3.1); mm.rotation.y = PI; R.g.add(mm); R.DM.push(mm);
      R.D.push([box(3.1, .08, .06), '#c9ab8a', M4([1.8, 2.84, -3.1])], [box(3.1, .08, .06), '#c9ab8a', M4([1.8, .07, -3.1])], [box(.08, 2.85, .06), '#c9ab8a', M4([.28, 1.45, -3.1])], [box(.08, 2.85, .06), '#c9ab8a', M4([3.32, 1.45, -3.1])]); R.GL.push([box(3.0, .04, .1), '#ffd99e', M4([1.8, H - .04, -3.2])]) }
    // 거실과 로비 사이 미닫이 유리문(검은 틀, 열어 둠)
    for (const s of [-1, 1]) R.D.push([box(.06, 2.6, .08), '#25272a', M4([4.8 + s * 1.2, 1.3, -3])]); R.D.push([box(2.5, .08, .1), '#25272a', M4([4.8, 2.62, -3])]); pane(R, clear, 3.0, -3.1, 1.0, 0, 2.55, 0, 0); pane(R, clear, 6.6, -3.1, 1.0, 0, 2.55, 0, 0); exitSign(R, 4.8, 2.85, -2.9, 0);

    /* 옆문 로비: 타원 천장과 화환 샹들리에, 거리로 나가는 유리문, 엘리베이터, 계단, 교역자실 */
    roof(R, 12, -13, 20, -3, H); downlights(R, 12, -13, 20, -3, H, 1.6); cove(R, 16, -8, 2.4, 1.9, H, '#ffd08a');
    put(R, [[new T.TorusGeometry(.42, .09, 8, 24), '#5b4a37', M4([0, 0, 0], [PI / 2, 0, 0])], ...Array.from({ length: 10 }, (_, k) => [sph(.05, 8, 6), ['#d8d4c4', '#b8202c', '#c9c9d4'][k % 3], M4([Math.cos(k / 10 * TAU) * .42, -.14 - (k % 3) * .1, Math.sin(k / 10 * TAU) * .42])]), [cyl(.005, .005, .4, 3), '#aaa', M4([0, .2, 0])]], at(16, H - .45, -8)); for (let k = 0; k < 24; k++) R.GL.push([sph(.018, 5, 4), '#fff3c4', M4([16 + Math.cos(k * .7) * .44, H - .45 + Math.sin(k * 1.3) * .06, -8 + Math.sin(k * .7) * .44])]);
    for (const z of [-11.1, -6.5]) { glassDoor(R, 19.9, z, 2.2, 2.7, -PI / 2, '초원교회'); R.P.push([box(1.2, .012, 2.0), '#2c2c2c', M4([19.2, .006, z])], [box(.3, .008, 2.0), '#d8c35a', M4([19.75, .004, z])]); exitSign(R, 19.88, 2.9, z, -PI / 2) }
    R.P.push([box(.6, H, .7), '#e3d8c6', M4([19.7, H / 2, -8.8])]); solid(R, 19.7, -8.8, .4);
    // 엘리베이터(검은 판과 베이지 띠, 스테인리스 문)
    R.P.push([box(2.2, H, .12), '#121214', M4([13.3, H / 2, -12.88])], [box(2.2, .5, .13), '#e1d6c3', M4([13.3, 2.95, -12.87])], [box(2.2, .5, .13), '#e1d6c3', M4([13.3, .9, -12.87])], [box(1.2, 2.2, .04), '#b9bcbe', M4([13.15, 1.1, -12.8])], [box(.01, 2.2, .045), '#7d8082', M4([13.15, 1.1, -12.79])], [box(.14, .36, .03), '#c9cbcd', M4([14.05, 1.1, -12.8])], [box(.9, .006, .5), '#e3c440', M4([13.15, .004, -12.4])]);
    // 계단 입구(나무 문틀)와 게시물
    frame(R, 17.0, -13.0, 2.2, 2.45, 0, '#c19b6a', .3);
    picture(R, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dfe9f2'); gr.addColorStop(1, '#3d6f9e'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffffcc'; c.fillRect(w * .12, h * .1, w * .76, h * .06); c.fillRect(w * .12, h * .2, w * .5, h * .04) }, 18.75, 1.75, -12.9, 0, .48, .66, '#ffffff');
    { const p = [[box(.55, 1.32, .04), '#141416', M4([11.98, 1.55, -12.9])]]; R.D.push(...p); sign(R, 'INFORMATION', null, 11.98, 2.12, -12.87, 0, .46, .07, '#141416', '#d9d5cc'); ['4', '3', '2', '1'].forEach((n, k) => sign(R, n, null, 11.98, 1.86 - k * .27, -12.87, 0, .3, .2, '#141416', '#e9e4da'));
      const gd = canvasTex(160, 320, (c, w, h) => { c.fillStyle = '#c9ccce'; c.fillRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f6a70'); gr.addColorStop(1, '#3d4448'); c.fillStyle = gr; c.fillRect(12, 12, w - 24, h - 24); c.fillStyle = '#ffffff22'; c.fillRect(30, 20, 14, h - 40); c.fillStyle = '#f4f2ee'; c.fillRect(w * .32, h * .3, w * .36, h * .07); c.fillStyle = '#9fa3a6'; c.fillRect(w - 30, h * .45, 6, h * .14) });
      const g = new T.Mesh(new T.PlaneGeometry(1.0, 2.38), new T.MeshLambertMaterial({ map: gd })); g.position.set(11.1, 1.2, -12.95); R.g.add(g); R.DM.push(g);
      R.D.push([box(.16, .26, .04), '#3a3c3f', M4([15.1, 1.45, -12.9])], [box(.1, .08, .01), '#7fb4c9', M4([15.1, 1.52, -12.87])]);
      for (const [x, yy, z] of [[15.2, H - .7, -7.2], [16.9, H - .55, -8.8], [14.9, H - .9, -9.2], [17.1, H - .85, -7.0], [16.2, H - 1.0, -9.6]]) put(R, [[new T.OctahedronGeometry(.07), '#e9edf0', M4([0, 0, 0])], [new T.OctahedronGeometry(.07), '#e9edf0', M4([0, 0, 0], [0, PI / 4, PI / 4])], [cyl(.003, .003, H - yy, 3), '#d8d8d8', M4([0, (H - yy) / 2, 0])]], at(x, yy, z)) }
    picture(R, (c, w, h) => { c.fillStyle = '#f7f7f5'; c.fillRect(0, 0, w, h); c.fillStyle = '#9aa3aa'; for (let y = 30; y < h; y += 16) c.fillRect(16, y, w - 32, 3) }, 19.35, 1.7, -12.9, 0, .5, .72, '#ffffff');
    // 교역자실 유리문과 화환, 화분
    frame(R, 16.2, -3.0, 1.4, 2.45, 0, '#2b2c2e', .22); pane(R, clear, 17.55, -3.0, .9, 0, 2.45, PI, .1); wreath(R, 14.9, 1.6, -3.1, PI); sign(R, '교역자실', null, 14.95, 2.0, -3.1, PI, .6, .2);
    xtree(R, 12.75, -3.55, .38, ['#e5483a', '#ffffff', '#d4c7a3'], false); R.P.push([box(.42, .34, .42), '#b8202c', M4([13.25, .17, -3.55])], [box(.44, .05, .06), '#f4efe6', M4([13.25, .34, -3.55])], [box(.06, .05, .44), '#f4efe6', M4([13.25, .345, -3.55])]); solid(R, 13.0, -3.55, .35);
    { const tv = new T.Mesh(new T.PlaneGeometry(1.24, .7), new T.MeshBasicMaterial({ map: canvasTex(248, 140, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c1410'); gr.addColorStop(1, '#3a2418'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { c.fillStyle = ['#ffd58a', '#ffefc4', '#f29a5a'][k % 3] + 'aa'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 4, 0, TAU); c.fill() } }) })); tv.position.set(13.9, 1.85, -3.13); tv.rotation.y = PI; R.g.add(tv); R.DM.push(tv); R.D.push([box(1.32, .78, .05), '#111', M4([13.9, 1.85, -3.1])]) } put(R, [[box(.4, .7, .4), '#2a2826', M4([0, .35, 0])]], at(18.0, 0, -3.4)); plant(R, 18.0, -3.4, 'leaf', .6); for (const x of [17.1, 17.5]) R.GL.push([sph(.14, 10, 8), '#fff1d6', M4([x, .14, -3.5])]);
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
  // 2·3층에서는 3층으로 가는 3단(x 16.5~18.6, 4.4 → 6.6)과 4단(x 14.4~16.5, 6.6 → 8.8)도 짓는다
  function stairs(R, top, all) {
    for (let k = 0; k < (all ? 2 : 1); k++) { const b = k * F2;
      flight(R, 16.5, 18.6, -15, -20, b, b + 2.2); R.F.push([box(4.2, .3, 2.6), '#b8b2aa', M4([16.5, b + 2.05, -21.3])]); flight(R, 14.4, 16.5, -20, -15, b + 2.2, b + F2);
      rail(R, 16.5, -15, -20, b, b + 2.2); rail(R, 16.42, -20, -15, b + 2.2, b + F2); landingWin(R, b + 2.2); R.F.push([box(4.2, .3, 2.0), '#b8b2aa', M4([16.5, b + F2 - .15, -14])]) }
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
  stairs(R2, F3 + H3, 1); wall(R2, 14.4, -13, 18.6, -13, { y0: 0, h: F2, col: '#cbd2d8', coll: false, gaps: [[1.5, 3.7, 2.45, 0, false]] });
  // 2층 천장 위 계단실 벽과 3층 문(빛)
  wall(R2, 14.4, -13, 18.6, -13, { y0: TOP, h: F3 + H3 - TOP, col: '#cbd2d8', base: null, coll: false, gaps: [[.2, 2.4, F3 + 2.45 - TOP, F3 - TOP, false]] });
  pane(R2, bas(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f3e6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(30, 20, w - 60, 30) })), 15.7, -13, 2.2, F3, 2.45, PI, .05);
  // 3층: 계단실(1~4단 모두 보이게)과 아래쪽 벽(2층 문 자리)
  stairs(R3, F3 + H3, 1); wall(R3, 14.4, -13, 18.6, -13, { y0: 0, h: F3, col: '#cbd2d8', base: null, coll: false, gaps: [[.2, 2.4, F2 + 2.45, F2, false]] });
  // 2층: 1층으로 내려가는 바닥, 2층 문
  pane(R2, bas(canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2e7d2'); gr.addColorStop(1, '#c9b8a6'); c.fillStyle = gr; c.fillRect(0, 0, w, h) })), 17.0, -13, 2.2, 0, 2.45, PI, .05);
  frame(R2, 15.7, -13.0, 2.2, 2.45, 0, '#cbb08a', .3); openLeaf(R2, 16.8, -13.02, PI * .55, 1.0, 2.35, canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#d9bf98'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c2a47b'; c.lineWidth = 6; c.strokeRect(16, 20, w - 32, h * .4); c.strokeRect(16, h * .5, w - 32, h * .42) }));
  R2.P.push([box(.5, .8, .45), '#1c1d1f', M4([18.25, F2 + .4, -14.0])], [box(.5, .8, .45), '#1c1d1f', M4([18.25, F2 + .4, -14.5])]); solid(R2, 18.25, -14.25, .45); wreath(R2, 15.0, F2 + 1.9, -13.12, PI);

  /* ===================== 2층 (2층 사진 58장대로) ===================== */
  // 2층 좌표: 계단 문(z=-13, x 14.6~16.8) 앞이 로비. 로비 +x 쪽 끝은 라운지(통유리 x=22), -x 쪽은 Ark 복도.
  // 계단 문 맞은편 아치(z=-8.5)로 들어가면 키즈튜브 복도(x 13.3~15.6)가 +z로 뻗는다. 동쪽에 Tube 1·2·3, 끝에 Tube 4(동)와 기쁨홀(서).
  // Ark 복도 북쪽 회색 곡면 벽 너머가 소망홀(강단은 +z 끝), 복도 서쪽 끝에 사랑홀과 아래로 가는 다른 계단.
  { const R = R2, y = F2, H = H2, Y = TOP, HS = H2 + .35, YS = TOP + .35;
    const plane = (tex, x, yy, z, ry, w, h, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: tex, transparent: !!o.tr, side: o.ds ? T.DoubleSide : T.FrontSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.em ?? .15 })); m.position.set(x, yy, z); m.rotation.y = ry; R.g.add(m); if (!o.free) R.DM.push(m); return m };
    const wallN = a => [Math.sin(a), Math.cos(a)];
    // 방 이름판(검은 갈색, 'Tube'·'Ark' 글씨와 큰 숫자). 벽에서 튀어나온 깃발형과 벽에 붙은 가로형
    const plateTex = (top, num, wide) => canvasTex(wide ? 384 : 256, wide ? 192 : 320, (c, w, h) => { c.fillStyle = '#3b322d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d8279'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20); c.textAlign = 'center'; c.fillStyle = '#ece5d8'; if (wide) { c.font = '500 58px Hahmlet,serif'; c.fillText(top, w * .34, h * .7); c.fillStyle = '#b9b0a4'; c.font = '300 130px Hahmlet,serif'; c.fillText(num, w * .76, h * .8) } else { c.font = '500 62px Hahmlet,serif'; c.fillText(top, w / 2, h * .3); c.fillStyle = '#b9b0a4'; c.font = '300 170px Hahmlet,serif'; c.fillText(num, w / 2, h * .84) } });
    const flag = (top, num, x, yy, z, a) => { const [nx, nz] = wallN(a); put(R, [[box(.3, .04, .03), '#2b2420']], at(x + nx * .14, yy + .17, z + nz * .14, a + PI / 2), 'D'); plane(plateTex(top, num), x + nx * .17, yy, z + nz * .17, a + PI / 2, .25, .31, { ds: 1 }) };
    const flat2 = (top, num, x, yy, z, a) => { const [nx, nz] = wallN(a); plane(plateTex(top, num, 1), x + nx * .03, yy, z + nz * .03, a, .42, .21) };
    // 화장실 표시: 벽에서 튀어나온 검은 막대와 사람 모양
    const wcIcon = (fem) => canvasTex(128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#1d1d1d'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 34, 16, 0, TAU); c.stroke(); c.beginPath(); if (fem) { c.moveTo(w / 2 - 14, 58); c.lineTo(w / 2 + 14, 58); c.lineTo(w / 2 + 26, 150); c.lineTo(w / 2 - 26, 150); c.closePath() } else { c.moveTo(w / 2 - 20, 58); c.lineTo(w / 2 + 20, 58); c.lineTo(w / 2 + 12, 160); c.lineTo(w / 2 - 12, 160); c.closePath() } c.stroke(); c.beginPath(); c.moveTo(w / 2, 160); c.lineTo(w / 2, 230); c.lineTo(w - 10, 230); c.stroke() });
    const wcSign = (fem, x, yy, z, a) => { const [nx, nz] = wallN(a); plane(wcIcon(fem), x + nx * .14, yy, z + nz * .14, a + PI / 2, .18, .36, { ds: 1, tr: 1, em: 0 }) };
    // 매단 장식: 무지갯빛 공, 열기구와 복엽기, 사탕
    const bauble = (x, yy, z, r, col) => put(R, [[sph(r, 14, 10), col, M4([0, 0, 0])], [cyl(.014, .014, .05, 6), '#d9c27a', M4([0, r + .015, 0])], [cyl(.003, .003, Y - yy - r, 3), '#d8d8d8', M4([0, (Y - yy + r) / 2, 0])]], at(x, yy, z));
    const balloonPlane = (x, yy, z, ry) => put(R, [[sph(.22, 16, 12), '#2f6044', M4([0, 0, 0], [0, 0, 0], [1, 1.25, 1])], [sph(.222, 16, 12, 0, TAU, PI * .32, PI * .2), '#f1ece1', M4([0, 0, 0], [0, 0, 0], [1, 1.25, 1])], [cyl(.226, .226, .07, 18), '#b8202c', M4([0, -.02, 0])], [box(.12, .1, .12), '#8a6a44', M4([0, -.46, 0])], [box(.36, .07, .07), '#b8202c', M4([0, -.66, 0])], [box(.1, .018, .44), '#c42a2a', M4([.02, -.62, 0])], [box(.1, .018, .44), '#c42a2a', M4([.02, -.7, 0])], [box(.06, .1, .02), '#b8202c', M4([-.17, -.62, 0])], [cyl(.003, .003, Y - yy - .28, 3), '#d8d8d8', M4([0, (Y - yy + .28) / 2, 0])]], at(x, yy, z, ry));
    const candy = (x, yy, z) => put(R, [[sph(.09, 12, 8), '#e06a8c', M4([0, 0, 0], [0, 0, 0], [1.3, 1, 1])], [new T.ConeGeometry(.07, .12, 8), '#e47a98', M4([.17, 0, 0], [0, 0, PI / 2])], [new T.ConeGeometry(.07, .12, 8), '#e47a98', M4([-.17, 0, 0], [0, 0, -PI / 2])], [cyl(.003, .003, Y - yy, 3), '#d8d8d8', M4([0, (Y - yy) / 2, 0])]], at(x, yy, z, rnd() * PI));
    // 판지 예수님(어린이방): 흰 옷, 붉은 띠, 팔 벌림 여부
    const jesus = (x, z, ry, open) => { const t = canvasTex(256, 640, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f6f4ef'; c.strokeStyle = '#3a2a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(w * .36, h * .3); c.lineTo(w * .64, h * .3); c.lineTo(w * .74, h * .93); c.lineTo(w * .26, h * .93); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c0282e'; c.beginPath(); c.moveTo(w * .6, h * .3); c.lineTo(w * .68, h * .3); c.lineTo(w * .42, h * .62); c.lineTo(w * .34, h * .58); c.closePath(); c.fill(); if (open) { c.strokeStyle = '#f6f4ef'; c.lineWidth = 26; c.beginPath(); c.moveTo(w * .38, h * .34); c.lineTo(w * .08, h * .2); c.moveTo(w * .62, h * .34); c.lineTo(w * .92, h * .2); c.stroke(); c.fillStyle = '#f1c9a1'; c.beginPath(); c.arc(w * .06, h * .19, 14, 0, TAU); c.arc(w * .94, h * .19, 14, 0, TAU); c.fill() } c.fillStyle = '#5b3a22'; c.beginPath(); c.ellipse(w / 2, h * .2, w * .17, h * .11, 0, 0, TAU); c.fill(); c.fillStyle = '#f1c9a1'; c.beginPath(); c.ellipse(w / 2, h * .19, w * .12, h * .075, 0, 0, TAU); c.fill(); c.fillStyle = '#5b3a22'; c.beginPath(); c.ellipse(w / 2, h * .245, w * .1, h * .04, 0, 0, PI); c.fill(); c.fillStyle = '#222'; c.fillRect(w * .44, h * .18, 6, 8); c.fillRect(w * .54, h * .18, 6, 8); c.fillStyle = '#8a5a3a'; c.fillRect(w * .3, h * .93, w * .14, h * .03); c.fillRect(w * .56, h * .93, w * .14, h * .03) }); plane(t, x, y + .78, z, ry, .52, 1.3, { tr: 1, ds: 1, free: 1, em: .1 }); put(R, [[box(.3, .02, .2), '#bdbdbd']], at(x, y + .01, z, ry)); solid(R, x, z, .25) };
    const roundTop = (x, z, r, col, h = .74) => { put(R, [[cyl(r, r, .03, 22), col, M4([0, h, 0])], [cyl(.03, .03, h, 8), '#222', M4([0, h / 2, 0])], [cyl(r * .55, r * .6, .02, 16), '#222', M4([0, .01, 0])]], at(x, y, z)); solid(R, x, z, r + .05) };
    const fTable = (x, z, ry, L = 1.8, D = .75) => { put(R, [[box(L, .05, D), '#efeeea', M4([0, .74, 0])], ...legs4(L - .1, D - .1, .72, '#2a2a2a', .016)], at(x, y, z, ry)); };
    const cross = (x, yy, z, ry, hgt = 1.7, col = '#2a2a2a', t = .03) => put(R, [[box(t, hgt, .012), col, M4([0, 0, 0])], [box(hgt * .62, t, .012), col, M4([0, hgt * .2, 0])]], at(x, yy, z, ry), 'D');
    const tvStand = (x, z, ry, art) => { put(R, [[box(1.3, .76, .07), '#111', M4([0, 1.3, 0])], [box(.08, 1.3, .06), '#1d1d1d', M4([0, .65, -.04])], [box(.9, .04, .5), '#1d1d1d', M4([0, .06, 0])]], at(x, y, z, ry)); const m = new T.Mesh(new T.PlaneGeometry(1.22, .68), new T.MeshBasicMaterial({ map: canvasTex(244, 136, art || ((c, w, h) => { c.fillStyle = '#16181b'; c.fillRect(0, 0, w, h) })) })); m.position.set(x + Math.sin(ry) * .04, y + 1.3, z + Math.cos(ry) * .04); m.rotation.y = ry; R.g.add(m); solid(R, x, z, .4) };
    const blindsPad = (x, z0, z1) => { const n = Math.round((z1 - z0) / .6), p = []; for (let k = 0; k < n; k++) p.push([box(.06, .86, (z1 - z0) / n - .01), k % 2 ? '#e8e7e3' : '#8f969c', M4([x, y + .43, z0 + (k + .5) * (z1 - z0) / n])]); p.push([box(.26, .04, z1 - z0), '#f1f0ec', M4([x - .1, y + .88, (z0 + z1) / 2])]); R.P.push(...p) };
    const winTex = (fn) => bas(canvasTex(512, 384, fn));
    const streetM = winTex((c, w, h) => { sky(c, w, h, '#cfdde6', '#eef1ee'); c.fillStyle = '#c9c7c2'; c.fillRect(0, h * .18, w * .35, h * .5); c.fillStyle = '#d8d6d0'; c.fillRect(w * .55, h * .1, w * .3, h * .58); c.fillStyle = '#9ba3a8'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) c.fillRect(w * .58 + i * 26, h * .16 + j * 42, 16, 22); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) c.fillRect(w * .03 + i * 40, h * .24 + j * 46, 26, 24); c.fillStyle = '#7d8084'; c.fillRect(0, h * .7, w, h * .3); c.fillStyle = '#e9e7e1'; for (let k = 0; k < 6; k++) c.fillRect(rnd() * w, h * .74 + rnd() * h * .15, 40, 16); trees(c, w, h, h * .7, 4, ['#5d7254', '#6f7d5a']) });
    const aptM = winTex((c, w, h) => { sky(c, w, h, '#dfe6ea', '#f1f2ef'); c.fillStyle = '#ecebe6'; c.fillRect(0, h * .05, w, h * .75); c.fillStyle = '#b7bcbf'; for (let j = 0; j < 6; j++) { c.fillRect(0, h * .08 + j * 52, w, 6); for (let i = 0; i < 9; i++) c.fillRect(10 + i * 56, h * .1 + j * 52, 34, 28) } c.fillStyle = '#d0d4d4'; for (let i = 0; i < 9; i++) c.fillRect(i * 56 + 4, h * .78, 48, h * .2); trees(c, w, h, h * .98, 4, ['#7b6b55', '#8a8064']) });
    streetM.userData = { S: 4.4, fit: 1 }; aptM.userData = { S: 6.0, fit: 1 };
    const glassA = new T.MeshLambertMaterial({ color: '#a9c9d8', emissive: '#6f8fa0', emissiveIntensity: .25, transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide });

    /* ---- 바닥과 천장 ---- */
    tx(R, M.gray, new T.PlaneGeometry(38, 41), M4([3, YS + .2, 2.5], [PI / 2, 0, 0]));
    const curve = [[13.3, -8.5], [10.5, -8.5], [9.4, -8.75], [8.3, -9.3], [7.4, -9.85], [3.4, -9.85], [2.3, -9.7], [1.2, -9.45], [.2, -9.35], [-2, -9.35]];
    const hallPts = [...curve, [-2, 8], [13.3, 8]], corPts = [[22, -13], [22, -8.5], ...curve, [-7, -9.35], [-7, -12], [.8, -12], [.8, -13]];
    poly(R, corPts, M.beige, y); flat(R, 14.4, -15, 18.6, -13, M.granite, y);
    poly(R, hallPts, M.pale, y);
    flat(R, 13.3, -8.5, 15.6, -4.8, M.pale, y); flat(R, 13.3, -4.8, 15.6, 15, M.vinyl, y); flat(R, 10.5, 15, 15.6, 17.5, M.vinyl, y);
    flat(R, 15.6, -4.5, 22, 17.5, M.vinyl, y); flat(R, 10.5, 17.5, 22, 23, M.vinyl, y); flat(R, -2, 8, 10.5, 23, M.maple, y);
    flat(R, .8, -18, 12.2, -13, M.carpet, y); flat(R, -16, -14.5, -7, -3.5, M.greyT, y);
    poly(R, corPts, M.ceil, Y, 1); for (const [a, b, c, d] of [[13.3, -8.5, 15.6, 15], [10.5, 15, 15.6, 17.5], [15.6, -4.5, 22, 17.5], [10.5, 17.5, 22, 23], [-2, 8, 10.5, 23], [.8, -18, 12.2, -13], [-16, -14.5, -7, -3.5]]) roof(R, a, b, c, d, Y);
    poly(R, hallPts, M.ceilB, YS, 1);

    /* ---- 벽 ---- */
    // 남쪽(z=-13): Ark 3·2·1 유리와 문, 엘리베이터, 계단 문
    wall(R, .8, -13, 22, -13, { gaps: [[.2, 2.6, 2.75, .02, false], [2.8, 3.8, 2.4], [4.2, 6.6, 2.75, .02, false], [6.8, 7.8, 2.4], [8.2, 10.0, 2.75, .02, false], [10.2, 11.2, 2.4], [11.6, 13.4, 2.4, .02, false], [13.8, 16.0, 2.45]] });
    wall(R, 22, -13, 22, -8.5, { gaps: [[.05, 4.45, 3.2, .02, false]] }); wall(R, 15.6, -8.5, 22, -8.5, { B: M.conc });
    wall(R, 15.6, -8.5, 13.3, -8.5, { gaps: [[0, 2.3, 2.75, 0, true]], col: '#f6f3ec' });
    // 회색 곡면 벽: 로비 안내판 → 화환 → 소망홀 문 → 서쪽 복도
    { const pts = curve; for (let i = 0; i < pts.length - 1; i++) wall(R, ...pts[i], ...pts[i + 1], { A: M.conc, B: M.flute, h: HS, col: '#b3b1ad', gaps: i === 4 ? [[1.6, 3.6, 2.6]] : [] }) }
    wall(R, -2, -9.35, -7, -9.35, { A: M.conc, col: '#b3b1ad' });
    // 키즈튜브 복도와 Tube 방
    wall(R, 13.3, 15, 13.3, -8.5, { A: M.wain, B: M.flute, h: HS });
    wall(R, 15.6, -8.5, 15.6, -4.8, { A: M.wain, gaps: [[1.1, 2.1, 2.3, .02, false]] });
    wall(R, 15.6, -4.8, 15.6, 17.5, { A: M.panel, gaps: [[8.1, 9.1, 2.3], [12.1, 13.1, 2.3], [13.6, 14.6, 2.3]] });
    for (const z of [-4.5, 4.5, 8.5]) wall(R, 15.6, z, 22, z);
    wall(R, 22, -8.5, 22, 23, { gaps: [[4.6, 12.4, 2.4, .9, false], [13.9, 16.2, 2.4, .9, false], [17.7, 25.4, 2.4, .9, false], [27.3, 30.3, 2.4, .9, false]] });
    wall(R, 13.3, 15, 10.5, 15, { B: M.wain }); wall(R, 10.5, 16.2, 11.8, 17.5, { B: M.wain });
    wall(R, 10.5, 8, 10.5, 17.5, { A: M.wainG, B: M.wain, gaps: [[7.15, 8.05, 2.3]] }); wall(R, 10.5, 17.5, 10.5, 23, { A: M.wainG, B: M.wainG });
    wall(R, 10.5, 17.5, 15.6, 17.5, { A: M.wainG, B: M.wain, gaps: [[3.4, 4.6, 2.3]] }); wall(R, 15.6, 17.5, 22, 17.5, { A: M.wainG });
    wall(R, 10.5, 23, 22, 23, { B: M.wainG, gaps: [[2.1, 3.5, 2.55, 2.0, false], [3.7, 5.1, 2.55, 2.0, false], [5.3, 6.7, 2.55, 2.0, false], [6.9, 8.3, 2.55, 2.0, false], [8.5, 9.9, 2.55, 2.0, false]] });
    // 기쁨홀과 소망홀
    wall(R, -2, 8, -2, 23, { B: M.wainG, gaps: [[.6, 6.6, 2.55, 2.0, false], [8.4, 14.4, 2.55, 2.0, false]] }); wall(R, -2, 23, 10.5, 23, { B: M.wainG, gaps: [[.6, 6.6, 2.55, 2.0, false], [11.2, 12.2, 2.2, .02, false]] });
    wall(R, -2, 8, 13.3, 8, { A: M.wainG, B: M.flute, h: HS }); wall(R, -2, 8, -2, -9.35, { A: M.flute, h: HS });
    // Ark 회의실
    for (const x of [.8, 4.8, 8.8, 12.2]) wall(R, x, -13, x, -18);
    wall(R, .8, -18, 12.2, -18, { gaps: [[.9, 3.1, 2.4, .9, false], [4.9, 7.1, 2.4, .9, false], [8.6, 10.8, 2.4, .9, false]] });
    // 서쪽 복도: 소화전, 남자화장실, 아래층 계단, 사랑홀
    wall(R, .8, -13, .8, -12); wall(R, .8, -12, -7, -12, { gaps: [[6.1, 7.7, 2.6, 0, false]] }); 
    wall(R, -7, -14.5, -7, -3.5, { gaps: [[3.1, 4.1, 2.3]] });
    wall(R, -16, -14.5, -16, -3.5, { gaps: [[4.6, 10.6, 3.05, .03, false]] }); wall(R, -16, -3.5, -7, -3.5); wall(R, -16, -14.5, -7, -14.5);
    wall(R, -7, -16, -7, -14.5); wall(R, -7, -12, -7, -16, { y0: y - 2.6, h: 2.6, base: null, coll: false }); wall(R, -5, -16, -5, -12, { y0: y - 2.6, h: H + 2.6, base: null }); wall(R, -7, -16, -5, -16, { y0: y - 2.6, h: H + 2.6, base: null });

    /* ---- 로비: 엘리베이터, 계단 문 위 비상구, 아치 장식, 분홍 성탄 나무, 안내판, 화환 ---- */
    rectCove(R, 10.6, -12.6, 15.5, -8.9, Y, '#ffd99e'); downlights(R, 9, -13, 16.8, -8.5, Y, 1.6);
    R.P.push([box(2.0, 2.6, .1), '#d9d2c6', M4([13.3, y + 1.3, -12.93])], [box(1.15, 2.25, .04), '#b7babc', M4([13.3, y + 1.13, -12.86])], [box(.012, 2.25, .05), '#7a7e81', M4([13.3, y + 1.13, -12.85])], [box(1.3, .06, .05), '#a9acae', M4([13.3, y + 2.28, -12.86])], [box(.1, .32, .03), '#c9cbcd', M4([14.05, y + 1.15, -12.86])], [box(.9, .006, .45), '#e3c440', M4([13.3, y + .004, -12.55])]);
    exitSign(R, 15.7, y + 2.75, -12.9, 0); flat2('Ark', '1', 11.5, y + 1.5, -12.92, 0); plant(R, 10.7, -12.55, 'poin');
    { const fill = (sx) => { const s = new T.Shape, r = .55, hw = 1.15, top = 2.75; if (sx < 0) { s.moveTo(-hw, top); s.lineTo(-hw, top - r); s.absarc(-hw + r, top - r, r, PI, PI / 2, true) } else { s.moveTo(hw, top); s.lineTo(hw - r, top); s.absarc(hw - r, top - r, r, PI / 2, 0, true) } s.closePath(); return new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false }) };
      for (const sx of [-1, 1]) put(R, [[fill(sx), '#f6f3ec', M4([0, 0, -.25])]], at(14.45, y, -8.5), 'D');
      for (const z of [-8.32, -8.68]) for (const sx of [-1, 1]) put(R, [[box(.12, 2.75, .06), '#fbf9f4', M4([sx * 1.21, 1.375, 0])]], at(14.45, y, z), 'D');
      for (const [x, yy, z, r, col] of [[13.6, Y - .55, -8.75, .13, '#d75c9e'], [13.95, Y - .32, -8.4, .1, '#7fc98a'], [14.4, Y - .7, -8.6, .11, '#c2386a'], [14.85, Y - .45, -8.8, .12, '#9ad3c8'], [15.25, Y - .62, -8.35, .1, '#e8a33f'], [15.6, Y - .4, -8.75, .11, '#d75c9e'], [13.3, Y - .38, -8.95, .09, '#c94f7a']]) bauble(x, yy, z, r, col);
      balloonPlane(15.05, Y - .55, -8.55, .4) }
    xtree(R, 16.25, -9.15, .72, ['#f4b6c8', '#ffffff', '#e8a0b4', '#d9c3a5', '#f7d8e2'], false); put(R, [[cyl(.2, .16, .3, 14), '#c8a24a', M4([0, .15, 0])]], at(16.25, y, -9.15));
    { const t = canvasTex(1024, 560, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#2f2c2a'; c.strokeStyle = '#2f2c2a'; c.lineWidth = 5; const col = (x0, left, items) => { c.beginPath(); if (left) { c.moveTo(x0 + 190, 40); c.lineTo(x0, 40); c.lineTo(x0 + 26, 24) } else { c.moveTo(x0, 40); c.lineTo(x0 + 190, 40); c.lineTo(x0 + 164, 24) } c.stroke(); items.forEach(([k, e], i) => { c.textAlign = 'center'; c.font = '700 80px "IBM Plex Sans KR",sans-serif'; c.fillText(k, x0 + 95, 150 + i * 150); c.font = '500 32px "IBM Plex Sans KR",sans-serif'; c.fillText(e, x0 + 95, 192 + i * 150) }) }; col(60, true, [['키즈튜브', "Kid's Tube"], ['기쁨홀', 'JOY Hall']]); col(520, false, [['소망홀', 'SoMang Hall'], ['사랑홀', 'SaRang Hall'], ['화장실', 'Restroom']]) }); plane(t, 12.05, y + 1.5, -8.6, PI, 1.55, .85, { tr: 1, em: 0 }) }
    put(R, [[new T.TorusGeometry(.42, .14, 10, 26), '#2c5a33', M4([0, 0, 0])], ...Array.from({ length: 16 }, (_, k) => [sph(.06 + (k % 3) * .015, 8, 6), ['#b8202c', '#d43a3a', '#8e1622'][k % 3], M4([Math.cos(k / 16 * TAU) * .44, Math.sin(k / 16 * TAU) * .44, .1])])], at(10.95, y + 2.05, -8.62, PI), 'D');
    for (let k = 0; k < 20; k++) R.GL.push([sph(.016, 5, 4), '#fff3c4', M4([10.95 + Math.cos(k * .9) * .5, y + 2.05 + Math.sin(k * .9) * .5, -8.75])]);
    /* ---- 라운지: 통유리 창, 둥근 탁자와 의자, 회색 소파, 야자, 포인세티아 ---- */
    pane(R, streetM, 22, -10.75, 4.4, y + .02, 3.15, -PI / 2, .1);
    for (const z of [-12.95, -11.5, -10.0, -8.55]) R.P.push([box(.08, 3.2, .07), '#26282b', M4([21.95, y + 1.6, z])]); for (const h of [1.15, 1.7, 3.15]) R.P.push([box(.08, .06, 4.5), '#26282b', M4([21.95, y + h, -10.75])]); block(R, 21.9, -13, 21.9, -8.5);
    rectCove(R, 16.6, -12.6, 21.7, -8.9, Y, '#ffd99e'); downlights(R, 16.8, -13, 22, -8.5, Y, 1.6);
    for (const x of [18.4, 20.6]) { roundTop(x, -9.15, .33, '#f2f0ea'); chair(R, 'mustard', x - .62, -9.2, PI / 2 + .35, '라운지 의자'); chair(R, 'charcoal', x + .62, -9.2, -PI / 2 - .35, '라운지 의자') }
    sofa(R, 17.9, -12.5, 0, 1.8, '#8b8b8d', ['#8b8b8d'], '라운지 소파'); sofa(R, 20.35, -12.5, 0, 1.6, '#8b8b8d', ['#8b8b8d'], '라운지 소파');
    put(R, [[cyl(.3, .3, .03, 20), '#f4f3ef', M4([0, .62, 0], [0, 0, 0], [1.2, 1, .8])], [cyl(.02, .02, .6, 6), '#e8e8e6', M4([-.16, .31, 0])], [cyl(.02, .02, .6, 6), '#e8e8e6', M4([.16, .31, 0])]], at(19.18, y, -12.45));
    plant(R, 21.45, -12.45, 'palm', 1.45); plant(R, 21.1, -11.7, 'poin');

    /* ---- 키즈튜브 복도: 아치 안 여자화장실, 접이식 유리문, 신발장, 풍선, 그림, 벤치, 구리 벽등, 소화전, 사탕 장식 ---- */
    downlights(R, 13.3, -8.5, 15.6, 15, Y, 1.4); for (const z of [-2.5, 3.5, 9.5]) aircon(R, 14.45, z, Y);
    for (const z of [-7.4, -5.6, -2.2, 1.0, 4.4, 7.8, 11.2, 14.0]) sconce(R, 13.42, y + 2.05, z, PI / 2);
    put(R, [[box(.06, 2.3, 1.12), '#2a201b', M4([0, 1.15, 0])], [box(.04, 2.2, .9), '#3a2d25', M4([-.03, 1.1, 0])]], at(15.56, y, -6.9), 'D'); wcSign(true, 15.6, y + 2.35, -6.2, -PI / 2);
    { const z = -4.8, p = []; for (const x of [13.36, 15.54]) p.push([box(.06, 2.55, .08), '#232427', M4([x, y + 1.275, z])]); p.push([box(2.3, .07, .08), '#232427', M4([14.45, y + 2.55, z])], [box(2.3, .008, .14), '#c9ccce', M4([14.45, y + .004, z])]); for (const [x, s] of [[13.45, 1], [15.45, -1]]) for (let k = 0; k < 2; k++) p.push([box(.05, 2.45, .5), '#232427', M4([x + s * k * .07, y + 1.25, z + .28 + k * .04], [0, s * .25, 0])]); R.D.push(...p); for (const [x, s] of [[13.5, 1], [15.4, -1]]) pane(R, clear, x + s * .05, z + .3, .45, y + .05, 2.4, PI / 2, 0) }
    { const p = [], x0 = 15.22, z0 = -4.35, z1 = 1.7, n = 14; p.push([box(.38, .03, z1 - z0), '#d6c09c', M4([x0 + .19, y + 1.05, (z0 + z1) / 2])], [box(.38, .03, z1 - z0), '#d6c09c', M4([x0 + .19, y + .03, (z0 + z1) / 2])], [box(.02, 1.05, z1 - z0), '#c8b08a', M4([x0 + .37, y + .53, (z0 + z1) / 2])]); for (let k = 0; k <= n; k++) p.push([box(.38, 1.05, .025), '#d6c09c', M4([x0 + .19, y + .53, z0 + k * (z1 - z0) / n])]); for (const h of [.24, .45, .66, .87]) p.push([box(.36, .02, z1 - z0), '#cfb894', M4([x0 + .19, y + h, (z0 + z1) / 2])]); for (let k = 0; k < 18; k++) p.push([box(.22, .05, .1), k % 3 ? '#1e1e1e' : '#e9e9e7', M4([x0 + .16, y + [.27, .48, .69][k % 3] + .03, z0 + .2 + (k * 2.33) % (z1 - z0 - .4)])]); R.P.push(...p); block(R, x0, z0, x0, z1) }
    for (const [dz, dy, col] of [[0, 1.55, '#c9cbcd'], [.18, 1.75, '#f3f3f1'], [-.15, 1.85, '#b4b7ba'], [.05, 2.0, '#f6f6f4'], [-.05, 1.42, '#e9e9e7']]) put(R, [[sph(.17, 12, 10), col, M4([0, dy, 0], [0, 0, 0], [1, 1.12, 1])], [cyl(.006, .006, dy - 1.05, 4), '#dddddd', M4([0, (dy + 1.05) / 2 - .1, 0])]], at(15.38, y, -4.0 + dz));
    const winter = [(c, w, h) => { sky(c, w, h, '#f3d6a8', '#cfe0ea'); c.fillStyle = '#ffffff'; c.fillRect(0, h * .7, w, h * .3); c.fillStyle = '#2f4d39'; c.beginPath(); c.moveTo(w / 2, h * .12); c.lineTo(w * .3, h * .75); c.lineTo(w * .7, h * .75); c.fill(); c.fillStyle = '#f7f7f7'; for (let k = 0; k < 30; k++) c.fillRect(w * .32 + rnd() * w * .36, h * .2 + rnd() * h * .5, 6, 3) }, (c, w, h) => { sky(c, w, h, '#1d3b6a', '#3f6aa0'); c.fillStyle = '#f2f2f2'; c.fillRect(0, h * .75, w, h * .25); c.fillStyle = '#e8e6e0'; c.fillRect(w * .35, h * .5, w * .3, h * .26); c.beginPath(); c.moveTo(w * .32, h * .5); c.lineTo(w / 2, h * .32); c.lineTo(w * .68, h * .5); c.fill(); c.fillStyle = '#ffd98a'; c.fillRect(w * .45, h * .6, w * .1, h * .12); c.fillStyle = '#fff'; for (let k = 0; k < 40; k++) c.fillRect(rnd() * w, rnd() * h * .7, 2, 2) }, (c, w, h) => { sky(c, w, h, '#d9e3ea', '#eef2f4'); const cols = ['#c8453b', '#e6b34a', '#6f9fc6', '#e48aa0', '#7ab08a']; for (let i = 0; i < 5; i++) { c.fillStyle = cols[i]; c.fillRect(i * w / 5 + 3, h * (.3 + (i % 2) * .08), w / 5 - 6, h * .55); c.fillStyle = '#ffffff'; c.fillRect(i * w / 5 + 3, h * (.28 + (i % 2) * .08), w / 5 - 6, 8) } c.fillStyle = '#f4f4f4'; c.fillRect(0, h * .85, w, h * .15) }];
    picture(R, winter[2], 15.51, y + 1.9, -3.2, -PI / 2, .75, .6, '#c8b79a'); picture(R, winter[0], 15.51, y + 1.75, -1.6, -PI / 2, .32, .42, '#c8b79a'); picture(R, winter[1], 15.51, y + 1.75, -.6, -PI / 2, .32, .42, '#c8b79a'); picture(R, winter[0], 15.51, y + 1.75, 5.3, -PI / 2, .38, .52, '#c8b79a'); picture(R, winter[1], 15.51, y + 1.75, 6.3, -PI / 2, .3, .5, '#c8b79a');
    R.P.push([cyl(.08, .08, .5, 10), '#c62828', M4([15.4, y + .25, 1.95])]); { const t = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d6d2cb'; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#d32f2f'; c.beginPath(); c.arc(w * .4, 38, 13, 0, TAU); c.fill(); c.fillStyle = '#e53935'; c.beginPath(); c.arc(w * .75, 38, 9, 0, TAU); c.fill(); c.fillStyle = '#2b2b2b'; c.font = '700 34px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'center'; c.fillText('소', w / 2, 120); c.fillText('화', w / 2, 168); c.fillText('전', w / 2, 216) }); plane(t, 15.51, y + .95, 2.55, -PI / 2, .46, 1.1) }
    for (const z of [2.5, 3.95]) { R.P.push([box(.42, .36, 1.3), '#5b4336', M4([13.55, y + .26, z])], [box(.38, .04, 1.26), '#6a4f40', M4([13.55, y + .45, z])]); for (const q of [-.5, .5]) R.P.push([cyl(.025, .02, .08, 6), '#c9a77a', M4([13.55, y + .04, z + q])]); seat(R, 13.6, y + .46, z - .3, PI / 2, '복도 벤치'); seat(R, 13.6, y + .46, z + .3, PI / 2, '복도 벤치'); solid(R, 13.55, z - .35, .28); solid(R, 13.55, z + .35, .28) }
    for (const z of [-2.0, .4, 3.0, 5.8, 8.6, 11.6]) candy(14.45, Y - .5 - (z % 2 ? .1 : 0), z);
    flag('Tube', '1', 15.6, y + 2.2, 3.12, -PI / 2); flag('Tube', '2', 15.6, y + 2.2, 7.12, -PI / 2); flag('Tube', '3', 15.6, y + 2.2, 9.95, -PI / 2);
    for (const [z0, zc, ry] of [[4.3, 3.8, .06], [8.3, 7.8, .06], [8.8, 9.3, -.06]]) { openLeaf(R, 15.62, z0, ry, .95, 2.25); frame(R, 15.6, zc, 1.0, 2.3, -PI / 2, '#d1b48a') }
    exitSign(R, 14.45, Y - .22, 14.9, PI);
    /* ---- 복도 끝: Tube 4 문, 그림 벽, 기쁨홀 문 ---- */
    picture(R, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2b1d14'); gr.addColorStop(.5, '#3d2a1c'); gr.addColorStop(1, '#22160f'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (const [x, yy, r, col] of [[.35, .4, .12, '#c9a57c'], [.5, .45, .14, '#e3c9a4'], [.62, .38, .1, '#b88d62'], [.48, .7, .2, '#7a2a1f'], [.28, .62, .1, '#a37b52']]) { c.fillStyle = col; c.beginPath(); c.ellipse(w * x, h * yy, w * r, h * r * 1.4, 0, 0, TAU); c.fill() } c.strokeStyle = '#7a1d15'; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12) }, 11.18 + .707 * .1, y + 1.75, 16.85 - .707 * .1, 3 * PI / 4, 1.0, .6, '#a5845b');
    plane(canvasTex(384, 128, (c, w, h) => { c.fillStyle = '#e3d3b8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2b2522'; c.lineWidth = 5; c.beginPath(); c.moveTo(60, 14); c.lineTo(36, 14); c.lineTo(36, 114); c.lineTo(60, 114); c.moveTo(w - 60, 14); c.lineTo(w - 36, 14); c.lineTo(w - 36, 114); c.lineTo(w - 60, 114); c.stroke(); c.fillStyle = '#2b2522'; c.textAlign = 'center'; c.font = '700 46px "IBM Plex Sans KR",sans-serif'; c.fillText('기쁨홀', w / 2, 66); c.font = '500 22px "IBM Plex Sans KR",sans-serif'; c.fillText('JOY Hall', w / 2, 100) }), 10.6, y + 2.5, 15.6, PI / 2, .7, .24);
    openLeaf(R, 10.5, 16.05, 1.0, .9, 2.25); frame(R, 10.5, 15.6, .9, 2.3, PI / 2, '#d1b48a');
    flat2('Tube', '4', 13.2, y + 1.75, 17.42, PI); wreath(R, 13.2, y + 2.3, 17.4, PI, .8); openLeaf(R, 15.1, 17.5, -1.9, 1.1, 2.25); frame(R, 14.5, 17.5, 1.2, 2.3, PI, '#d1b48a');

    /* ---- Tube 1: 회색 왕관 매트, 십자가 판벽, TV, 블라인드 창, 패드 벽, 화이트보드, 아이 탁자, 판지 예수님 ---- */
    const crownM = lam(canvasTex(256, 384, (c, w, h) => { c.fillStyle = '#7d878f'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9ecee'; for (let yy = 20; yy < h; yy += 40) for (let x = 14; x < w; x += 40) { if ((x + yy) % 80 < 40) { c.beginPath(); c.moveTo(x - 9, yy + 5); c.lineTo(x - 9, yy - 4); c.lineTo(x - 4, yy); c.lineTo(x, yy - 7); c.lineTo(x + 4, yy); c.lineTo(x + 9, yy - 4); c.lineTo(x + 9, yy + 5); c.fill() } else c.fillRect(x - 2, yy - 2, 4, 4) } }));
    const hexM = lam(canvasTex(256, 384, (c, w, h) => { c.fillStyle = '#474a4f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9ccd0'; c.lineWidth = 2; const r = 18; for (let row = 0; row * r * 1.5 < h + r; row++) for (let col = 0; col * r * 1.732 < w + r; col++) { const cx = col * r * 1.732 + (row % 2) * r * .866, cy = row * r * 1.5; c.beginPath(); for (let k = 0; k < 6; k++) { const a = PI / 6 + k * PI / 3; c.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) } c.closePath(); c.stroke() } }));
    const mats = (mat, xs, zs, a, w) => { for (const x of xs) for (const z of zs) { tx(R, mat, new T.PlaneGeometry(1.28, 1.88), M4([x, y + .026, z], [-PI / 2, 0, 0])); R.P.push([box(1.3, .024, 1.9), '#5d646a', M4([x, y + .012, z])]); seat(R, x, y + .2, z, a, w, 1) } };
    mats(crownM, [17.55, 18.9], [-2.6, -.6, 1.4], PI, 'Tube 1 매트');
    pane(R, blindM, 22, 0, 7.8, y + .9, 1.5, -PI / 2, .1); blindsPad(21.87, -4.4, 4.4); block(R, 21.6, -4.5, 21.6, 4.5);
    R.D.push([box(2.6, 2.5, .05), '#f6f6f4', M4([19.4, y + 1.25, -4.4])], [box(1.35, .8, .06), '#121212', M4([16.75, y + 1.75, -4.42])], [box(.22, .3, .2), '#111', M4([15.8, Y - .3, -4.35])], [box(.22, .3, .2), '#111', M4([21.8, Y - .3, -4.35])]); cross(19.4, y + 1.35, -4.37, 0, 1.9, '#2b2b2b', .025);
    jesus(21.25, -3.8, -.7, false); put(R, [[box(.32, .03, .3), '#c9a77a', M4([0, .3, 0])], [box(.32, .32, .03), '#c9a77a', M4([0, .48, -.14])], ...legs4(.28, .26, .3, '#b8956a', .015)], at(20.7, y, -4.1)); put(R, [[cyl(.2, .2, .02, 16), '#f4f4f2', M4([0, .5, 0])], [cyl(.015, .015, .5, 6), '#ddd', M4([0, .25, 0])]], at(21.65, y, -3.4));
    R.D.push([box(.15, .55, .35), '#f4f4f2', M4([15.74, y + 1.55, -2.6])], [box(.06, .9, .6), '#eeeae2', M4([15.7, y + 1.55, -3.6])], [box(.03, 1.0, 1.6), '#f6f6f4', M4([15.69, y + 1.45, .3])], [box(.02, .92, 1.52), '#d7e6f0', M4([15.7, y + 1.45, .3])]);
    R.P.push([box(.6, .04, 2.0), '#f1f1ef', M4([16.0, y + .72, -2.0])], ...legs4(.5, 1.9, .7, '#dcdcda', .02).map(([g, c, m]) => [g, c, M4([16.0, y, -2.0]).multiply(m)]), [box(.3, .18, .3), '#f2f2f0', M4([16.0, y + .83, -2.6])], [box(.35, .2, .4), '#d84c4c', M4([16.0, y + .84, -1.6])]); block(R, 16.3, -3.0, 16.3, -1.0);
    for (const z of [-1.6, -.5, .6, 1.7]) { R.P.push([cyl(.42, .42, .04, 20), '#e5c9a0', M4([21.3, y + .52, z])], [cyl(.4, .4, .03, 20), '#d9bb90', M4([21.3, y + .28, z])]); for (let k = 0; k < 4; k++) R.P.push([cyl(.025, .025, .5, 6), '#d9bb90', M4([21.3 + Math.cos(k * PI / 2 + .6) * .32, y + .26, z + Math.sin(k * PI / 2 + .6) * .32])]); solid(R, 21.3, z, .44) }
    R.P.push([box(.7, .04, 1.3), '#e8e8e6', M4([21.1, y + .74, 3.4])], [box(.66, .7, .4), '#dedede', M4([21.1, y + .37, 3.9])], [box(.3, .1, .26), '#222', M4([21.1, y + .81, 3.2])], [box(.03, 1.2, .03), '#222', M4([20.4, y + .6, 2.7])], [box(.45, .02, .3), '#222', M4([20.4, y + 1.2, 2.7], [-.5, 0, 0])]); solid(R, 21.1, 3.4, .55); aircon(R, 18.8, 0, Y); downlights(R, 15.6, -4.5, 22, 4.5, Y, 1.5);
    /* ---- Tube 2: 나무결 원기둥과 시계, 베이지 소파, 팔걸이 의자, 타원 탁자 ---- */
    pane(R, blindM, 22, 6.55, 2.3, y + .9, 1.5, -PI / 2, .1);
    { const p = [[cyl(.33, .33, H, 26), '#b69878', M4([21.4, y + H / 2, 5.1])]]; for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; p.push([box(.03, H, .04), '#a48667', M4([21.4 + Math.cos(a) * .335, y + H / 2, 5.1 + Math.sin(a) * .335], [0, -a, 0])]) } R.P.push(...p); solid(R, 21.4, 5.1, .4); put(R, [[cyl(.2, .2, .04, 22), '#222', M4([0, 0, 0], [PI / 2, 0, 0])], [cyl(.17, .17, .045, 22), '#f6f6f4', M4([0, 0, 0], [PI / 2, 0, 0])]], at(21.4 - .36, y + 2.1, 5.1, -PI / 2)) }
    sofa(R, 21.25, 6.85, -PI / 2, 2.0, '#e6dece', ['#efe8dc', '#e2d8c8'], 'Tube 2 소파'); chair(R, 'arm', 19.6, 5.3, .5, 'Tube 2 의자');
    put(R, [[cyl(.38, .38, .03, 24), '#f4f3ef', M4([0, .42, 0], [0, 0, 0], [1, 1, 1.7])], ...[[-.2, -.4], [.2, -.4], [-.2, .4], [.2, .4]].map(([a, b]) => [cyl(.02, .015, .42, 6), '#c9a77a', M4([a, .21, b])])], at(20.2, y, 6.6)); solid(R, 20.2, 6.3, .4); solid(R, 20.2, 6.9, .4); downlights(R, 15.6, 4.5, 22, 8.5, Y, 1.6);
    /* ---- Tube 3: 육각 무늬 매트, 긴 블라인드 창, TV 이동대, 팔 벌린 예수님, 아치 문, 분홍 하트, 옷걸이 ---- */
    mats(hexM, [18.1, 19.45], [10.6, 12.6, 14.6], 0, 'Tube 3 매트');
    pane(R, blindM, 22, 13.05, 7.7, y + .9, 1.5, -PI / 2, .1); blindsPad(21.87, 9.0, 17.0); block(R, 21.6, 8.5, 21.6, 17.5);
    tvStand(17.9, 16.95, PI); jesus(19.2, 17.1, PI, true); put(R, [[box(.9, .04, .35), '#f4f4f2', M4([0, .42, 0])], ...legs4(.8, .28, .4, '#d9c3a3', .015)], at(20.6, y, 17.1)); solid(R, 20.6, 17.1, .4);
    picture(R, (c, w, h) => tidy(c, w, h, '#f3efe6', '#d8a09a55'), 17.6, y + 2.3, 17.4, PI, .4, .32, '#f4f4f2'); picture(R, (c, w, h) => tidy(c, w, h, '#eef1f3', '#8fb3cf55'), 18.5, y + 2.3, 17.4, PI, .4, .32, '#f4f4f2');
    { const s = new T.Shape; s.moveTo(-.42, 0); s.lineTo(-.42, 1.8); s.absarc(0, 1.8, .42, PI, 0, true); s.lineTo(.42, 0); s.closePath(); put(R, [[new T.ShapeGeometry(s, 16), '#f8f6f1', M4([0, 0, 0])]], at(16.45, y, 17.41, PI), 'D'); put(R, [[cyl(.02, .02, .1, 6), '#bbb', M4([.3, 1.0, .03], [PI / 2, 0, 0])]], at(16.45, y, 17.41, PI), 'D') }
    { const s = new T.Shape; s.moveTo(0, -.18); s.bezierCurveTo(-.32, .05, -.2, .3, 0, .14); s.bezierCurveTo(.2, .3, .32, .05, 0, -.18); put(R, [[new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false }), '#e7a9bf', M4([0, 0, 0])]], at(15.7, y + 1.5, 11.6, PI / 2), 'D') }
    for (let k = 0; k < 4; k++) R.D.push([box(.01, .8, .55), '#fbfbf8', M4([15.69, y + 1.1, 12.4 + k * .6])]); put(R, [[cyl(.15, .15, .03, 20), '#8a4a2a', M4([0, 0, 0], [PI / 2, 0, 0])], [cyl(.13, .13, .035, 20), '#f6f6f4', M4([0, 0, 0], [PI / 2, 0, 0])]], at(15.7, y + 2.4, 15.2, PI / 2), 'D');
    { const p = [[box(.04, 1.5, .04), '#e8e8e6', M4([0, .75, -.6])], [box(.04, 1.5, .04), '#e8e8e6', M4([0, .75, .6])], [box(.04, .04, 1.24), '#e8e8e6', M4([0, 1.5, 0])], [box(.5, .04, 1.2), '#e8e8e6', M4([0, .1, 0])]]; for (let k = 0; k < 6; k++) p.push([box(.06, 1.0, .5), k % 2 ? '#9fa1a3' : '#b4b6b8', M4([.02, .95, -.5 + k * .2], [0, .2, 0])]); put(R, p, at(16.25, y, 10.9)); solid(R, 16.25, 10.6, .3); solid(R, 16.25, 11.2, .3) }
    R.P.push([box(.6, .4, .9), '#e7a3b8', M4([16.2, y + .2, 12.6])]); seat(R, 16.25, y + .42, 12.6, PI / 2, 'Tube 3 의자'); solid(R, 16.2, 12.6, .4);
    aircon(R, 18.8, 13, Y); downlights(R, 15.6, 8.5, 22, 17.5, Y, 1.5);
    /* ---- Tube 4: 아래 판벽, 끝 창과 높은 띠창, 접이식 탁자와 의자 여덟, 업라이트 피아노 ---- */
    pane(R, blindM, 22, 20.3, 3.0, y + .9, 1.5, -PI / 2, .1);
    { const bandM = bas(blindT); for (let k = 0; k < 5; k++) pane(R, bandM, 13.3 + k * 1.6, 23, 1.4, y + 2.0, .55, PI, .1) }
    fTable(16.6, 20.6, 0); fTable(18.4, 20.6, 0); solid(R, 16.6, 20.6, .6); solid(R, 18.4, 20.6, .6); solid(R, 17.5, 20.6, .6);
    for (const x of [16.1, 17.0, 17.9, 18.8]) { chair(R, 'mfold', x, 19.85, 0, 'Tube 4 의자', 0); chair(R, 'mfold', x, 21.35, PI, 'Tube 4 의자', 0) } block(R, 15.6, 19.55, 19.4, 19.55); block(R, 15.6, 21.65, 19.4, 21.65);
    put(R, [[box(1.5, 1.25, .58), '#3c2116', M4([0, .63, 0])], [box(1.4, .07, .3), '#2b160e', M4([0, .72, .42])], [box(1.3, .02, .14), '#f4f1ea', M4([0, .77, .42])], [box(1.52, .05, .62), '#4a2a1c', M4([0, 1.28, 0])], [box(.1, .6, .1), '#3c2116', M4([-.65, .3, .5])], [box(.1, .6, .1), '#3c2116', M4([.65, .3, .5])], [box(.8, .45, .35), '#2b160e', M4([0, .23, 1.05])]], at(11.05, y, 20.8, PI / 2)); solid(R, 11.1, 20.4, .5); solid(R, 11.1, 21.2, .5); solid(R, 12.0, 20.8, .3);
    put(R, [[cyl(.12, .14, .03, 12), '#1d1d1d', M4([0, .015, 0])], [cyl(.012, .012, 1.6, 6), '#1d1d1d', M4([0, .8, 0])]], at(21.3, y, 22.4)); R.GL.push([cyl(.16, .2, .25, 14), '#fff2d6', M4([21.3, y + 1.65, 22.4])]); downlights(R, 10.5, 17.5, 22, 23, Y, 1.7); aircon(R, 16, 20.3, Y);
    /* ---- 기쁨홀: 넓은 마루, 높은 스테인드글라스 띠창, 아래 판벽, 붙은 기둥, 쌓아 둔 의자, TV ---- */
    { const st = new T.MeshBasicMaterial({ map: canvasTex(1024, 128, (c, w, h) => { const cols = ['#e8b54a', '#d9583e', '#4f8fd1', '#6fb25b', '#c86fb8', '#f2d27a', '#3f6fb0', '#e07b39']; for (let i = 0; i < 8; i++) { const x0 = i * w / 8, gr = c.createLinearGradient(x0, 0, x0, h); gr.addColorStop(0, '#f7e7b5'); gr.addColorStop(1, '#e9c983'); c.fillStyle = gr; c.fillRect(x0, 0, w / 8, h); for (let k = 0; k < 9; k++) { c.fillStyle = cols[(i * 3 + k) % 8] + 'cc'; c.beginPath(); c.ellipse(x0 + 14 + rnd() * (w / 8 - 28), 20 + rnd() * (h - 40), 6 + rnd() * 14, 8 + rnd() * 22, rnd() * 3, 0, TAU); c.fill() } c.fillStyle = '#2a2a2c'; c.fillRect(x0, 0, 6, h) } c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6) }) });
      for (const [zc, w] of [[11.6, 6], [19.4, 6]]) tx(R, st, new T.PlaneGeometry(w, .55), M4([-1.9, y + 2.275, zc], [0, PI / 2, 0])); tx(R, st, new T.PlaneGeometry(6, .55), M4([1.6, y + 2.275, 22.9], [0, PI, 0])) }
    R.P.push([box(.7, H, .9), '#eeece7', M4([-1.65, y + H / 2, 15.5])]); solid(R, -1.6, 15.5, .55);
    for (const z of [13.4, 17.6]) { const p = []; for (let k = 0; k < 14; k++) p.push([box(.5, .06, .92), k % 2 ? '#3d3e40' : '#4a4b4e', M4([-1.55, y + .05 + k * .065, z])]); p.push([box(.04, .95, .9), '#2f3032', M4([-1.3, y + .48, z])]); R.P.push(...p); solid(R, -1.55, z, .5) }
    tvStand(7.4, 22.3, PI); put(R, [[box(1.0, 2.2, .05), '#f2f0eb', M4([0, 1.1, 0])], [cyl(.02, .02, .12, 6), '#bbb', M4([.38, 1.0, .05], [PI / 2, 0, 0])]], at(9.7, y, 22.95, PI), 'D'); exitSign(R, 9.7, y + 2.5, 22.92, PI);
    for (const [x, z] of [[2, 12], [6, 12], [2, 18], [6, 18]]) aircon(R, x, z, Y); downlights(R, -2, 8, 10.5, 23, Y, 2.2);

    /* ---- 소망홀: 검은 노출 천장(덕트·LED 줄 조명), 세로 홈 흰 벽, 나뭇결 원기둥, 긴 의자 네 구역, 무대와 악기, 방송실, 성탄 나무 ---- */
    { const p = []; for (const x of [3.0, 8.4]) p.push([cyl(.24, .24, 17.5, 14), '#8d8f92', M4([x, YS - .45, -.9], [PI / 2, 0, 0])]); for (let z = -8; z <= 7; z += 3) p.push([box(15.3, .35, .25), '#1a1a1d', M4([5.65, YS - .18, z])]); R.P.push(...p);
      for (const z of [-7.3, -4.6, -1.9, .8, 3.4]) R.GL.push([box(14.4, .045, .07), '#f2f7ff', M4([5.65, YS - .55, z])]); for (const [x, z] of [[2, -3], [9.4, -3], [5.6, -6.6]]) R.P.push([box(.9, .05, .9), '#2b2b2e', M4([x, YS - .6, z])], [box(.55, .055, .55), '#1a1a1a', M4([x, YS - .61, z])]) }
    for (const x of [-1.85, 13.15]) for (let k = 0; k < 6; k++) R.GL.push([box(.02, .12, .3), '#ffe8c4', M4([x, y + 2.85, -7 + k * 2.6])]);
    const fluted = (x, z, r = .45) => { const p = [[cyl(r, r, HS, 30), '#c7a681', M4([x, y + HS / 2, z])], [cyl(r + .03, r + .03, .12, 30), '#d6bd9c', M4([x, y + .06, z])], [cyl(r + .04, r + .04, .1, 30), '#f2f0ea', M4([x, y + HS - .05, z])]]; for (let k = 0; k < 34; k++) { const a = k / 34 * TAU; p.push([box(.03, HS, .05), '#b8946d', M4([x + Math.cos(a) * (r + .005), y + HS / 2, z + Math.sin(a) * (r + .005)], [0, -a, 0])]) } R.P.push(...p); solid(R, x, z, r + .06) };
    fluted(-.85, -5.6); fluted(12.25, -5.6);
    const pewRow = (x0, n, z) => { const p = []; for (let i = 0; i < n; i++) { const x = x0 + i * .56; p.push([box(.53, .09, .46), '#c8b9a2', M4([x, .46, .02])], [box(.55, .05, .48), '#cfab73', M4([x, .4, .02])], [box(.53, .5, .05), '#d5b27c', M4([x, .84, -.22], [-.08, 0, 0])], [box(.16, .035, .052), '#7a5a36', M4([x, 1.0, -.235], [-.08, 0, 0])], [box(.53, .05, .05), '#c39d66', M4([x, 1.1, -.24])]); seat(R, R.ox * 0 + x, y + .5, z + .03, 0, '소망홀 긴 의자') } for (let i = 0; i <= n; i++) p.push([box(.045, .92, .52), '#cda46c', M4([x0 - .28 + i * .56, .46, -.02])]); put(R, p, at(0, y, z)); block(R, x0 - .3, z - .27, x0 - .26 + n * .56, z - .27) };
    for (let r = 0; r < 11; r++) { const z = 3.0 - r * .92; pewRow(.38, 3, z); pewRow(3.03, 4, z); pewRow(6.53, 4, z); pewRow(9.78, 3, z) }
    // 무대: 나무 단, 회색 판벽과 빛 십자가, 나무 루버 천장, 양쪽 TV, 기둥 스피커, 드럼, 건반, 앰프, 마이크, 투명 강대상, 보면대
    R.P.push([box(6.9, .2, 1.7), '#cdb08a', M4([5.65, y + .1, 7.15])], [box(6.9, .04, .04), '#a58358', M4([5.65, y + .2, 6.3])]); block(R, 2.2, 6.28, 9.1, 6.28);
    R.D.push([box(6.4, 3.0, .04), '#c9ccd0', M4([5.65, y + 1.7, 7.89])], [box(.02, 3.0, .045), '#b3b6ba', M4([3.5, y + 1.7, 7.87])], [box(.02, 3.0, .045), '#b3b6ba', M4([7.8, y + 1.7, 7.87])], [box(6.4, .02, .045), '#b3b6ba', M4([5.65, y + 2.3, 7.87])]);
    { const cr = new T.Mesh(merge([[box(.05, 1.15, .04), '#fff', M4([0, 0, 0])], [box(.62, .05, .04), '#fff', M4([0, .23, 0])]]), new T.MeshBasicMaterial({ color: '#f4f8ff' })); cr.position.set(5.65, y + 1.95, 7.84); R.g.add(cr) }
    for (let k = 0; k < 13; k++) { R.P.push([box(7.2, .07, .13), '#c9a77a', M4([5.65, Y - .05, 4.3 + k * .3])]); if (k % 3 === 1) R.GL.push([box(7.0, .02, .05), '#ffe2ae', M4([5.65, Y - .1, 4.45 + k * .3])]) }
    for (const [x, ry] of [[.4, .55], [10.9, -.55]]) put(R, [[box(1.5, .86, .07), '#111', M4([0, 2.35, 0])], [box(1.4, .78, .01), '#1b2330', M4([0, 2.35, .04])], [box(.04, .9, .04), '#222', M4([0, 3.2, -.05])]], at(x, y, 4.6, ry));
    for (const x of [2.7, 8.6]) { R.P.push([box(.12, 1.9, .14), '#151515', M4([x, y + .2 + .95, 7.2])], [box(.5, .35, .45), '#1d1d1d', M4([x, y + .2 + .17, 7.2])]); solid(R, x, 7.2, .3) }
    { const p = [[box(1.7, .01, 1.5), '#5f6163', M4([0, .005, 0])], [cyl(.25, .25, .4, 16), '#1d1d1d', M4([0, .3, .1], [PI / 2, 0, 0])], [cyl(.18, .18, .03, 16), '#2b2b2b', M4([-.35, .72, -.1], [.3, 0, 0])], [cyl(.16, .16, .03, 16), '#2b2b2b', M4([.3, .72, -.1], [.3, 0, 0])], [cyl(.25, .25, .01, 18), '#3a3a3a', M4([-.6, 1.2, -.3])], [cyl(.22, .22, .01, 18), '#3a3a3a', M4([.6, 1.25, -.3])], [cyl(.25, .25, .01, 18), '#3a3a3a', M4([.1, 1.35, -.55])], [cyl(.015, .015, 1.3, 6), '#999', M4([-.6, .6, -.3])], [cyl(.015, .015, 1.3, 6), '#999', M4([.6, .62, -.3])], [cyl(.17, .17, .05, 14), '#5fb3b3', M4([.1, .5, .55])], [cyl(.02, .02, .5, 6), '#aaa', M4([.1, .25, .55])]]; put(R, p, at(8.0, y, 5.2, PI)); solid(R, 8.0, 5.2, .75) }
    const keys = (x, z, ry, yy = 0) => { put(R, [[box(1.38, .1, .34), '#151515', M4([0, .82, 0])], [box(1.3, .015, .14), '#f4f1ea', M4([0, .88, .08])], [box(.04, .8, .04), '#222', M4([-.5, .4, 0], [0, 0, .4])], [box(.04, .8, .04), '#222', M4([-.5, .4, 0], [0, 0, -.4])], [box(.04, .8, .04), '#222', M4([.5, .4, 0], [0, 0, .4])], [box(.04, .8, .04), '#222', M4([.5, .4, 0], [0, 0, -.4])], [box(.5, .35, .02), '#1d1d1d', M4([0, 1.15, -.1], [-.3, 0, 0])]], at(x, y + yy, z, ry)); solid(R, x, z, .55) };
    keys(3.55, 4.85, 0); keys(4.5, 7.0, 0, .2);
    R.P.push([box(.6, .5, .3), '#151515', M4([6.7, y + .45, 7.55])], [box(.5, .05, .01), '#c9a24a', M4([6.7, y + .62, 7.39])], [cyl(.012, .012, 1.5, 6), '#222', M4([5.65, y + .95, 6.95])], [cyl(.2, .2, .02, 10), '#222', M4([5.65, y + .21, 6.95])]);
    put(R, [[box(.45, .02, .3), '#ccd9df', M4([0, 1.15, 0], [-.35, 0, 0])], [cyl(.02, .02, 1.1, 6), '#cfd8dc', M4([0, .55, 0])], [cyl(.2, .2, .02, 12), '#1d1d1d', M4([0, .01, 0])]], at(5.65, y, 5.0, PI)); solid(R, 5.65, 5.0, .3);
    for (const [x, z] of [[2.9, 5.4], [4.6, 5.6], [7.1, 5.9], [9.0, 6.2]]) put(R, [[box(.45, .3, .02), '#151515', M4([0, 1.15, 0], [-.3, 0, 0])], [cyl(.01, .01, 1.1, 6), '#222', M4([0, .55, 0])]], at(x, y, z, PI));
    // 뒤쪽: 방송실(흰 받침과 유리), 입구 접이문, 디지털 시계, 수납장, 성탄 나무
    R.P.push([box(2.8, 1.05, 1.25), '#f4f3f0', M4([1.95, y + .53, -8.55])], [box(2.82, .05, 1.27), '#3a3a3c', M4([1.95, y + 1.08, -8.55])], [box(1.2, .3, .05), '#1b1b1d', M4([1.6, y + 1.35, -8.7])], [box(.5, .35, .05), '#1b1b1d', M4([2.6, y + 1.3, -8.75])]); R.P.push([box(2.82, .04, .04), '#3a3a3c', M4([1.95, y + 2.3, -7.93])]); pane(R, clear, 1.95, -7.93, 2.8, y + 1.1, 1.2, 0, 0); pane(R, clear, .55, -8.55, 1.25, y + 1.1, 1.2, PI / 2, 0); solid(R, 1.2, -8.55, .65); solid(R, 2.0, -8.55, .65); solid(R, 2.8, -8.55, .65);
    for (let k = 0; k < 3; k++) R.D.push([box(.36, 2.5, .05), '#cfb183', M4([3.6 - k * .05, y + 1.25, -9.6 + k * .12], [0, .9, 0])]);
    plane(canvasTex(192, 64, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff5a3c'; c.font = '700 46px monospace'; c.textAlign = 'center'; c.fillText('3:18', w / 2, 48) }), 4.8, y + 2.85, -9.75, 0, .4, .14, { em: .6 }); exitSign(R, 6.1, y + 2.85, -9.7, 0);
    R.P.push([box(2.6, 2.6, .55), '#f4f3ef', M4([11.9, y + 1.3, -8.25])]); for (let k = 0; k < 3; k++) R.P.push([box(.02, 1.4, .01), '#9a9a98', M4([11.0 + k * .85, y + 1.3, -7.97])]); block(R, 10.6, -7.95, 13.2, -7.95);
    xtree(R, 12.25, -7.0, .9, ['#d4c08a', '#e9e7e0', '#c9c9d4', '#b9975b']);
    // 소망홀 입구 바깥: 큰 나무 문짝, 회색 벽 글씨
    openLeaf(R, 5.8, -9.88, PI / 2 - .25, 1.1, 2.55, canvasTex(128, 320, (c, w, h) => { c.fillStyle = '#dcc49c'; c.fillRect(0, 0, w, h); for (let k = 0; k < 30; k++) { c.fillStyle = '#c9ad8044'; c.fillRect(rnd() * w, 0, 2, h) } c.fillStyle = '#2b2522'; c.fillRect(w * .2, h * .3, 7, h * .42) })); block(R, 5.8, -9.9, 6.06, -10.95);
    plane(canvasTex(512, 192, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#2f2c2a'; c.textAlign = 'right'; c.font = '500 78px Hahmlet,serif'; c.fillText('SoMang Hall', w - 20, 90); c.font = '600 42px "IBM Plex Sans KR",sans-serif'; c.fillText('소망홀', w - 20, 160) }), 6.75, y + 1.75, -9.94, PI, 1.0, .38, { tr: 1, em: 0 });

    /* ---- Ark 복도와 Ark 1·2·3: 유리방, 나무 문, 긴 흰 탁자와 흰 의자, 화분, 포인세티아, 블라인드 창 ---- */
    for (const [x1, x2] of [[1.2, 5.0], [5.4, 9.6]]) rectCove(R, x1, -12.6, x2, -10.2, Y, '#ffdcaa'); downlights(R, .8, -13, 9, -9.5, Y, 1.6);
    for (const [n, x0, x1, gc, gw, dx] of [[3, .8, 4.8, 2.2, 2.4, 4.6], [2, 4.8, 8.8, 6.2, 2.4, 8.6], [1, 8.8, 12.2, 9.9, 1.8, 12.0]]) {
      pane(R, glassA, gc, -13, gw, y + .02, 2.73, 0, 0); R.D.push([box(gw + .08, .05, .1), '#e9e6df', M4([gc, y + 2.77, -13])]);
      openLeaf(R, dx, -13.04, 1.72, 1.0, 2.38, canvasTex(128, 320, (c, w, h) => { c.fillStyle = '#d9bf98'; c.fillRect(0, 0, w, h); for (let k = 0; k < 30; k++) { c.fillStyle = '#c7aa7e44'; c.fillRect(rnd() * w, 0, 2, h) } c.fillStyle = '#4a4440'; c.fillRect(w * .82, h * .5, 6, 18) })); frame(R, dx - .5, -13, 1.0, 2.4, 0, '#d1b48a');
      if (n !== 1) flag('Ark', String(n), dx + .2, y + 2.15, -12.92, 0);
      plant(R, gc, -12.5, 'poin'); plant(R, gc - .2, -13.55, 'leaf', 1.4);
      const cx = (x0 + x1) / 2, L = x1 - x0 > 3.6 ? 2.4 : 1.8; pane(R, blindM, cx, -18, 2.2, y + .9, 1.5, 0, .1); rectCove(R, x0 + .3, -17.7, x1 - .3, -13.3, Y, '#fff0d4'); downlights(R, x0, -18, x1, -13, Y, 1.3);
      put(R, [[box(L, .04, .9), '#f4f3ef', M4([0, .74, 0])], [box(.08, .7, .5), '#e2e0da', M4([-L / 2 + .3, .37, 0])], [box(.08, .7, .5), '#e2e0da', M4([L / 2 - .3, .37, 0])]], at(cx, y, -15.9)); for (const q of [-L / 3, 0, L / 3]) solid(R, cx + q, -15.9, .5);
      for (const q of [-L / 3, 0, L / 3]) { chair(R, 'shell', cx + q, -16.6, 0, `Ark ${n} 의자`); chair(R, 'shell', cx + q, -15.2, PI, `Ark ${n} 의자`) }
      R.D.push([box(1.3, .9, .03), '#fbfbfa', M4([x0 + .9, y + 1.5, -17.9])]) }
    put(R, [[box(.04, 1.7, .04), '#e8e8e6', M4([0, .85, 0])], [box(.5, .03, .03), '#e8e8e6', M4([0, 1.7, 0])], [box(.3, .02, .3), '#e8e8e6', M4([0, .01, 0])]], at(4.3, y, -17.6)); for (const x of [3.3, 7.3, 11.3]) R.GL.push([box(.1, .1, .02), '#bff5d0', M4([x, y + .35, -12.92])]);
    /* ---- 서쪽 복도: 소화전, 남자화장실 문, 아래층 계단(검은 난간), 사랑홀 문과 이름 ---- */
    rectCove(R, -5.6, -11.7, -.6, -9.7, Y, '#ffe6b8'); downlights(R, -7, -12, .8, -9.35, Y, 1.5);
    { const t = canvasTex(160, 256, (c, w, h) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#cfcac2'; c.lineWidth = 4; c.strokeRect(5, 5, w - 10, h - 10); c.fillRect(8, 72, w - 16, 3); c.fillStyle = '#d32f2f'; c.beginPath(); c.arc(w * .4, 38, 14, 0, TAU); c.fill(); c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(w * .75, 38, 9, 0, TAU); c.fill(); c.fillStyle = '#2b2b2b'; c.font = '700 36px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'center'; c.fillText('소', w * .6, 120); c.fillText('화', w * .6, 170); c.fillText('전', w * .6, 220) }); plane(t, -.6, y + 1.0, -11.9, 0, .55, .9) }
    { const t = canvasTex(256, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0e6d2'); gr.addColorStop(1, '#e0d3bb'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d1d1d'; c.lineWidth = 14; c.strokeRect(0, 0, w, h); c.fillStyle = '#3a3a3a'; c.fillRect(w * .1, h * .42, 6, 50); c.strokeStyle = '#2b2b2b'; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, 120, 8, 0, TAU); c.moveTo(w / 2 - 9, 132); c.lineTo(w / 2 + 9, 132); c.lineTo(w / 2 + 6, 175); c.lineTo(w / 2 - 6, 175); c.closePath(); c.stroke(); c.fillStyle = '#2b2b2b'; c.textAlign = 'center'; c.font = '600 22px "IBM Plex Sans KR",sans-serif'; c.fillText('남자화장실', w / 2, 212); c.font = '400 13px "IBM Plex Sans KR",sans-serif'; c.fillText("Men's Restroom", w / 2, 232) }); plane(t, -4.1, y + 1.15, -11.91, 0, 1.0, 2.3) } wcSign(false, -3.5, y + 2.45, -12, 0);
    { const p = []; for (let k = 0; k < 14; k++) p.push([box(1.6, .2, .3), '#9a948c', M4([-6.1, y - .16 * (k + 1), -12.3 - k * .27])]); for (let k = 0; k <= 7; k++) p.push([box(.025, .95, .025), '#1a1a1a', M4([-6.9 + k * .23, y + .48, -12.08])]); p.push([box(1.7, .05, .05), '#1a1a1a', M4([-6.1, y + .97, -12.08])], [box(1.6, .02, 3.6), '#3a3a3c', M4([-6.1, y - 2.4, -14.2])]); R.P.push(...p); block(R, -6.95, -12.05, -5.25, -12.05) }
    openLeaf(R, -7, -10.4, PI + .3, 1.0, 2.25, canvasTex(128, 320, (c, w, h) => { c.fillStyle = '#d9bf98'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8eef0'; c.fillRect(w * .4, h * .15, w * .18, h * .55) })); frame(R, -7, -10.9, 1.0, 2.3, PI / 2, '#d1b48a'); wreath(R, -6.9, y + 1.85, -9.86, PI / 2, .6);
    plane(canvasTex(384, 128, (c, w, h) => { c.fillStyle = '#f2efe8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2b2522'; c.lineWidth = 5; c.beginPath(); c.moveTo(60, 14); c.lineTo(36, 14); c.lineTo(36, 114); c.lineTo(60, 114); c.moveTo(w - 60, 14); c.lineTo(w - 36, 14); c.lineTo(w - 36, 114); c.lineTo(w - 60, 114); c.stroke(); c.fillStyle = '#2b2522'; c.textAlign = 'center'; c.font = '700 46px "IBM Plex Sans KR",sans-serif'; c.fillText('사랑홀', w / 2, 66); c.font = '500 22px "IBM Plex Sans KR",sans-serif'; c.fillText('SaRang Hall', w / 2, 100) }), -6.9, y + 1.7, -11.7, PI / 2, .6, .2); exitSign(R, -6.92, y + 2.75, -9.9, PI / 2);
    /* ---- 사랑홀: 바닥까지 통창, 걸이 화분, 큰 그림, 흰 붙박이장, 얇은 십자가, 나무 강대상, TV, 회색 접이식 의자 ---- */
    pane(R, aptM, -16, -6.9, 6.0, y + .03, 3.0, PI / 2, .1); for (const z of [-9.9, -7.9, -5.9, -3.9]) R.P.push([box(.08, 3.05, .07), '#26282b', M4([-15.95, y + 1.53, z])]); for (const h of [1.0, 2.1]) R.P.push([box(.08, .06, 6.0), '#26282b', M4([-15.95, y + h, -6.9])]); block(R, -15.9, -10, -15.9, -3.8);
    for (const z of [-8.9, -6.9, -4.9]) put(R, [[cyl(.012, .012, .6, 4), '#ddd', M4([0, .3, 0])], [cyl(.14, .1, .16, 12), '#b8202c', M4([0, -.05, 0])], [sph(.16, 10, 8), '#2f5a2c', M4([0, .06, 0])]], at(-15.75, y + 2.3, z));
    picture(R, (c, w, h) => { c.fillStyle = '#16181c'; c.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { c.fillStyle = ['#3b4a5a', '#5a3b2f', '#7a6a4a', '#2e3a2e', '#8a8a8a', '#a33a2a'][k % 6]; c.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 40, 10 + rnd() * 40) } c.fillStyle = '#d7c7a6'; c.fillRect(w * .42, h * .3, w * .16, h * .5) }, -15.9, y + 1.6, -12.3, PI / 2, 1.5, 1.9, '#f4f4f2');
    { const p = [[box(6.8, 3.0, .55), '#f4f3ef', M4([-11.6, y + 1.5, -14.2])]]; for (let k = 0; k < 9; k++) p.push([box(.015, 1.1, .01), '#9a9a98', M4([-14.6 + k * .75, y + 1.3, -13.92])], [box(.01, 3.0, .01), '#dddbd6', M4([-14.95 + k * .75, y + 1.5, -13.92])]); R.P.push(...p); block(R, -15.2, -13.9, -8.0, -13.9) }
    cross(-11.6, y + 1.75, -3.6, PI, 1.7, '#3a3a3a', .025); put(R, [[box(.55, 1.05, .45), '#b5763f', M4([0, .53, 0])], [box(.65, .05, .5), '#a2672f', M4([0, 1.08, 0], [.2, 0, 0])]], at(-11.6, y, -4.45, PI)); solid(R, -11.6, -4.45, .4);
    tvStand(-14.2, -4.0, PI); plant(R, -8.5, -4.0, 'leaf', 1.2);
    for (let r = 0; r < 7; r++) { const z = -5.6 - r * .85; for (const x0 of [-14.9, -10.4]) { for (let k = 0; k < 4; k++) chair(R, 'fold', x0 + k * .6, z, 0, '사랑홀 의자', 0); block(R, x0 - .25, z - .24, x0 + 2.05, z - .24) } }
    fTable(-9.8, -12.7, 0, 1.8, .7); solid(R, -10.3, -12.7, .45); solid(R, -9.3, -12.7, .45);
    rectCove(R, -15.4, -13.8, -7.6, -4.2, Y, '#fff1d6');
    downlights(R, -16, -14.5, -7, -3.5, Y, 1.2); aircon(R, -11.5, -9, Y);
  }

  /* ===================== 3층: 로비, 은혜홀(대예배당), 목양실·새가족실 ===================== */
  // 계단 문(z=-13, x 14.6~16.8)으로 올라오면 3층 로비. 로비 남쪽은 통유리 창과 카페 탁자, 북쪽 벽(z=-8) 가운데에 은혜홀 문.
  // 은혜홀: x -15~11, z -8~21, 천장 7.8m. 문을 지나면 계단식 뒷좌석 아래 터널(x -3.5~-0.5)로 1층 바닥에 나온다. 강단은 북쪽 끝(z 15~21).
  // 뒷좌석 여섯 줄은 한 줄에 0.52m씩 올라가 맨 뒤 통로(높이 3.64)와 자모실·방송실 창으로 이어진다.
  // 로비 동쪽 문 둘은 목양실과 새가족실(사진이 없어 대략 지음).
  { const R = R3, y = F3, Y = F3 + H3, WK = 3.64, HC = 9.0, RD = 1.15, RH = .52;
    const parqT = rep(512, 512, (c, w) => { c.fillStyle = '#5a3420'; c.fillRect(0, 0, w, w); const n = 16; for (let j = 0; j < n; j++) { let x = -rnd() * 120, k = j; while (x < w) { const l = 60 + rnd() * 110; c.fillStyle = ['#7c4a2b', '#6d3f24', '#8a5634', '#5f3720', '#94603a'][k++ % 5]; c.fillRect(x, j * w / n + 1, l - 2, w / n - 2); x += l } } }, 2.0);
    const plankT = rep(512, 512, (c, w) => { c.fillStyle = '#c9a76f'; c.fillRect(0, 0, w, w); const n = 10; for (let j = 0; j < n; j++) { let x = -rnd() * 200, k = j * 3; while (x < w) { const l = 150 + rnd() * 220; c.fillStyle = ['#e2c48d', '#d9b980', '#e8cd99', '#d2b077', '#dfc189'][k++ % 5]; c.fillRect(x, j * w / n + 1, l - 2, w / n - 2); c.fillStyle = '#ffffff18'; c.fillRect(x + rnd() * l * .6, j * w / n + 4, 40, 3); x += l } } }, 2.4);
    const ledgeT = rep(512, 512, (c, w) => { c.fillStyle = '#b8ab98'; c.fillRect(0, 0, w, w); for (let j = 0; j < 32; j++) { let x = -rnd() * 60; while (x < w) { const l = 30 + rnd() * 90; c.fillStyle = ['#d8cdbb', '#c9bca7', '#e2d8c8', '#bfb19b', '#a99c88'][(rnd() * 5) | 0]; c.fillRect(x, j * 16 + 1, l - 2, 14); x += l } } }, 1.6);
    const facetT = rep(256, 768, (c, w, h) => { const C = ['#e9ecee', '#c9ced3', '#dfe6ea', '#b9c0c6', '#f3f4f5', '#a9b2b9', '#d4dde3']; c.fillStyle = '#dfe3e6'; c.fillRect(0, 0, w, h); const tri = (a, b, d, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.fill() }; tri([0, 0], [w, 0], [w, h * .3], C[0]); tri([0, 0], [w, h * .3], [0, h * .45], C[1]); tri([0, h * .45], [w, h * .3], [w * .6, h * .55], C[2]); tri([w * .6, h * .55], [w, h * .3], [w, h * .7], C[3]); tri([0, h * .45], [w * .6, h * .55], [0, h * .8], C[4]); tri([w * .6, h * .55], [w, h * .7], [0, h * .8], C[5]); tri([0, h * .8], [w, h * .7], [w, h], C[6]); tri([0, h * .8], [w, h], [0, h], C[1]) }, 2.6, 1);
    const slatT = rep(256, 256, (c, w) => { c.fillStyle = '#7d7b77'; c.fillRect(0, 0, w, w); for (let x = 0; x < w; x += 32) { c.fillStyle = '#5b3f2c'; c.fillRect(x + 4, 0, 18, w); c.fillStyle = '#6d4c35'; c.fillRect(x + 4, 0, 4, w) } }, .8);
    const slateT = rep(512, 512, (c, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ['#3e4144', '#43464a', '#3a3d40', '#46494c'][(i + j * 2) % 4]; c.fillRect(i * w / 4, j * w / 4, w / 4, w / 4); veins(c, i * w / 4, j * w / 4, w / 4, w / 4, 2, '#5a5e6222', 3) } c.fillStyle = '#2f3134'; for (let i = 0; i <= 4; i++) { c.fillRect(i * w / 4 - 1, 0, 2, w); c.fillRect(0, i * w / 4 - 1, w, 2) } }, 2.4);
    const ledT = rep(512, 256, (c, w, h) => { c.fillStyle = '#d9dde0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b9bec2'; c.lineWidth = 3; for (const [x, yy, ww, hh] of [[20, 30, 180, 60], [220, 20, 150, 50], [380, 60, 120, 70], [40, 110, 220, 40], [300, 130, 180, 40]]) c.strokeRect(x, yy, ww, hh); c.fillStyle = '#f6fbff'; c.fillRect(30, 180, 200, 26); c.fillRect(260, 205, 150, 22); c.fillRect(60, 222, 120, 20) }, 4, 1);
    const boxT = rep(512, 256, (c, w, h) => { c.fillStyle = '#b4b9bd'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8f969b'; c.lineWidth = 2; for (let k = 0; k < 16; k++) { c.fillStyle = ['#c4c9cc', '#a7adb2', '#cfd3d6', '#9aa1a6'][k % 4]; const x = rnd() * w, yy = rnd() * h * .7, ww = 60 + rnd() * 140, hh = 30 + rnd() * 60; c.fillRect(x, yy, ww, hh); c.strokeRect(x, yy, ww, hh) } c.fillStyle = '#eef2f4'; c.fillRect(40, h * .8, 160, 18); c.fillRect(260, h * .88, 140, 16) }, 4, 1);
    const M3 = { parq: lam(parqT), plank: lam(plankT), ledge: lam(ledgeT), facet: lam(facetT), slat: lam(slatT), slate: lam(slateT), led: lam(ledT, { emissive: '#ffffff', emissiveMap: ledT, emissiveIntensity: .35 }), box: lam(boxT) };
    const glowTex = (col) => canvasTex(64, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, h * .55); g.addColorStop(0, col + 'ff'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, w, h) });
    const addM = (col, o = .75) => new T.MeshBasicMaterial({ map: glowTex(col), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: o, side: T.DoubleSide });
    const purpleM = addM('#9a6bff'), warmM = addM('#ffcf7a', .6), crossM = addM('#ffd58a', .5);
    const cross3 = (x, yy, z, ry, hgt = 1.7, col = '#2a2a2a', t = .03) => put(R, [[box(t, hgt, .012), col, M4([0, 0, 0])], [box(hgt * .62, t, .012), col, M4([0, hgt * .2, 0])]], at(x, yy, z, ry), 'D');
    const plantAt = (x, yy, z, k, s) => { const b = R.base; R.base = yy; plant(R, x, z, k, s); R.base = b };
    const plane = (tex, x, yy, z, ry, w, h, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), o.basic ? new T.MeshBasicMaterial({ map: tex, transparent: !!o.tr }) : new T.MeshLambertMaterial({ map: tex, transparent: !!o.tr, side: o.ds ? T.DoubleSide : T.FrontSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.em ?? .15 })); m.position.set(x, yy, z); m.rotation.y = ry; R.g.add(m); if (!o.free) R.DM.push(m); return m };
    CH.walnut = () => [[box(.48, .06, .46), '#1f1f21', M4([0, .46, .02])], [box(.48, .04, .46), '#5a3524', M4([0, .42, .02])], ...legs4(.42, .4, .42, '#5a3524', .02), [new T.TorusGeometry(.25, .025, 6, 16, PI), '#5a3524', M4([0, .74, .02], [-PI / 2, 0, 0])], [box(.04, .3, .04), '#5a3524', M4([0, .58, -.23])]];
    CH.rattan = () => [[box(.44, .05, .42), '#1f1f21', M4([0, .46, .02])], [box(.42, .4, .04), '#d8b77f', M4([0, .74, -.2], [-.1, 0, 0])], ...legs4(.4, .38, .44, '#a8763f', .018)];
    CH.padded = () => [[box(.46, .1, .44), '#e7dcc8', M4([0, .45, .02])], [box(.46, .34, .08), '#e7dcc8', M4([0, .78, -.2], [-.12, 0, 0])], [box(.03, .03, .5), '#cfd2d4', M4([.23, .02, 0])], [box(.03, .03, .5), '#cfd2d4', M4([-.23, .02, 0])], [box(.03, .9, .03), '#cfd2d4', M4([.23, .45, -.2], [-.12, 0, 0])], [box(.03, .9, .03), '#cfd2d4', M4([-.23, .45, -.2], [-.12, 0, 0])]];
    sitH.walnut = .49; sitH.rattan = .48; sitH.padded = .5;
    const chairAt = (kind, x, yy, z, a, w) => { put(R, CH[kind](), at(x, yy, z, a)); seat(R, x, yy + sitH[kind], z, a, w); solid(R, x, z, .22) };
    const offering = (x, yy, z, ry) => { const s = new T.Shape; s.moveTo(-.16, 0); s.lineTo(.16, 0); s.lineTo(.16, .4); s.lineTo(0, .56); s.lineTo(-.16, .4); s.closePath(); put(R, [[new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }), '#7a4a2c', M4([0, 0, -.15])], [box(.03, .2, .01), '#151515', M4([0, .38, .155])], [box(.12, .03, .01), '#151515', M4([0, .42, .155])], [box(.12, .012, .02), '#151515', M4([0, .5, .15])]], at(x, yy, z, ry)) };

    /* ---- 계단 3층 끝: 우물 난간, 나무 양문(계단 쪽으로 열림), 엘리베이터 ---- */
    R.P.push([box(2.1, .05, .05), '#c7c9cb', M4([17.55, y + .95, -15.0])], [box(2.1, .04, .04), '#c7c9cb', M4([17.55, y + .5, -15.0])]); for (const x of [16.6, 17.55, 18.5]) R.P.push([box(.05, .95, .05), '#c7c9cb', M4([x, y + .48, -15.0])]); block(R, 16.5, -15.0, 18.6, -15.0);
    { const t = canvasTex(128, 300, (c, w, h) => { c.fillStyle = '#d9bf98'; c.fillRect(0, 0, w, h); c.fillStyle = '#c4a57c'; c.fillRect(0, 0, w, 10); c.fillRect(0, 0, 10, h); c.fillRect(w - 10, 0, 10, h); c.fillRect(0, h - 10, w, 10); c.fillStyle = '#e6d0aa'; c.fillRect(34, 40, 30, h - 80); for (let x = 36; x < 64; x += 5) { c.fillStyle = '#9a7a52'; c.fillRect(x, 40, 1, h - 80) } }); openLeaf(R, 14.6, -13.05, PI / 2, 1.08, 2.4, t); openLeaf(R, 16.8, -13.05, PI / 2 + .25, 1.08, 2.4, t) }
    frame(R, 15.7, -13.0, 2.2, 2.45, 0, '#cbb08a', .3); exitSign(R, 15.7, y + 2.75, -12.9, 0);
    R.P.push([box(2.0, 2.6, .1), '#d9d2c6', M4([13.3, y + 1.3, -12.93])], [box(1.15, 2.25, .04), '#b7babc', M4([13.3, y + 1.13, -12.86])], [box(.012, 2.25, .05), '#7a7e81', M4([13.3, y + 1.13, -12.85])], [box(.1, .32, .03), '#c9cbcd', M4([14.05, y + 1.15, -12.86])], [box(.9, .006, .45), '#e3c440', M4([13.3, y + .004, -12.55])]);
    // 아래층(2층) 계단 문: 그림만
    pane(R, bas(canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#efe2cb'); gr.addColorStop(1, '#c9b8a6'); c.fillStyle = gr; c.fillRect(0, 0, w, h) })), 15.7, -13, 2.2, F2, 2.45, PI, .05);

    /* ---- 로비: 나무쪽 마루, 통유리 창, 카페 탁자, 성탄 나무, 안내 탁자와 게시물, 기울어진 천장 ---- */
    flat(R, -21.5, -13, 22, -8, M3.parq, y); flat(R, 14.4, -15, 18.6, -13, M.granite, y);
    roof(R, -21.5, -13, 22, -8, Y); downlights(R, -21.5, -13, 22, -8, Y, 1.8); for (const x of [-16, -9, -1, 7, 18]) aircon(R, x, -10.6, Y);
    wall(R, -21.5, -13, 22, -13, { A: M3.plank, gaps: [[0, 31.9, H3, .02, false], [33.9, 35.7, 2.4, .02, false], [36.1, 38.3, 2.45]] });
    wall(R, -21.5, -8, -21.5, -11.6, { A: M3.ledge, gaps: [[.4, 1.6, 2.1, 1.0, false], [2.0, 2.9, 2.25, .02, false]] }); wall(R, -21.5, -11.6, -21.5, -13, { A: M3.plank }); wall(R, 22, -13, 22, -8, { A: M3.plank });
    wall(R, -21.5, -8, -7.2, -8, { B: M3.plank });
    wall(R, -7.2, -8, 11.2, -8, { B: M3.plank, gaps: [[3.7, 6.7, 2.6]] }); wall(R, 11.2, -8, 22, -8, { B: M3.plank, gaps: [[7.8, 8.7, 2.25], [9.3, 10.2, 2.25]] });
    // 통유리 창: 숲 풍경, 검은 창살, 위쪽 작은 창, 불 켠 화환
    { const forestM = bas(canvasTex(1024, 256, (c, w, h) => { sky(c, w, h, '#d6e7ee', '#eef3ee'); c.fillStyle = '#c9ced0'; c.fillRect(0, h * .6, w, h * .12); for (let k = 0; k < 40; k++) { const x = rnd() * w, hh = h * (.45 + rnd() * .55), ww = 30 + rnd() * 50; c.fillStyle = ['#2f5a3a', '#3d6b42', '#27503a', '#4b7a4a'][k % 4]; c.beginPath(); c.moveTo(x, h - hh); c.lineTo(x - ww / 2, h); c.lineTo(x + ww / 2, h); c.fill() } })); forestM.userData = { S: 31.9, fit: 1 }; pane(R, forestM, -5.55, -13, 31.9, y + .02, 3.15, 0, .1) }
    { const p = []; for (let k = 0; k <= 24; k++) p.push([box(.07, H3, .08), '#26282b', M4([-21.5 + k * 31.9 / 24, y + H3 / 2, -12.85])]); for (const h of [.05, 2.45, 2.62]) p.push([box(31.9, .06, .08), '#26282b', M4([-5.55, y + h, -12.85])]); for (const x of [-11.9, -2.9]) p.push([box(.62, H3, .62), '#d9d0c2', M4([x, y + H3 / 2, -12.6])]); R.P.push(...p); block(R, -21.5, -12.9, 10.4, -12.9); solid(R, -11.9, -12.6, .4); solid(R, -2.9, -12.6, .4) }
    for (const x of [-17.2, -10.5, -3.8, 3.0, 9.4]) { put(R, [[new T.TorusGeometry(.4, .13, 10, 24), '#2c5a33', M4([0, 0, 0])], ...Array.from({ length: 12 }, (_, k) => [sph(.055, 8, 6), ['#b8202c', '#d9b24a'][k % 2], M4([Math.cos(k / 12 * TAU) * .42, Math.sin(k / 12 * TAU) * .42, .08])])], at(x, y + 2.15, -12.62)); for (let k = 0; k < 16; k++) R.GL.push([sph(.016, 5, 4), '#fff3c4', M4([x + Math.cos(k * .4) * .48, y + 2.15 + Math.sin(k * .4) * .48, -12.52])]) }
    // 카페: 흰 천 둥근 탁자(유리 덮개, 노란 꽃)와 짙은 나무 의자
    const cafe = (x, z) => { put(R, [[cyl(.36, .36, .02, 20), '#e8eef0', M4([0, .77, 0])], [cyl(.4, .46, .32, 20), '#f2eee6', M4([0, .6, 0])], [cyl(.03, .04, .5, 8), '#1d1d1d', M4([0, .25, 0])], [cyl(.22, .24, .03, 12), '#1d1d1d', M4([0, .015, 0])], [cyl(.04, .05, .12, 8), '#e9f2f0', M4([0, .84, 0])], ...[0, 1, 2, 3, 4].map(k => [sph(.035, 6, 5), '#f2c21a', M4([Math.cos(k * 1.3) * .05, .93 + (k % 2) * .02, Math.sin(k * 1.3) * .05])])], at(x, y, z)); solid(R, x, z, .45) };
    for (let k = 0; k < 8; k++) { const x = -16.4 + k * 3.0; cafe(x, -11.9); chairAt('walnut', x - .68, y, -11.9, PI / 2, '카페 의자'); chairAt('walnut', x + .68, y, -11.9, -PI / 2, '카페 의자') }
    xtree(R, -20.2, -11.8, 1.05, ['#b8202c', '#e9e7e0', '#d4b04a', '#c9c9d4']); R.P.push([box(.4, .3, .4), '#b8202c', M4([-19.1, y + .15, -11.1])], [box(.3, .25, .3), '#f4efe6', M4([-19.25, y + .12, -12.3])]); solid(R, -19.15, -11.6, .35);
    for (const [x, s] of [[-14.9, 1.4], [-8.9, 1.5], [7.0, 1.6], [9.8, 1.3]]) { plant(R, x, -12.35, 'leaf', s) }
    // 긴 나무 식탁(은혜홀 문 서쪽)
    R.P.push([box(2.2, .06, .9), '#8a5a36', M4([-5.9, y + .75, -9.6])], ...legs4(2.0, .75, .72, '#3a2a20', .03).map(([g, c, m]) => [g, c, M4([-5.9, y, -9.6]).multiply(m)])); for (const q of [-.7, 0, .7]) solid(R, -5.9 + q, -9.6, .5);
    for (const q of [-.7, .7]) { chairAt('walnut', -5.9 + q, y, -10.35, 0, '식탁 의자'); chairAt('walnut', -5.9 + q, y, -8.85, PI, '식탁 의자') }
    put(R, [[cyl(.05, .06, .14, 8), '#f4f4f2', M4([0, .85, 0])], [sph(.08, 8, 6), '#f2c21a', M4([0, .98, 0])]], at(-5.9, y, -9.6));
    // 서쪽 끝 돌벽: 안쪽 창(짙은 유리)과 화환 단 나무문, 소화전. 그 남쪽은 나무 판벽과 성탄 나무
    pane(R, tint, -21.5, -9.0, 1.2, y + 1.0, 1.1, PI / 2, .1); R.D.push([box(.12, .06, 1.3), '#c9a978', M4([-21.38, y + .97, -9.0])]);
    { const dt = canvasTex(128, 300, (c, w, h) => { c.fillStyle = '#cdbfa8'; c.fillRect(0, 0, w, h); for (let k = 0; k < 30; k++) { c.fillStyle = '#b9a98f55'; c.fillRect(0, rnd() * h, w, 2) } c.fillStyle = '#3a3a3a'; c.fillRect(w * .8, h * .5, 6, 20) }); plane(dt, -21.41, y + 1.13, -10.45, PI / 2, .88, 2.24); wreath(R, -21.36, y + 1.75, -10.45, PI / 2, .7); frame(R, -21.5, -10.45, .9, 2.25, PI / 2, '#c9a978', .2) }
    { const t = canvasTex(128, 220, (c, w, h) => { c.fillStyle = '#e2c48d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a8763f'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#d32f2f'; c.beginPath(); c.arc(w * .45, 34, 12, 0, TAU); c.fill(); c.fillStyle = '#2b2b2b'; c.font = '700 30px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'center'; c.fillText('소', w / 2, 100); c.fillText('화', w / 2, 140); c.fillText('전', w / 2, 180) }); plane(t, -21.4, y + .95, -11.25, PI / 2, .5, .86) }
    // 은혜홀 문: 밤색 틀, 세로줄 판, 금빛 긴 손잡이. 양쪽으로 활짝 열림. 위 나무 띠에 '은혜홀'
    { const dt = canvasTex(160, 300, (c, w, h) => { c.fillStyle = '#5a3d2c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ece3cf'; c.fillRect(18, 18, w - 36, h - 36); for (let x = 22; x < w - 18; x += 7) { c.fillStyle = '#b8a888'; c.fillRect(x, 18, 1, h - 36) } c.fillStyle = '#d4b04a'; c.fillRect(w - 14, h * .2, 6, h * .6) }); openLeaf(R, -3.5, -8.1, 1.917, 1.45, 2.55, dt); openLeaf(R, -.5, -8.1, 1.224, 1.45, 2.55, dt) }
    R.D.push([box(3.6, .4, .12), '#b9956a', M4([-2, y + 2.8, -8.12])], [box(.7, H3, .12), '#8d8a85', M4([-3.9, y + H3 / 2, -8.12])], [box(.7, H3, .12), '#8d8a85', M4([-.1, y + H3 / 2, -8.12])]);
    plane(canvasTex(384, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#2a2420'; c.font = '700 44px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'center'; c.fillText('은  혜  홀', w / 2, 48) }), -2, y + 2.8, -8.19, PI, 1.2, .2, { tr: 1, em: 0 });
    for (const x of [-4.4, .4]) sconce(R, x, y + 2.1, -8.1, PI);
    // 동쪽 끝 문 둘(새가족실·목양실 쪽, 열림). 왼쪽 문 위에 화환, 문 사이 작은 검은 판. 그 서쪽 안내 탁자(주보 칸, 헌금함)와 회색 벽기둥
    { const dt = canvasTex(128, 300, (c, w, h) => { c.fillStyle = '#b3aca2'; c.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { c.fillStyle = k % 2 ? '#a39b90' : '#c4bdb3'; c.fillRect(rnd() * w, 0, 2, h) } for (let yy = 30; yy < h; yy += 34) { c.fillStyle = '#9c958b'; c.fillRect(0, yy, w, 1) } c.fillStyle = '#20262a'; c.fillRect(w * .44, h * .22, w * .12, h * .5); c.fillStyle = '#3a3a3a'; c.fillRect(w * .82, h * .5, 8, 16) }); openLeaf(R, 19.9, -8.02, -PI / 2, .88, 2.22, dt); openLeaf(R, 21.4, -8.02, -PI / 2, .88, 2.22, dt) }
    frame(R, 19.45, -8.0, .9, 2.25, PI, '#d1b48a', .2); frame(R, 20.95, -8.0, .9, 2.25, PI, '#d1b48a', .2); wreath(R, 20.95, y + 2.62, -8.14, PI, .5); R.D.push([box(.12, .16, .02), '#2b2826', M4([20.2, y + 1.55, -8.1])]);
    R.P.push([box(.5, H3, .3), '#9a9b9c', M4([13.6, y + H3 / 2, -8.22])]);
    { const cx = 16.3, L = 4.0, p = [[box(L, .8, .5), '#c08a4e', M4([cx, y + .4, -8.36])], [box(L + .04, .04, .54), '#a8763f', M4([cx, y + .82, -8.36])], [box(L, .02, .02), '#8a5a30', M4([cx, y + .4, -8.61])]]; for (const q of [-1, 0, 1]) p.push([box(.01, .7, .02), '#8a5a30', M4([cx + q * L / 3, y + .4, -8.62])]);
      for (let k = 0; k <= 14; k++) p.push([box(.02, .22, .3), '#9a6a38', M4([cx - L / 2 + k * L / 14, y + .96, -8.28])]); p.push([box(L, .02, .32), '#9a6a38', M4([cx, y + 1.08, -8.28])], [box(L, .012, .34), '#cfe3ea', M4([cx, y + 1.1, -8.28])]);
      for (let k = 0; k < 8; k++) p.push([box(.18, .26, .03), ['#f4f2ee', '#e7eef2', '#2b2b2b', '#f4f2ee'][k % 4], M4([cx - 1.3 + k * .35, y + 1.24, -8.2], [-.2, 0, 0])]); p.push([box(.26, .12, .14), '#7d7b77', M4([cx - 1.6, y + 1.17, -8.25])]); R.P.push(...p); block(R, 14.3, -8.65, 18.3, -8.65);
      offering(cx + L / 2 - .2, y + 1.1, -8.28, PI); offering(cx - L / 2 - .25, y + 1.0, -8.35, PI); R.P.push([box(.36, 1.0, .34), '#8a5a36', M4([cx - L / 2 - .25, y + .5, -8.35])]); solid(R, cx - L / 2 - .25, -8.35, .3) }
    { const art = [(c, w, h) => { c.fillStyle = '#f7f7f5'; c.fillRect(0, 0, w, h) }, (c, w, h) => { c.fillStyle = '#2f6fb3'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f2ee'; c.fillRect(w * .1, h * .3, w * .8, h * .5); c.fillStyle = '#e07a5a'; c.beginPath(); c.moveTo(w * .2, h * .7); c.lineTo(w * .5, h * .45); c.lineTo(w * .8, h * .6); c.lineWidth = 4; c.strokeStyle = '#e07a5a'; c.stroke() }, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e9eef2'); g.addColorStop(1, '#9aa6b0'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3f44'; c.beginPath(); c.ellipse(w * .45, h * .62, w * .08, h * .2, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(w * .45, h * .38, w * .07, 0, TAU); c.fill() }, (c, w, h) => { c.fillStyle = '#eef3f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#9ec3da'; c.fillRect(w * .1, h * .1, w * .8, h * .35) }];
      art.forEach((a, k) => picture(R, a, 14.8 + k * 1.0, y + 2.05, -8.11, PI, .62, .86, '#e9e6df')) }
    // 남쪽 나무 판벽(창과 엘리베이터 사이): TV와 나무 받침대
    { R.D.push([box(1.32, .78, .05), '#111', M4([11.4, y + 1.9, -12.9])]); plane(canvasTex(248, 140, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#132030'); gr.addColorStop(1, '#2a1c14'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { c.fillStyle = ['#ffd58a', '#ffefc4'][k % 2] + '99'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 3, 0, TAU); c.fill() } }), 11.4, y + 1.9, -12.87, 0, 1.24, .7, { em: .5 }); R.P.push([box(.36, 1.0, .34), '#5a3d2c', M4([10.85, y + .5, -12.7])]); solid(R, 10.85, -12.7, .3) }

    /* ---- 새가족실, 복도, 목양실: 사진이 없어 대략 지음. 은혜홀 동쪽 벽(x 17.5) 너머 ---- */
    // 로비 동쪽 끝 문 둘: 서쪽 문(x 19~19.9) → 복도(x 17.5~20.2) → 목양실(z 0~8), 동쪽 문(x 20.5~21.4) → 새가족실(x 20.2~27.5, z -8~0)
    flat(R, 17.5, -8, 27.5, 8, M.carpet, y); roof(R, 17.5, -8, 27.5, 8, Y); downlights(R, 17.5, -8, 27.5, 8, Y, 1.8);
    wall(R, 22, -8, 27.5, -8); wall(R, 20.2, -8, 20.2, 0); wall(R, 20.2, 0, 27.5, 0); wall(R, 17.5, 8, 27.5, 8, { B: M3.plank }); wall(R, 27.5, -8, 27.5, 8, { gaps: [[2.0, 6.0, 2.4, .9, false], [10.0, 14.0, 2.4, .9, false]] });
    pane(R, blindM, 27.5, -4.0, 4.0, y + .9, 1.5, -PI / 2, .1); pane(R, blindM, 27.5, 4.0, 4.0, y + .9, 1.5, -PI / 2, .1);
    // 새가족실: 마주 보는 소파 둘과 탁자, 팔걸이 의자, 둥근 탁자, 선물 선반, 화분
    sofa(R, 24.2, -6.95, 0, 2.6, '#d8cbb8', ['#efe4d2', '#c9a77a'], '새가족실 소파'); sofa(R, 24.2, -2.0, PI, 2.6, '#d8cbb8', ['#efe4d2', '#c9a77a'], '새가족실 소파');
    R.P.push([box(1.4, .06, .7), '#a8763f', M4([24.2, y + .42, -4.5])], [box(1.3, .38, .6), '#c08a4e', M4([24.2, y + .2, -4.5])]); solid(R, 23.8, -4.5, .45); solid(R, 24.6, -4.5, .45);
    chair(R, 'arm', 22.1, -4.5, PI / 2, '새가족실 의자'); chair(R, 'arm', 26.3, -4.5, -PI / 2, '새가족실 의자');
    roundT(R, 26.6, -1.1, .4, '#f2efe9'); chair(R, 'shell', 25.9, -1.1, PI / 2, '새가족실 의자'); chair(R, 'shell', 26.6, -.45, PI, '새가족실 의자');
    { const p = [[box(.45, .9, 3.0), '#efe9de', M4([20.45, y + .45, -3.6])]]; for (let k = 0; k < 6; k++) p.push([box(.22, .26, .32), ['#c9a24a', '#b8202c', '#f4efe6', '#3f6c38'][k % 4], M4([20.45, y + 1.03, -4.8 + k * .48])]); R.P.push(...p); block(R, 20.7, -5.1, 20.7, -2.1) }
    plant(R, 27.0, -7.4, 'leaf', 1.3); plant(R, 20.8, -.6, 'leaf', 1.1); picture(R, (c, w, h) => tidy(c, w, h, '#f1ece2', '#c9a77a55'), 24.2, y + 1.85, -7.9, 0, 1.4, .8, '#c9a978');
    // 목양실: 큰 책상과 의자, 책장 벽, 손님 소파와 탁자, 십자가
    { const dx = 21.5, dz = 5.6, p = [[box(1.9, .06, .85), '#6b4429', M4([dx, y + .76, dz])], [box(1.8, .7, .08), '#5a3a24', M4([dx, y + .38, dz - .4])], [box(.08, .72, .8), '#5a3a24', M4([dx - .9, y + .37, dz])], [box(.08, .72, .8), '#5a3a24', M4([dx + .9, y + .37, dz])], [box(.55, .35, .04), '#111', M4([dx, y + 1.0, dz + .2])], [box(.06, .14, .04), '#222', M4([dx, y + .83, dz + .22])]]; R.P.push(...p); solid(R, dx - .4, dz, .55); solid(R, dx + .4, dz, .55);
      chair(R, 'gray', dx, dz + .9, PI, '목양실 의자'); chair(R, 'taupe', dx - .4, dz - 1.0, 0, '목양실 의자'); chair(R, 'taupe', dx + .4, dz - 1.0, 0, '목양실 의자');
      const b = [[box(8.0, 2.4, .38), '#7a5236', M4([23.0, y + 1.2, 7.78])]]; for (let r = 0; r < 5; r++) { b.push([box(7.9, .03, .34), '#8a6242', M4([23.0, y + .2 + r * .46, 7.6])]); let x = 19.1; while (x < 26.9) { const w = .03 + rnd() * .05; b.push([box(w, .3 + rnd() * .08, .22), ['#8b2b2b', '#2f4a6b', '#d8cba8', '#3d5a3a', '#6b4a2a', '#e9e4d8'][(rnd() * 6) | 0], M4([x, y + .38 + r * .46, 7.62])]); x += w + .006 } } R.P.push(...b); block(R, 19, 7.55, 27, 7.55);
      sofa(R, 25.4, 1.1, 0, 2.2, '#6b5a4a', ['#8a7563'], '목양실 소파'); sofa(R, 25.4, 4.4, PI, 2.2, '#6b5a4a', ['#8a7563'], '목양실 소파'); R.P.push([box(1.2, .4, .6), '#5a3a24', M4([25.4, y + .2, 2.75])], [box(3.0, .01, 2.0), '#8a6f5a', M4([25.4, y + .006, 2.75])]); solid(R, 25.4, 2.75, .55);
      cross3(17.62, y + 1.75, 3.5, PI / 2, 1.3, '#6b4429', .06); plant(R, 27.0, 7.3, 'palm', 1.2); plant(R, 18.0, 7.3, 'leaf', 1.1) }

    /* ---- 은혜홀: 사진을 다시 보고 1.5배로 넓힘 ---- */
    // 너비 x -21.5~17.5(39m), 길이 z -8~35.5(43.5m), 천장 9m.
    // 뒤쪽(통로 높이 3.64m): z -8~-4.2 자모실 셋·방송실(가운데 터널 위는 막힌 방), z -4.2~-1.2 맨 뒤 통로, 동쪽 끝 쉼터.
    //   방 문은 통로 벽에 바로 나 있지 않고, 통로에서 ㄱ자로 들어간 홈(깊이 1.8m)의 옆벽에 있다.
    // 입구 터널(x -3.8~-0.2): 문에서 들어가면 처음 몇 m는 위가 막혀 있고(그 위로 통로가 다리처럼 지나감),
    //   그다음부터 위가 트이며 옆벽 윗선이 뒷좌석을 따라 에스컬레이터 난간처럼 비스듬히 낮아진다.
    // 뒷좌석 여섯 줄(한 줄 1.15m, 0.52m씩 오름), 1층 좌석 17줄(1.15m 간격), 가운데 통로는 터널에서 강단까지 곧게. 터널 끝과 첫 줄 사이는 가로 통로.
    const HX0 = -21.5, HX1 = 17.5, HZ1 = 35.5, MZ = 6.7, TX0 = -3.8, TX1 = -.2, RF = 5.7, RB = -1.2, NR = 6, U = y + WK, SX0 = -15.5, SX1 = 11.5, SZ = 28.2;
    const LO = [y - 1, U - .4], UP = [U - .3, y + HC], AIS = [[-12.0, -10.8], [-5.0, TX0], [TX1, 1.0], [6.8, 8.0]];
    const atB = (yy, f) => { const b = R.base; R.base = yy; f(); R.base = b };
    const tunT = rep(512, 512, (c, w) => { c.fillStyle = '#c9cdd0'; c.fillRect(0, 0, w, w); const C = ['#d3d7da', '#bfc4c8', '#dadde0', '#c4c8cc', '#e0e3e5']; for (let k = 0; k < 26; k++) { const x = rnd() * w, yy = rnd() * w, ww = 80 + rnd() * 220, hh = 40 + rnd() * 120; c.fillStyle = C[k % 5]; c.fillRect(x, yy, ww, hh); c.strokeStyle = '#aab0b5'; c.lineWidth = 2; c.strokeRect(x, yy, ww, hh) } }, 3.2), tunM = lam(tunT);
    const topY = z => z < -2.7 ? WK : WK + .9 - (z + 2.7) * (WK - .1) / (RF + .6 + 2.7);

    // 바닥(검은 돌 타일)
    flat(R, HX0, RB, HX1, HZ1, M3.slate, y); flat(R, TX0, -8, TX1, RB, M3.slate, y);
    // 뒤쪽 덩어리, 계단식 뒷좌석, 통로 반 단, 동쪽 쉼터 단
    { const p = [], top = (xa, xb, za, zb, h, col = '#4a4d51', cap = '#585b5f') => p.push([box(xb - xa, h, zb - za), col, M4([(xa + xb) / 2, y + h / 2, (za + zb) / 2])], [box(xb - xa, .012, zb - za - .02), cap, M4([(xa + xb) / 2, y + h + .006, (za + zb) / 2])]);
      for (const [xa, xb] of [[HX0, TX0 - .2], [TX1 + .2, HX1]]) top(xa, xb, -8, RB, WK, '#4a4d51', '#6a6e72');
      for (let r = 0; r < NR; r++) { const zf = RF - RD * r, h = RH * (r + 1); for (const [xa, xb] of [[HX0, TX0 - .2], [TX1 + .2, r >= 4 ? 13 : HX1]]) { top(xa, xb, zf - RD, zf, h); p.push([box(xb - xa, .025, .03), '#b89a5a', M4([(xa + xb) / 2, y + h - .015, zf - .015])]) } }
      for (let r = 0; r <= NR; r++) { const zf = RF - RD * r, h = RH * (r + 1) - RH / 2; for (const [xa, xb] of AIS) { const a = Math.max(xa, xa === TX1 ? TX1 + .2 : xa), b = xb === TX0 ? TX0 - .2 : xb; top(a, b, zf, zf + RD / 2, h, '#4f5256', '#5c5f63'); p.push([box(b - a, .025, .03), '#b89a5a', M4([(a + b) / 2, y + h - .015, zf + RD / 2 - .015])]) } }
      top(13, HX1, RB, 1.1, WK, '#4a4d51', '#6a6e72');
      p.push([box(HX1 - 13, .9, .12), '#6f6359', M4([(13 + HX1) / 2, U + .45, 1.04])], [box(.12, .9, 2.3), '#6f6359', M4([13.06, U + .45, -.05])], [box(HX1 - 13 + .1, .06, .2), '#c9a978', M4([(13 + HX1) / 2, U + .93, 1.04])], [box(.2, .06, 2.3), '#c9a978', M4([13.06, U + .93, -.05])]);
      // 터널 위 다리(통로가 이어짐)
      p.push([box(TX1 - TX0 + .4, .35, 1.5), '#4a4d51', M4([(TX0 + TX1) / 2, U - .175, -3.45])]);
      R.F.push(...p); block(R, 13, 1.1, HX1, 1.1); block(R, 13, RB, 13, 1.1);
      for (const [xa, xb] of [[HX0, -12.0], [-10.8, -5.0], [1.0, 6.8], [8.0, HX1]]) block(R, xa, RF, xb, RF) }
    flat(R, HX0, -4.2, TX0 - .2, RB, M.carpet, U + .002); flat(R, TX1 + .2, -4.2, HX1, RB, M.carpet, U + .002); flat(R, TX0 - .2, -4.2, TX1 + .2, -2.7, M.carpet, U + .002); flat(R, 13, RB, HX1, 1.1, M.carpet, U + .002);

    // 입구 터널: 문 쪽 5.3m는 천장이 낮고, 그 뒤로 위가 트인다. 옆벽 윗선은 좌석을 따라 비스듬히 낮아지고 나무 손잡이가 덮는다
    roof(R, TX0, -8, TX1, -2.7, U - .35, M.ceilB); downlights(R, TX0, -8, TX1, -2.7, U - .35, 1.4);
    { const sh = new T.Shape([[-8, 0], [RF + .6, 0], [RF + .6, 1.0], [-2.7, WK + .9], [-2.7, WK], [-8, WK]].map(([a, b]) => new T.Vector2(a, b)));
      const g = new T.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false }), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.2, uv.getY(i) / 3.2);
      tx(R, tunM, g, M4([TX0, y, 0], [0, -PI / 2, 0])); tx(R, tunM, g.clone(), M4([TX1 + .2, y, 0], [0, -PI / 2, 0]));
      const L = Math.hypot(RF + 3.3, WK - .1), ang = Math.atan2(WK - .1, RF + 3.3);
      for (const x of [TX0 - .1, TX1 + .1]) R.P.push([box(.3, .07, L), '#6b4a34', M4([x, y + (WK + 1.9) / 2 + .035, (RF + .6 - 2.7) / 2], [ang, 0, 0])]);
      // 하얀 빛 판: 안쪽과 바깥쪽 벽에 엇갈려 박힘
      for (let k = 0, z = -7.2; z < RF; z += 1.75, k++) { const t = topY(z + .8); for (const [h, dz] of [[t - .75, 0], [t - 1.3, .7]]) { if (h < .35) continue; for (const x of [TX0 + .012, TX1 - .012]) R.GL.push([box(.02, .2, 1.45), '#f4fbff', M4([x, y + h, z + .8 + dz * (k % 2 ? 1 : -.4)])]) }
        if (z > -1) { const q = Math.min(NR - 1, Math.max(0, Math.floor((RF - z - .8) / RD))), hz = RH * (q + 1), oh = (t + hz) / 2; if (t - hz > .55) for (const x of [TX0 - .212, TX1 + .212]) R.GL.push([box(.02, .16, 1.2), '#f4fbff', M4([x, y + oh, z + .8])]) } }
      // 다리 앞 유리 난간(통로에서 터널 안이 보인다)
      pane(R, clear, (TX0 + TX1) / 2, -2.7, TX1 - TX0 + .4, U, 1.0, 0, 0); R.P.push([box(TX1 - TX0 + .4, .05, .06), '#c9cbcd', M4([(TX0 + TX1) / 2, U + 1.0, -2.7])]); block(R, TX0 - .2, -2.7, TX1 + .2, -2.7, ...UP);
      for (const x of [TX0 - .1, TX1 + .1]) { block(R, x, -8, x, -4.2); block(R, x, -4.2, x, -2.7, ...LO); block(R, x, -2.7, x, RF + .6) } }

    // 자모실·방송실: 앞벽(창), ㄱ자 홈, 칸막이, 천장
    wall(R, HX0, -4.2, HX1, -4.2, { y0: U, h: MZ - WK, A: M3.slat, base: null, lv: true, gaps: [[.9, 6.1, 2.4, 1.0, false], [6.9, 8.5, MZ - WK, 0, true], [9.1, 14.9, 2.4, 1.0, false], [24.1, 30.3, 2.4, 1.0, false], [30.9, 32.3, MZ - WK, 0, true], [32.9, 38.3, 2.6, .9, false]] });
    for (const [xa, xb] of [[-14.6, -13.0], [9.4, 10.8]]) wall(R, xa, -6.0, xb, -6.0, { y0: U, h: MZ - WK, A: M3.slat, base: null, lv: true });
    wall(R, -14.6, -8, -14.6, -4.2, { y0: U, h: MZ - WK, B: M3.slat, lv: true, gaps: [[2.2, 3.2, 2.2]] }); wall(R, -13.0, -4.2, -13.0, -8, { y0: U, h: MZ - WK, B: M3.slat, lv: true, gaps: [[.6, 1.6, 2.2]] });
    wall(R, 9.4, -4.2, 9.4, -8, { y0: U, h: MZ - WK, A: M3.slat, lv: true, gaps: [[.6, 1.6, 2.2]] }); wall(R, 10.8, -8, 10.8, -4.2, { y0: U, h: MZ - WK, A: M3.slat, lv: true, gaps: [[2.2, 3.2, 2.2]] });
    wall(R, -6, -8, -6, -4.2, { y0: U, h: MZ - WK, lv: true }); wall(R, 2, -8, 2, -4.2, { y0: U, h: MZ - WK, lv: true });
    wall(R, HX0, -8, HX1, -8, { y0: y + H3, h: HC - H3, base: null, coll: false, col: '#ece7dd' });
    flat(R, HX0, -8, -6, -4.2, M.carpet, U + .002); flat(R, 2, -8, HX1, -4.2, M.carpet, U + .002); roof(R, HX0, -8, HX1, -4.2, y + MZ); downlights(R, HX0, -8, -6, -4.2, y + MZ, 1.8); downlights(R, 2, -8, HX1, -4.2, y + MZ, 1.8);
    // 창: 연한 유리와 밝은 나무 틀, 방송실 창 위 마름모 철망
    for (const [xa, xb, sl, tp] of [[-20.6, -15.4, 1.0, 2.4], [-12.4, -6.6, 1.0, 2.4], [2.6, 8.8, 1.0, 2.4], [11.4, 16.8, .9, 2.6]]) { const cx = (xa + xb) / 2, w = xb - xa; pane(R, clear, cx, -4.2, w, U + sl, tp - sl, 0, 0); R.D.push([box(w + .2, .1, .14), '#d8b98a', M4([cx, U + sl - .05, -4.13])], [box(w + .2, .1, .14), '#d8b98a', M4([cx, U + tp + .05, -4.13])], [box(.1, tp - sl, .14), '#d8b98a', M4([xa - .05, U + (sl + tp) / 2, -4.13])], [box(.1, tp - sl, .14), '#d8b98a', M4([xb + .05, U + (sl + tp) / 2, -4.13])]) }
    plane(canvasTex(512, 48, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#3a3634'; c.lineWidth = 3; for (let x = -h; x < w + h; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); c.beginPath(); c.moveTo(x + h, 0); c.lineTo(x, h); c.stroke() } }), 14.1, U + 2.37, -4.18, 0, 5.4, .44, { tr: 1, em: 0, ds: 1 });
    // 홈 옆벽의 문: 자모실은 나무문, 방송실은 스테인리스 틀 유리문. 모두 방 안쪽으로 열려 있다
    { const wd = canvasTex(128, 300, (c, w, h) => { c.fillStyle = '#d9c3a0'; c.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { c.fillStyle = k % 2 ? '#cbb38e' : '#e2cfae'; c.fillRect(rnd() * w, 0, 2, h) } c.fillStyle = '#20262a'; c.fillRect(w * .44, h * .25, w * .12, h * .4) }), gd = canvasTex(128, 300, (c, w, h) => { c.fillStyle = '#c9cbcd'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d3a44'; c.fillRect(10, 10, w - 20, h - 20); c.fillStyle = '#d9dbdd'; c.fillRect(w * .72, h * .35, 10, h * .3) });
      atB(U, () => { openLeaf(R, -14.6, -5.8, PI, .98, 2.2, wd); openLeaf(R, -13.0, -5.8, 0, .98, 2.2, wd); openLeaf(R, 9.4, -5.8, PI, .98, 2.2, wd); openLeaf(R, 10.8, -5.8, 0, .98, 2.2, gd);
        for (const x of [-14.6, -13.0, 9.4, 10.8]) frame(R, x, -5.3, 1.0, 2.22, PI / 2, x === 10.8 ? '#b9bcbf' : '#d8b98a', .22) });
      const t = canvasTex(128, 220, (c, w, h) => { c.fillStyle = '#e2c48d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a8763f'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#d32f2f'; c.beginPath(); c.arc(w * .45, 34, 12, 0, TAU); c.fill(); c.fillStyle = '#2b2b2b'; c.font = '700 30px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'center'; c.fillText('소', w / 2, 100); c.fillText('화', w / 2, 140); c.fillText('전', w / 2, 180) }); plane(t, 10.1, U + 1.05, -5.9, 0, .5, .86) }
    // 자모실 셋: 창을 바라보는 소파 둘, 낮은 탁자, 깔개, 벽 스피커
    for (const [xa, xb] of [[HX0, -14.6], [-13.0, -6], [2, 9.4]]) { const cx = (xa + xb) / 2, q = (xb - xa) / 4; atB(U, () => { sofa(R, cx - q, -6.7, 0, 2.6, '#8e9a9b', ['#c9d1d2', '#a8b4b5'], '자모실 소파'); sofa(R, cx + q, -6.7, 0, 2.6, '#8e9a9b', ['#c9d1d2', '#a8b4b5'], '자모실 소파') });
      R.P.push([box(xb - xa - 1.2, .01, 1.6), '#b9a58a', M4([cx, U + .006, -5.2])], [box(1.2, .36, .5), '#c9a978', M4([cx, U + .18, -5.0])], [box(.3, .4, .22), '#1d1d1f', M4([cx, U + 2.6, -7.86])]); solid(R, cx, -5.0, .45) }
    // 방송실: 창 앞 긴 책상, 덮개 씌운 음향 콘솔, 모니터, 흰 망사 의자, 검은 장비 장, 작은 냉장고
    { const p = [[box(5.4, .06, .8), '#b8864e', M4([14.1, U + .76, -4.7])], [box(5.3, .7, .06), '#a8763f', M4([14.1, U + .38, -5.06])], [box(1.6, .12, .62), '#1d1d1f', M4([13.2, U + .85, -4.72], [.08, 0, 0])], [box(.8, .06, .45), '#c9cbcd', M4([14.6, U + .82, -4.7], [.15, 0, 0])]];
      for (const x of [12.2, 15.2, 16.2]) p.push([box(.55, .32, .03), '#111', M4([x, U + 1.08, -4.5])], [box(.06, .14, .1), '#222', M4([x, U + .86, -4.5])]); p.push([box(.3, .3, .26), '#2a2a2c', M4([11.4, U + 1.0, -4.55])], [box(.65, 1.9, .65), '#1b1b1d', M4([17.0, U + .95, -7.5])], [box(.55, .85, .5), '#f2f2f0', M4([11.4, U + .43, -7.6])], [box(.9, .04, .9), '#f4f4f2', M4([14.1, y + MZ - .02, -6.2])]);
      R.P.push(...p); block(R, 11.3, -5.12, 16.9, -5.12, ...UP); solid(R, 17.0, -7.5, .45, ...UP); solid(R, 11.4, -7.6, .35, ...UP);
      for (const x of [12.6, 13.9, 15.2]) { put(R, CH.shell(), at(x, U, -5.6, 0)); seat(R, x, U + sitH.shell, -5.6, 0, '방송실 의자'); solid(R, x, -5.6, .22, ...UP) } }
    // 맨 뒤 통로: 낮은 천장, 앞쪽 흰 턱, 나무 기둥 둘
    roof(R, HX0, -4.2, HX1, RB, y + MZ); downlights(R, HX0, -4.2, HX1, RB, y + MZ, 1.8); R.P.push([box(HX1 - HX0, HC - MZ, .14), '#f2f1ee', M4([(HX0 + HX1) / 2, y + (MZ + HC) / 2, RB + .07])]);
    for (const x of [-15.5, 4.6]) { R.P.push([box(.6, HC - WK, .6), '#cdb08a', M4([x, U + (HC - WK) / 2, -1.55])]); solid(R, x, -1.55, .4) }
    // 동쪽 끝 쉼터: 체크무늬 둥근 탁자, 등나무 의자, 베이지 철제 의자 줄, 화분, 소화전, 바깥 창
    { put(R, [[cyl(.48, .52, .06, 22), '#7a2030', M4([0, .74, 0])], [cyl(.52, .55, .5, 22), '#5d6b3a', M4([0, .48, 0])], [cyl(.04, .05, .5, 8), '#6b4429', M4([0, .25, 0])], [box(.12, .16, .12), '#3f6c38', M4([0, .86, 0])]], at(15.4, U, -.3)); solid(R, 15.4, -.3, .55);
      chairAt('rattan', 14.6, U, -.3, PI / 2, '쉼터 의자'); chairAt('rattan', 16.2, U, -.55, -PI / 2, '쉼터 의자'); for (const x of [14.4, 15.0, 15.6]) chairAt('padded', x, U, .62, PI, '쉼터 의자');
      plantAt(17.0, U, .6, 'leaf', 1.1); pane(R, bas(canvasTex(128, 128, (c, w, h) => { sky(c, w, h, '#cfe0ea', '#eef1ee'); trees(c, w, h, h, 3, ['#4b7a4a']) })), HX1, -2.0, 1.6, U + 1.0, 1.4, -PI / 2, .1);
      const t = canvasTex(128, 220, (c, w, h) => { c.fillStyle = '#e2c48d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a8763f'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#d32f2f'; c.beginPath(); c.arc(w * .45, 34, 12, 0, TAU); c.fill(); c.fillStyle = '#2b2b2b'; c.font = '700 30px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'center'; c.fillText('소', w / 2, 100); c.fillText('화', w / 2, 140); c.fillText('전', w / 2, 180) }); plane(t, HX1 - .1, U + 1.05, -3.6, -PI / 2, .5, .86) }

    // 긴 의자: 뒷좌석은 회색 천, 1층은 앞 네 줄만 나무, 나머지는 청회색 천. a만큼 돌리면 옆 구역이 강단 쪽으로 모인다
    const pewSeg = (xa, xb, z, yy, cush, front, a = 0) => { const L = xb - xa, cx = (xa + xb) / 2, wood = '#d6a865', p = [[box(L - .1, .07, .44), cush || wood, M4([0, .45, .02])], [box(L - .1, .05, .46), wood, M4([0, .4, .02])], [box(L - .1, .46, .06), cush || wood, M4([0, .72, -.21], [-.1, 0, 0])], [box(L - .1, .5, .03), wood, M4([0, .7, -.26], [-.1, 0, 0])], [box(L - .1, .05, .1), wood, M4([0, .98, -.27])], [box(L - .1, .04, .14), wood, M4([0, .62, -.37])]];
      for (const s of [-1, 1]) p.push([box(.07, .95, .58), wood, M4([s * (L / 2 - .035), .48, -.03])], [box(.08, .14, .5), wood, M4([s * (L / 2 - .035), .99, -.05])], [box(.08, .28, .2), wood, M4([s * (L / 2 - .035), .14, .24])]);
      if (front) p.push([box(L, .82, .05), '#c4955a', M4([0, .41, .32])]);
      put(R, p, at(cx, yy, z, a)); const ux = Math.cos(a), uz = -Math.sin(a), bx = -.33 * Math.sin(a), bz = -.33 * Math.cos(a), n = Math.max(1, Math.round((L - .2) / .58));
      for (let k = 0; k < n; k++) { const q = -L / 2 + .1 + (k + .5) * (L - .2) / n; seat(R, cx + ux * q, yy + .5, z + uz * q + .03, a, '은혜홀 긴 의자') }
      block(R, cx - ux * L / 2 + bx, z - uz * L / 2 + bz, cx + ux * L / 2 + bx, z + uz * L / 2 + bz) };
    for (let r = 0; r < NR; r++) { const zf = RF - RD * r, yy = y + RH * (r + 1); for (const [xa, xb] of [[-21.3, -16.7], [-16.6, -12.0], [-10.8, -7.95], [-7.85, -5.0], [1.0, 3.85], [3.95, 6.8], ...(r < 4 ? [[8.0, 12.6], [12.7, 17.3]] : [[8.0, 12.9]])]) pewSeg(xa, xb, zf - .55, yy, '#7c8789') }
    for (let k = 0; k < 17; k++) { const z = 7.6 + 1.15 * k, cu = k < 13 ? '#8da19f' : 0, f = k === 16;
      for (const [xa, xb, a] of [[-19.8, -15.45, .12], [-15.35, -11.0, .12], [-9.4, -6.25, 0], [-6.15, -3.0, 0], [-1.0, 2.15, 0], [2.25, 5.4, 0], [7.0, 11.35, -.12], [11.45, 15.8, -.12]]) pewSeg(xa, xb, z, y, cu, f, a) }
    for (let k = 0; k < 10; k++) for (const x of [-2, -10.2, 6.2]) R.GL.push([cyl(.05, .05, .01, 10), '#e9f4ff', M4([x, y + .006, 8.2 + k * 2.0])]);

    // 벽: 양옆 각진 판(보랏빛 세로 빛줄기), 강단 뒤 벽, 앞쪽 높은 띠창
    wall(R, HX0, HZ1, HX0, -8, { h: HC, A: M3.facet, base: '#3a3d40' }); wall(R, HX1, -8, HX1, HZ1, { h: HC, A: M3.facet, base: '#3a3d40' }); wall(R, HX1, HZ1, HX0, HZ1, { h: HC, col: '#c3c8cc', base: null });
    for (let z = .4; z < 34; z += 2.6) for (const [x, s] of [[HX0 + .11, 1], [HX1 - .11, -1]]) { R.GL.push([box(.03, 7.4, .07), '#b99cff', M4([x, y + 4.6, z])]); tx(R, purpleM, new T.PlaneGeometry(1.2, 7.6), M4([x + s * .06, y + 4.5, z], [0, PI / 2, 0])) }
    for (const x of [HX0 + .1, HX1 - .1]) { R.GL.push([box(.02, .8, 5.0), '#b9e2ff', M4([x, y + 7.6, 31.0])]); for (let k = 0; k <= 4; k++) R.P.push([box(.04, .84, .05), '#2a2c2e', M4([x + Math.sign(x) * -.01, y + 7.6, 28.5 + k * 1.25])]) }
    // 천장: 흰 천장과 조명 판, 강단 위 검은 천장과 앞 턱, 조명 틀, 매단 화면과 빔, 스피커
    roof(R, HX0, RB, HX1, SZ, y + HC); for (const [a, b, c, d] of [[-19.5, 1.5, -4.5, 12.5], [.5, 1.5, 15.5, 12.5], [-19.5, 14.5, -4.5, 26.0], [.5, 14.5, 15.5, 26.0]]) rectCove(R, a, b, c, d, y + HC, '#e9f2ff'); downlights(R, HX0, RB, HX1, SZ, y + HC, 2.4);
    roof(R, HX0, SZ, HX1, HZ1, y + 7.6, M.ceilB); downlights(R, HX0, SZ, HX1, HZ1, y + 7.6, 1.8); R.P.push([box(HX1 - HX0, HC - 7.6, .3), '#3a3d42', M4([(HX0 + HX1) / 2, y + (7.6 + HC) / 2, SZ])]);
    { const p = [[box(25, .32, .5), '#141416', M4([-2, y + 7.25, 27.4])]]; for (let k = 0; k < 18; k++) p.push([cyl(.09, .11, .26, 10), '#d8dadc', M4([-13.9 + k * 1.4, y + 6.98, 27.4], [.4, 0, 0])]); p.push([box(1.6, .9, .06), '#111', M4([-2, y + 6.3, 26.6])], [box(.45, .18, .4), '#f2f2f0', M4([-2, y + 7.0, 26.8])]); for (const x of [-12.6, 8.6]) p.push([box(.55, .9, .5), '#151517', M4([x, y + 6.4, 28.9], [.2, 0, 0])]); for (const x of [-15, -8, 4, 11]) p.push([box(.4, .3, .3), '#151517', M4([x, y + HC - .2, 2.0])]); R.P.push(...p) }

    // 강단: 카펫 세 단과 가운데 앞으로 나온 단, 뒤 나무 단
    { const xa = SX0, xb = SX1, cx = (xa + xb) / 2, L = xb - xa, p = [[box(L, .18, .8), '#b9b4a6', M4([cx, y + .09, SZ + .4])], [box(L, .36, .8), '#b6b1a3', M4([cx, y + .18, SZ + 1.2])], [box(L, .54, HZ1 - SZ - 1.6), '#bbb6a8', M4([cx, y + .27, (SZ + 1.6 + HZ1) / 2])], [box(5.2, .18, 1.0), '#bfbaac', M4([-2, y + .09, SZ - .5])], [box(18, .3, .55), '#d6b68a', M4([-2, y + .69, HZ1 - .38])]];
      for (const [zz, hh, w, c2] of [[SZ, .18, L, cx], [SZ + .8, .36, L, cx], [SZ + 1.6, .54, L, cx], [SZ - 1.0, .18, 5.2, -2]]) p.push([box(w, .015, .03), '#8f8a7e', M4([c2, y + hh, zz + .015])]); R.F.push(...p) }
    // 강단 뒤: 청록 판과 금빛 십자가, 짙은 회색 기둥, 불 비춘 흰 판과 난초, 연회색 판
    { const p = [[box(7.8, 6.2, .06), '#4c8a94', M4([-2, y + .84 + 3.1, HZ1 - .14])]]; for (const x of [-6.9, 2.9]) p.push([box(2.0, 7.0, .45), '#4a4f54', M4([x, y + .54 + 3.5, HZ1 - .28])]); for (const x of [-9.15, 5.15]) p.push([box(2.3, 6.9, .08), '#ece9e2', M4([x, y + .54 + 3.45, HZ1 - .14])]); for (const x of [-14.0, 10.0]) p.push([box(4.6, 7.0, .1), '#aeb4b9', M4([x, y + .54 + 3.5, HZ1 - .14])]); R.P.push(...p) }
    R.GL.push([box(.12, 4.0, .05), '#f3cf85', M4([-2, y + 4.3, HZ1 - .2])], [box(2.1, .12, .05), '#f3cf85', M4([-2, y + 5.2, HZ1 - .2])]); tx(R, crossM, new T.PlaneGeometry(3.4, 5.6), M4([-2, y + 4.4, HZ1 - .22]));
    for (const x of [-9.15, 5.15]) tx(R, warmM, new T.PlaneGeometry(2.2, 3.8), M4([x, y + 2.1, HZ1 - .2]));
    for (const [x, z, s] of [[-9.7, HZ1 - .6, 1.2], [-8.8, HZ1 - .95, 1.0], [4.8, HZ1 - .95, 1.0], [5.7, HZ1 - .6, 1.2]]) { const p = [[box(.34, .4 * s, .34), '#6a6e72', M4([0, .2 * s, 0])], [cyl(.16 * s, .12 * s, .3 * s, 12), '#f2f0ea', M4([0, .4 * s + .15 * s, 0])]]; for (let k = 0; k < 9; k++) p.push([sph(.07 * s, 8, 6), k % 3 ? '#6b1f4f' : '#8a2f6a', M4([Math.cos(k * .7) * .18 * s, (.8 + (k % 3) * .14) * s, Math.sin(k * .7) * .12 * s])], [box(.008, .3 * s, .008), '#3f6c38', M4([Math.cos(k * .7) * .1 * s, .7 * s, Math.sin(k * .7) * .06 * s])]); put(R, p, at(x, y + .54, z)) }
    // 강단 오른쪽(회중이 보기에) 현수막: 큰 그림자와 걸어가는 아이(글씨는 넣지 않음)
    plane(canvasTex(512, 540, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f3f2ef'); g.addColorStop(1, '#dcd9d3'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      // 큰 그림자 거인: 연필로 겹쳐 그린 듯 흐린 덩어리
      for (let k = 0; k < 260; k++) { const t = rnd(), yy = h * (.16 + t * .74), half = w * (.05 + t * .17), x = w * .3 + (rnd() - .5) * 2 * half; c.strokeStyle = `rgba(52,52,56,${.05 + rnd() * .09})`; c.lineWidth = 2 + rnd() * 6; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + (rnd() - .5) * 30, yy + 10 + rnd() * 40); c.stroke() }
      c.fillStyle = 'rgba(40,40,44,.55)'; c.beginPath(); c.ellipse(w * .3, h * .14, w * .055, h * .06, 0, 0, TAU); c.fill();
      // 걸어가는 아이(돌팔매를 든 작은 사람)
      c.fillStyle = '#26262a'; c.beginPath(); c.arc(w * .66, h * .55, 10, 0, TAU); c.fill(); c.fillRect(w * .66 - 6, h * .57, 12, 46); c.beginPath(); c.moveTo(w * .66 - 5, h * .57 + 44); c.lineTo(w * .66 - 20, h * .72); c.lineTo(w * .66 - 13, h * .72); c.lineTo(w * .66 + 2, h * .57 + 46); c.fill(); c.fillRect(w * .66 + 2, h * .57 + 40, 7, 52); c.strokeStyle = '#26262a'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * .66 + 5, h * .6); c.lineTo(w * .66 + 26, h * .64); c.stroke();
      c.fillStyle = '#cfcac1'; c.fillRect(0, h * .76, w, h * .24); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(110,100,90,${.08 + rnd() * .18})`; c.fillRect(rnd() * w, h * (.76 + rnd() * .2), 10 + rnd() * 50, 3 + rnd() * 8) } for (const x of [w / 3, w * 2 / 3]) { c.fillStyle = '#ffffff'; c.fillRect(x - 2, 0, 4, h) } }), -13.6, y + 4.4, HZ1 - .95, PI - .2, 4.4, 4.7, { em: .2, ds: 1 });
    // 강대상(투명 받침과 나무 상판, 마이크 둘), 바닥 모니터, 큰 스피커, 그랜드 피아노, 전자 드럼과 건반, 보면대
    put(R, [[box(.72, 1.0, .5), '#d6e4ea', M4([0, .5, 0])], [box(.68, .96, .46), '#bfd3db', M4([0, .5, 0])], [box(.95, .06, .62), '#9a5a32', M4([0, 1.06, -.02], [-.18, 0, 0])], [box(.6, .14, .06), '#8a4f2a', M4([0, 1.13, -.28])], [cyl(.008, .008, .5, 4), '#222', M4([-.12, 1.35, -.18], [.4, 0, 0])], [cyl(.008, .008, .5, 4), '#222', M4([.12, 1.35, -.18], [.4, 0, 0])]], at(-2, y + .54, 30.9, PI)); solid(R, -2, 30.9, .5);
    for (const x of [-5.0, -3.5, -.5, 1.0]) put(R, [[box(.5, .26, .36), '#121214', M4([0, .13, 0], [-.5, 0, 0])]], at(x, y + .54, 30.2));
    for (const x of [-8.4, 4.4]) { R.P.push([box(.75, 1.05, .55), '#121214', M4([x, y + .54 + .53, 32.8])]); solid(R, x, 32.8, .45) }
    { const s = new T.Shape; s.moveTo(0, 0); s.lineTo(1.5, 0); s.lineTo(1.5, .35); s.bezierCurveTo(1.2, .5, 1.0, 1.0, .9, 1.9); s.bezierCurveTo(.8, 2.1, .2, 2.1, 0, 1.9); s.closePath(); const body = new T.ExtrudeGeometry(s, { depth: .32, bevelEnabled: false }); body.rotateX(-PI / 2); put(R, [[body, '#0e0e10', M4([-.75, .62, 0])], [box(1.5, .06, .3), '#f2f0ea', M4([0, .82, .15])], [box(1.5, .1, .34), '#0e0e10', M4([0, .8, .3])], ...[[-.65, .2], [.65, .2], [0, -1.7]].map(([a, b]) => [cyl(.04, .05, .62, 8), '#0e0e10', M4([a, .31, b])]), [box(1.4, .03, 1.7), '#141416', M4([0, 1.3, -.9], [.45, 0, .05])], [box(.7, .48, .35), '#1a1a1c', M4([0, .24, .85])]], at(-12.2, y + .54, 31.2, PI / 2 - .3)); solid(R, -13.1, 30.9, .95); solid(R, -11.5, 31.4, .35) }
    { const yy = y + .54, p = [[box(1.8, .01, 1.6), '#4a4d51', M4([0, .005, 0])], [box(1.2, .04, .04), '#222', M4([0, .7, -.1])], [box(.04, .7, .04), '#222', M4([-.6, .35, -.1])], [box(.04, .7, .04), '#222', M4([.6, .35, -.1])]]; for (const [a, b, r] of [[-.35, .1, .17], [0, .2, .15], [.32, .12, .16], [.5, -.2, .19]]) p.push([cyl(r, r, .06, 16), '#f2f2f0', M4([a, .72, b], [.3, 0, 0])], [cyl(r, r, .02, 16), '#2a2a2c', M4([a, .69, b], [.3, 0, 0])]); for (const [a, b, h] of [[-.6, -.35, 1.1], [.2, -.45, 1.25], [.7, -.1, 1.0]]) p.push([cyl(.22, .22, .012, 18), '#1d1d1f', M4([a, h, b])], [cyl(.01, .01, h, 4), '#888', M4([a, h / 2, b])]); p.push([cyl(.17, .14, .5, 10), '#2a2a2c', M4([0, .25, .75])]); put(R, p, at(8.4, yy, 31.6, PI)); solid(R, 8.4, 31.6, .9) }
    for (const [x, z] of [[5.9, 30.7], [4.1, 30.6]]) { put(R, [[box(1.3, .12, .42), '#151517', M4([0, .82, 0])], [box(.04, .8, .04), '#333', M4([-.4, .4, 0], [0, 0, .5])], [box(.04, .8, .04), '#333', M4([-.4, .4, 0], [0, 0, -.5])], [box(.04, .8, .04), '#333', M4([.4, .4, 0], [0, 0, .5])], [box(.04, .8, .04), '#333', M4([.4, .4, 0], [0, 0, -.5])], [box(.5, .36, .02), '#1d1d1f', M4([0, 1.1, -.1], [-.3, 0, 0])]], at(x, y + .54, z, PI)); solid(R, x, z, .55) }
    for (const [x, z] of [[9.8, SZ + .4], [1.8, SZ + 1.2], [-14.0, SZ + 1.2]]) put(R, [[cyl(.01, .01, 1.5, 4), '#222', M4([0, .75, 0])], [cyl(.12, .14, .02, 8), '#222', M4([0, .01, 0])], [sph(.04, 8, 6), '#333', M4([0, 1.52, 0])]], at(x, y + (z > SZ + .8 ? .36 : .18), z));
  }

  /* ---------- 한 덩어리로 합치기 ---------- */
  const segD = (px, pz, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * t, pz - az - dz * t) };
  const wallOf = (R, x, z, yy) => { let best = null, bd = .42; for (const w of R.walls) { if (yy < w.y0 - .2 || yy > w.y0 + w.h + .2) continue; const d = segD(x, z, w.a, w.b); if (d < bd) { bd = d; best = w } } return best };
  for (const R of [R1, R2, R3]) {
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
  const REG = [R1, R2, R3], ri = x => x > CX + OFF * 1.5 ? 2 : x > CX + OFF / 2 ? 1 : 0, loc = x => x - CX - ri(x) * OFF;
  // 은혜홀 바닥: 뒷좌석은 한 줄 1.15m마다 0.52m씩 오르고(앞선 z 5.7), 통로(AIS)는 반 단씩. 맨 뒤 통로와 방은 3.64,
  // 터널(x -3.8~-0.2)은 바닥 높이. 터널 위 다리(z -4.2~-2.7)는 위에 있는 사람에게만 바닥이 된다(up). 강단 세 단
  const RD = 1.15, RH = .52, WK = 3.64, RF = 5.7, RB = -1.2, AIS = [[-12.0, -10.8], [-5.0, -3.8], [-.2, 1.0], [6.8, 8.0]];
  const hallY = (lx, z, up) => { if (lx < -21.5 || lx > 17.5 || z <= -8) return 0;
    if (lx > -3.8 && lx < -.2 && z < RF + .6) return up && z > -4.2 && z < -2.7 ? WK : 0;
    if (z < RB || (lx >= 13 && z < 1.1)) return WK;
    const ai = AIS.some(([a, b]) => lx >= a && lx <= b);
    if (z < RF) { const q = Math.floor((RF - z) / RD); return RH * (q + 1) + (ai && z < RF - RD * q - RD / 2 ? RH / 2 : 0) }
    if (ai && z < RF + RD / 2) return RH / 2;
    if (z >= 28.2 && lx >= -15.5 && lx <= 11.5) return z < 29 ? .18 : z < 29.8 ? .36 : .54;
    if (z >= 27.2 && z < 28.2 && lx >= -4.6 && lx <= .6) return .18;
    return 0 };
  const y = (x, z, cy) => { const r = ri(x), lx = loc(x), st = lx > 14.3 && lx < 18.7 && z < -13;
    if (r === 2) { if (!st) return F3 + hallY(lx, z, cy != null && cy > F3 + 2.2); if (z <= -20) return F2 + 2.2; if (z < -15) return lx > 16.5 ? F2 + 2.2 * (-15 - z) / 5 : F2 + 2.2 + 2.2 * (z + 20) / 5; return F3 }
    if (st && lx > 16.5 && z < -15 && z > -20) return r === 1 && z > -15.7 ? F2 + 2.2 * (-15 - z) / 5 : 2.2 * (-15 - z) / 5;
    if (st && z <= -20) return 2.2;
    if (r === 1 && st && lx <= 16.5 && z < -15) return 2.2 + 2.2 * (z + 20) / 5;
    return r ? F2 : 0 };
  // 1층 → 2층: 1단 끝 층계참에서. 2층 → 1층: 층계참에서 1단으로 내려설 때. 2층 → 3층: 2층 바닥에서 3단에 오를 때. 3층 → 2층: 3단 맨 아래에서
  const hop = a => { const r = ri(a.x), lx = loc(a.x); if (lx < 14.3 || lx > 18.7) return 0;
    if (r === 0) return a.z < -20.3 ? OFF : 0;
    if (r === 1) return lx > 16.5 && a.z > -19.2 && a.z < -15.7 ? (a.y > 3.3 ? OFF : -OFF) : 0;
    return lx > 16.5 && a.z > -15.5 && a.z < -15 ? -OFF : 0 };
  function collide(a, rad) {
    const R = REG[ri(a.x)], r = rad + .06;
    const on = (lo, hi) => lo === undefined || (a.y + 1.0 > lo && a.y + .3 < hi);
    for (let it = 0; it < 2; it++) for (const [x1, z1, x2, z2, lo, hi] of R.segs) { if (!on(lo, hi)) continue; const dx = x2 - x1, dz = z2 - z1, l2 = dx * dx + dz * dz || 1e-6, t = Math.max(0, Math.min(1, ((a.x - x1) * dx + (a.z - z1) * dz) / l2)), px = x1 + dx * t, pz = z1 + dz * t, ex = a.x - px, ez = a.z - pz, d = Math.hypot(ex, ez); if (d < r) { if (d > 1e-4) { a.x = px + ex / d * r; a.z = pz + ez / d * r } else { a.x += -dz / Math.sqrt(l2) * r } } }
    for (const [x, z, s, lo, hi] of R.sol) { if (!on(lo, hi)) continue; const dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz), m = s + rad; if (d < m && d > .001) { a.x += dx / d * (m - d); a.z += dz / d * (m - d) } }
    const [bx0, bx1, bz0, bz1] = R.bx; a.x = Math.max(R.ox + bx0, Math.min(R.ox + bx1, a.x)); a.z = Math.max(bz0, Math.min(bz1, a.z));
  }
  // 2층 소망홀 뒤쪽 곡면 벽(복도와 경계)
  const CURVE = [[-2, -9.35], [.2, -9.35], [1.2, -9.45], [2.3, -9.7], [3.4, -9.85], [7.4, -9.85], [8.3, -9.3], [9.4, -8.75], [10.5, -8.5], [13.3, -8.5]];
  const curveZ = lx => { for (let i = 1; i < CURVE.length; i++) { const [x0, z0] = CURVE[i - 1], [x1, z1] = CURVE[i]; if (lx <= x1) return z0 + (z1 - z0) * Math.max(0, (lx - x0) / (x1 - x0)) } return -8.5 };
  const zone = (x, z) => { const r = ri(x), lx = loc(x); if (lx > 14.3 && lx < 18.7 && z < -13) return '초원교회 계단';
    if (r === 2) { if (lx > 17.5 && z > -8) return z > 0 ? '초원교회 목양실' : lx < 20.2 ? '초원교회 3층 복도' : '초원교회 새가족실';
      if (z > -8 && z < -4.2) { if (lx <= -14.6 || (lx >= -13 && lx <= -6) || (lx >= 2 && lx <= 9.4)) return '초원교회 은혜홀 자모실'; if (lx >= 10.8) return '초원교회 은혜홀 방송실' }
      return z > -8 ? '초원교회 은혜홀' : '초원교회 3층 로비' }
    if (r === 0) { if (lx > -12.6 && lx < -5.2 && z > -3 && z < 2.2) return '초원교회 주방'; if (lx < 0 && z < -3) return '초원교회 1층 복도'; if (z > -3) return lx > 12 ? '초원교회 교역자실' : '초원교회 1층 거실'; if (lx > 12 || (lx > 10 && z < -9)) return '초원교회 옆문 로비'; return '초원교회 1층 로비' }
    if (lx < -7) return '초원교회 사랑홀';
    if (z > 8 && lx < 10.5) return '초원교회 기쁨홀';
    if (z > 17.5) return '초원교회 Tube 4';
    if (lx > 15.6 && z > -4.5) return `초원교회 Tube ${z < 4.5 ? 1 : z < 8.5 ? 2 : 3}`;
    if ((lx > 13.3 && z > -8.5) || (lx > 10.5 && z > 15)) return '초원교회 키즈튜브 복도';
    if (z < -13) return `초원교회 Ark ${lx < 4.8 ? 3 : lx < 8.8 ? 2 : 1}`;
    if (lx > -2 && lx < 13.3 && z > curveZ(lx)) return '초원교회 소망홀';
    if (lx > 16.8) return '초원교회 2층 라운지';
    return lx > 9 ? '초원교회 2층 로비' : '초원교회 2층 복도' };
  // 엘리베이터: 층마다 다른 두 층으로 가는 자리(문 왼쪽·오른쪽)
  const lift = []; for (let f = 0; f < 3; f++) [0, 1, 2].filter(g => g !== f).forEach((g, i) => lift.push({ k: 'f' + (g + 1), x: CX + f * OFF + 12.85 + i * .9, z: -12.3, d: .6, t: `엘리베이터 타고 ${g + 1}층 가기` }));
  const C3 = CX + OFF * 2, spots = [
    { k: 'out', x: CX + 5.0, z: 7.0, d: 1.3, t: '밖으로 나가기' }, { k: 'side', x: CX + 19.1, z: -11.1, d: 1.3, t: '옆문으로 나가기' }, { k: 'side', x: CX + 19.1, z: -6.5, d: 1.3, t: '옆문으로 나가기' }, ...lift,
    { k: 'tea', x: CX - 4.0, z: 0, d: 1.4, t: '따뜻한 차 한 잔 받기' }, { k: 'water', x: CX + 3.3, z: -7.9, d: 1.2, t: '시원한 물 한 잔 마시기' }, { k: 'tree', x: CX + 7.4, z: -11.0, d: 1.6, t: '성탄 나무 앞에서 사진 찍기' },
    { k: 'kneel', x: CX + OFF + 5.65, z: 4.0, d: 1.4, a: 0, t: '강단 앞에서 무릎 꿇고 기도하기' }, { k: 'office', x: CX + 16.2, z: -3.6, d: 1.0, t: '교역자실에 인사하기' },
    { k: 'kneel', x: C3 - 2, z: 26.75, d: 1.3, a: 0, t: '강단 앞에서 무릎 꿇고 기도하기' }, { k: 'tree', x: C3 - 18.7, z: -9.6, d: 1.2, t: '성탄 나무 앞에서 사진 찍기' }, { k: 'office', x: C3 + 21.5, z: 3.9, d: 1.1, t: '목양실에 인사하기', m: '목양실에 인사를 드렸어요.' }];
  const near = a => spots.find(s => Math.hypot(a.x - s.x, a.z - s.z) < s.d);
  // 카메라와 나 사이를 가리는 벽은 숨긴다
  const cross = (ax, az, bx, bz, cx, cz, dx, dz) => { const rx = bx - ax, rz = bz - az, qx = dx - cx, qz = dz - cz, den = rx * qz - rz * qx; if (Math.abs(den) < 1e-9) return false; const t = ((cx - ax) * qz - (cz - az) * qx) / den, u = ((cx - ax) * rz - (cz - az) * rx) / den; return t > 0 && t < 1 && u > -.02 && u < 1.02 };
  let act = 0; const light = new T.PointLight('#ffe4bd', 1.8, 11, 1.4); light.visible = false; scene.add(light);
  function tick(me, cam, on) {
    const r = !on ? 0 : ri(me.x) + 1; if (r !== act) { act = r; REG.forEach((R, i) => R.g.visible = r === i + 1); light.visible = !!r } if (!r) return;
    const R = REG[r - 1], px = me.x - R.ox, pz = me.z, cx = cam.position.x - R.ox, cz = cam.position.z, ex = cx + (cx - px) * .08, ez = cz + (cz - pz) * .08, cy = cam.position.y;
    for (const w of R.walls) w.o.visible = !cross(px, pz, ex, ez, w.a[0], w.a[1], w.b[0], w.b[1]);
    light.position.set(me.x, me.y + 2.4, me.z);
  }
  const clampEye = (e, l) => { const R = REG[ri(l.x)], x0 = R.ox + R.bx[0] + .05, x1 = R.ox + R.bx[1] - .05, z0 = R.bx[2], z1 = R.bx[3] - .05, dx = e.x - l.x, dz = e.z - l.z; let t = 1; if (e.x > x1 && dx > 0) t = Math.min(t, (x1 - l.x) / dx); if (e.x < x0 && dx < 0) t = Math.min(t, (x0 - l.x) / dx); if (e.z > z1 && dz > 0) t = Math.min(t, (z1 - l.z) / dz); if (e.z < z0 && dz < 0) t = Math.min(t, (z0 - l.z) / dz); t = Math.max(.15, t); if (t < 1) { e.x = l.x + dx * t; e.z = l.z + dz * t; e.y = l.y + (e.y - l.y) * Math.max(t, .45) } };
  const hemiAt = (x, z) => { const w = zone(x, z); return w.includes('은혜홀') ? .85 : w.includes('소망홀') ? 1.05 : w.includes('기쁨홀') || w.includes('계단') ? .95 : 1.25 };
  const lv = { up: 1, down: 0, f1: 0, f2: 1, f3: 2 }, entry = k => k === 'side' ? [CX + 18.6, -8.4, -PI / 2, PI / 2] : k in lv ? [CX + lv[k] * OFF + 13.3, -11.6, 0, PI] : [CX + 5.0, 5.4, PI, 0];
  return { OFF, F2, F3, y, hop, collide, zone, near, tick, hemiAt, entry, clampEye, seats: [...R1.seats, ...R2.seats, ...R3.seats], regions: REG };
}
