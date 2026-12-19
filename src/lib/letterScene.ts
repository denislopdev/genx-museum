import * as THREE from 'three';
import { FontLoader, type Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontJson from '../assets/liberation-sans-bold.typeface.json';
import { letterAt, toneFor, type FieldWord, type NameMapItem } from './nameMap';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CELL_Z = 0.73;
const WINDOW_COLS = 86;
const WINDOW_ROWS = 72;
const MAX_PER_GLYPH = 1600;
const LETTER_SIZE = 0.78;
const LETTER_DEPTH = 0.2;
const CONDENSE = 0.8;
const TRACK = 0.004;
const SPACE = 0.18;

type GlyphInfo = { ha: number };

export type SceneCamera = { x: number; y: number; zoom: number };

export class LetterScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private font: Font;
  private pools = new Map<string, THREE.InstancedMesh>();
  private liftGroup = new THREE.Group();
  private ground: THREE.Mesh;
  private dummy = new THREE.Object3D();
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private items: NameMapItem[];
  private width = 1;
  private height = 1;
  private advances = new Map<string, number>();
  private edgeCache = new Map<string, number>();

  constructor(canvas: HTMLCanvasElement, items: NameMapItem[]) {
    this.items = items;
    const glyphs = (fontJson as { glyphs: Record<string, GlyphInfo>; resolution: number }).glyphs;
    const resolution = (fontJson as { resolution: number }).resolution;
    for (const glyph of GLYPHS) {
      const ha = glyphs[glyph]?.ha ?? 700;
      this.advances.set(glyph, (ha / resolution) * LETTER_SIZE * CONDENSE + TRACK);
    }

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setClearColor('#e4ddd3', 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 260);
    this.scene.fog = new THREE.Fog('#e4ddd3', 40, 86);
    this.scene.background = new THREE.Color('#e4ddd3');

    const hemi = new THREE.HemisphereLight('#fffaf4', '#d4c6b4', 1.0);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight('#fff6ea', 2.05);
    key.position.set(-11, 22, 13);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 90;
    key.shadow.camera.left = -40;
    key.shadow.camera.right = 40;
    key.shadow.camera.top = 30;
    key.shadow.camera.bottom = -30;
    key.shadow.bias = -0.0005;
    key.shadow.radius = 2;
    this.scene.add(key);
    const fill = new THREE.DirectionalLight('#f3e7d8', 0.5);
    fill.position.set(9, 7, 12);
    this.scene.add(fill);

    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.ShadowMaterial({ opacity: 0.2 }),
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.01;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    const loader = new FontLoader();
    this.font = loader.parse(fontJson);
    const face = new THREE.MeshStandardMaterial({
      color: '#faf6ef',
      roughness: 0.52,
      metalness: 0.01,
    });
    for (const glyph of GLYPHS) {
      const geometry = this.makeGlyph(glyph, LETTER_DEPTH);
      const mesh = new THREE.InstancedMesh(geometry, face, MAX_PER_GLYPH);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = true;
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

  render(cam: SceneCamera, hover: FieldWord | null, lift: number) {
    this.placeCamera(cam);
    this.layoutField(cam, hover);
    this.layoutLift(hover, lift);
    this.renderer.render(this.scene, this.camera);
  }

  pick(clientX: number, clientY: number, rect: DOMRect): { col: number; row: number } | null {
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = new THREE.Vector3();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.32);
    if (!this.raycaster.ray.intersectPlane(plane, hit)) return null;
    const row = Math.round(-hit.z / CELL_Z);
    const guess = Math.round(hit.x / 0.42);
    let best: { col: number; row: number } | null = null;
    let bestDist = Infinity;
    for (let col = guess - 18; col <= guess + 18; col += 1) {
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
    this.clearLift();
  }

  private advance(letter: string) {
    if (letter === ' ') return SPACE;
    return this.advances.get(letter) ?? 0.42;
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
    if (this.edgeCache.size > 24000) this.edgeCache.clear();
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
      curveSegments: 4,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.008,
      bevelSegments: 1,
    });
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    geometry.translate(-(box.min.x + box.max.x) / 2, -box.min.y, 0);
    geometry.scale(CONDENSE, 1, 1);
    return geometry;
  }

  private placeCamera(cam: SceneCamera) {
    const zoom = Math.max(0.55, cam.zoom);
    const row = Math.round(cam.y);
    const col = Math.round(cam.x);
    const target = new THREE.Vector3(this.centerX(col, row), 0.2, -cam.y * CELL_Z);
    const distance = 4.85 / zoom;
    this.camera.position.set(target.x + 0.62, 5.55 / Math.sqrt(zoom), target.z + distance);
    this.camera.lookAt(target.x - 0.22, 0.18, target.z - 4.15);
    this.ground.position.x = target.x;
    this.ground.position.z = target.z;
  }

  private layoutField(cam: SceneCamera, hover: FieldWord | null) {
    const counts = new Map<string, number>();
    for (const glyph of GLYPHS) counts.set(glyph, 0);
    const originCol = Math.round(cam.x);
    const originRow = Math.round(cam.y);

    for (let row = originRow - 12; row < originRow - 12 + WINDOW_ROWS; row += 1) {
      for (let col = originCol - 34; col < originCol - 34 + WINDOW_COLS; col += 1) {
        const cell = letterAt(this.items, col, row);
        if (cell.letter === ' ') continue;
        const lifted =
          hover &&
          cell.word &&
          cell.word.exhibitId === hover.exhibitId &&
          cell.word.col === hover.col &&
          cell.word.row === hover.row;
        if (lifted) continue;
        const pool = this.pools.get(cell.letter);
        if (!pool) continue;
        const index = counts.get(cell.letter) || 0;
        if (index >= MAX_PER_GLYPH) continue;
        this.dummy.position.set(this.centerX(col, row), 0, -row * CELL_Z);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.setScalar(1);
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
    const tone = new THREE.Color(toneFor(hover.exhibitId));
    const material = new THREE.MeshStandardMaterial({
      color: tone,
      roughness: 0.38,
      metalness: 0.03,
    });
    const stretch = 1 + lift * 2.05;
    const depth = LETTER_DEPTH + lift * 0.38;
    for (let i = 0; i < hover.letters.length; i += 1) {
      const letter = hover.letters[i]!;
      const geometry = this.makeGlyph(letter, depth);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.scale.set(1, stretch, 1);
      const col = hover.col + i;
      mesh.position.set(this.centerX(col, hover.row), 0, -hover.row * CELL_Z + lift * 0.1);
      mesh.userData.cell = { col, row: hover.row };
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.liftGroup.add(mesh);
    }
  }

  private clearLift() {
    for (const child of [...this.liftGroup.children]) {
      this.liftGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        const material = child.material;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material.dispose();
      }
    }
  }
}
