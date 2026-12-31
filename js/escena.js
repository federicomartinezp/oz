// Dos tubos inflados (la O y la Z) que se transforman en cada servicio.
import * as THREE from 'three';

const N = 480;            // muestras por cinta
const TAN = Math.tan(THREE.MathUtils.degToRad(15));
const CAM = 12;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- Trazados ---------- */
function redondear(poli, r, cerrado) {
  const out = [], n = poli.length;
  for (let i = 0; i < n; i++) {
    const p = poli[i];
    if (!cerrado && (i === 0 || i === n - 1)) { out.push(p); continue; }
    const a = poli[(i - 1 + n) % n], b = poli[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
    const mitad = Math.acos(clamp(ua[0] * ub[0] + ua[1] * ub[1], -1, 1)) / 2;
    if (mitad > 1.57) { out.push(p); continue; } // tramo recto
    const d = Math.min(r / Math.tan(mitad), la * .48, lb * .48), rr = d * Math.tan(mitad);
    const bis = [ua[0] + ub[0], ua[1] + ub[1]], lbis = Math.hypot(...bis), h = rr / Math.sin(mitad);
    const c = [p[0] + bis[0] / lbis * h, p[1] + bis[1] / lbis * h];
    const a0 = Math.atan2(p[1] + ua[1] * d - c[1], p[0] + ua[0] * d - c[0]);
    let da = Math.atan2(p[1] + ub[1] * d - c[1], p[0] + ub[0] * d - c[0]) - a0;
    if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    for (let k = 0; k <= 24; k++) out.push([c[0] + rr * Math.cos(a0 + da * k / 24), c[1] + rr * Math.sin(a0 + da * k / 24)]);
  }
  return out;
}
function muestrear(pts, cerrado) {
  const p = cerrado ? [...pts, pts[0]] : pts, l = [0];
  for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const out = new Float32Array(N * 2), total = l[l.length - 1], div = cerrado ? N : N - 1;
  for (let i = 0, j = 1; i < N; i++) {
    const u = i / div, s = total * (cerrado ? u : lerp(u, (1 - Math.cos(Math.PI * u)) / 2, .65)); // más detalle en las puntas
    while (j < l.length - 1 && l[j] < s) j++;
    const t = (s - l[j - 1]) / (l[j] - l[j - 1] || 1);
    out[i * 2] = lerp(p[j - 1][0], p[j][0], t); out[i * 2 + 1] = lerp(p[j - 1][1], p[j][1], t);
  }
  return out;
}
const circulo = (cx, cy, r) => muestrear(Array.from({ length: 360 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 180), cy + r * Math.sin(i * Math.PI / 180)]), true);
// arranca a la derecha, al medio, igual que el círculo: así la cinta no se cruza al transformarse
const marco = (w, h, r) => muestrear(redondear([[w / 2, 0], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2], [w / 2, -h / 2]], r, true), true);
const abierta = (pts, r = .1) => muestrear(redondear(pts, r, false), false);
const corazon = (cx, cy, s) => muestrear(Array.from({ length: 200 }, (_, i) => {
  const t = Math.PI - (i / 199) * 2 * Math.PI; // sale de la punta y vuelve
  return [cx - s * Math.sin(t) ** 3, cy + s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16];
}), false);

