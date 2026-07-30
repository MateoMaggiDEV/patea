// PATEA — renderer Three.js.
// No reimplementa el juego: reemplaza las primitivas de dibujo (limb3/ball3/panel3/
// line3/quad3) por mallas 3D agrupadas. Toda la logica de poses de index.html
// ya calcula puntos 3D del mundo, asi que las animaciones andan sin tocarlas.
//
// Conversion de ejes: el renderer 2D trata +X como "derecha de pantalla"; Three
// (mano derecha, camara mirando -Z) lo trata al reves. Por eso mapeamos
// three.x = -mundo.x. Sin esto todo saldria espejado.

import * as THREE from './vendor/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(-x, y, z);   // mundo -> three

let renderer, scene, camera, dpr = 1;
let ready = false;
const pools = {};
let frameActive = null;      // pools usados en el frame actual

// ---------------------------------------------------------------- pool
function pool(name, make) {
  let p = pools[name];
  if (!p) p = pools[name] = { items: [], used: 0, make };
  return p;
}
function take(name, make) {
  const p = pool(name, make);
  let it = p.items[p.used];
  if (!it) {
    it = p.make();
    scene.add(it);
    p.items.push(it);
  }
  p.used++;
  it.visible = true;
  frameActive.add(p);
  return it;
}
function beginFrame() {
  frameActive = new Set();
  for (const k in pools) pools[k].used = 0;
}
function endFrame() {
  for (const k in pools) {
    const p = pools[k];
    for (let i = p.used; i < p.items.length; i++) p.items[i].visible = false;
  }
}

// materiales cacheados por color
const matCache = new Map();
function mat(color, opts = {}) {
  const key = color + '|' + (opts.transparent ? 't' + opts.opacity : '') + (opts.emissive || '');
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: opts.roughness ?? 0.85,
      metalness: opts.metalness ?? 0.0,
      transparent: !!opts.transparent,
      opacity: opts.opacity ?? 1,
    });
    if (opts.emissive) {
      m.emissive = new THREE.Color(opts.emissive);
      m.emissiveIntensity = opts.emissiveIntensity ?? 1;
    }
    matCache.set(key, m);
  }
  return m;
}
// convierte 'rgba(r,g,b,a)' / '#rrggbb' / 'rgb(...)' a hex + alpha
function parseCol(c) {
  if (typeof c !== 'string') return { hex: 0x888888, a: 1 };
  if (c[0] === '#') return { hex: parseInt(c.slice(1), 16), a: 1 };
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return { hex: 0x888888, a: 1 };
  const p = m[1].split(',').map(s => parseFloat(s));
  return { hex: (Math.round(p[0]) << 16) | (Math.round(p[1]) << 8) | Math.round(p[2]),
           a: p.length > 3 ? p[3] : 1 };
}

// ---------------------------------------------------------------- primitivas
// capsula conica entre dos puntos (miembros del cuerpo)
function limb(a, b, r1, r2, col) {
  const { hex, a: alpha } = parseCol(col);
  if (alpha < 0.06) return;
  const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]);
  const d = new THREE.Vector3().subVectors(B, A);
  const len = d.length();
  if (len < 1e-5) return;
  const m = take('limb', () => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 10, 1, false);
    const mesh = new THREE.Mesh(g, mat('#ffffff'));
    mesh.castShadow = true;
    return mesh;
  });
  m.material = mat('#' + hex.toString(16).padStart(6, '0'),
                   { transparent: alpha < 0.99, opacity: alpha });
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.scale.set(Math.max(r1, r2), len, Math.max(r1, r2));
  // punta mas fina: escalamos el cono con una segunda malla si difieren mucho
  if (r2 < r1 * 0.75) m.scale.set(r1, len, r1);
}
// esfera (articulaciones, cabeza, pelota)
function sphere(pos, r, col) {
  const { hex, a: alpha } = parseCol(col);
  if (alpha < 0.06) return null;
  const m = take('sphere', () => {
    const g = new THREE.SphereGeometry(1, 14, 10);
    const mesh = new THREE.Mesh(g, mat('#ffffff'));
    mesh.castShadow = true;
    return mesh;
  });
  m.material = mat('#' + hex.toString(16).padStart(6, '0'),
                   { transparent: alpha < 0.99, opacity: alpha });
  m.position.copy(V(pos[0], pos[1], pos[2]));
  m.scale.setScalar(r);
  return m;
}
// panel plano de 4 puntos (torso, carteles)
function panel(pts, col) {
  const { hex, a: alpha } = parseCol(col);
  if (alpha < 0.06) return;
  const m = take('panel', () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const mesh = new THREE.Mesh(g, mat('#ffffff'));
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  });
  const arr = m.geometry.attributes.position.array;
  for (let i = 0; i < 4; i++) {
    const p = pts[i] || pts[3];
    arr[i * 3] = -p[0]; arr[i * 3 + 1] = p[1]; arr[i * 3 + 2] = p[2];
  }
  m.geometry.attributes.position.needsUpdate = true;
  m.geometry.computeVertexNormals();
  m.material = mat('#' + hex.toString(16).padStart(6, '0'),
                   { transparent: alpha < 0.99, opacity: alpha, side: THREE.DoubleSide });
  m.material.side = THREE.DoubleSide;
}
// linea gruesa (lineas de cancha, postes, red)
function line(a, b, col, width) {
  const { hex, a: alpha } = parseCol(col);
  if (alpha < 0.06) return;
  const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]);
  const d = new THREE.Vector3().subVectors(B, A);
  const len = d.length();
  if (len < 1e-5) return;
  const m = take('line', () => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
    return new THREE.Mesh(g, mat('#ffffff'));
  });
  m.material = mat('#' + hex.toString(16).padStart(6, '0'),
                   { transparent: alpha < 0.99, opacity: alpha });
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  m.scale.set(width, len, width);
}

