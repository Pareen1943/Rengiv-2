import * as THREE from "three";

export interface RgRibbonBundle {
  group: THREE.Group;
  dispose: () => void;
}

interface AoPoint {
  pos: THREE.Vector3;
  radius: number;
  strength: number;
}

interface RibbonStrokeSpec {
  name: string;
  points: [number, number, number][];
  tubularSegments: number;
  halfWidth: number;
  halfDepth: number;
  bevelRadius: number;
  capStart?: boolean;
  capEnd?: boolean;
  aoPoints?: AoPoint[];
}

const FRONT_CRIMSON = new THREE.Color("#f01e3f");
const SIDE_RUBY = new THREE.Color("#8a091e");
const INNER_SHADOW = new THREE.Color("#42020c");

interface ProfileSample {
  u: number;   // along stroke normal (-halfWidth .. +halfWidth)
  v: number;   // along Z depth (-halfDepth .. +halfDepth)
  nu: number;  // outward normal u component
  nv: number;  // outward normal v component
}

/**
 * Generates a crisp architectural beveled rounded-rectangle cross-section
 * profile (flat front/back faces + deep solid side walls + silky rounded
 * corner chamfers) so the logo reads as milled satin-lacquered sculpture
 * rather than an inflated balloon tube.
 */
function buildBeveledProfile(
  halfW: number,
  halfD: number,
  bevelR: number,
  cornerSegs: number
): ProfileSample[] {
  const r = Math.min(bevelR, halfW * 0.45, halfD * 0.45);
  const iw = halfW - r;
  const id = halfD - r;
  const pts: ProfileSample[] = [];

  const pushArc = (cx: number, cd: number, aStart: number, aEnd: number) => {
    for (let k = 0; k <= cornerSegs; k++) {
      const a = aStart + (aEnd - aStart) * (k / cornerSegs);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      pts.push({
        u: cx + ca * r,
        v: cd + sa * r,
        nu: ca,
        nv: sa,
      });
    }
  };

  // Start at top-right front bevel, proceed CCW around rectangle in (u, v) plane
  // Duplicate corner endpoints with exact cardinal normals for crisp flat faces.
  const pushFlat = (u: number, v: number, nu: number, nv: number) => {
    pts.push({ u, v, nu, nv });
  };

  // Front face (+v) from -iw to +iw
  pushFlat(-iw, halfD, 0, 1);
  pushFlat(iw, halfD, 0, 1);
  // Front-right corner bevel
  pushArc(iw, id, Math.PI * 0.5, 0);
  // Right side wall (+u) from +id to -id
  pushFlat(halfW, id, 1, 0);
  pushFlat(halfW, -id, 1, 0);
  // Back-right corner bevel
  pushArc(iw, -id, 0, -Math.PI * 0.5);
  // Back face (-v) from +iw to -iw
  pushFlat(iw, -halfD, 0, -1);
  pushFlat(-iw, -halfD, 0, -1);
  // Back-left corner bevel
  pushArc(-iw, -id, -Math.PI * 0.5, -Math.PI);
  // Left side wall (-u) from -id to +id
  pushFlat(-halfW, -id, -1, 0);
  pushFlat(-halfW, id, -1, 0);
  // Front-left corner bevel
  pushArc(-iw, id, Math.PI, Math.PI * 0.5);

  // Close loop cleanly
  pts.push({ ...pts[0] });
  return pts;
}

/**
 * Computes rich crimson-to-deep-ruby vertex color shading separating the crisp
 * front face (#D61C38) from the deep sculpted side walls (#860A1E) and adding
 * soft ambient occlusion where strands cross over one another.
 */
