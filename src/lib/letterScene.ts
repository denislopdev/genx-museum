import * as THREE from 'three';
import { FontLoader, type Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontJson from '../assets/anton.typeface.json';
import { letterAt, type FieldWord, type NameMapItem } from './nameMap';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const WINDOW_COLS = 168;
const WINDOW_ROWS = 118;
const MAX_PER_GLYPH = 7600;
const LETTER_SIZE = 0.66;
const LETTER_DEPTH = 0.046;
const CONDENSE = 1;
const TRACK = 0.001;
const SPACE = 0.062;
const ROW_GAP = 0.004;
const FIELD = '#d5cfc6';
const FACE = '#f4eee4';
const LIFT_TONES = ['#2c4fd4', '#de3b32', '#e09a22'] as const;

export type SceneCamera = { x: number; y: number; zoom: number };

export class LetterScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private font: Font;
  private pools = new Map<string, THREE.InstancedMesh>();
  private liftGroup = new THREE.Group();
  private ground: THREE.Mesh;
  private key: THREE.DirectionalLight;
  private dummy = new THREE.Object3D();
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private items: NameMapItem[];
  private width = 1;
  private height = 1;
  private advances = new Map<string, number>();
  private inkWidths = new Map<string, number>();
  private edgeCache = new Map<string, number>();
  private cellZ = 0.67;
  private letterHeight = 0.7;
  private hoverCol: number | null = null;

  constructor(canvas: HTMLCanvasElement, items: NameMapItem[]) {
    this.items = items;
    const loader = new FontLoader();
    this.font = loader.parse(fontJson);
    for (const glyph of GLYPHS) {
      const geometry = this.makeGlyph(glyph, LETTER_DEPTH);
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      const ink = Math.max(0.08, box.max.x - box.min.x);
      const advance = Math.max(0.08, ink + TRACK);
      this.inkWidths.set(glyph, ink);
      this.advances.set(glyph, advance);
      if (glyph === 'H') {
        this.letterHeight = box.max.y - box.min.y;
        this.cellZ = this.letterHeight + ROW_GAP;
      }
      geometry.dispose();
    }

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setClearColor(FIELD, 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 340);
    this.scene.fog = new THREE.Fog(FIELD, 52, 124);
    this.scene.background = new THREE.Color(FIELD);

    const hemi = new THREE.HemisphereLight('#fffdf8', '#b3aba1', 0.92);
    this.scene.add(hemi);
    this.key = new THREE.DirectionalLight('#fffaf4', 2.2);
    this.key.position.set(-10, 6, 8);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.camera.near = 1;
    this.key.shadow.camera.far = 180;
    this.key.shadow.camera.left = -64;
    this.key.shadow.camera.right = 64;
    this.key.shadow.camera.top = 56;
    this.key.shadow.camera.bottom = -56;
    this.key.shadow.bias = -0.00018;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 22;
    this.scene.add(this.key);
    this.scene.add(this.key.target);
    const fill = new THREE.DirectionalLight('#f4eee6', 0.32);
    fill.position.set(8, 5, 12);
    this.scene.add(fill);

    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(640, 640),
      new THREE.MeshStandardMaterial({ color: '#c2bbb2', roughness: 0.96, metalness: 0 }),
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.002;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    const face = new THREE.MeshStandardMaterial({
      color: FACE,
      roughness: 0.58,
      metalness: 0,
    });
    for (const glyph of GLYPHS) {
      const geometry = this.makeGlyph(glyph, LETTER_DEPTH);
      const mesh = new THREE.InstancedMesh(geometry, face, MAX_PER_GLYPH);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.count = 0;
      this.pools.set(glyph, mesh);
      this.scene.add(mesh);
    }
    this.scene.add(this.liftGroup);
  }

  resize(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  render(cam: SceneCamera, hover: FieldWord | null, lift: number, hoverCol: number | null = null) {
    this.hoverCol = hoverCol;
    this.placeCamera(cam);
    this.layoutField(cam, hover);
    this.layoutLift(hover, lift);
    this.renderer.render(this.scene, this.camera);
  }

  pick(clientX: number, clientY: number, rect: DOMRect): { col: number; row: number } | null {
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const lifted = this.raycaster.intersectObjects(this.liftGroup.children, false)[0];
    const cell = lifted?.object.userData.cell as { col: number; row: number } | undefined;
    if (cell) return cell;
    const hit = new THREE.Vector3();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -LETTER_DEPTH);
    if (!this.raycaster.ray.intersectPlane(plane, hit)) return null;
    const row = Math.round(-hit.z / this.cellZ);
    const guess = Math.round(hit.x / 0.3);
    let best: { col: number; row: number } | null = null;
    let bestDist = Infinity;
    for (let col = guess - 42; col <= guess + 42; col += 1) {
      const letter = letterAt(this.items, col, row).letter;
      if (letter === ' ') continue;
      const center = this.centerX(col, row);
      const half = this.advance(letter) / 2;
      const dist = Math.abs(hit.x - center);
      if (dist <= half + 0.04 && dist < bestDist) {
        best = { col, row };
        bestDist = dist;
      }
    }
    return best;
  }

  dispose() {
    this.renderer.dispose();
    for (const mesh of this.pools.values()) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
    this.ground.geometry.dispose();
    (this.ground.material as THREE.Material).dispose();
    this.clearLift();
  }

  private advance(letter: string) {
    if (letter === ' ') return SPACE;
    return this.advances.get(letter) ?? 0.3;
  }

  private inkWidth(letter: string) {
    return this.inkWidths.get(letter) ?? this.advance(letter);
  }

  private leftEdge(col: number, row: number) {
    const key = `${col}:${row}`;
    const cached = this.edgeCache.get(key);
    if (cached !== undefined) return cached;
    let x = 0;
    if (col >= 0) {
      for (let c = 0; c < col; c += 1) x += this.advance(letterAt(this.items, c, row).letter);
    } else {
      for (let c = col; c < 0; c += 1) x -= this.advance(letterAt(this.items, c, row).letter);
    }
    this.edgeCache.set(key, x);
    if (this.edgeCache.size > 48000) this.edgeCache.clear();
    return x;
  }

  private centerX(col: number, row: number) {
    const letter = letterAt(this.items, col, row).letter;
    return this.leftEdge(col, row) + this.advance(letter) / 2;
  }

  private makeGlyph(glyph: string, depth: number) {
    const geometry = new TextGeometry(glyph, {
      font: this.font,
      size: LETTER_SIZE,
      depth,
      curveSegments: 5,
      bevelEnabled: false,
    });
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    geometry.translate(-(box.min.x + box.max.x) / 2, -(box.min.y + box.max.y) / 2, -depth / 2);
    geometry.scale(CONDENSE, 1, 1);
    return geometry;
  }

  private placeFlat(target: THREE.Object3D, x: number, z: number) {
    target.position.set(x, LETTER_DEPTH / 2, z);
    target.rotation.set(-Math.PI / 2, 0, 0);
    target.scale.set(1, 1, 1);
  }

  private placeCamera(cam: SceneCamera) {
    const zoom = Math.max(0.42, cam.zoom);
    const row = Math.round(cam.y);
    const col = Math.round(cam.x);
    const target = new THREE.Vector3(this.centerX(col, row), 0.02, -cam.y * this.cellZ);
    const pull = 1 / zoom;
    this.camera.position.set(target.x + 0.72 * pull, 9.35 * pull, target.z + 3.35 * pull);
    this.camera.lookAt(target.x - 0.16, 0.02, target.z - 1.35);
    this.ground.position.x = target.x;
    this.ground.position.z = target.z;
    this.key.position.set(target.x + 7.4, 2.35, target.z - 8.4);
    this.key.target.position.set(target.x - 1.4, 0, target.z + 1.9);
    this.key.target.updateMatrixWorld();
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.near = 50 * pull;
      this.scene.fog.far = 128 * pull;
    }
  }

  private tokenSpan(hover: FieldWord, col: number) {
    const letters = hover.letters;
    let index = Math.max(0, Math.min(letters.length - 1, col - hover.col));
    if (letters[index] === ' ') {
      const right = letters.slice(index).search(/\S/);
      const left = letters.slice(0, index).search(/\S\s*$/);
      if (right >= 0) index += right;
      else if (left >= 0) index = left;
    }
    let start = index;
    let end = index + 1;
    while (start > 0 && letters[start - 1] !== ' ') start -= 1;
    while (end < letters.length && letters[end] !== ' ') end += 1;
    return { start: hover.col + start, letters: letters.slice(start, end) };
  }

  private layoutField(cam: SceneCamera, hover: FieldWord | null) {
    const counts = new Map<string, number>();
    for (const glyph of GLYPHS) counts.set(glyph, 0);
    const originCol = Math.round(cam.x);
    const originRow = Math.round(cam.y);
    const token = hover ? this.tokenSpan(hover, this.hoverCol ?? hover.col) : null;

    for (let row = originRow - 28; row < originRow - 28 + WINDOW_ROWS; row += 1) {
      for (let col = originCol - 74; col < originCol - 74 + WINDOW_COLS; col += 1) {
        const cell = letterAt(this.items, col, row);
        if (cell.letter === ' ') continue;
        const lifted =
          token &&
          cell.word &&
          hover &&
          cell.word.exhibitId === hover.exhibitId &&
          cell.word.col === hover.col &&
          cell.word.row === hover.row &&
          col >= token.start &&
          col < token.start + token.letters.length;
        if (lifted) continue;
        const pool = this.pools.get(cell.letter);
        if (!pool) continue;
        const index = counts.get(cell.letter) || 0;
        if (index >= MAX_PER_GLYPH) continue;
        this.placeFlat(this.dummy, this.centerX(col, row), -row * this.cellZ);
        this.dummy.updateMatrix();
        pool.setMatrixAt(index, this.dummy.matrix);
        counts.set(cell.letter, index + 1);
      }
    }

    for (const [glyph, pool] of this.pools) {
      pool.count = counts.get(glyph) || 0;
      pool.instanceMatrix.needsUpdate = true;
    }
  }

  private layoutLift(hover: FieldWord | null, lift: number) {
    this.clearLift();
    if (!hover || lift <= 0) return;
    const token = this.tokenSpan(hover, this.hoverCol ?? hover.col);
    if (!token.letters) return;
    const tone = new THREE.Color(LIFT_TONES[Math.abs(hashTone(hover.exhibitId)) % LIFT_TONES.length]!);
    const slabMaterial = new THREE.MeshStandardMaterial({
      color: tone.clone().offsetHSL(0, 0.02, -0.04),
      roughness: 0.4,
      metalness: 0.02,
    });
    const faceMaterial = new THREE.MeshStandardMaterial({
      color: tone.clone().offsetHSL(0, -0.04, 0.22),
      roughness: 0.34,
      metalness: 0.02,
    });
    const widest = Math.max(...token.letters.split('').map((letter) => this.inkWidth(letter)));
    const width = Math.max(0.28, widest * 0.98);
    const depth = this.letterHeight * 0.92;
    const pitch = Math.min(
      this.letterHeight * 0.42,
      width * 0.86,
      (this.letterHeight * 1.9) / Math.max(1, token.letters.length),
    );
    const height = Math.max(0.12, token.letters.length * pitch * lift);
    const start = this.leftEdge(token.start, hover.row);
    const end = this.leftEdge(token.start + token.letters.length, hover.row);
    const cx = (start + end) / 2;
    const cz = -hover.row * this.cellZ;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), slabMaterial);
    slab.position.set(cx, height / 2, cz);
    slab.castShadow = true;
    slab.receiveShadow = true;
    slab.userData.cell = { col: token.start, row: hover.row };
    this.liftGroup.add(slab);

    for (let i = 0; i < token.letters.length; i += 1) {
      const letter = token.letters[i]!;
      const geometry = this.makeGlyph(letter, LETTER_DEPTH * 0.7);
      const mesh = new THREE.Mesh(geometry, faceMaterial);
      const ink = this.inkWidth(letter);
      if (i === 0) {
        const fit = Math.min(0.78, (width * 0.74) / ink, (depth * 0.74) / this.letterHeight);
        mesh.scale.set(fit, fit, 1);
        mesh.rotation.set(-Math.PI / 2, 0, 0);
        mesh.position.set(cx, height + LETTER_DEPTH * 0.35, cz);
      } else {
        const fit = Math.min(0.76, (width * 0.72) / Math.max(ink, 0.08), (pitch * 0.88) / this.letterHeight);
        mesh.scale.set(fit, fit, 1);
        const y = height - (i - 0.15) * pitch * lift;
        mesh.position.set(cx, Math.max(pitch * 0.42 * lift, y), cz + depth / 2 + 0.008);
        mesh.rotation.set(0, 0, 0);
      }
      mesh.userData.cell = { col: token.start + i, row: hover.row };
      mesh.castShadow = true;
      mesh.receiveShadow = false;
      this.liftGroup.add(mesh);
    }
  }

  private clearLift() {
    const materials = new Set<THREE.Material>();
    for (const child of [...this.liftGroup.children]) {
      this.liftGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        const material = child.material;
        if (Array.isArray(material)) material.forEach((item) => materials.add(item));
        else materials.add(material);
      }
    }
    for (const material of materials) material.dispose();
  }
}

function hashTone(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 33 + id.charCodeAt(i)) | 0;
  return h;
}
