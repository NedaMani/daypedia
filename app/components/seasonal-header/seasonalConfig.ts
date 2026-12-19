import type { Season } from '#shared/utils/season'

/**
 * Visual configuration for each seasonal scene.
 *
 * Colors are sRGB hex numbers for Three.js materials and CSS gradient
 * strings for the (transparent-canvas) backdrop behind the scene.
 * Densities are counts at full quality on desktop; the scene scales them
 * down for narrow / weaker devices.
 */
export interface SeasonVisualConfig {
  /** Canopy leaf colors (instanced, picked at random). */
  canopyColors: readonly number[]
  canopyCount: number
  /** Average canopy leaf scale relative to the leaf geometry. */
  canopyScale: number
  /** Falling leaves / petals. */
  fallingColors: readonly number[]
  fallingCount: number
  fallingSpeed: number
  /** Blossoms / pine-cone clusters attached to branches (0 = none). */
  clusterColors: readonly number[]
  clusterCount: number
  clusterKind: 'blossom' | 'pine' | 'none'
  /** Branch color. */
  branchColor: number
  /** Atmospheric particles (snow or pollen); 0 = none. */
  particleCount: number
  particleColor: number
  particleSize: number
  particleSpeed: number
  /** Soft glow sprite color (procedural radial texture), 0 = none. */
  glowColor: number
  /** CSS backdrop gradient painted behind the transparent canvas. */
  backdrop: string
  /** Sway amplitude multiplier for canopy + falling motion. */
  sway: number
}

export const SEASON_CONFIG: Record<Season, SeasonVisualConfig> = {
  spring: {
    canopyColors: [0x7ac74f, 0xa8d86e, 0x4caf7d, 0x8fce62, 0x5dbb63],
    canopyCount: 150,
    canopyScale: 0.9,
    fallingColors: [0xf9c5d5, 0xfde2e9, 0xf7a8c4, 0xffffff],
    fallingCount: 42,
    fallingSpeed: 0.35,
    clusterColors: [0xf48fb1, 0xfbcfe8, 0xffffff, 0xf472b6],
    clusterCount: 90,
    clusterKind: 'blossom',
    branchColor: 0x6d4c41,
    particleCount: 0,
    particleColor: 0xffffff,
    particleSize: 0.05,
    particleSpeed: 0,
    glowColor: 0xfff3c4,
    backdrop: 'linear-gradient(180deg, #eef7e9 0%, #f7fbf0 55%, rgba(245,247,250,0) 100%)',
    sway: 0.7,
  },
  summer: {
    canopyColors: [0x2e7d32, 0x43a047, 0x66bb6a, 0x1b5e20, 0x558b2f],
    canopyCount: 190,
    canopyScale: 1.15,
    fallingColors: [0x43a047, 0x66bb6a, 0x9ccc65],
    fallingCount: 16,
    fallingSpeed: 0.22,
    clusterColors: [],
    clusterCount: 0,
    clusterKind: 'none',
    branchColor: 0x5d4037,
    particleCount: 170,
    particleColor: 0xffd54f,
    particleSize: 0.2,
    particleSpeed: 0.12,
    glowColor: 0xffd54f,
    backdrop: 'linear-gradient(180deg, #fdf6df 0%, #f3f8e8 55%, rgba(245,247,250,0) 100%)',
    sway: 0.5,
  },
  autumn: {
    canopyColors: [0xe65100, 0xfb8c00, 0xd84315, 0xf9a825, 0xbf360c, 0x8d6e00],
    canopyCount: 130,
    canopyScale: 1.0,
    fallingColors: [0xe65100, 0xfb8c00, 0xf9a825, 0xd84315, 0xffb300, 0xef6c00],
    fallingCount: 55,
    fallingSpeed: 0.5,
    clusterColors: [],
    clusterCount: 0,
    clusterKind: 'none',
    branchColor: 0x4e2e20,
    particleCount: 0,
    particleColor: 0xffffff,
    particleSize: 0.05,
    particleSpeed: 0,
    glowColor: 0xffe0b2,
    backdrop: 'linear-gradient(180deg, #fdf1e3 0%, #fbf4e8 55%, rgba(245,247,250,0) 100%)',
    sway: 1.0,
  },
  winter: {
    canopyColors: [0x1b4d3e, 0x14532d, 0x166534, 0x0f3d2e],
    canopyCount: 95,
    canopyScale: 0.92,
    fallingColors: [0xffffff, 0xf1f5f9],
    fallingCount: 0,
    fallingSpeed: 0,
    clusterColors: [0x5b4636, 0x6d5540, 0x4a3a2c],
    clusterCount: 36,
    clusterKind: 'pine',
    branchColor: 0x3f3f46,
    particleCount: 360,
    particleColor: 0xffffff,
    particleSize: 0.38,
    particleSpeed: 0.55,
    glowColor: 0xdbeafe,
    backdrop: 'linear-gradient(180deg, #ccd9ea 0%, #e2ebf6 55%, rgba(245,247,250,0) 100%)',
    sway: 0.25,
  },
}