const CIELO = '#bfdfff', NARANJA = '#ff7a1f', COBALTO = '#1736c9', MANTECA = '#ffe08a', DURAZNO = '#ffc48c', MARINO = '#0b1740', BLANCO = '#ffffff', GRIS = '#4c5878';
const OX = -1.62, OR = 1.08, GORDO = .84;
const letraO = { pts: circulo(OX, 0, OR), d: GORDO, g: GORDO, z: 0 };
const letraZ = { pts: abierta([[.42, 1.1], [2.72, 1.1], [.42, -1.1], [2.82, -1.1]], .24), d: .8, g: .76, z: 0 };
const A45 = Math.SQRT1_2;
// fondo, color de cada tubo, color del texto y del botón
const FORMAS = [
  { a: letraO, b: letraZ, w: 6.4, h: 3, bg: CIELO, ca: NARANJA, cb: COBALTO, tx: MARINO },
  { a: { pts: marco(4.7, 3.05, .3), d: .34, g: .2, z: 0 }, b: { pts: abierta([[-2.2, 1.06], [2.2, 1.06]]), d: .1, g: .07, z: .04 }, w: 4.9, h: 3.2, bg: NARANJA, ca: CIELO, cb: MARINO, tx: MARINO },
  { a: { pts: marco(1.85, 3.7, .36), d: .36, g: .2, z: 0 }, b: { pts: abierta([[-.2, 1.5], [.2, 1.5]]), d: .1, g: .13, z: .08 }, w: 2.6, h: 3.8, bg: MARINO, ca: CIELO, cb: NARANJA, tx: BLANCO },
  { a: { pts: circulo(-.35, .35, 1.4), d: .4, g: .34, z: 0 }, b: { pts: abierta([[-.35 + 1.5 * A45, .35 - 1.5 * A45], [1.75, -1.75]]), d: .5, g: .5, z: 0 }, w: 3.8, h: 3.8, bg: DURAZNO, ca: COBALTO, cb: NARANJA, tx: MARINO },
  { a: { pts: marco(2.8, 3.6, .3), d: .34, g: .2, z: 0 }, b: { pts: corazon(1.35, -1.15, .56), d: .4, g: .34, z: .5 }, w: 3.9, h: 3.8, bg: MANTECA, ca: MARINO, cb: NARANJA, tx: MARINO },
  { a: { pts: circulo(2.2, 1.35, .34), d: .26, g: .26, z: 0 }, b: { pts: abierta([[-2.35, -1.35], [-1.35, -.35], [-.6, -.85], [.45, .5], [1.0, .1], [1.9, 1.06]], .24), d: .36, g: .36, z: 0 }, w: 5.1, h: 3.4, bg: COBALTO, ca: CIELO, cb: MANTECA, tx: BLANCO },
  { a: letraO, b: letraZ, w: 6.4, h: 3, bg: CIELO, ca: NARANJA, cb: COBALTO, tx: MARINO },
];
const CONTACTO = { bg: MARINO, ca: NARANJA, cb: CIELO, tx: BLANCO };
for (const f of [...FORMAS, CONTACTO]) for (const k of ['bg', 'ca', 'cb']) f[k] = new THREE.Color(f[k]);

