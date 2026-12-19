import * as THREE from 'three'
import type { Season } from '#shared/utils/season'
import { buildSeasonGroup } from './seasonalGroup.ts'
import { WORLD_HEIGHT, type SeasonGroup } from './seasonalTypes.ts'

export interface SeasonalSceneHandle {
  /** Switch the visible season (crossfade; instant for reduced motion). */
  setSeason: (season: Season) => void
  /** Resize the renderer; rebuilds the layout when the world width changes. */
  resize: (width: number, height: number) => void
  /** Pause/resume rendering (viewport visibility). */
  setVisible: (visible: boolean) => void
  /** Render a single frame (reduced-motion mode). */
  renderOnce: () => void
  /** Dispose every GPU resource and stop the loop. */
  dispose: () => void
}

const CAMERA_FOV = 38
const TRANSITION_MS = 750
const MAX_DELTA_SECONDS = 0.05
const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter']

/** Pointed-oval leaf, pivot at the stem, tip along +Y, gently curled in Z. */
function createLeafGeometry(): THREE.ShapeGeometry {
  const length = 0.52
  const halfWidth = 0.13
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(halfWidth, length * 0.25, halfWidth, length * 0.7, 0, length)
  shape.bezierCurveTo(-halfWidth, length * 0.7, -halfWidth, length * 0.25, 0, 0)
  const geometry = new THREE.ShapeGeometry(shape, 6)
  const positions = geometry.attributes.position
  if (positions) {
    for (let i = 0; i < positions.count; i++) {
      positions.setZ(i, Math.sin((positions.getY(i) / length) * Math.PI) * 0.05)
    }
    positions.needsUpdate = true
    geometry.computeVertexNormals()
  }
  return geometry
}

/** Soft radial sprite texture, generated procedurally (no image assets). */
function createRadialTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.4, 'rgba(255,255,255,0.5)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  return new THREE.CanvasTexture(canvas)
}

class SeasonalScene implements SeasonalSceneHandle {
  private readonly reducedMotion: boolean
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera: THREE.PerspectiveCamera
  private readonly leafGeometry = createLeafGeometry()
  private readonly blossomGeometry = new THREE.IcosahedronGeometry(0.075, 0)
  private readonly pineGeometry = new THREE.ConeGeometry(0.09, 0.3, 6)
  private readonly radialTexture = createRadialTexture()
  private readonly dummy = new THREE.Object3D()

  private groups = new Map<Season, SeasonGroup>()
  private currentSeason: Season | null = null
  private transition: { from: SeasonGroup; to: SeasonGroup; start: number } | null = null
  private worldWidth = WORLD_HEIGHT
  private densityFactor = 1
  private leafScaleFactor = 1
  private particleScaleFactor = 1
  private readonly sceneScaleFactor: number
  private visible = true
  private running = false
  private disposed = false
  private rafId = 0
  private lastTime = 0
  private elapsed = 0

