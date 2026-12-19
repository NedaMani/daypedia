import * as THREE from 'three'
import type { Season } from '#shared/utils/season'
import { SEASON_CONFIG, type SeasonVisualConfig } from './seasonalConfig.ts'
import {
  WORLD_HEIGHT,
  type CanopyItem,
  type FallingItem,
  type ParticleItem,
  type SeasonGroup,
  type SeasonalBuildContext,
} from './seasonalTypes.ts'

type Rng = () => number
type FadeMaterials = SeasonGroup['fadeMaterials']

interface BuilderArgs {
  ctx: SeasonalBuildContext
  config: SeasonVisualConfig
  rng: Rng
  fadeMaterials: FadeMaterials
  root: THREE.Group
  dummy: THREE.Object3D
  color: THREE.Color
  curves?: THREE.CatmullRomCurve3[]
}

function branchPointOf(curves: THREE.CatmullRomCurve3[], rng: Rng): THREE.Vector3 {
  const curve = curves[Math.floor(rng() * curves.length)] ?? curves[0]
  return curve ? curve.getPoint(rng()) : new THREE.Vector3()
}

function mulberry32(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function seedForSeason(season: Season): number {
  let hash = 2166136261
  for (const ch of season) {
    hash ^= ch.codePointAt(0) ?? 0
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function pickColor(rng: Rng, colors: readonly number[], target: THREE.Color): THREE.Color {
  const hex = colors[Math.floor(rng() * colors.length)] ?? 0xffffff
  target.setHex(hex)
  target.offsetHSL(0, 0, (rng() - 0.5) * 0.05)
  return target
}

function register<T extends THREE.Material>(
  fadeMaterials: FadeMaterials,
  material: T,
  baseOpacity: number,
): T {
  fadeMaterials.push({ material, baseOpacity })
  return material
}

function addGlow(args: BuilderArgs): void {
  const { ctx, config, fadeMaterials, root } = args
  if (config.glowColor === 0) return
  const material = register(
    fadeMaterials,
    new THREE.SpriteMaterial({
      map: ctx.radialTexture,
      color: config.glowColor,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
    0.5,
  )
  const glow = new THREE.Sprite(material)
  glow.position.set(ctx.worldWidth * 0.26, WORLD_HEIGHT / 2 - 0.35, -1.4)
  glow.scale.set(7, 3.4, 1)
  root.add(glow)
}

function addBranches(args: BuilderArgs): THREE.CatmullRomCurve3[] {
  const { ctx, config, rng, fadeMaterials, root } = args
  const material = register(
    fadeMaterials,
    new THREE.MeshStandardMaterial({
      color: config.branchColor,
      roughness: 0.95,
      transparent: true,
    }),
    1,
  )
  const curves: THREE.CatmullRomCurve3[] = []
  const top = WORLD_HEIGHT / 2
  const worldWidth = ctx.worldWidth

  const addTube = (curve: THREE.CatmullRomCurve3, radius: number): void => {
    curves.push(curve)
    root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, radius, 5, false), material))
  }

  // Short hanging swags across the top edge (varied depth, so they never
  // read as parallel lines), plus descending twigs at both corners.
  const swagCount = Math.max(3, Math.round(worldWidth / 4.2))
  const segmentWidth = (worldWidth + 1.2) / swagCount
  for (let i = 0; i < swagCount; i++) {
    const x0 = -worldWidth / 2 - 0.6 + i * segmentWidth
    const y0 = top + 0.18 - rng() * 0.25
    const droop = (0.45 + rng() * 0.85) * ctx.verticalScaleFactor
    const zBase = -0.1 - rng() * 0.9
    const points: THREE.Vector3[] = []
    for (let sIdx = 0; sIdx <= 5; sIdx++) {
      const t = sIdx / 5
      points.push(
        new THREE.Vector3(
          x0 + t * segmentWidth * 1.12,
          y0 - Math.sin(t * Math.PI) * droop + (rng() - 0.5) * 0.05,
          zBase + Math.sin(t * Math.PI) * 0.18,
        ),
      )
    }
    addTube(
      new THREE.CatmullRomCurve3(points),
      (0.018 + rng() * 0.014) * (0.55 + 0.45 * ctx.verticalScaleFactor),
    )
  }

  for (const side of [-1, 1] as const) {
    const corner = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (worldWidth / 2 + 0.4), top + 0.25, -0.25),
      new THREE.Vector3(
        side * (worldWidth / 2 - 0.5 * ctx.verticalScaleFactor),
        top - 0.4 * ctx.verticalScaleFactor,
        -0.1,
      ),
      new THREE.Vector3(
        side * (worldWidth / 2 - 0.9 * ctx.verticalScaleFactor),
        top - 0.95 * ctx.verticalScaleFactor,
        0,
      ),
      new THREE.Vector3(
        side * (worldWidth / 2 - 1.15 * ctx.verticalScaleFactor),
        top - 1.55 * ctx.verticalScaleFactor,
        0,
      ),
    ])
    addTube(corner, 0.028)
  }
  return curves
}