/* ---------- Geometría ---------- */
const K = 40; // lados de la sección redonda
const ANG = Array.from({ length: K + 1 }, (_, k) => [Math.cos(k / K * 2 * Math.PI), Math.sin(k / K * 2 * Math.PI)]);
class Tubo {
  constructor(cerrado) {
    this.cerrado = cerrado; this.anillos = cerrado ? N + 1 : N;
    const nv = this.anillos * (K + 1), ix = [];
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3);
    for (let j = 0; j < this.anillos - 1; j++) for (let k = 0; k < K; k++) {
      const a = j * (K + 1) + k, b = a + 1, c = a + K + 1, d = c + 1;
      ix.push(a, c, b, b, c, d);
    }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setIndex(ix);
    this.p = new Float32Array(N * 2); this.l = new Float32Array(N);
  }
  mezclar(A, B, t) {
    if (this.A === A && this.B === B && this.t === t) return; // nada cambió
    this.A = A; this.B = B; this.t = t;
    const { p, l, pos, nor, cerrado } = this;
    for (let i = 0; i < N * 2; i++) p[i] = lerp(A.pts[i], B.pts[i], t);
    for (let i = 1; i < N; i++) l[i] = l[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
    const g = lerp(A.g, B.g, t) / 2, d = lerp(A.d, B.d, t) / 2, z0 = lerp(A.z, B.z, t), total = l[N - 1];
    // la sección es la misma en todo el tubo: se calcula una sola vez
    const cg = new Float64Array(K + 1), wd = new Float64Array(K + 1), na = new Float64Array(K + 1), nb = new Float64Array(K + 1);
    for (let k = 0; k <= K; k++) {
      const c = ANG[k][0], w = ANG[k][1], a = c / g, b = w / d, m = Math.sqrt(a * a + b * b);
      cg[k] = c * g; wd[k] = w * d; na[k] = a / m; nb[k] = b / m;
    }
    let v = 0, tx = 1, ty = 0;
    for (let j = 0; j < this.anillos; j++) {
      const i = j % N, i0 = cerrado ? (i - 1 + N) % N : Math.max(0, i - 1), i1 = cerrado ? (i + 1) % N : Math.min(N - 1, i + 1);
      const dx = p[i1 * 2] - p[i0 * 2], dy = p[i1 * 2 + 1] - p[i0 * 2 + 1], q = Math.hypot(dx, dy);
      if (q > 1e-6) { tx = dx / q; ty = dy / q; }
      // puntas redondas, como un globo
      let e = 1, punta = 0;
      if (!cerrado) {
        const ini = l[i], f = total - ini, u = Math.min(ini, f) / g;
        if (u < 1) { punta = (1 - u) * (ini < f ? -1 : 1); e = Math.sqrt(Math.max(0, 1 - punta * punta)); }
      }
      const nx = ty, ny = -tx, x = p[i * 2], y = p[i * 2 + 1];
      for (let k = 0; k <= K; k++) {
        const c = cg[k] * e, a = na[k] * e;
        pos[v] = x + nx * c; pos[v + 1] = y + ny * c; pos[v + 2] = z0 + wd[k] * e;
        nor[v] = nx * a + tx * punta; nor[v + 1] = ny * a + ty * punta; nor[v + 2] = nb[k] * e; v += 3;
      }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}

/* ---------- Pantallas dentro de las formas ---------- */
function placa(w, h, r, y = 0, x = 0) {
  const s = new THREE.Shape(), a = -w / 2, b = -h / 2;
  s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0);
  s.lineTo(a + w, b + h - r); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2);
  s.lineTo(a + r, b + h); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ShapeGeometry(s, 24), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  g.translate(x, y, 0);
  return g;
}
function lienzo(w, h, dibujar) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w * 2; c.height = h * 2; x.scale(2, 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  dibujar(x); return t;
}
const barra = (x, X, Y, W, H, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(X, Y, W, H, H / 2); x.fill(); };
const escribir = (x, texto, X, Y, tam, col, peso = 400, fam = 'Hanken Grotesk') => { x.fillStyle = col; x.font = `${peso} ${tam}px "${fam}"`; x.fillText(texto, X, Y); };
const texBuscador = () => lienzo(1024, 1024, x => {
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 1024);
  barra(x, 150, 196, 724, 112, '#eaf0f8');
  escribir(x, 'lo que hacés, cerca mío', 200, 268, 48, MARINO);
  x.strokeStyle = COBALTO; x.lineWidth = 8; x.lineCap = 'round';
  x.beginPath(); x.arc(808, 246, 19, 0, 7); x.moveTo(822, 260); x.lineTo(838, 276); x.stroke();
  x.translate(34, -8);
  escribir(x, 'Patrocinado', 130, 400, 38, MARINO, 500);
  x.fillStyle = NARANJA; x.beginPath(); x.arc(172, 474, 42, 0, 7); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 13; x.beginPath(); x.arc(172, 474, 17, 0, 7); x.stroke();
  escribir(x, 'Tu negocio', 236, 466, 42, MARINO, 500);
  escribir(x, 'tunegocio.com.ar', 236, 508, 36, GRIS);
  escribir(x, 'Tu negocio, primero', 128, 606, 58, COBALTO, 500, 'Unbounded');
  escribir(x, 'Justo lo que estaban buscando.', 130, 672, 44, MARINO);
  barra(x, 130, 716, 212, 92, COBALTO); escribir(x, 'Llamar', 172, 776, 42, '#fff', 500);
  barra(x, 362, 716, 300, 92, '#eaf0f8'); escribir(x, 'Cómo llegar', 404, 776, 42, MARINO, 500);
});
const texNavegador = () => lienzo(1800, 128, x => {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1800, 128);
  [60, 104, 148].forEach((c, i) => { x.fillStyle = [COBALTO, MANTECA, CIELO][i]; x.beginPath(); x.arc(c, 64, 13, 0, 7); x.fill(); });
  x.fillStyle = GRIS; x.font = '400 46px "Hanken Grotesk"'; x.fillText('tractionservicios.com.ar', 220, 79);
});
const texAnuncio = () => lienzo(1024, 1330, x => {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1024, 1330);
  x.fillStyle = NARANJA; x.beginPath(); x.arc(112, 104, 48, 0, 7); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 14; x.beginPath(); x.arc(112, 104, 20, 0, 7); x.stroke();
  x.fillStyle = MARINO; x.font = '500 42px "Hanken Grotesk"'; x.fillText('Tu negocio', 186, 98);
  x.fillStyle = GRIS; x.font = '400 34px "Hanken Grotesk"'; x.fillText('Publicidad', 186, 142);
  x.fillStyle = CIELO; x.fillRect(0, 208, 1024, 860);
  x.lineCap = x.lineJoin = 'round'; x.lineWidth = 128;
  x.strokeStyle = NARANJA; x.beginPath(); x.arc(320, 640, 150, 0, 7); x.stroke();
  x.strokeStyle = COBALTO; x.beginPath(); x.moveTo(610, 490); x.lineTo(850, 490); x.lineTo(610, 790); x.lineTo(860, 790); x.stroke();
  barra(x, 60, 1124, 904, 132, COBALTO); escribir(x, 'Enviar mensaje', 366, 1206, 48, '#fff', 500);
});