  constructor(mount: HTMLElement, reducedMotion: boolean, sceneScaleFactor = 1) {
    this.reducedMotion = reducedMotion
    this.sceneScaleFactor = sceneScaleFactor
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    })
    this.renderer.setClearColor(0x000000, 0)
    this.camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100)
    const distance = WORLD_HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2))
    this.camera.position.set(0, 0, distance)
    this.camera.lookAt(0, 0, 0)

    const ambient = new THREE.AmbientLight(0xffffff, 1.15)
    const key = new THREE.DirectionalLight(0xfff2d9, 1.4)
    key.position.set(3, 5, 4)
    this.scene.add(ambient, key)

    const canvas = this.renderer.domElement
    canvas.style.display = 'block'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.setAttribute('aria-hidden', 'true')
    mount.appendChild(canvas)

    document.addEventListener('visibilitychange', this.onVisibilityChange)
  }

  private onVisibilityChange = (): void => {
    if (document.hidden) this.stopLoop()
    else if (this.visible && !this.reducedMotion) this.startLoop()
  }

  private computeDensity(worldWidth: number): number {
    // Scale with the visible world width (ultrawide canvases are much wider
    // than tall); weaker devices get a reduced count.
    let factor = THREE.MathUtils.clamp(worldWidth / 16, 0.55, 2.6)
    if (navigator.hardwareConcurrency <= 4) factor *= 0.7
    return factor
  }

  private computeLeafScale(width: number, height: number): number {
    // The navbar canvas is far shorter than the original header band, so
    // leaves scale up relative to the world height (less on mobile).
    let scale = THREE.MathUtils.clamp(150 / Math.max(height, 1), 1, 1.7)
    if (width < 640) scale *= 0.68
    return scale * this.sceneScaleFactor
  }

  private pixelRatioFor(width: number): number {
    const cap = width < 768 ? 1.5 : 2
    return Math.min(window.devicePixelRatio || 1, cap)
  }

  resize(width: number, height: number): void {
    if (this.disposed || width <= 0 || height <= 0) return
    const aspect = width / height
    const nextWorldWidth = WORLD_HEIGHT * aspect
    const nextLeafScale = this.computeLeafScale(width, height)
    const nextParticleScale = THREE.MathUtils.clamp(90 / Math.max(height, 1), 0.3, 1)
    const layoutChanged =
      Math.abs(nextWorldWidth - this.worldWidth) > WORLD_HEIGHT * 0.15 ||
      Math.abs(nextLeafScale - this.leafScaleFactor) > 0.25 ||
      Math.abs(nextParticleScale - this.particleScaleFactor) > 0.25
    this.worldWidth = nextWorldWidth
    this.densityFactor = this.computeDensity(nextWorldWidth)
    this.leafScaleFactor = nextLeafScale
    this.particleScaleFactor = nextParticleScale
    this.renderer.setPixelRatio(this.pixelRatioFor(width))
    this.renderer.setSize(width, height, false)
    this.camera.aspect = aspect
    this.camera.updateProjectionMatrix()
    if (layoutChanged && this.currentSeason) {
      this.buildAllSeasons()
      this.applySeasonVisibility(this.currentSeason, 1)
      this.transition = null
    }
    if (this.reducedMotion) this.renderOnce()
  }

  setSeason(season: Season): void {
    if (this.disposed) return
    if (this.groups.size === 0) this.buildAllSeasons()
    const target = this.groups.get(season)
    if (!target) return
    if (this.currentSeason === season) return
    const previous = this.currentSeason ? this.groups.get(this.currentSeason) : undefined
    this.currentSeason = season
    if (this.reducedMotion || !previous) {
      this.transition = null
      this.applySeasonVisibility(season, 1)
      if (this.reducedMotion) this.renderOnce()
      else this.startLoop()
      return
    }
    target.root.visible = true
    this.transition = { from: previous, to: target, start: performance.now() }
    this.startLoop()
  }

  setVisible(visible: boolean): void {
    this.visible = visible
    if (this.disposed || this.reducedMotion) return
    if (visible) this.startLoop()
    else this.stopLoop()
  }

  private applySeasonVisibility(season: Season, opacityScale: number): void {
    for (const group of this.groups.values()) {
      const isTarget = group.season === season
      group.root.visible = isTarget
      for (const { material, baseOpacity } of group.fadeMaterials) {
        material.opacity = isTarget ? baseOpacity * opacityScale : 0
      }
    }
  }

  private buildAllSeasons(): void {
    for (const group of this.groups.values()) this.disposeGroup(group)
    this.groups.clear()
    for (const season of SEASONS) {
      const group = buildSeasonGroup(season, {
        leafGeometry: this.leafGeometry,
        blossomGeometry: this.blossomGeometry,
        pineGeometry: this.pineGeometry,
        radialTexture: this.radialTexture,
        worldWidth: this.worldWidth,
        densityFactor: this.densityFactor,
        leafScaleFactor: this.leafScaleFactor,
        particleScaleFactor: this.particleScaleFactor,
        verticalScaleFactor: THREE.MathUtils.clamp(this.worldWidth / 9, 0.35, 1),
      })
      group.root.visible = false
      this.groups.set(season, group)
      this.scene.add(group.root)
    }
  }

  private poseCanopy(group: SeasonGroup, time: number): void {
    const sway = group.config.sway
    group.canopyItems.forEach((item, i) => {
      this.dummy.position.copy(item.position)
      this.dummy.rotation.set(
        item.rotation.x + Math.sin(time * item.speed + item.phase) * 0.07 * sway,
        item.rotation.y,
        item.rotation.z + Math.sin(time * item.speed * 0.8 + item.phase * 1.3) * 0.13 * sway,
      )
      this.dummy.scale.copy(item.scale)
      this.dummy.updateMatrix()
      group.canopy.setMatrixAt(i, this.dummy.matrix)
    })
    group.canopy.instanceMatrix.needsUpdate = true
  }

  private updateFalling(group: SeasonGroup, delta: number, time: number): void {
    const falling = group.falling
    if (!falling) return
    const { config } = group
    const top = WORLD_HEIGHT / 2
    group.fallingItems.forEach((item, i) => {
      item.y -= item.speed * config.fallingSpeed * delta * 1.6
      item.x += Math.sin(time * item.swaySpeed + item.phase) * 0.25 * config.sway * delta
      if (item.y < -top - 0.35) {
        item.y = top + 0.3 + Math.random() * 0.3
        item.x = (Math.random() - 0.5) * this.worldWidth
      }
      this.dummy.position.set(item.x, item.y, item.z)
      this.dummy.rotation.set(
        time * item.rotationSpeed + item.phase,
        item.phase,
        Math.sin(time * item.swaySpeed + item.phase) * 0.8,
      )
      this.dummy.scale.setScalar(item.scale)
      this.dummy.updateMatrix()
      falling.setMatrixAt(i, this.dummy.matrix)
    })
    falling.instanceMatrix.needsUpdate = true
  }

  private updateParticles(group: SeasonGroup, delta: number, time: number): void {
    const { particles, particlePositions, config } = group
    if (!particles || !particlePositions) return
    const top = WORLD_HEIGHT / 2
    group.particleItems.forEach((item, i) => {
      item.y -= item.speed * config.particleSpeed * delta * 1.6
      item.x += Math.sin(time * 0.7 + item.phase) * 0.12 * config.sway * delta
      if (item.y < -top - 0.2) {
        item.y = top + 0.25
        item.x = (Math.random() - 0.5) * this.worldWidth
      }
      particlePositions[i * 3] = item.x
      particlePositions[i * 3 + 1] = item.y
      particlePositions[i * 3 + 2] = item.z
    })
    const attribute = particles.geometry.attributes.position
    if (attribute) attribute.needsUpdate = true
  }

  private updateGroup(group: SeasonGroup, delta: number, time: number): void {
    this.poseCanopy(group, time)
    this.updateFalling(group, delta, time)
    this.updateParticles(group, delta, time)
  }

  private tick = (nowMs: number): void => {
    if (this.disposed || !this.running) return
    const delta =
      this.lastTime === 0 ? 0 : Math.min((nowMs - this.lastTime) / 1000, MAX_DELTA_SECONDS)
    this.lastTime = nowMs
    this.elapsed += delta
    this.updateTransition(nowMs)
    for (const group of this.groups.values()) {
      if (group.root.visible) this.updateGroup(group, delta, this.elapsed)
    }
    this.renderer.render(this.scene, this.camera)
    this.rafId = requestAnimationFrame(this.tick)
  }

  private updateTransition(nowMs: number): void {
    if (!this.transition) return
    const progress = THREE.MathUtils.clamp((nowMs - this.transition.start) / TRANSITION_MS, 0, 1)
    const eased = progress * progress * (3 - 2 * progress)
    const { from, to } = this.transition
    for (const { material, baseOpacity } of from.fadeMaterials) {
      material.opacity = baseOpacity * (1 - eased)
    }
    for (const { material, baseOpacity } of to.fadeMaterials) {
      material.opacity = baseOpacity * eased
    }
    if (progress >= 1) {
      from.root.visible = false
      this.transition = null
    }
  }

  private startLoop(): void {
    if (this.running || this.disposed || this.reducedMotion || !this.visible) return
    if (document.hidden) return
    this.running = true
    this.lastTime = 0
    this.rafId = requestAnimationFrame(this.tick)
  }

  private stopLoop(): void {
    this.running = false
    cancelAnimationFrame(this.rafId)
  }

  renderOnce(): void {
    if (this.disposed || !this.currentSeason) return
    const group = this.groups.get(this.currentSeason)
    if (group) this.updateGroup(group, 0, 1.4)
    this.renderer.render(this.scene, this.camera)
  }

  private disposeGroup(group: SeasonGroup): void {
    this.scene.remove(group.root)
    for (const { material } of group.fadeMaterials) material.dispose()
    group.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh) && !(object instanceof THREE.Points)) return
      const { geometry } = object
      // Shared leaf/cluster geometries are owned by the scene, not the group.
      if (
        geometry !== this.leafGeometry &&
        geometry !== this.blossomGeometry &&
        geometry !== this.pineGeometry
      ) {
        geometry.dispose()
      }
    })
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.stopLoop()
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    for (const group of this.groups.values()) this.disposeGroup(group)
    this.groups.clear()
    this.leafGeometry.dispose()
    this.blossomGeometry.dispose()
    this.pineGeometry.dispose()
    this.radialTexture.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}

/**
 * Create the seasonal Three.js scene inside `mount`.
 * Returns `null` when WebGL is unavailable so the caller can keep the
 * graceful CSS-gradient fallback. Client-only: never call during SSR.
 */
export function createSeasonalScene(
  mount: HTMLElement,
  options: { reducedMotion: boolean; scaleFactor?: number },
): SeasonalSceneHandle | null {
  try {
    return new SeasonalScene(mount, options.reducedMotion, options.scaleFactor ?? 1)
  } catch {
    return null
  }
}
