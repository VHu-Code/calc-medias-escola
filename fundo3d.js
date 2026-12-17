// Fundo 3D: símbolos de matemática modelados no Blender (assets/simbolos.glb) subindo atrás das caixas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('fundo3d');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
} catch (e) { canvas.remove(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const cena = new THREE.Scene();
cena.fog = new THREE.Fog(0x0b0b0c, 24, 48);
const pm = new THREE.PMREMGenerator(renderer);
cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 0, 22);
const luz = new THREE.DirectionalLight(0xffffff, 1.4); luz.position.set(4, 8, 10); cena.add(luz);

// Acabamento de ícone 3D: plástico brilhante com verniz; prata cromada para combinar com a Reparo+
const prata = new THREE.MeshPhysicalMaterial({ color: 0xd4d7dc, metalness: 1, roughness: 0.18 });
const cores = [0x6fa8ff, 0x7fd1a8, 0xf2c14e, 0xf28b82, 0xb59cff].map(c =>
  new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }));
const sorteiaMat = () => Math.random() < 0.45 ? prata : cores[(Math.random() * cores.length) | 0];

let meia = { w: 10, h: 10 };
function mede() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const alt = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  meia = { w: alt * camera.aspect / 2, h: alt / 2 };
}
mede(); addEventListener('resize', mede);

const itens = [];
function nasce(it, inicio) {
  const z = -14 + Math.random() * 18;               // profundidade
  const fator = (camera.position.z - z) / camera.position.z;
  it.m.position.set((Math.random() * 2 - 1) * meia.w * fator * 1.05, inicio ? (Math.random() * 2 - 1) * meia.h * fator : -meia.h * fator - 2, z);
  it.topo = meia.h * fator + 2;
  it.v = 0.3 + Math.random() * 0.45;
  it.fase = Math.random() * 6.28; it.ritmo = 0.25 + Math.random() * 0.35; it.inclina = Math.random() * .8 - .4;
  const s = (0.5 + Math.random() * 0.45) * (innerWidth < 640 ? 0.6 : 1); it.m.scale.setScalar(s);
  }

new GLTFLoader().load(new URL('assets/simbolos.glb', import.meta.url).href, glb => {
  const formas = [];
  glb.scene.traverse(o => { if (o.isMesh) { o.geometry.center(); formas.push(o.geometry); } });
  const N = innerWidth < 640 ? 34 : 70;
  for (let i = 0; i < N; i++) {
    const m = new THREE.Mesh(formas[i % formas.length], sorteiaMat());
    cena.add(m); const it = { m }; nasce(it, true); itens.push(it);
  }
  canvas.classList.add('pronto');
  if (calmo) renderer.render(cena, camera); else requestAnimationFrame(passo);
});

const mouse = { x: 0, y: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });
let antes = performance.now();
function passo(agora) {
  const dt = Math.min((agora - antes) / 1000, 0.05); antes = agora;
  if (!document.hidden) {
    for (const it of itens) {
      it.m.position.y += it.v * dt;
      const t = agora / 1000 * it.ritmo + it.fase;  // balança sem virar de lado
      it.m.rotation.set(Math.sin(t * .8) * .35, Math.sin(t) * .7, it.inclina + Math.sin(t * .6) * .15);
      if (it.m.position.y > it.topo) nasce(it, false);
    }
    camera.position.x += (mouse.x * 1.2 - camera.position.x) * 0.04;
    camera.position.y += (-mouse.y * 0.8 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(cena, camera);
  }
  requestAnimationFrame(passo);
}
