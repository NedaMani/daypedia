import type * as THREE from 'three'
import type { Season } from '#shared/utils/season'
import type { SeasonVisualConfig } from './seasonalConfig.ts'

/** Height of the visible world band (world units); width follows the aspect ratio. */
export const WORLD_HEIGHT = 3.4

export interface CanopyItem {
  position: THREE.Vector3
  rotation: THREE.Euler
  scale: THREE.Vector3
  phase: number
  speed: number
}

export interface FallingItem {
  x: number
  y: number
  z: number
  speed: number
  scale: number
  phase: number
  rotationSpeed: number
  swaySpeed: number
}

export interface ParticleItem {
  x: number
  y: number
  z: number
  speed: number
  phase: number
}

export interface SeasonGroup {
  season: Season
  config: SeasonVisualConfig
  root: THREE.Group
  /** Materials with their resting (full) opacity, for crossfades. */
  fadeMaterials: { material: THREE.Material; baseOpacity: number }[]
  canopy: THREE.InstancedMesh
  canopyItems: CanopyItem[]
  falling: THREE.InstancedMesh | null
  fallingItems: FallingItem[]
  particles: THREE.Points | null
  particleItems: ParticleItem[]
  particlePositions: Float32Array | null
}

/** Shared, scene-owned resources injected into the group builder. */
export interface SeasonalBuildContext {
  leafGeometry: THREE.BufferGeometry
  blossomGeometry: THREE.BufferGeometry
  pineGeometry: THREE.BufferGeometry
  radialTexture: THREE.Texture
  worldWidth: number
  densityFactor: number
  leafScaleFactor: number
  particleScaleFactor: number
  verticalScaleFactor: number
}
