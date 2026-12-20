// ================= Karikaturfigurer: store hoder, enkle kropper, tydelige kjennetegn =================
const CARI = {
  christoffer: { skin: '#f2c4a4', hair: '#a07a4e', shirt: '#3f7fd6', pants: '#2c3444', shoes: '#f4f2ec', top: 'polo', tall: 1.0, slim: 1.0, hairStyle: 'swept', glasses: null },
  francin: { skin: '#8d5a3c', hair: '#1c1512', shirt: '#b9b6ae', outer: '#1d2a48', pants: '#2a2f3a', shoes: '#3a2e26', top: 'vest', tall: 1.07, slim: 0.86, hairStyle: 'curly', glasses: { col: '#2b1d14', r: 0.06, t: 0.013 }, beard: '#3a2618' },
  finn: { skin: '#f4cdb2', hair: '#e2c06c', shirt: '#cdbb9e', outer: '#1d2740', pants: '#1f2533', shoes: '#2a221c', top: 'blazer', tall: 1.0, slim: 1.0, hairStyle: 'blond', glasses: { col: '#c9a54e', r: 0.056, t: 0.006 } }
};
function cariHead(K, M) {
  const h = new THREE.Group(), R = 0.2;
  const sk = new THREE.SphereGeometry(R, 40, 30); sk.scale(1.0, 1.08, 0.96);
  const skull = mk(sk, M.skin, h); skull.castShadow = true;
  const sk2 = [];
  for (const z of [-1, 1]) sk2.push(new THREE.SphereGeometry(0.045, 14, 10).scale(0.6, 1, 0.5).translate(-0.01, -0.01, z * 0.19));
  sk2.push(new THREE.SphereGeometry(0.036, 16, 12).scale(1.15, 0.95, 1.05).translate(0.2, -0.025, 0));
  mk(merge(sk2), M.skin, h);
  // Øyne: blanke ovaler med høylys, bryn og et stort smil
  const eyes = [], hl = [], brows = [];
  for (const z of [-1, 1]) {
    eyes.push(new THREE.SphereGeometry(1, 16, 12).scale(0.016, 0.03, 0.022).translate(0.183, 0.035, z * 0.066));
    hl.push(new THREE.SphereGeometry(0.0075, 8, 6).translate(0.2, 0.048, z * 0.066 + 0.006));
    brows.push(tubeAlong([[0.178, 0.085, z * 0.03], [0.188, 0.095, z * 0.065], [0.178, 0.09, z * 0.1]], 0.009, 6));
  }
  mk(merge(eyes), M.eye, h, false); mk(merge(hl), M.white, h, false); mk(merge(brows), M.brow, h, false);
  const sm = new THREE.TorusGeometry(0.06, 0.012, 8, 24, Math.PI * 0.9); sm.rotateZ(Math.PI + Math.PI * 0.05); sm.rotateY(Math.PI / 2); sm.scale(1, 0.85, 1.1); sm.translate(0.178, -0.045, 0);
  mk(sm, M.mouth, h, false);
  const teeth = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); teeth.scale(0.012, 0.028, 0.05); teeth.rotateZ(Math.PI); teeth.translate(0.186, -0.072, 0);
  mk(teeth, M.white, h, false);
  const ck = []; for (const z of [-1, 1]) ck.push(new THREE.SphereGeometry(1, 12, 8).scale(0.012, 0.022, 0.035).translate(0.172, -0.035, z * 0.12));
  mk(merge(ck), M.cheek, h, false);
  // Hår
  const hair = [], r = rng(K.hairStyle.length * 77 + 5);
  if (K.hairStyle === 'curly') {
    const cap = new THREE.SphereGeometry(R * 1.02, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.42); cap.scale(1, 1.1, 0.98); cap.translate(-0.012, 0.012, 0); hair.push(cap);
    for (let i = 0; i < 70; i++) { const th = r() * Math.PI * 2, ph = r() * 1.05; const v = new V3(Math.cos(th) * Math.sin(ph), Math.cos(ph), Math.sin(th) * Math.sin(ph)); if (v.x > 0.55 && v.y < 0.72) continue; const rr = 0.04 + r() * 0.022; hair.push(new THREE.IcosahedronGeometry(rr, 1).translate(v.x * R * 1.03 - 0.01, v.y * R * 1.12 + 0.03, v.z * R * 1.0)); }
  } else if (K.hairStyle === 'swept') {
    const cap = new THREE.SphereGeometry(R * 1.03, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.45); cap.scale(1, 1.08, 1.0); cap.translate(-0.015, 0.008, 0); hair.push(cap);
    // Sveis: feid opp og til siden
    for (let i = 0; i < 6; i++) { const t = i / 5, e = new THREE.SphereGeometry(1, 16, 12); e.scale(0.085, 0.05, 0.075); e.rotateX(0.5 - t * 0.4); e.rotateZ(0.35); e.translate(0.12 - t * 0.04, 0.175 + Math.sin(t * Math.PI) * 0.03, -0.1 + t * 0.2); hair.push(e); }
    for (const z of [-1, 1]) { const sb = new THREE.SphereGeometry(1, 12, 10); sb.scale(0.05, 0.08, 0.03); sb.translate(0.03, 0.02, z * 0.185); hair.push(sb); }
  } else {
    const cap = new THREE.SphereGeometry(R * 1.05, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.5); cap.scale(1.02, 1.1, 1.04); cap.translate(-0.02, 0.0, 0); hair.push(cap);
    // Lys lugg med sideskill som faller over pannen og ørene
    for (let i = 0; i < 7; i++) { const t = i / 6, e = new THREE.SphereGeometry(1, 16, 12); e.scale(0.07, 0.055, 0.06); e.rotateZ(-0.5); e.translate(0.15 - Math.abs(t - 0.3) * 0.05, 0.13 - t * 0.03, -0.12 + t * 0.25); hair.push(e); }
    for (const z of [-1, 1]) { const sd = new THREE.SphereGeometry(1, 14, 10); sd.scale(0.08, 0.1, 0.045); sd.translate(-0.02, 0.06, z * 0.19); hair.push(sd); }
  }
  const hm = mk(merge(hair), M.hair, h); hm.castShadow = true;
  if (K.beard) { const bd = new THREE.SphereGeometry(R * 1.005, 30, 16, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.6, Math.PI * 0.3); bd.rotateY(Math.PI / 2); bd.scale(1, 1.08, 0.96); mk(bd, M.beard, h, false); }
  if (K.glasses) {
    const G = K.glasses, gl = [];
    for (const z of [-1, 1]) {
      const ring = new THREE.TorusGeometry(G.r, G.t, 8, 28); ring.rotateY(Math.PI / 2); ring.translate(0.212, 0.035, z * 0.068); gl.push(ring);
      gl.push(tubeAlong([[0.21, 0.05, z * (0.068 + G.r)], [0.15, 0.055, z * 0.19], [0.0, 0.045, z * 0.2]], G.t * 0.8, 5));
    }
    gl.push(tubeAlong([[0.215, 0.045, -0.012], [0.222, 0.05, 0], [0.215, 0.045, 0.012]], G.t * 0.8, 5));
    mk(merge(gl), M.glass, h, false);
    const ln = []; for (const z of [-1, 1]) { const c = new THREE.CircleGeometry(G.r, 24); c.rotateY(Math.PI / 2); c.translate(0.21, 0.035, z * 0.068); ln.push(c); }
    const lm = mk(merge(ln), M.lens, h, false); lm.renderOrder = 2;
  }
  return h;
}
function buildFigure(pid, pose) {
  const K = CARI[pid], g = new THREE.Group(), J = {}; for (const k in pose) J[k] = v3(pose[k]);
  const M = {
    skin: std({ color: K.skin, roughness: 0.62 }), hair: std({ color: K.hair, roughness: 0.7 }), shirt: std({ color: K.shirt, roughness: 0.8 }),
    outer: K.outer ? std({ color: K.outer, roughness: 0.85 }) : null, pants: std({ color: K.pants, roughness: 0.85 }), shoes: std({ color: K.shoes, roughness: 0.5 }),
    eye: std({ color: '#191311', roughness: 0.25 }), white: std({ color: '#ffffff', roughness: 0.3 }), brow: std({ color: new THREE.Color(K.hair).multiplyScalar(0.6), roughness: 0.8 }),
    mouth: std({ color: '#7a2a22', roughness: 0.5 }), cheek: std({ color: new THREE.Color(K.skin).lerp(new THREE.Color('#ff6f6f'), 0.35), roughness: 0.7 }),
    glass: K.glasses ? std({ color: K.glasses.col, metalness: K.glasses.t < 0.01 ? 0.85 : 0.1, roughness: 0.3 }) : null,
    lens: new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.15, roughness: 0.05, depthWrite: false }),
    beard: K.beard ? std({ color: K.beard, roughness: 0.95, transparent: true, opacity: 0.55 }) : null, button: std({ color: '#f1ede4', roughness: 0.4 })
  };
  const sl = K.slim, top = K.top, torsoM = top === 'polo' ? M.shirt : M.outer, sleeveM = top === 'blazer' ? M.outer : M.shirt;
  // Kraftig, rund overkropp
  const neck = J.chest.clone().add(new V3(0, 0.06, 0)), tL = J.pelvis.distanceTo(neck);
  const T = [[-0.08, 0.13, 0.2 * sl], [0.0, 0.135, 0.205 * sl], [0.3, 0.13, 0.2 * sl], [0.6, 0.135, 0.215 * sl], [0.82, 0.125, 0.215 * sl], [0.95, 0.1, 0.17 * sl], [1.02, 0.06, 0.08], [1.05, 0.002, 0.002]];
  const torso = new THREE.Mesh(loft(T.map(([y, rx, rz]) => [y * tL, rx, rz, 0]), 28), torsoM); torso.userData.L = tL; torso.castShadow = true; g.add(torso); aimSeg(torso, J.pelvis, neck);
  if (top === 'vest') { const inner = new THREE.Mesh(loft([[0.7, 0.11, 0.16 * sl], [1.0, 0.07, 0.09], [1.06, 0.06, 0.07]].map(([y, rx, rz]) => [y * tL, rx, rz, 0.02]), 20), M.shirt); inner.userData.L = tL; g.add(inner); aimSeg(inner, J.pelvis, neck);
    const zp = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.46, 0.012), M.button); zp.position.copy(J.pelvis).lerp(neck, 0.5).add(new V3(0.14, 0, 0)); g.add(zp); }
  if (top === 'polo') {
    const col = []; for (const z of [-1, 1]) { const c = new THREE.BoxGeometry(0.1, 0.02, 0.09); c.rotateX(z * 0.35); c.rotateZ(-0.3); c.translate(0.07, 0.02, z * 0.06); col.push(c); }
    const cg = new THREE.Mesh(merge(col), M.shirt); cg.position.copy(neck); g.add(cg);
    for (let i = 0; i < 2; i++) { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M.button); bt.position.copy(neck).add(new V3(0.135, -0.08 - i * 0.05, 0)); g.add(bt); }
  }
  if (top === 'blazer') {
    const tn = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.09, 18), M.shirt); tn.position.copy(neck).add(new V3(0.005, 0.02, 0)); g.add(tn);
    const vee = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 3), M.shirt); vee.rotation.z = Math.PI; vee.scale.set(0.14, 1, 1.1); vee.position.copy(J.chest).add(new V3(0.13, -0.04, 0)); g.add(vee);
    for (const z of [-1, 1]) { const lp = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.26, 0.06), M.outer); lp.position.copy(J.chest).add(new V3(0.138, -0.05, z * 0.06)); lp.rotation.x = z * 0.35; g.add(lp); }
    const bt = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), std({ color: '#0d1220' })); bt.position.copy(J.pelvis).lerp(J.chest, 0.35).add(new V3(0.135, 0, 0)); g.add(bt);
  }
  // Armer (tykke, myke) med votteaktige hender
  const parts = { arms: [] }, aw = 0.058 * (sl > 0.95 ? 1 : 0.92);
  for (const sd of ['L', 'R']) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(aw * 1.25, 14, 10), top === 'vest' ? M.shirt : torsoM); sh.position.copy(J['sh' + sd]); g.add(sh);
    const shortS = top === 'polo';
    const up = limb(J['sh' + sd], J['el' + sd], [[0, aw * 1.15], [1, aw]], shortS || top === 'vest' ? M.shirt : sleeveM, g, 1);
    const lo = limb(J['el' + sd], J['ha' + sd], [[0, aw * 0.95], [1, aw * 0.85]], shortS ? M.skin : sleeveM, g, 1);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(aw * 1.15, 14, 10), M.skin); hand.scale.set(1.1, 1, 0.85); hand.position.copy(J['ha' + sd]); g.add(hand);
    parts.arms.push({ sd, up, lo, cuff: null, hand });
  }
  // Bein og store sko
  const hip = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), M.pants); hip.scale.set(0.13, 0.1, 0.19 * sl); hip.position.copy(J.pelvis).add(new V3(0, -0.02, 0)); g.add(hip);
  for (const sd of ['L', 'R']) {
    limb(J['hip' + sd], J['kn' + sd], [[0, 0.085 * sl], [1, 0.07]], M.pants, g, 1); limb(J['kn' + sd], J['ft' + sd], [[0, 0.07], [1, 0.06]], M.pants, g, 1);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), M.pants); kn.position.copy(J['kn' + sd]); g.add(kn);
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), M.shoes); shoe.scale.set(0.15, 0.07, 0.085); shoe.position.copy(J['ft' + sd]).add(new V3(0.06, -0.01, 0)); shoe.castShadow = true; g.add(shoe);
  }
  limb(neck.clone().add(new V3(0, -0.03, 0)), J.head.clone().add(new V3(0, -0.05, 0)), [[0, 0.065], [1, 0.06]], M.skin, g, 1);
  const head = cariHead(K, M); head.position.copy(J.head).add(new V3(0.0, 0.11, 0)); g.add(head);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, head, parts, J, M };
}