function sampleRibbonColor(
  worldPos: THREE.Vector3,
  worldNorm: THREE.Vector3,
  aoPoints: AoPoint[] | undefined,
  out: THREE.Color
) {
  // Flat front face stays crisp luminous crimson #D61C38; side walls and rear
  // drop dramatically into jewel-deep ruby #860A1E for real sculptural volume.
  const facingZ = THREE.MathUtils.clamp(worldNorm.z, 0, 1);
  const t = THREE.MathUtils.smoothstep(facingZ, 0.08, 0.85);
  out.copy(SIDE_RUBY).lerp(FRONT_CRIMSON, t);

  if (aoPoints) {
    let maxAo = 0;
    for (const ao of aoPoints) {
      const dist = worldPos.distanceTo(ao.pos);
      if (dist < ao.radius) {
        const k = 1 - dist / ao.radius;
        const smooth = k * k * (3 - 2 * k) * ao.strength;
        if (smooth > maxAo) maxAo = smooth;
      }
    }
    if (maxAo > 0) out.lerp(INNER_SHADOW, maxAo);
  }
}

/**
 * Sweeps a beveled rectangular ribbon along a 3D Catmull-Rom centerline keeping
 * front/back faces cleanly aligned to the XY logo plane while sculpting deep
 * solid side walls and seamless semicircular rounded end caps.
 */
