const arenas = [
  "Sunspire",
  "Highrise",
  "Foundry",
  "White Pass",
  "Canopy",
  "Outpost",
  "Metro",
  "Airfield",
  "Night Grid",
  "Shipyard",
  "Red Gorge",
];
function buildMap(n) {
  let [floor, stone, trim, sky] = [
    [0xeab872, 0xd39758, 0x257575, 0x76ccdf],
    [0x555765, 0xacc4ca, 0x23758a, 0xb5e2f3],
    [0x70554d, 0x673b35, 0xe9a034, 0xeab07e],
    [0xe3f4ff, 0x825344, 0xfffafa, 0xb1dfff],
    [0x6b8746, 0x42532b, 0x97c45b, 0xfff2bb],
    [0xa6a169, 0x495445, 0xb8a971, 0xadc9cc],
    [0x4c5667, 0x34445a, 0xfee367, 0x212737],
    [0x606c75, 0xcbd2cf, 0x234e8b, 0x81cef7],
    [0x201b36, 0x322757, 0xd342b8, 0x151432],
    [0x647584, 0x14617f, 0xaf4835, 0x91c4df],
    [0xcb7241, 0xb35330, 0xeaaa60, 0xffcbb0],
  ][n];
  scene.background.setHex(sky);
  scene.fog.color.setHex(sky);
  sun.intensity = n == 8 ? 0.58 : n == 6 ? 1 : 2.25;
  let B = (...a) => box(scene, ...a);
  B(0, -0.1, 0, 48, 0.2, 48, floor);
  const city = n == 1 || n == 8,
    forest = n == 3 || n == 4;
  for (let j = 0; j < 4; j++)
    for (let i = -3; i <= 3; i++) {
      let a = i * 6,
        b = j % 2 ? 22 : -22,
        x = j < 2 ? a : b,
        z = j < 2 ? b : a,
        h = city
          ? 9 + ((i * i + j * 7) % 13)
          : n == 6
            ? 6
            : 3 + ((i * i + j * 3) % 6);
      wall(x, z, 6, 6, h, stone);
      B(x, h, z, 6.2, 0.22, 6.2, trim);
      if (city || n == 6)
        for (let y = 1; y < h; y += 2)
          for (let k = -2; k <= 2; k += 2)
            B(
              x + (j < 2 ? k : -Math.sign(b) * 3.05),
              y,
              z + (j < 2 ? -Math.sign(b) * 3.05 : k),
              j < 2 ? 1.45 : 0.1,
              0.88,
              j < 2 ? 0.1 : 1.45,
              (y + k + j) % 4 === 1 ? trim : n == 8 ? 0x42eaff : ink,
            );
      if (n == 2 || n == 5) {
        B(x, h + 2, z, 1.4, 6, 1.4, ink);
        B(x, h + 4, z, 1.5, 0.55, 1.5, trim);
      }
      if (forest || n == 10) {
        for (let q = 0; q < 4; q++)
          B(
            x,
            h + q * 1.2,
            z,
            5 - q,
            2,
            5 - q,
            q % 2 ? trim : stone,
          ).rotation.y = q * 0.35;
      }
    }
  let layouts = [
    [],
    [
      [8, 7, 5, 8],
      [14, 1, 3, 4],
      [3, -3, 2, 4],
    ],
    [
      [8, 0, 5, 6],
      [10, 10, 6, 4],
      [3, 6, 2, 2],
    ],
    [
      [9, 9, 6, 5],
      [15, 0, 3, 4],
      [4, 2, 3, 3],
    ],
    [
      [5, 5, 3, 3],
      [12, 10, 3, 4],
      [13, 0, 4, 3],
      [3, 11, 2, 2],
    ],
    [
      [10, 7, 7, 4],
      [6, -1, 5, 2],
      [4, 11, 2, 3],
    ],
    [
      [9, 0, 4, 14],
      [4, 8, 2, 2],
      [15, 10, 2, 2],
    ],
    [
      [12, 8, 4, 7],
      [6, 5, 3, 4],
      [3, -3, 2, 2],
    ],
    [
      [10, 8, 5, 6],
      [4, 4, 2, 4],
      [14, 0, 5, 3],
    ],
    [
      [9, 9, 8, 3],
      [5, 0, 3, 7],
      [13, 3, 5, 2],
    ],
    [
      [7, 6, 4, 8],
      [13, 1, 5, 4],
      [3, 12, 2, 2],
    ],
  ];
  let used = new Set();
  for (let [u, v, w, d] of layouts[n])
    for (let k of [-1, 1])
      for (let l of [-1, 1]) {
        let x = u * k,
          z = v * l,
          key = x + "," + z;
        if (used.has(key)) continue;
        used.add(key);
        let h = w >= 4 ? 4.1 : 2.25;
        wall(x, z, w, d, h, stone);
        B(x, h, z, w + 0.13, 0.25, d + 0.13, trim);
        if (forest || n == 10) {
          for (let j = 0; j < 3; j++)
            B(
              x,
              h + 0.45 + j * 0.73,
              z,
              w * (0.95 - j * 0.22),
              0.86,
              d * (0.95 - j * 0.22),
              j % 2 ? trim : stone,
            ).rotation.y = n == 3 ? 0 : j * 0.22;
        } else
          for (let j of [-1, 1]) {
            B(x + j * (w / 2 - 0.14), h / 2, z, 0.2, h, d + 0.11, trim);
            B(
              x,
              h * 0.75,
              z + j * d * 0.5,
              w * 0.86,
              0.32,
              0.12,
              n == 8 ? 0x38eeee : trim,
            );
            if (n == 9 || n == 2)
              for (let q = -w / 2 + 0.4; q < w / 2; q += 0.46)
                B(x + q, h * 0.4, z + j * d * 0.5, 0.1, h * 0.72, 0.14, ink);
          }
      }
  if (n == 6) {
    B(0, 6, 0, 40, 0.4, 40, stone);
    for (let i = -16; i <= 16; i += 4) B(i, 5.75, 0, 0.26, 0.1, 38, 0xffffce);
  }
  if (n === 9) {
    for (let k of [-1, 1]) {
      B(16 * k, 6, -18, 0.6, 12, 0.6, trim);
      B(13 * k, 11, -18, 12, 0.6, 0.6, trim);
      B(10 * k, 9, -18, 0.065, 4, 0.065, ink);
      B(10 * k, 7, -18, 0.4, 0.32, 0.3, ink);
    }
  }
  if (n === 7) {
    B(0, 7, -20, 17, 0.45, 3, 0xffffff);
    B(0, 7, -20, 2, 1.4, 13, trim);
    B(0, 8, -24, 1, 3, 2, trim);
  }
  if (n == 4 || n == 3)
    for (let k of [-1, 1])
      for (let j = -3; j <= 3; j++) {
        B(17 * k, 2, j * 5, 0.41, 4, 0.41, wood);
        walls.push([
          17 * k - 0.22,
          17 * k + 0.22,
          j * 5 - 0.22,
          j * 5 + 0.22,
          4,
        ]);
        for (let q = 0; q < 3; q++)
          B(
            17 * k,
            4 + q,
            j * 5,
            3 - q,
            1.35,
            3 - q,
            q == 2 ? trim : 0x215849,
          ).rotation.y = q * 0.7;
      }
  if (!forest && n != 10)
    for (let z = -18; z <= 18; z += 3)
      for (let k of [-1, 1]) B(k * 1.45, 0.01, z, 0.12, 0.01, 1.75, trim);
}
// Compact character meshes into one draw per rigid section.
const orb = new THREE.SphereGeometry(1, 12, 9),
  tube = new THREE.CylinderGeometry(1, 1, 1, 12),
  paint = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.73,
  });
