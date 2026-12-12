import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

interface DumbbellBackgroundProps {
  onIntroComplete?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Procedural textures                                               */
/* ------------------------------------------------------------------ */

/** Real diamond knurling: a height field of tiny four-sided pyramids. */
function createKnurlTexture(): THREE.CanvasTexture {
  const size = 512;
  const period = 16; // 32 diamonds across, tiles seamlessly
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + y) / period;
      const v = (x - y + size) / period;
      const fu = u - Math.floor(u) - 0.5;
      const fv = v - Math.floor(v) - 0.5;
      const h = 1 - 2 * Math.max(Math.abs(fu), Math.abs(fv));
      const c = Math.round(40 + h * 200);
      const i = (y * size + x) * 4;
      img.data[i] = c;
      img.data[i + 1] = c;
      img.data[i + 2] = c;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Fine moulded-rubber grain. */
function createRubberGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 1337;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 118 + ((seed % 40) - 20);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/** Engraved chrome end cap: brushed rings + recessed "30 KG". */
function createEndCapTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const make = () => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  };
  const mapCanvas = make();
  const bumpCanvas = make();
  const m = mapCanvas.getContext('2d')!;
  const b = bumpCanvas.getContext('2d')!;

  // Base: polished steel with concentric lathe rings
  m.fillStyle = '#d7dde6';
  m.fillRect(0, 0, size, size);
  b.fillStyle = '#9a9a9a';
  b.fillRect(0, 0, size, size);
  for (let r = 6; r < size / 2; r += 3) {
    const shade = 200 + ((r * 37) % 30);
    m.strokeStyle = `rgba(${shade},${shade + 6},${shade + 14},0.35)`;
    m.beginPath();
    m.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    m.stroke();
  }

  // Outer bevel groove
  const ring = (ctx: CanvasRenderingContext2D, color: string, w: number, r: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  };
  ring(m, '#7c8594', 10, 236);
  ring(b, '#303030', 10, 236);
  ring(m, '#8b94a3', 4, 110);
  ring(b, '#505050', 4, 110);

  // Engraved lettering (recessed = darker in both maps)
  const text = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 150px Outfit, Arial, sans-serif';
    ctx.fillText('30', size / 2, size / 2 - 6);
    ctx.font = '700 54px Outfit, Arial, sans-serif';
    ctx.fillText('KG', size / 2, size / 2 + 150);
  };
  text(m, '#4a5260');
  text(b, '#1c1c1c');

  // Center bolt
  m.fillStyle = '#9aa3b1';
  b.fillStyle = '#5a5a5a';
  m.beginPath();
  m.arc(size / 2, size / 2 - 158, 22, 0, Math.PI * 2);
  m.fill();
  b.beginPath();
  b.arc(size / 2, size / 2 - 158, 22, 0, Math.PI * 2);
  b.fill();

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(bumpCanvas);
  return { map, bump };
}

/** Raised moulded number on the flat rubber faces (alpha-cut decal). */
function createRubberNumberTextures(): { alpha: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const w = 512;
  const h = 320;
  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const a = alphaCanvas.getContext('2d')!;
  a.fillStyle = '#000';
  a.fillRect(0, 0, w, h);
  a.fillStyle = '#fff';
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  a.font = '800 210px Outfit, Arial, sans-serif';
  a.fillText('30', w / 2 - 50, h / 2 + 8);
  a.font = '700 82px Outfit, Arial, sans-serif';
  a.fillText('KG', w / 2 + 150, h / 2 + 52);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const b = bumpCanvas.getContext('2d')!;
  b.filter = 'blur(3px)';
  b.drawImage(alphaCanvas, 0, 0);

  return {
    alpha: new THREE.CanvasTexture(alphaCanvas),
    bump: new THREE.CanvasTexture(bumpCanvas),
  };
}

/* ------------------------------------------------------------------ */
/*  Geometry                                                          */
/* ------------------------------------------------------------------ */