function buildBeveledRibbonGeometry(spec: RibbonStrokeSpec): THREE.BufferGeometry {
  const vectors = spec.points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(vectors, false, "centripetal", 0.5);

  const profile = buildBeveledProfile(spec.halfWidth, spec.halfDepth, spec.bevelRadius, 4);
  const pCount = profile.length;
  const uCount = Math.max(24, Math.round(spec.tubularSegments));

  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tg = new THREE.Vector3();
  const nXY = new THREE.Vector3();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const col = new THREE.Color();

  // Optional start/end semicircular flat-faced rounded end caps built directly
  // from the exact same beveled profile rotated around the tip centerline.
  const capArcSegs = 14;

  const pushVertex = (px: number, py: number, pz: number, nx: number, ny: number, nz: number) => {
    positions.push(px, py, pz);
    normals.push(nx, ny, nz);
    v.set(px, py, pz);
    n.set(nx, ny, nz).normalize();
    sampleRibbonColor(v, n, spec.aoPoints, col);
    colors.push(col.r, col.g, col.b);
  };

  // Sweep body rings
  for (let i = 0; i <= uCount; i++) {
    const u = i / uCount;
    curve.getPointAt(u, pt);
    curve.getTangentAt(u, tg);

    // 2D in-plane perpendicular normal so ribbon faces always point cleanly along ±Z
    const lenXY = Math.hypot(tg.x, tg.y);
    if (lenXY > 1e-5) {
      nXY.set(-tg.y / lenXY, tg.x / lenXY, 0);
    } else {
      nXY.set(1, 0, 0);
    }

    for (let j = 0; j < pCount; j++) {
      const pr = profile[j];
      const px = pt.x + nXY.x * pr.u;
      const py = pt.y + nXY.y * pr.u;
      const pz = pt.z + pr.v;

      // Blend normal across side wall / chamfer / front-back face
      const nx = nXY.x * pr.nu;
      const ny = nXY.y * pr.nu;
      const nz = pr.nv;

      pushVertex(px, py, pz, nx, ny, nz);
    }
  }

  for (let i = 0; i < uCount; i++) {
    for (let j = 0; j < pCount - 1; j++) {
      const a = i * pCount + j;
      const b = (i + 1) * pCount + j;
      const c = (i + 1) * pCount + (j + 1);
      const d = i * pCount + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Helper to append a precision-matched rounded stadium cap (flat front/back +
  // beveled curved outer rim) using ExtrudeGeometry for spotless crisp topology.
  const appendStadiumEndCap = (tCurve: number, dirSign: 1 | -1) => {
    const endPt = curve.getPointAt(tCurve);
    const endTg = curve.getTangentAt(tCurve);
    const t2Len = Math.hypot(endTg.x, endTg.y) || 1;
    const tx = (endTg.x / t2Len) * dirSign;
    const ty = (endTg.y / t2Len) * dirSign;
    const nx = -ty;
    const ny = tx;

    const r = Math.min(spec.bevelRadius, spec.halfWidth * 0.45, spec.halfDepth * 0.45);
    const hw = spec.halfWidth;
    const hd = spec.halfDepth;

    // Cross-section along radial distance `rad` (0..hw) and Z (`-hd..+hd`)
    const radProfile: { rad: number; z: number; nr: number; nz: number }[] = [];
    // Front flat disc
    radProfile.push({ rad: 0, z: hd, nr: 0, nz: 1 });
    radProfile.push({ rad: hw - r, z: hd, nr: 0, nz: 1 });
    // Front bevel arc
    for (let k = 0; k <= 4; k++) {
      const a = Math.PI * 0.5 * (1 - k / 4);
      radProfile.push({
        rad: hw - r + Math.cos(a) * r,
        z: hd - r + Math.sin(a) * r,
        nr: Math.cos(a),
        nz: Math.sin(a),
      });
    }
    // Outer vertical rim
    radProfile.push({ rad: hw, z: hd - r, nr: 1, nz: 0 });
    radProfile.push({ rad: hw, z: -hd + r, nr: 1, nz: 0 });
    // Back bevel arc
    for (let k = 0; k <= 4; k++) {
      const a = -Math.PI * 0.5 * (k / 4);
      radProfile.push({
        rad: hw - r + Math.cos(a) * r,
        z: -hd + r + Math.sin(a) * r,
        nr: Math.cos(a),
        nz: Math.sin(a),
      });
    }
    // Back flat disc
    radProfile.push({ rad: hw - r, z: -hd, nr: 0, nz: -1 });
    radProfile.push({ rad: 0, z: -hd, nr: 0, nz: -1 });

    const baseVertex = positions.length / 3;
    const rpLen = radProfile.length;

    for (let s = 0; s <= capArcSegs; s++) {
      const angle = -Math.PI * 0.5 + (Math.PI * s) / capArcSegs;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const rx = tx * ca + nx * sa;
      const ry = ty * ca + ny * sa;

      for (let m = 0; m < rpLen; m++) {
        const rp = radProfile[m];
        pushVertex(
          endPt.x + rx * rp.rad,
          endPt.y + ry * rp.rad,
          endPt.z + rp.z,
          rx * rp.nr,
          ry * rp.nr,
          rp.nz
        );
      }
    }

    for (let s = 0; s < capArcSegs; s++) {
      for (let m = 0; m < rpLen - 1; m++) {
        const a = baseVertex + s * rpLen + m;
        const b = baseVertex + (s + 1) * rpLen + m;
        const c = baseVertex + (s + 1) * rpLen + (m + 1);
        const d = baseVertex + s * rpLen + (m + 1);
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }
  };

  if (spec.capStart) appendStadiumEndCap(0, -1);
  if (spec.capEnd) appendStadiumEndCap(1, 1);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  return geo;
}

/**
 * Builds Rengiv's signature 3D R-G continuous infinity ribbon logo as a bold,
 * solid, beveled architectural ribbon with deep ruby side walls, crisp crimson
 * front faces (#D61C38), generous open spacing, and rounded stadium end caps.
 */
export function buildRgRibbonLogo(
  segmentMultiplier: number,
  isSoftwareGl: boolean
): RgRibbonBundle {
  const group = new THREE.Group();
  group.name = "rengiv-rg-infinity-ribbon";

  const scaleSeg = (n: number) => Math.max(28, Math.round(n * segmentMultiplier));

  // Sophisticated satin-lacquered automotive crimson finish (NO balloon gloss)
  const ribbonMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#ffffff"),
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.14,
    clearcoat: 0.34,
    clearcoatRoughness: 0.24,
    reflectivity: 0.62,
    envMapIntensity: 0.38,
    side: THREE.DoubleSide,
  });

  // Architectural volume & bold proportions with clean open counter spaces
  const halfWidth = 0.138;
  const halfDepth = 0.265;
  const bevelRadius = 0.044;

  // Crossover AO shadows giving clear depth separation between front & rear strands
  const crossoverRearAo: AoPoint = {
    pos: new THREE.Vector3(-0.08, -0.06, -0.34),
    radius: 0.92,
    strength: 0.66,
  };
  const rBowlJoinAo: AoPoint = {
    pos: new THREE.Vector3(-0.78, 0.78, 0.06),
    radius: 0.42,
    strength: 0.34,
  };

  const strokes: RibbonStrokeSpec[] = [
    // 1. Primary continuous infinity strand:
    //    R bottom-left foot -> straight vertical stem -> generous top R arch ->
    //    passes CLEANLY IN FRONT (+0.28) across center crossover -> bottom-right
    //    valley -> rounded right G elbow -> G horizontal crossbar rounded cap
    {
      name: "rg-primary-front-ribbon",
      tubularSegments: scaleSeg(200),
      halfWidth,
      halfDepth,
      bevelRadius,
      capStart: true,
      capEnd: true,
      aoPoints: [rBowlJoinAo],
      points: [
        [-1.94, -1.26, 0.02],
        [-1.94, -0.45, 0.02],
        [-1.93, 0.42, 0.03],
        [-1.72, 1.06, 0.08],
        [-1.22, 1.32, 0.16],
        [-0.68, 0.98, 0.26],
        [-0.08, -0.06, 0.3],   // FRONT of center crossover
        [0.52, -1.04, 0.18],
        [1.1, -1.32, 0.04],
        [1.72, -1.04, -0.02],
        [1.98, -0.5, -0.02],
        [1.96, -0.26, 0.03],
        [1.82, -0.15, 0.07],
        [1.46, -0.14, 0.1],
        [0.94, -0.14, 0.12],   // G horizontal crossbar rounded cap
      ],
    },

    // 2. Secondary continuous infinity strand:
    //    R lower stem junction -> diagonal leg -> left bottom trough ->
    //    passes CLEANLY BEHIND (-0.32) center crossover -> wide top G arch ->
    //    upper-right G hook rounded end cap
    {
      name: "rg-secondary-rear-ribbon",
      tubularSegments: scaleSeg(184),
      halfWidth,
      halfDepth,
      bevelRadius,
      capStart: false,
      capEnd: true,
      aoPoints: [crossoverRearAo],
      points: [
        [-1.94, -0.2, 0.02],
        [-1.58, -0.88, -0.06],
        [-1.06, -1.32, -0.16],
        [-0.5, -0.96, -0.28],
        [-0.06, -0.06, -0.34], // REAR of center crossover (clear air gap!)
        [0.56, 0.98, -0.16],
        [1.18, 1.32, -0.02],
        [1.82, 1.02, 0.06],
        [1.94, 0.38, 0.08],    // G upper hook rounded cap
      ],
    },

    // 3. Inner R horizontal bar curving upward seamlessly inside the front arch
    //    (exact matching Z along the R stem eliminates any pinch or notch!)
    {
      name: "rg-r-bowl-inner-ribbon",
      tubularSegments: scaleSeg(104),
      halfWidth,
      halfDepth,
      bevelRadius,
      capStart: false,
      capEnd: false,
      aoPoints: [
        { pos: new THREE.Vector3(-0.76, 0.66, -0.02), radius: 0.48, strength: 0.42 },
      ],
      points: [
        [-1.94, -0.2, 0.02],
        [-1.52, -0.2, 0.02],
        [-1.04, -0.06, 0.02],
        [-0.72, 0.36, 0.04],
        [-0.84, 0.82, 0.18],
      ],
    },
  ];

  const geometries: THREE.BufferGeometry[] = [];

  for (const stroke of strokes) {
    const geo = buildBeveledRibbonGeometry(stroke);
    geometries.push(geo);

    const mesh = new THREE.Mesh(geo, ribbonMaterial);
    mesh.name = stroke.name;
    mesh.castShadow = !isSoftwareGl;
    mesh.receiveShadow = !isSoftwareGl;
    group.add(mesh);
  }

  return {
    group,
    dispose: () => {
      for (const geo of geometries) geo.dispose();
      ribbonMaterial.dispose();
    },
  };
}
