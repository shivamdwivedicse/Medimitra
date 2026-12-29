import * as THREE from 'three';
import type { Language } from '../../types/medical';

const CHIPS: Record<Language, Array<[string, string, string]>> = {
  en: [
    ['Bleeding risk', 'Warfarin + Aspirin', '#ff5a5f'],
    ['Same drug twice', 'Metformin = Glycomet', '#ffb020'],
    ['Blood group B+', 'Saved to emergency card', '#2dd4bf'],
  ],
  hi: [
    ['रक्तस्राव का खतरा', 'Warfarin + Aspirin', '#ff5a5f'],
    ['एक ही दवा दो बार', 'Metformin = Glycomet', '#ffb020'],
    ['ब्लड ग्रुप B+', 'इमरजेंसी कार्ड में', '#2dd4bf'],
  ],
};

function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function drawPrescription(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#fffdf6';
  ctx.fillRect(0, 0, 600, 800);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 600, 112);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('City Care Clinic', 40, 56);
  ctx.font = '400 22px "DM Sans", sans-serif';
  ctx.fillText('Sample prescription', 40, 90);
  ctx.strokeStyle = '#d5e7e4';
  ctx.lineWidth = 2;
  for (let y = 210; y < 740; y += 66) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(560, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#1e3a8a';
  ctx.font = '600 76px Caveat, cursive';
  ctx.fillText('℞', 44, 198);
  ctx.font = '600 46px Caveat, cursive';
  [
    'Tab. Warfarin 5mg  OD',
    'Tab. Aspirin 75mg  OD',
    'Tab. Metformin 500  BD',
    'Tab. Glycomet 500  OD',
    'Creatinine 1.8  ↑',
    'Allergy: Penicillin !',
  ].forEach((line, i) => ctx.fillText(line, 58, 268 + i * 66));
  ctx.fillText('~ Dr. Sharma', 340, 740);
}

function chipTexture(title: string, detail: string, color: string) {
  return canvasTexture(640, 190, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(8, 8, 624, 174, 38);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(82, 95, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a2a33';
    ctx.font =
      '800 46px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    ctx.fillText(title, 148, 86, 460);
    ctx.fillStyle = '#47656b';
    ctx.font = '500 34px "DM Sans", "Noto Sans Devanagari", sans-serif';
    ctx.fillText(detail, 148, 140, 460);
  });
}

function makeCapsule(top: string, bottom: string): THREE.Group {
  const group = new THREE.Group();
  [top, bottom].forEach((color, i) => {
    const material = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.18,
      clearcoat: 1,
    });
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.32, 32, 1, true),
      material,
    );
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      material,
    );
    const sign = i === 0 ? 1 : -1;
    tube.position.y = sign * 0.16;
    cap.position.y = sign * 0.32;
    if (sign < 0) cap.rotation.x = Math.PI;
    group.add(tube, cap);
  });
  return group;
}

function makeCross(): THREE.Mesh {
  const s = 0.17;
  const points: Array<[number, number]> = [
    [-s, -3 * s],
    [s, -3 * s],
    [s, -s],
    [3 * s, -s],
    [3 * s, s],
    [s, s],
    [s, 3 * s],
    [-s, 3 * s],
    [-s, s],
    [-3 * s, s],
    [-3 * s, -s],
    [-s, -s],
  ];
  const shape = new THREE.Shape(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
  );
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.05,
    bevelSegments: 4,
  });
  geometry.center();
  return new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({
      color: '#ff5a5f',
      roughness: 0.2,
      clearcoat: 1,
    }),
  );
}

/**
 * Builds and animates the hero scene inside a host element.
 * @param host Sized container that receives the canvas.
 * @param language Language of the floating labels.
 * @returns A function that stops animation and releases GPU resources.
 */