function createRoundedHexShape(radius: number, cornerRadius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const sides = 6;
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < sides; i++) {
    // Vertices on the ±x axis => flat faces top & bottom, like a real hex dumbbell
    const angle = (i / sides) * Math.PI * 2;
    pts.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
  }
  for (let i = 0; i < sides; i++) {
    const prev = pts[(i - 1 + sides) % sides];
    const curr = pts[i];
    const next = pts[(i + 1) % sides];
    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const l1 = Math.hypot(v1x, v1y);
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const l2 = Math.hypot(v2x, v2y);
    const p1x = curr.x + (v1x / l1) * cornerRadius;
    const p1y = curr.y + (v1y / l1) * cornerRadius;
    const p2x = curr.x + (v2x / l2) * cornerRadius;
    const p2y = curr.y + (v2y / l2) * cornerRadius;
    if (i === 0) shape.moveTo(p1x, p1y);
    else shape.lineTo(p1x, p1y);
    shape.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
  }
  shape.closePath();
  return shape;
}

// Real-world proportions of a 30 kg rubber hex dumbbell (1 unit ≈ 11 cm):
// head ≈ 20 cm across flats × 7.5 cm wide, grip ≈ 13 cm long × 3.3 cm thick.
const HEX_RADIUS = 0.78; // shape circumradius (before bevel)
const HEX_BEVEL = 0.1;
const HEX_DEPTH = 0.46; // straight part; total width = depth + 2 * bevel
const HEAD_WIDTH = HEX_DEPTH + HEX_BEVEL * 2; // 0.66
const GRIP_HALF = 0.62; // inner faces of the heads
const HEAD_CENTER = GRIP_HALF + HEAD_WIDTH / 2; // 0.95
const OUTER_FACE = GRIP_HALF + HEAD_WIDTH; // 1.28
const BAR_RADIUS = 0.15;
const FLAT_FACE_Y = HEX_RADIUS * Math.cos(Math.PI / 6) + HEX_BEVEL;