// ---------------------------------------------------------------- escena
function buildStatic(cfg) {
  // cesped
  const g = new THREE.PlaneGeometry(160, 160);
  const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    color: new THREE.Color('#243c1d'), roughness: 0.97,
  }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 2);
  ground.receiveShadow = true;
  scene.add(ground);

  // franjas de corte
  for (let z = -14; z < 24; z += 6) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(32, 3),
      new THREE.MeshStandardMaterial({ color: new THREE.Color('#2b4722'), roughness: 0.97 }));
    s.rotation.x = -Math.PI / 2;
    s.position.set(0, 0.004, z + 1.5);
    s.receiveShadow = true;
    scene.add(s);
  }

  // luz ambiente nocturna
  scene.add(new THREE.HemisphereLight(0x8ea8cc, 0x24301c, 0.42));
  const key = new THREE.DirectionalLight(0xc8d8f5, 0.55);
  key.position.set(9, 22, -6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 70;
  const sc = key.shadow.camera;
  sc.left = -26; sc.right = 26; sc.top = 30; sc.bottom = -22;
  scene.add(key);

  // torres de luz
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x = sx * 20, z = sz > 0 ? 24 : -18;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 13, 8),
      new THREE.MeshStandardMaterial({ color: new THREE.Color('#171d27'), roughness: 0.7 }));
    pole.position.copy(V(x, 6.5, z));
    scene.add(pole);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.45),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#fffbe8'),
        emissive: new THREE.Color('#fff6d2'), emissiveIntensity: 2.4,
      }));
    lamp.position.copy(V(x, 13.4, z));
    scene.add(lamp);
    const sp = new THREE.SpotLight(0xfff6e0, 320, 110, Math.PI / 4.0, 0.5, 1.3);
    sp.position.copy(V(x, 13.2, z));
    sp.target.position.copy(V(x * 0.1, 0, 4));
    scene.add(sp); scene.add(sp.target);
  }

  // tribunas
  const standMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#1a2130'), roughness: 0.95 });
  const stands = [
    [0, 24.5, 44, 9], [0, -18.5, 44, 9], [19.5, 3, 9, 44], [-19.5, 3, 9, 44],
  ];
  for (const [x, z, w, d] of stands) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 6, d), standMat);
    m.position.copy(V(x, 3, z));
    scene.add(m);
  }
  buildCrowd();
}

function buildCrowd() {
  const geo = new THREE.BoxGeometry(0.34, 0.62, 0.28);
  const material = new THREE.MeshStandardMaterial({ roughness: 0.95, vertexColors: true });
  const zones = [
    { o: [0, 24.5], dir: [1, 0], back: [0, 1] },
    { o: [0, -18.5], dir: [1, 0], back: [0, -1] },
    { o: [19.5, 3], dir: [0, 1], back: [1, 0] },
    { o: [-19.5, 3], dir: [0, 1], back: [-1, 0] },
  ];
  const rows = 6, per = 42;
  const total = zones.length * rows * per;
  const inst = new THREE.InstancedMesh(geo, material, total);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let i = 0;
  let seed = 1234;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (const z of zones) {
    const span = z.dir[1] !== 0 ? 40 : 42;
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.6) / (rows + 0.6);
      for (let k = 0; k < per; k++) {
        const u = (k + 0.5) / per - 0.5;
        const wx = z.o[0] + z.dir[0] * u * span + z.back[0] * t * 7;
        const wz = z.o[1] + z.dir[1] * u * span + z.back[1] * t * 7;
        dummy.position.copy(V(wx, 1.2 + t * 5.4, wz));
        dummy.scale.setScalar(0.9 + rnd() * 0.3);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        const c = rnd();
        col.setRGB(0.24 + c * 0.24, 0.29 + c * 0.22, 0.42 + c * 0.2);
        inst.setColorAt(i, col);
        i++;
      }
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  scene.add(inst);
}

// ---------------------------------------------------------------- API
export function init(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#0a0e16');
  scene.fog = new THREE.Fog(0x0f1622, 34, 96);
  // FOV que coincide con la proyeccion del renderer 2D (focal = H*1.3)
  camera = new THREE.PerspectiveCamera(2 * Math.atan(1 / 2.6) * 180 / Math.PI, 16 / 9, 0.1, 260);
  buildStatic();
  ready = true;
  return true;
}

export function resize(w, h) {
  if (!ready) return;
  renderer.setSize(w / dpr, h / dpr, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

export function begin() { if (ready) beginFrame(); }

export function setCamera(cam) {
  if (!ready) return;
  camera.position.copy(V(cam.x, cam.y, cam.z));
  camera.lookAt(V(cam.lookX, cam.lookY, cam.lookZ));
}

export function end() {
  if (!ready) return;
  endFrame();
  renderer.render(scene, camera);
}

export const prim = { limb, sphere, panel, line };
export function isReady() { return ready; }