function oval(p, x, y, z, w, h, d, c, geo = orb) {
  let o = box(p, x, y, z, w / 2, h / 2, d / 2, c);
  o.geometry = geo;
  if (geo === tube) o.scale.y = h;
  return o;
}
function pack(p) {
  let coords = [],
    normals = [],
    colors = [],
    indices = [],
    v = new V();
  for (let m of p.children) {
    m.updateMatrix();
    let normal = new T.Matrix3().getNormalMatrix(m.matrix),
      g = m.geometry,
      offset = coords.length / 3;
    for (let i = 0; i < g.attributes.position.count; i++) {
      coords.push(
        ...v
          .fromBufferAttribute(g.attributes.position, i)
          .applyMatrix4(m.matrix)
          .toArray(),
      );
      normals.push(
        ...v
          .fromBufferAttribute(g.attributes.normal, i)
          .applyMatrix3(normal)
          .normalize()
          .toArray(),
      );
      colors.push(...m.material.color.toArray());
    }
    for (let i of g.index.array) indices.push(i + offset);
  }
  let g = new T.BufferGeometry();
  for (let [key, values] of Object.entries({
    position: coords,
    normal: normals,
    color: colors,
  }))
    g.setAttribute(key, new T.Float32BufferAttribute(values, 3));
  g.setIndex(indices);
  let mesh = new T.Mesh(g, paint);
  p.clear();
  p.add(mesh);
  return mesh;
}
const shades = [0x27b9cb, 0xec5835, 0x72984d, 0x9860cc, 0x565f6f, 0xf0aa32];
function operator(body, outfit, team) {
  const p = new T.Group(),
    b = new T.Group(),
    legs = [],
    skin = [0xb6714d, 0xe1a079, 0x784732, 0xc38660][body],
    color = shades[outfit],
    jacket = 0x233142,
    hair = [0x261c1b, 0x4c2520, 0x171319, 0xceb187][body],
    accent = team || color,
    f = body % 2;
  p.add(b);
  let E = (...a) => oval(b, ...a),
    B = (...a) => box(b, ...a);
  E(0, 0.89, 0, 0.41, 0.29, 0.29, jacket);
  E(0, 1.174, 0, f ? 0.42 : 0.51, 0.62, 0.32, color);
  B(0, 1.18, -0.089, f ? 0.34 : 0.4, 0.395, 0.19, jacket);
  B(0, 1.29, -0.19, 0.26, 0.047, 0.02, accent);
  B(0, 0.954, 0, 0.446, 0.078, 0.308, ink);
  B(0, 0.96, -0.16, 0.084, 0.05, 0.029, 0xb4aea1);
  E(0, 1.49, 0, 0.154, 0.224, 0.163, skin, tube);
  E(0, 1.667, 0, 0.301, 0.371, 0.316, skin);
  E(0, 1.765, 0.029, 0.328, 0.22, 0.335, hair);
  if (f) E(0, 1.62, 0.15, 0.27, 0.39, 0.16, hair);
  E(0, 1.655, -0.151, 0.046, 0.07, 0.044, skin);
  E(0, 1.6, -0.139, 0.075, 0.012, 0.013, 0x773933);
  E(0, 1.437, 0, 0.33, 0.107, 0.315, accent);
  for (let k of [-1, 1]) {
    E(k * 0.061, 1.681, -0.143, 0.052, 0.024, 0.02, 0x221e25);
    B(k * 0.062, 1.709, -0.144, 0.068, 0.011, 0.012, hair).rotation.z =
      k * 0.13;
    E(k * 0.149, 1.678, 0, 0.047, 0.111, 0.085, ink);
    E(k * 0.167, 1.678, 0, 0.02, 0.073, 0.068, color);
    B(k * 0.146, 1.27, -0.164, 0.05, 0.29, 0.046, 0x475064).rotation.z =
      -k * 0.1;
    B(k * 0.086, 1.107, -0.201, 0.145, 0.125, 0.062, 0x39465b);
    E(k * 0.259, 1.267, 0, 0.177, 0.345, 0.215, accent).rotation.z = k * 0.23;
    E(k * 0.258, 1.14, -0.133, 0.134, 0.151, 0.39, jacket).rotation.x = -0.5;
    E(k * 0.21, 1.225, -0.305, 0.121, 0.144, 0.132, ink);
    let l = new T.Group();
    l.position.set(k * 0.112, 0.88, 0);
    p.add(l);
    legs.push(l);
    oval(l, 0, -0.202, 0, 0.21, 0.526, 0.245, jacket);
    oval(l, 0, -0.577, 0, 0.153, 0.443, 0.184, 0x303d50);
    oval(l, 0, -0.43, -0.069, 0.155, 0.164, 0.115, ink);
    oval(l, 0, -0.8, -0.045, 0.18, 0.175, 0.295, ink);
    box(l, 0, -0.854, -0.05, 0.178, 0.049, 0.28, 0x0e131d);
    pack(l);
  }
  B(0, 1.267, -0.33, 0.66, 0.109, 0.114, ink).rotation.z = 0.13;
  B(0.328, 1.31, -0.33, 0.28, 0.075, 0.118, color);
  B(0.51, 1.314, -0.33, 0.21, 0.043, 0.043, ink);
  B(0.06, 1.165, -0.33, 0.083, 0.17, 0.075, ink).rotation.z = 0.16;
  B(0.012, 1.349, -0.33, 0.168, 0.06, 0.071, ink);
  if (outfit === 2 || outfit === 4) {
    E(0, 1.803, 0.014, 0.365, 0.179, 0.373, jacket);
    B(0, 1.781, -0.172, 0.293, 0.03, 0.103, color);
  }
  if (outfit === 3 || outfit === 5) {
    E(0, 1.675, -0.141, 0.308, 0.075, 0.067, ink);
    E(0, 1.678, -0.155, 0.266, 0.045, 0.058, accent);
  }
  if (outfit === 1 || outfit === 4)
    B(0, 1.203, 0.169, 0.34, 0.43, 0.176, color);
  pack(b);
  return { p, legs, b };
}
function disposeActor(a) {
  if (!a) return;
  a.p.removeFromParent();
  a.p.traverse((o) => {
    if (o.isMesh && o.material === paint) o.geometry.dispose();
  });
}
function makeStage() {
  let stage = new T.Scene(),
    viewer = new T.PerspectiveCamera(35, 1, 0.05, 40),
    people = [];
  stage.background = new T.Color(0x142e41);
  stage.fog = new T.FogExp2(0x27506a, 0.069);
  let key = new T.DirectionalLight(0xffd1a2, 3),
    rim = new T.DirectionalLight(0x55ecff, 4);
  key.position.set(-3, 4, 4);
  rim.position.set(2, 2, -3);
  stage.add(key, rim, new T.HemisphereLight(0xd0f2ff, 0x8590a9, 1.35));
  let B = (...a) => box(stage, ...a);
  B(0, -0.15, 0, 50, 0.2, 32, 0x132033);
  for (let i = -8; i <= 8; i++) {
    B(i * 2, 3, -5, 1.96, 8, 0.3, 0x0c2032);
    B(i * 2, 2, -4.8, 0.11, 6, 0.15, 0x3c5b6c);
    B(i * 2, -0.041, 0, 0.017, 0.01, 18, 0x537587);
  }
  for (let j = 0; j < 6; j++) B(0, -0.04, -j, 40, 0.01, 0.023, 0x557080);
  for (let k of [-1, 1])
    for (let i = 0; i < 4; i++) {
      let x = k * (2 + i * 1.8);
      B(x, 2, -3.2, 0.47, 7, 0.56, ink).rotation.z = -k * 0.36;
      B(x, 2, -2.87, 0.053, 7, 0.05, i % 2 ? 0xff9d39 : 0x55ffff).rotation.z =
        -k * 0.36;
    }
  for (let k = 0; k < 3; k++) {
    let o = B(0, 1.85 + k * 0.34, -4.55, 1.4, 0.16, 0.1, 0x6df7ff);
    o.rotation.z = 0.3;
  }
  for (let i = 0; i < 5; i++) {
    let x = [0, -1, 1, -2, 2][i],
      z = -Math.abs(x) * 0.48;
    oval(stage, x, -0.035, z, 1.24, 0.072, 1, 0x5ee8ed, tube);
    oval(stage, x, 0.007, z, 1.17, 0.048, 0.94, 0x182336, tube);
  }
  for (let i = 0; i < 5; i++) {
    let x = [0, -1, 1, -2, 2][i];
    oval(stage, x, 0.033, -Math.abs(x) * 0.48, 0.69, 0.006, 0.37, 0x0b1321);
  }
  let fingerprint = "";
  return function (list, t) {
    let sig = JSON.stringify(list.map((a) => [a.body, a.suit]));
    if (sig !== fingerprint) {
      fingerprint = sig;
      people.forEach(disposeActor);
      people = list.map((a, i) => {
        let m = operator(a.body, a.suit);
        stage.add(m.p);
        let x = [0, -1, 1, -2, 2][i];
        m.p.position.set(x, 0.03, -Math.abs(x) * 0.48);
        m.p.rotation.y = Math.PI - x * 0.21;
        return m;
      });
    }
    people.forEach((m, i) => {
      m.b.position.y = 0.009 * Math.sin(t * 2 + i);
      m.p.rotation.y =
        Math.PI - [0, -1, 1, -2, 2][i] * 0.21 + 0.075 * Math.sin(t * 0.75 + i);
    });
    viewer.aspect = innerWidth / innerHeight;
    let portrait = viewer.aspect < 1,
      z = Math.max(4.35, people.length > 3 ? 11.8 / viewer.aspect : 4.35);
    viewer.position.set(0, 1.39, z);
    viewer.lookAt(0, 1, 0);
    viewer.setViewOffset(
      innerWidth,
      innerHeight,
      portrait ? 0 : -innerWidth * 0.195,
      portrait ? innerHeight * 0.2 : 0,
      innerWidth,
      innerHeight,
    );
    r.render(stage, viewer);
  };
}