function buildRealHexDumbbell(maxAnisotropy: number) {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(o: T) => {
    disposables.push(o);
    return o;
  };

  const knurlTex = track(createKnurlTexture());
  knurlTex.anisotropy = maxAnisotropy;
  knurlTex.repeat.set(1, 1.25);
  const grainTex = track(createRubberGrainTexture());
  const cap = createEndCapTextures();
  track(cap.map);
  track(cap.bump);
  cap.map.anisotropy = maxAnisotropy;
  const num = createRubberNumberTextures();
  track(num.alpha);
  track(num.bump);

  const chrome = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xeef2f7,
      metalness: 1,
      roughness: 0.11,
      clearcoat: 0.6,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.5,
    }),
  );

  const knurledSteel = track(
    new THREE.MeshStandardMaterial({
      color: 0xd5dde8,
      metalness: 1,
      roughness: 0.36,
      bumpMap: knurlTex,
      bumpScale: 1.6,
      roughnessMap: knurlTex,
      envMapIntensity: 1.35,
    }),
  );

  const rubber = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d0f13,
      metalness: 0,
      roughness: 0.74,
      sheen: 0.18,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color(0x334155),
      clearcoat: 0.08,
      clearcoatRoughness: 0.7,
      bumpMap: grainTex,
      bumpScale: 0.35,
      envMapIntensity: 0.55,
    }),
  );

  const raisedNumber = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a1e25,
      roughness: 0.5,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
      alphaMap: num.alpha,
      alphaTest: 0.5,
      bumpMap: num.bump,
      bumpScale: 3,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      envMapIntensity: 1,
    }),
  );

  const engravedCap = track(
    new THREE.MeshStandardMaterial({
      map: cap.map,
      bumpMap: cap.bump,
      bumpScale: 2.2,
      metalness: 1,
      roughness: 0.2,
      envMapIntensity: 1.45,
    }),
  );

  // 1. Steel bar running through both heads (only the grip is visible)
  const barGeo = track(new THREE.CylinderGeometry(BAR_RADIUS, BAR_RADIUS, OUTER_FACE * 2 - 0.1, 48));
  barGeo.rotateZ(Math.PI / 2);
  group.add(new THREE.Mesh(barGeo, chrome));

  // 2. Knurled grip band with small chamfered ends
  const knurlGeo = track(new THREE.CylinderGeometry(BAR_RADIUS + 0.006, BAR_RADIUS + 0.006, 0.86, 64, 1, true));
  knurlGeo.rotateZ(Math.PI / 2);
  group.add(new THREE.Mesh(knurlGeo, knurledSteel));

  const chamferGeo = track(new THREE.TorusGeometry(BAR_RADIUS + 0.004, 0.006, 8, 48));
  chamferGeo.rotateY(Math.PI / 2);
  for (const x of [-0.43, 0.43]) {
    const ring = new THREE.Mesh(chamferGeo, chrome);
    ring.position.x = x;
    group.add(ring);
  }

  // 3. Flanged steel collars where the bar enters the rubber
  const collarProfile = [
    new THREE.Vector2(BAR_RADIUS - 0.002, 0),
    new THREE.Vector2(0.2, 0),
    new THREE.Vector2(0.235, 0.012),
    new THREE.Vector2(0.25, 0.035),
    new THREE.Vector2(0.252, 0.07),
    new THREE.Vector2(0.252, 0.085),
    new THREE.Vector2(BAR_RADIUS - 0.002, 0.085),
  ];
  const collarGeo = track(new THREE.LatheGeometry(collarProfile, 64));
  collarGeo.rotateZ(-Math.PI / 2); // lathe axis Y -> +X, growing outward

  // 4. Rubber hex heads
  const hexGeoRaw = track(
    new THREE.ExtrudeGeometry(createRoundedHexShape(HEX_RADIUS, 0.09), {
      depth: HEX_DEPTH,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: HEX_BEVEL,
      bevelThickness: HEX_BEVEL,
      curveSegments: 12,
    }),
  );
  hexGeoRaw.rotateY(Math.PI / 2);
  hexGeoRaw.center();
  // Smooth the rounded bevels (no faceting) while keeping the flat faces crisp
  const hexGeo = track(toCreasedNormals(hexGeoRaw, Math.PI / 5));

  // 5. Chrome end caps, engraved, sitting slightly proud of the outer face
  const capGeo = track(new THREE.CylinderGeometry(0.33, 0.34, 0.05, 64));

  // 6. Moulded number decals on the flat top & bottom rubber faces
  const numberGeo = track(new THREE.PlaneGeometry(0.62, 0.62 * (320 / 512)));

  for (const dir of [-1, 1]) {
    // Lathe grows toward +X; flip the left one so each flange seats on its head.
    const collar = new THREE.Mesh(collarGeo, chrome);
    collar.position.x = dir * (GRIP_HALF - 0.085);
    if (dir === -1) collar.rotation.y = Math.PI;
    group.add(collar);

    const head = new THREE.Mesh(hexGeo, rubber);
    head.position.x = dir * HEAD_CENTER;
    group.add(head);

    const endCap = new THREE.Mesh(capGeo, [chrome, engravedCap, chrome]);
    endCap.rotation.z = dir === 1 ? -Math.PI / 2 : Math.PI / 2;
    endCap.position.x = dir * (OUTER_FACE + 0.02);
    // keep the lettering upright on both ends
    endCap.rotation.x = dir === 1 ? Math.PI : 0;
    group.add(endCap);

    for (const side of [1, -1]) {
      const plate = new THREE.Mesh(numberGeo, raisedNumber);
      plate.rotation.x = side === 1 ? -Math.PI / 2 : Math.PI / 2;
      plate.rotation.z = side === 1 ? Math.PI / 2 : -Math.PI / 2;
      if (dir === -1) plate.rotation.z += Math.PI;
      plate.position.set(dir * HEAD_CENTER, side * (FLAT_FACE_Y + 0.002), 0);
      group.add(plate);
    }
  }

  return { group, disposables };
}