function addCanopy(args: BuilderArgs & { curves: THREE.CatmullRomCurve3[] }): {
  canopy: THREE.InstancedMesh
  items: CanopyItem[]
} {
  const { ctx, config, rng, curves, fadeMaterials, root, dummy, color } = args
  const total = Math.round(config.canopyCount * ctx.densityFactor)
  const material = register(
    fadeMaterials,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      side: THREE.DoubleSide,
      transparent: true,
    }),
    1,
  )
  const canopy = new THREE.InstancedMesh(ctx.leafGeometry, material, total)
  const items: CanopyItem[] = []
  for (let i = 0; i < total; i++) {
    const anchor = branchPointOf(curves, rng)
    // Bias toward the sides so the centre-top stays light and airy.
    const sideBias = rng() < 0.35 ? (rng() < 0.5 ? -1 : 1) * (0.55 + rng() * 0.45) : 0
    const x = THREE.MathUtils.clamp(
      anchor.x * (1 - Math.abs(sideBias) * 0.25) +
        sideBias * ctx.worldWidth * 0.28 +
        (rng() - 0.5) * 0.5,
      -ctx.worldWidth / 2,
      ctx.worldWidth / 2,
    )
    // Vertical spread: most leaves cluster near their branch, with a long
    // tail hanging much deeper — deepest toward the sides, shallower in
    // the centre so leaves stay off the navigation text.
    const sideFactor = THREE.MathUtils.clamp(Math.abs(x) / (ctx.worldWidth * 0.22), 0, 1)
    const hangDepth = 0.4 + 0.6 * sideFactor
    const item: CanopyItem = {
      position: new THREE.Vector3(
        x,
        anchor.y - rng() * rng() * 1.25 * hangDepth * ctx.verticalScaleFactor,
        anchor.z + (rng() - 0.5) * 1.1,
      ),
      rotation: new THREE.Euler(
        (rng() - 0.5) * 1.1,
        (rng() - 0.5) * 1.1,
        Math.PI + (rng() - 0.5) * 2.1,
      ),
      scale: new THREE.Vector3(),
      phase: rng() * Math.PI * 2,
      speed: 0.6 + rng() * 0.9,
    }
    const scale = config.canopyScale * (0.72 + rng() * 1.15) * 1.25 * ctx.leafScaleFactor
    item.scale.set(scale, scale * (0.9 + rng() * 0.35), scale)
    items.push(item)
    monoPose(dummy, item)
    canopy.setMatrixAt(i, dummy.matrix)
    canopy.setColorAt(i, pickColor(rng, config.canopyColors, color))
  }
  if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true
  canopy.instanceMatrix.needsUpdate = true
  root.add(canopy)
  return { canopy, items }
}

function monoPose(dummy: THREE.Object3D, item: CanopyItem): void {
  dummy.position.copy(item.position)
  dummy.rotation.copy(item.rotation)
  dummy.scale.copy(item.scale)
  dummy.updateMatrix()
}