export function createHeroScene(
  host: HTMLElement,
  language: Language,
): () => void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.z = 8.4;

  scene.add(new THREE.HemisphereLight('#ffffff', '#0b4f4a', 2.2));
  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(3, 4, 5);
  const rim = new THREE.PointLight('#6c63ff', 40);
  rim.position.set(-3.5, -1, 2);
  scene.add(key, rim);

  const stage = new THREE.Group();
  scene.add(stage);

  // Curved prescription sheet
  const sheet = new THREE.PlaneGeometry(2.7, 3.6, 40, 40);
  const position = sheet.attributes.position;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    position.setZ(i, -x * x * 0.14);
  }
  const paper = new THREE.Mesh(
    sheet,
    new THREE.MeshBasicMaterial({
      map: canvasTexture(600, 800, drawPrescription),
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  const paperGroup = new THREE.Group();
  paperGroup.add(paper);
  paperGroup.rotation.set(-0.06, 0.22, -0.05);
  stage.add(paperGroup);

  // Scanning beam
  const glow = canvasTexture(16, 128, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 128);
    gradient.addColorStop(0, 'rgba(45,212,191,0)');
    gradient.addColorStop(0.5, 'rgba(45,212,191,1)');
    gradient.addColorStop(1, 'rgba(45,212,191,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 16, 128);
  });
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(3.15, 0.5),
    new THREE.MeshBasicMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
    }),
  );
  beam.position.z = 0.16;
  paperGroup.add(beam);

  // Findings
  const chipSpots = [
    [1.25, 1.15, 0.9],
    [-1.6, -0.45, 1.1],
    [1.1, -1.35, 1.2],
  ];
  const chips = CHIPS[language].map(([title, detail, color], i) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: chipTexture(title, detail, color),
        toneMapped: false,
        depthTest: false,
      }),
    );
    sprite.userData.spot = chipSpots[i];
    sprite.renderOrder = 3;
    stage.add(sprite);
    return sprite;
  });

  const floaters: THREE.Object3D[] = [
    makeCapsule('#ffb020', '#ffffff'),
    makeCapsule('#6c63ff', '#c7f9f1'),
    makeCapsule('#2dd4bf', '#ff5a5f'),
    makeCross(),
  ];
  [
    [-1.7, 1.85, -0.5],
    [2.2, 0.05, -0.6],
    [-1.8, -1.6, 0.3],
    [-2.25, 0.85, -0.3],
  ].forEach(([x, y, z], i) => {
    floaters[i].position.set(x, y, z);
    floaters[i].userData.y = y;
    floaters[i].rotation.set(i, i * 0.7, i * 1.3);
    stage.add(floaters[i]);
  });

  const rings = [2.55, 2.95].map((radius, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.008, 8, 160),
      new THREE.MeshBasicMaterial({
        color: i ? '#6c63ff' : '#2dd4bf',
        transparent: true,
        opacity: 0.55,
      }),
    );
    ring.rotation.x = 1.25 + i * 0.3;
    ring.position.z = -0.8;
    stage.add(ring);
    return ring;
  });

  const dots = new Float32Array(360);
  for (let i = 0; i < dots.length; i += 3) {
    dots[i] = Math.sin(i * 12.9) * 4.5;
    dots[i + 1] = Math.sin(i * 7.7 + 2) * 3.2;
    dots[i + 2] = Math.sin(i * 3.1 + 5) * 2 - 2;
  }
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.BufferAttribute(dots, 3),
    ),
    new THREE.PointsMaterial({ color: '#99f6e4', size: 0.035 }),
  );
  scene.add(dust);

  const pointer = new THREE.Vector2();
  const onPointer = (event: PointerEvent) => {
    pointer.set(
      event.clientX / window.innerWidth - 0.5,
      event.clientY / window.innerHeight - 0.5,
    );
  };
  window.addEventListener('pointermove', onPointer);

  const render = (time: number) => {
    const t = reduced ? 3.2 : time / 1000;
    stage.rotation.y += (pointer.x * 0.55 - stage.rotation.y) * 0.05;
    stage.rotation.x += (pointer.y * 0.3 - stage.rotation.x) * 0.05;
    paperGroup.position.y = Math.sin(t * 0.9) * 0.08;
    paperGroup.rotation.y = 0.22 + Math.sin(t * 0.5) * 0.14;
    beam.position.y = Math.sin(t * 1.35) * 1.65;
    chips.forEach((chip, i) => {
      const [x, y, z] = chip.userData.spot as number[];
      const raw = Math.min(1, Math.max(0, (t - 0.5 - i * 0.55) / 0.8));
      const pop = 1 + 2.4 * (raw - 1) ** 3 + 1.4 * (raw - 1) ** 2;
      chip.position.set(x * pop, y + Math.sin(t + i * 2) * 0.07, z * pop);
      chip.scale.set(2.05 * pop, 0.61 * pop, 1);
    });
    floaters.forEach((item, i) => {
      item.position.y = (item.userData.y as number) + Math.sin(t + i) * 0.18;
      item.rotation.y = t * 0.6 + i;
      item.rotation.z = Math.sin(t * 0.4 + i) * 0.8;
    });
    rings.forEach((ring, i) => {
      ring.rotation.z = t * (i ? -0.12 : 0.18);
    });
    dust.rotation.y = t * 0.03;
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    // Keep the whole scene in frame on narrow screens
    camera.position.z = Math.max(8.4, 9.4 / camera.aspect);
    camera.updateProjectionMatrix();
    if (reduced) render(0);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  const visibility = new IntersectionObserver(([entry]) => {
    if (!reduced)
      renderer.setAnimationLoop(entry.isIntersecting ? render : null);
  });
  visibility.observe(host);

  return () => {
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    visibility.disconnect();
    window.removeEventListener('pointermove', onPointer);
    scene.traverse((object) => {
      const item = object as THREE.Mesh;
      item.geometry?.dispose();
      const materials = Array.isArray(item.material)
        ? item.material
        : [item.material];
      materials.forEach((material) => {
        (material as THREE.MeshBasicMaterial | undefined)?.map?.dispose();
        material?.dispose();
      });
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}