/** Floating chalk-dust motes catching the cobalt light. */
function buildDust(count: number) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 7;
    positions[i * 3 + 2] = -3 + Math.random() * 4;
    speeds[i] = 0.04 + Math.random() * 0.12;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const s = sprite.getContext('2d')!;
  const g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(186,230,253,0.55)');
  g.addColorStop(1, 'rgba(56,189,248,0)');
  s.fillStyle = g;
  s.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(sprite);

  const mat = new THREE.PointsMaterial({
    size: 0.05,
    map: tex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: 0xbae6fd,
  });
  const points = new THREE.Points(geo, mat);
  return { points, speeds, disposables: [geo, mat, tex] as Array<{ dispose: () => void }> };
}

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function DumbbellBackground({ onIntroComplete }: DumbbellBackgroundProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onIntroCompleteRef = useRef(onIntroComplete);
  onIntroCompleteRef.current = onIntroComplete;
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      onIntroCompleteRef.current?.();
    }

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      onIntroCompleteRef.current?.();
      return;
    }

    // Transparent canvas so there is ZERO black background box around the 3D dumbbell
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / window.innerHeight,
      0.1,
      50,
    );
    camera.position.set(0, 0.25, 6.4);

    // Studio rig: warm key, cobalt architectural rims (same palette as the UI)
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x070b14, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.8);
    keyLight.position.set(4.5, 6.2, 5.5);
    scene.add(keyLight);

    const cobaltRimLight = new THREE.DirectionalLight(0x38bdf8, 3.4);
    cobaltRimLight.position.set(-5.2, 2.2, -3.5);
    scene.add(cobaltRimLight);

    const secondaryRimLight = new THREE.DirectionalLight(0x60a5fa, 2.0);
    secondaryRimLight.position.set(5.0, -2.5, -2.5);
    scene.add(secondaryRimLight);

    const topRim = new THREE.SpotLight(0x7dd3fc, 22, 14, Math.PI / 7, 0.6, 1.4);
    topRim.position.set(0, 5.5, -1.5);
    scene.add(topRim);
    scene.add(topRim.target);

    const frontFill = new THREE.PointLight(0xffffff, 1.2, 14);
    frontFill.position.set(0, -1.0, 4.8);
    scene.add(frontFill);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const { group: model, disposables } = buildRealHexDumbbell(maxAnisotropy);

    // Pivot lets the model spin about its own bar axis (like being lifted)
    const dumbbell = new THREE.Group();
    dumbbell.add(model);
    scene.add(dumbbell);

    const dust = buildDust(isSoftwareGl ? 40 : 140);
    scene.add(dust.points);
    const dustMat = dust.points.material as THREE.PointsMaterial;
    const dustPos = dust.points.geometry.getAttribute('position') as THREE.BufferAttribute;

    // Narrow portrait screens: shrink so both heads stay in frame
    const viewportFit = () => {
      const aspect = window.innerWidth / window.innerHeight;
      return aspect < 1 ? Math.max(0.55, aspect * 1.05) : 1;
    };
    let fit = viewportFit();

    // Start low off-screen below viewport so it rises smoothly on launch
    const startY = prefersReducedMotion ? 0.1 : -6.2;
    const startZ = prefersReducedMotion ? -0.95 : 1.55;
    dumbbell.position.set(0, startY, startZ);
    dumbbell.rotation.set(0.32, -0.58, 0.16);
    dumbbell.scale.setScalar((prefersReducedMotion ? 1.02 : 1.18) * fit);
    model.rotation.x = prefersReducedMotion ? 0 : -Math.PI * 1.5;
    if (prefersReducedMotion) dustMat.opacity = 0.5;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frozen = false;
    if (import.meta.env.DEV) {
      // Dev-only inspection handle: freeze a pose and render it.
      (window as unknown as Record<string, unknown>).__dumbbell = {
        pose(rx: number, ry: number, rz: number, scale = 1.18, z = 1.55) {
          frozen = true;
          dumbbell.position.set(0, 0.18, z);
          dumbbell.rotation.set(rx, ry, rz);
          dumbbell.scale.setScalar(scale);
          model.rotation.x = 0;
          renderer.render(scene, camera);
        },
        resume() {
          frozen = false;
        },
      };
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Scroll gives the dumbbell a little extra spin
    let lastScrollY = window.scrollY;
    let scrollSpin = 0;
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollSpin = THREE.MathUtils.clamp(scrollSpin + dy * 0.0035, -1.6, 1.6);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Celebration "rep": fired when an exercise or a day is completed
    let repStart = -1;
    const clock = new THREE.Clock();
    const onRep = () => {
      repStart = clock.getElapsedTime();
    };
    window.addEventListener('dumbbell:rep', onRep);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      fit = viewportFit();
      if (prefersReducedMotion) {
        dumbbell.scale.setScalar(1.02 * fit);
        renderer.render(scene, camera);
      }
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
      onIntroCompleteRef.current?.();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    let frameId = 0;
    let disposed = false;
    let introSignaled = prefersReducedMotion;

    const safetyTimer = window.setTimeout(() => {
      if (!introSignaled) {
        introSignaled = true;
        onIntroCompleteRef.current?.();
      }
    }, 3200);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const baseRim = cobaltRimLight.intensity;

    function tick() {
      if (disposed) return;
      if (frozen) {
        frameId = window.requestAnimationFrame(tick);
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        // Phase 1 (0 -> 1.85s): lifted from below, rolling up on its bar like a curl
        // Phase 2 (1.85s -> 2.55s): holds the hero pose — light sweeps across the chrome
        // Phase 3 (>= 2.55s): UI appears, dumbbell drifts in the 3D background
        const reachedTop = elapsed >= 1.85;
        const contentPhase = elapsed >= 2.55;

        if (contentPhase && !introSignaled) {
          introSignaled = true;
          onIntroCompleteRef.current?.();
        }

        const targetY = contentPhase
          ? 0.14 + Math.sin(elapsed * 0.85) * 0.22
          : 0.18;
        const targetX = contentPhase ? Math.cos(elapsed * 0.52) * 0.35 : 0;
        const targetZ = contentPhase ? -0.95 : 1.55;
        const targetScale = (contentPhase ? 1.02 : 1.18) * fit;

        dumbbell.position.x = THREE.MathUtils.damp(dumbbell.position.x, targetX, 2.0, delta);
        dumbbell.position.y = THREE.MathUtils.damp(
          dumbbell.position.y,
          targetY,
          reachedTop ? 2.2 : 2.9,
          delta,
        );
        dumbbell.position.z = THREE.MathUtils.damp(dumbbell.position.z, targetZ, 2.1, delta);
        dumbbell.scale.setScalar(
          THREE.MathUtils.damp(dumbbell.scale.x, targetScale, 2.2, delta),
        );

        // Bar-axis roll: unwinds during the lift, then a celebration flip on each "rep"
        if (repStart >= 0) {
          const t = (elapsed - repStart) / 1.1;
          if (t >= 1) {
            repStart = -1;
            model.rotation.x = 0;
          } else {
            model.rotation.x = -easeInOutCubic(t) * Math.PI * 2;
            cobaltRimLight.intensity = baseRim + Math.sin(t * Math.PI) * 4;
            model.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.07);
          }
        }
        if (repStart < 0) {
          model.rotation.x = THREE.MathUtils.damp(model.rotation.x, 0, 2.4, delta);
          model.scale.setScalar(THREE.MathUtils.damp(model.scale.x, 1, 6, delta));
          cobaltRimLight.intensity = THREE.MathUtils.damp(
            cobaltRimLight.intensity,
            baseRim,
            4,
            delta,
          );
        }

        // Light sweep across the chrome during the hold
        topRim.position.x = reachedTop && !contentPhase
          ? THREE.MathUtils.lerp(-4, 4, (elapsed - 1.85) / 0.7)
          : THREE.MathUtils.damp(topRim.position.x, 0, 2, delta);

        if (!reachedTop) {
          dumbbell.rotation.y = THREE.MathUtils.damp(dumbbell.rotation.y, 0.48, 2.6, delta);
          dumbbell.rotation.x = THREE.MathUtils.damp(dumbbell.rotation.x, 0.24, 2.6, delta);
          dumbbell.rotation.z = THREE.MathUtils.damp(dumbbell.rotation.z, 0.12, 2.6, delta);
        } else if (!contentPhase) {
          dumbbell.rotation.x = THREE.MathUtils.damp(dumbbell.rotation.x, 0.22, 4.0, delta);
          dumbbell.rotation.z = THREE.MathUtils.damp(dumbbell.rotation.z, 0.1, 4.0, delta);
        } else {
          // Continuous 3D background motion + pointer parallax + scroll spin
          scrollSpin = THREE.MathUtils.damp(scrollSpin, 0, 1.6, delta);
          dumbbell.rotation.y += delta * (0.42 + scrollSpin);
          const targetRotX = 0.24 + Math.sin(elapsed * 0.65) * 0.18 + pointerY * 0.14;
          const targetRotZ = 0.12 + Math.cos(elapsed * 0.48) * 0.14 - pointerX * 0.1;
          dumbbell.rotation.x = THREE.MathUtils.damp(dumbbell.rotation.x, targetRotX, 2.6, delta);
          dumbbell.rotation.z = THREE.MathUtils.damp(dumbbell.rotation.z, targetRotZ, 2.6, delta);
        }

        // Dust fades in with the UI and drifts upward
        dustMat.opacity = THREE.MathUtils.damp(dustMat.opacity, contentPhase ? 0.55 : 0.15, 1.5, delta);
        for (let i = 0; i < dust.speeds.length; i++) {
          let y = dustPos.getY(i) + dust.speeds[i] * delta;
          if (y > 3.6) y = -3.6;
          dustPos.setY(i, y);
          dustPos.setX(i, dustPos.getX(i) + Math.sin(elapsed * 0.3 + i) * 0.0009);
        }
        dustPos.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.clearTimeout(safetyTimer);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('dumbbell:rep', onRep);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      envTex.dispose();
      disposables.forEach((d) => d.dispose());
      dust.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle deep-navy ambient studio spotlight (transparent canvas sits above it) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 58% at 50% 48%, rgba(37, 99, 235, 0.18) 0%, rgba(14, 22, 38, 0.5) 52%, rgba(7, 11, 20, 0.98) 100%)',
        }}
      />
      {/* Slow breathing cobalt glow behind the dumbbell */}
      <div className="ambient-breathe absolute inset-0" />

      {!fallbackActive ? (
        <div ref={mountRef} className="absolute inset-0" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center opacity-25">
          <svg
            viewBox="0 0 240 100"
            className="w-[460px] max-w-[82vw] text-slate-300"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polygon points="30,50 40,22 62,22 72,50 62,78 40,78" />
            <line x1="72" y1="50" x2="168" y2="50" strokeWidth="7" />
            <polygon points="168,50 178,22 200,22 210,50 200,78 178,78" />
          </svg>
        </div>
      )}
    </div>
  );
}

/** Ask the background dumbbell to do a celebration rep. */
export function celebrateRep() {
  window.dispatchEvent(new CustomEvent('dumbbell:rep'));
}