function addClusters(args: BuilderArgs & { curves: THREE.CatmullRomCurve3[] }): void {
  const { ctx, config, rng, curves, fadeMaterials, root, dummy, color } = args
  if (config.clusterKind === 'none' || config.clusterCount === 0) return
  const total = Math.round(config.clusterCount * ctx.densityFactor)
  const geometry = config.clusterKind === 'blossom' ? ctx.blossomGeometry : ctx.pineGeometry
  const material = register(
    fadeMaterials,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.7,
      flatShading: true,
      transparent: true,
    }),
    1,
  )
  const clusters = new THREE.InstancedMesh(geometry, material, total)
  for (let i = 0; i < total; i++) {
    const anchor = branchPointOf(curves, rng)
    const scale = (0.6 + rng() * 0.9) * ctx.leafScaleFactor
    dummy.position.set(
      anchor.x + (rng() - 0.5) * 0.6,
      anchor.y - 0.1 - rng() * rng() * 0.9 * ctx.verticalScaleFactor,
      anchor.z + 0.12 + rng() * 0.3,
    )
    dummy.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI)
    dummy.scale.set(scale, scale, scale * 0.7)
    dummy.updateMatrix()
    clusters.setMatrixAt(i, dummy.matrix)
    clusters.setColorAt(i, pickColor(rng, config.clusterColors, color))
  }
  if (clusters.instanceColor) clusters.instanceColor.needsUpdate = true
  clusters.instanceMatrix.needsUpdate = true
  root.add(clusters)
}

function addFalling(args: BuilderArgs): { mesh: THREE.InstancedMesh | null; items: FallingItem[] } {
  const { ctx, config, rng, fadeMaterials, root, color } = args
  if (config.fallingCount === 0) return { mesh: null, items: [] }
  const total = Math.round(config.fallingCount * ctx.densityFactor)
  const material = register(
    fadeMaterials,
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
    }),
    1,
  )
  const mesh = new THREE.InstancedMesh(ctx.leafGeometry, material, total)
  const items: FallingItem[] = []
  for (let i = 0; i < total; i++) {
    items.push({
      x: (rng() - 0.5) * ctx.worldWidth,
      y: (rng() - 0.5) * (WORLD_HEIGHT + 0.6),
      z: (rng() - 0.5) * 1.2,
      speed: 0.5 + rng() * 0.8,
      scale: (0.75 + rng() * 0.7) * ctx.leafScaleFactor,
      phase: rng() * Math.PI * 2,
      rotationSpeed: 0.6 + rng() * 1.6,
      swaySpeed: 0.8 + rng() * 1.4,
    })
    mesh.setColorAt(i, pickColor(rng, config.fallingColors, color))
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  root.add(mesh)
  return { mesh, items }
}

function addParticles(args: BuilderArgs): {
  points: THREE.Points | null
  items: ParticleItem[]
  positions: Float32Array | null
} {
  const { ctx, config, rng, fadeMaterials, root } = args
  if (config.particleCount === 0) return { points: null, items: [], positions: null }
  const total = Math.round(config.particleCount * ctx.densityFactor)
  const positions = new Float32Array(total * 3)
  const items: ParticleItem[] = []
  for (let i = 0; i < total; i++) {
    const item: ParticleItem = {
      x: (rng() - 0.5) * ctx.worldWidth,
      y: (rng() - 0.5) * (WORLD_HEIGHT + 0.4),
      z: (rng() - 0.5) * 1.6,
      speed: 0.6 + rng() * 0.8,
      phase: rng() * Math.PI * 2,
    }
    items.push(item)
    positions[i * 3] = item.x
    positions[i * 3 + 1] = item.y
    positions[i * 3 + 2] = item.z
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const material = register(
    fadeMaterials,
    new THREE.PointsMaterial({
      color: config.particleColor,
      size: config.particleSize * ctx.particleScaleFactor,
      map: ctx.radialTexture,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      sizeAttenuation: true,
    }),
    0.95,
  )
  const points = new THREE.Points(geometry, material)
  root.add(points)
  return { points, items, positions }
}

/** Build one complete seasonal scene group (deterministic per season). */
export function buildSeasonGroup(season: Season, ctx: SeasonalBuildContext): SeasonGroup {
  const config = SEASON_CONFIG[season]
  const rng = mulberry32(seedForSeason(season))
  const root = new THREE.Group()
  const fadeMaterials: FadeMaterials = []
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()

  const args: BuilderArgs = { ctx, config, rng, fadeMaterials, root, dummy, color }
  addGlow(args)
  const curves = addBranches(args)
  const canopy = addCanopy({ ...args, curves })
  addClusters({ ...args, curves })
  const falling = addFalling(args)
  const particles = addParticles(args)

  return {
    season,
    config,
    root,
    fadeMaterials,
    canopy: canopy.canopy,
    canopyItems: canopy.items,
    falling: falling.mesh,
    fallingItems: falling.items,
    particles: particles.points,
    particleItems: particles.items,
    particlePositions: particles.positions,
  }
}