/* ---------- Escena ---------- */
export function crearEscena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .05, 60);

  // Estudio blanco con paneles de luz: brillo de caramelo sin apagar el color
  const estudio = new THREE.Scene();
  estudio.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(.62, .6, .66), side: THREE.BackSide })));
  const luz = (w, h, x, y, z, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m);
  };
  luz(11, 5, -4, 11, 6, 7); luz(2.5, 10, -12, 3, 7, 5); luz(2, 9, 12, 2, 5, 4);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(estudio, .02).texture;
  const sol = new THREE.DirectionalLight('#ffffff', 1.1); sol.position.set(-4.5, 8, 10); scene.add(sol);
  // sombra suave sobre el fondo de la página
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  sol.castShadow = true; sol.shadow.mapSize.set(512, 512); sol.shadow.radius = 9; sol.shadow.blurSamples = 14;
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 2, far: 26 });
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.ShadowMaterial({ transparent: true }));
  pared.position.z = -1.5; pared.receiveShadow = true; scene.add(pared);
  // el color de la página rebota desde abajo en las piezas
  const rebote = new THREE.HemisphereLight('#ffffff', '#ffffff', .55); scene.add(rebote);
  const uFondo = { value: new THREE.Vector3(1, 1, 1) };

  const esmalte = () => new THREE.MeshPhysicalMaterial({ roughness: .38, clearcoat: 1, clearcoatRoughness: .06 });
  const mA = esmalte(), mB = esmalte();
  // en el filo exacto de la silueta la luz se dispara y deja puntitos: se suaviza la normal
  for (const m of [mA, mB]) m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>', `
      { vec3 ojo = normalize(vViewPosition); float f = dot(normal, ojo); if (f < .12) normal = normalize(normal + ojo * (.12 - f)); }
      nonPerturbedNormal = normal;
      #include <clearcoat_normal_fragment_begin>`)
      .replace('#include <common>', '#include <common>\nuniform vec3 uFondo;')
      // el contorno toma el color de la página, así la pieza se funde con ella
      .replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
      gl_FragColor.rgb = mix(gl_FragColor.rgb, uFondo, .5 * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.));`);
    s.uniforms.uFondo = uFondo;
  };
  const grupo = new THREE.Group(); scene.add(grupo);
  const A = new Tubo(true), B = new Tubo(false);
  const oA = new THREE.Mesh(A.geo, mA), oB = new THREE.Mesh(B.geo, mB);
  oA.frustumCulled = oB.frustumCulled = false; oA.castShadow = oB.castShadow = true; grupo.add(oA, oB);

  const cargador = new THREE.TextureLoader();
  const foto = u => { const t = cargador.load(u, () => { sucio = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
  let sucio = true;
  const pantalla = (geo, map, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
    m.userData.i = i; m.visible = false; grupo.add(m); return m;
  };
  const web = foto('img/traction.jpg');
  const altoWeb = 2.5, anchoWeb = 4.56, tramo = altoWeb / anchoWeb * 1280 / 2524;
  web.repeat.set(1, tramo);
  const pantallas = [
    pantalla(placa(anchoWeb, altoWeb, .16, -.2), web, 1),
    pantalla(placa(1.72, 3.57, .3), foto('img/crea-m.jpg'), 2),
  ];
  const listo = document.fonts ? Promise.all([document.fonts.load('400 30px "Hanken Grotesk"'), document.fonts.load('500 30px "Hanken Grotesk"'), document.fonts.load('500 46px "Unbounded"')]).catch(() => { }) : Promise.resolve();
  listo.then(() => {
    pantallas.push(pantalla(placa(4.5, .36, .12, 1.26), texNavegador(), 1), pantalla(placa(2.7, 2.7, 1.349, .35, -.35), texBuscador(), 3), pantalla(placa(2.68, 3.48, .22), texAnuncio(), 4));
    sucio = true;
  });

  /* ---------- Encuadre ---------- */
  let W = 1, H = 1, vw = 1, vh = 1, movil = false;
  // se dibuja al doble de tamaño y se achica: bordes sin dientes. Si el equipo no da abasto, baja.
  let calidad = 2, lentos = 0, antes = 0;
  const nitidez = () => Math.max(Math.min(devicePixelRatio, 2), Math.min(devicePixelRatio * calidad, 3, Math.sqrt(5e6 / (W * H))));
  function cuidarRitmo() {
    const ahora = performance.now(), dt = ahora - antes; antes = ahora;
    if (dt > 1000 || document.hidden || calidad <= 1) return;
    lentos = Math.max(0, lentos + (dt > 26 ? 1 : -1));
    if (lentos > 25) { calidad -= .5; lentos = 0; medir(); }
  }
  function medir() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(nitidez()); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    vh = 2 * CAM * TAN; vw = vh * camera.aspect; movil = camera.aspect < .9; sucio = true;
  }
  const entra = (f, w, h) => Math.min(vw * w / f.w, vh * h / f.h);
  function encuadre(i) {
    const f = FORMAS[i];
    if (i === 0) { const s = entra(f, movil ? .84 : .62, .5); return { x: 0, y: vh * (movil ? .13 : .1), s, ry: .34, rx: .04 }; }
    if (i === 6) { const s = entra(f, movil ? .84 : .5, .46); return { x: -OX * s, y: 0, s, ry: 0, rx: 0 }; }
    const s = movil ? entra(f, .8, .42) : entra(f, .44, .62);
    return { x: movil ? 0 : vw * .2, y: movil ? vh * .14 : vh * .03, s, ry: [0, -.36, .42, -.2, .34, -.36][i], rx: [0, .08, .06, .04, .05, .06][i] };
  }

  const S = { p: 0, q: 0, web: 0, a: 0, b: 0, contacto: false, giro: 0, activo: true };
  const raton = { x: 0, y: 0, tx: 0, ty: 0 };
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { raton.tx = e.clientX / innerWidth - .5; raton.ty = e.clientY / innerHeight - .5; });

  const tono = new THREE.Color(); let fondoAnt = '', textoAnt = '';
  function inflar(o, cx, k, onda, giro) {
    const sx = k * (1 + onda * .018), sy = k * (1 - onda * .018), r = giro * onda;
    o.scale.set(sx, sy, k); o.rotation.z = r;
    o.position.set(cx - (Math.cos(r) * cx * sx), onda * .07 - Math.sin(r) * cx * sx, 0); // gira sobre su propio centro
    o.visible = k > .002;
  }
  function dibujar() {
    if (!S.activo) return 0;
    cuidarRitmo();
    raton.x = lerp(raton.x, raton.tx, .06); raton.y = lerp(raton.y, raton.ty, .06);
    const p = S.contacto ? 0 : clamp(S.p, 0, 6), i = Math.min(5, Math.floor(p)), t = p - i, q = S.contacto ? 0 : S.q;
    const F = FORMAS[i], G = FORMAS[i + 1], C = S.contacto ? CONTACTO : null, reloj = performance.now() / 1000;
    A.mezclar(F.a, G.a, t); B.mezclar(F.b, G.b, t);
    // cada letra respira por su lado; se calma al transformarse
    const vida = C ? 1 : Math.max(0, 1 - p * 2);
    inflar(oA, OX, S.a, Math.sin(reloj * 1.5) * vida, -.06); inflar(oB, 1.65, S.b, Math.sin(reloj * 1.5 + 1.7) * vida, .06);
    mA.color.copy(C ? C.ca : tono.lerpColors(F.ca, G.ca, t)); mB.color.copy(C ? C.cb : tono.lerpColors(F.cb, G.cb, t));
    const bg = '#' + (C ? tono.copy(C.bg) : tono.lerpColors(F.bg, G.bg, t)).getHexString(), tx = (C || (t < .5 ? F : G)).tx;
    renderer.setClearColor(tono, 1); // mismo color que la página: bordes limpios
    rebote.groundColor.copy(tono); pared.material.color.copy(tono).multiplyScalar(.22);
    const srgb = tono.clone().convertLinearToSRGB(); uFondo.value.set(srgb.r, srgb.g, srgb.b);
    if (bg !== fondoAnt) document.body.style.setProperty('--fondo', fondoAnt = bg);
    if (tx !== textoAnt) { textoAnt = tx; document.documentElement.classList.toggle('sobre-oscuro', tx === BLANCO); }

    const e = encuadre(i), g = encuadre(i + 1), vaiven = Math.sin(t * Math.PI) * (i % 2 ? .8 : -.8), libre = 1 - clamp(p - 5);
    if (S.contacto) {
      const s = entra(FORMAS[0], movil ? .62 : .36, .4);
      grupo.position.set(movil ? 0 : vw * .27, movil ? vh * .33 : vh * .06, 0); grupo.scale.setScalar(s);
      grupo.rotation.set(0, .55 - S.giro * .7 + raton.x * .4, 0);
    } else {
      grupo.position.set(lerp(e.x, g.x, t), lerp(e.y, g.y, t), 0); grupo.scale.setScalar(lerp(e.s, g.s, t));
      grupo.rotation.set(lerp(e.rx, g.rx, t) + raton.y * .12 * Math.min(1, p) * libre, lerp(e.ry, g.ry, t) + vaiven + raton.x * .3 * libre, 0);
    }

    for (const m of pantallas) {
      const o = clamp(1.35 - Math.abs(p - m.userData.i) * 3.4); m.material.opacity = o; m.visible = o > .01 && !S.contacto; m.castShadow = o > .5;
    }
    // el sitio se recorre solo dentro del marco
    web.offset.y = lerp(1 - tramo, .3, clamp(S.web));

    // la sombra acompaña el tamaño de la pieza: pegada y nítida también en el celular
    const tam = grupo.scale.x, area = Math.max(3.5, 9 * Math.min(1, tam + .15)), cs = sol.shadow.camera;
    pared.position.z = -1.45 * tam; cs.left = -area; cs.right = area; cs.top = area * .78; cs.bottom = -area * .78; cs.updateProjectionMatrix();
    pared.material.opacity = .4 * Math.min(1, S.b) * (1 - clamp(q * 4)); pared.visible = q < .25;
    camera.position.z = CAM * Math.pow(.035, q);
    renderer.render(scene, camera);

    // tamaño en pantalla del agujero de la O: por ahí se ve la página siguiente
    const s = grupo.scale.x, D = camera.position.z, R = OR * s;
    return Math.tan(Math.max(0, Math.atan(R / D) - Math.asin(Math.min(1, GORDO / 2 * s / Math.hypot(R, D))))) / TAN * H / 2;
  }
  medir(); addEventListener('resize', medir);
  return { S, dibujar, medir };
}
