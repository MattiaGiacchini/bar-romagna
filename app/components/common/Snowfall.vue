<script setup lang="ts">
/**
 * Lightweight snowfall overlay.
 * - Single <canvas>, no per-flake DOM nodes
 * - Flake count scales with viewport area (capped)
 * - DPR capped at 1.5 to keep fill-rate low on retina/mobile
 * - Pauses when the tab is hidden; disabled with prefers-reduced-motion
 * - Flakes pile up at the bottom of the viewport (column heightmap, 1 path per frame)
 */
const props = withDefaults(defineProps<{ density?: number, minFlakes?: number, maxFlakes?: number, accumulate?: boolean, maxPile?: number }>(), {
  density: 0.00008, // flakes per CSS px²
  minFlakes: 70,    // floor so small (mobile) screens still get plenty of snow
  maxFlakes: 180,
  accumulate: true,
  maxPile: 36,      // max snow height at the bottom, in CSS px
})

const COL_W = 6       // heightmap column width (px)
const MELT = 0.04     // px/s, keeps the pile gently alive

const canvas = ref<HTMLCanvasElement | null>(null)

// Only render during the snow season (decided server-side, see useSnowSeason)
const active = useSnowSeason()

interface Flake { x: number, y: number, r: number, vy: number, vx: number, phase: number }

let ctx: CanvasRenderingContext2D | null = null
let flakes: Flake[] = []
let width = 0
let height = 0
let rafId = 0
let lastTs = 0
let running = false
let resizeTimer: ReturnType<typeof setTimeout> | undefined
let pile = new Float32Array(0) // snow height per column
let pileCap = 0
let capProfile = new Float32Array(0) // per-column max height → wavy drifts when full
let pileGradient: CanvasGradient | null = null
let sprite: HTMLCanvasElement | null = null

// Sprite is SPRITE_SCALE × radius wide: the core takes the middle, the rest is the halo
const SPRITE_SCALE = 5
const SPRITE_PX = 64

// Render one flake (white core + very soft neutral grey shadow) once, so it reads on
// white backgrounds without per-frame shadowBlur cost.
const buildSprite = () => {
  const c = document.createElement('canvas')
  c.width = c.height = SPRITE_PX
  const g = c.getContext('2d')
  if (!g) return null
  const mid = SPRITE_PX / 2
  const coreR = SPRITE_PX / SPRITE_SCALE // = flake radius in sprite space

  const halo = g.createRadialGradient(mid, mid, coreR * 0.8, mid, mid, mid)
  halo.addColorStop(0, 'rgba(0, 0, 0, 0.28)')
  halo.addColorStop(0.45, 'rgba(0, 0, 0, 0.08)')
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
  g.fillStyle = halo
  g.fillRect(0, 0, SPRITE_PX, SPRITE_PX)

  g.fillStyle = '#ffffff'
  g.beginPath()
  g.arc(mid, mid, coreR, 0, Math.PI * 2)
  g.fill()
  return c
}

const rand = (min: number, max: number) => Math.random() * (max - min) + min

const makeFlake = (randomY: boolean): Flake => {
  const r = rand(1, 3.2)
  return {
    x: rand(0, width),
    y: randomY ? rand(0, height) : rand(-20, -5),
    r,
    vy: 20 + r * 14,          // px/s — bigger flakes fall faster
    vx: rand(-8, 8),
    phase: rand(0, Math.PI * 2),
  }
}

const resize = () => {
  if (!canvas.value || !ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  width = window.innerWidth
  height = window.innerHeight
  canvas.value.width = Math.round(width * dpr)
  canvas.value.height = Math.round(height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  // Rebuild heightmap, resampling what had already piled up
  const cols = Math.ceil(width / COL_W) + 1
  if (cols !== pile.length) {
    const old = pile
    pile = new Float32Array(cols)
    if (old.length) for (let i = 0; i < cols; i++) pile[i] = old[Math.floor(i * old.length / cols)] ?? 0
  }
  pileCap = Math.min(props.maxPile, height * 0.08)
  // Smooth random-ish dunes: sum of a few sines with random phases, 45%–100% of the cap
  capProfile = new Float32Array(cols)
  const ph = [rand(0, 6.28), rand(0, 6.28), rand(0, 6.28)]
  for (let i = 0; i < cols; i++) {
    const x = i * COL_W
    const n = Math.sin(x / 140 + ph[0]!) * 0.5 + Math.sin(x / 61 + ph[1]!) * 0.3 + Math.sin(x / 23 + ph[2]!) * 0.2
    capProfile[i] = pileCap * (0.725 + 0.275 * n)
  }
  pileGradient = ctx.createLinearGradient(0, height - pileCap, 0, height)
  pileGradient.addColorStop(0, '#ffffff')
  pileGradient.addColorStop(1, '#f1f1f1')

  const target = Math.min(props.maxFlakes, Math.max(props.minFlakes, Math.round(width * height * props.density)))
  if (flakes.length > target) flakes.length = target
  while (flakes.length < target) flakes.push(makeFlake(true))
}

const onResize = () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(resize, 150)
}

// Add snow around column c (small bell shape) without exceeding the cap
const deposit = (c: number, r: number) => {
  const amt = r * 2.2
  for (let k = -2; k <= 2; k++) {
    const i = c + k
    if (i < 0 || i >= pile.length) continue
    const w = k === 0 ? 1 : Math.abs(k) === 1 ? 0.6 : 0.25
    pile[i] = Math.min(capProfile[i] ?? pileCap, (pile[i] ?? 0) + amt * w)
  }
}

// One relaxation pass so the pile slumps into soft drifts, plus slow melt
const settlePile = (dt: number) => {
  for (let i = 0; i < pile.length - 1; i++) {
    const a = pile[i]!, b = pile[i + 1]!
    const d = a - b
    if (Math.abs(d) > 1.5) {
      const m = d * 0.25
      pile[i] = Math.min(capProfile[i]!, a - m)
      pile[i + 1] = Math.min(capProfile[i + 1]!, b + m)
    }
  }
  const melt = MELT * dt
  for (let i = 0; i < pile.length; i++) pile[i] = Math.max(0, pile[i]! - melt)
}

// Draw the pile as a single smooth path
const drawPile = () => {
  if (!ctx || !pile.length) return
  ctx.globalAlpha = 0.97
  ctx.fillStyle = pileGradient ?? '#fff'
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(0, height)
  ctx.lineTo(0, height - pile[0]!)
  for (let i = 1; i < pile.length; i++) {
    const x0 = (i - 1) * COL_W, x1 = i * COL_W
    const y0 = height - pile[i - 1]!, y1 = height - pile[i]!
    ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2)
  }
  ctx.lineTo(width, height - pile[pile.length - 1]!)
  ctx.lineTo(width, height)
  ctx.closePath()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.18)'
  ctx.shadowBlur = 8
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.stroke()
  ctx.globalAlpha = 1
}

const frame = (ts: number) => {
  if (!running || !ctx) return
  const dt = Math.min((ts - lastTs) / 1000, 0.05) // clamp after tab switches
  lastTs = ts

  ctx.clearRect(0, 0, width, height)

  // Update positions
  for (const f of flakes) {
    f.phase += dt
    f.y += f.vy * dt
    f.x += (f.vx + Math.sin(f.phase) * 12) * dt

    if (f.x < -10) f.x = width + 10
    else if (f.x > width + 10) f.x = -10

    if (props.accumulate) {
      const c = Math.min(pile.length - 1, Math.max(0, Math.round(f.x / COL_W)))
      if (f.y + f.r >= height - (pile[c] ?? 0)) {
        deposit(c, f.r)
        Object.assign(f, makeFlake(false))
      }
    }
    else if (f.y - f.r > height) Object.assign(f, makeFlake(false))
  }

  if (props.accumulate) {
    settlePile(dt)
    drawPile()
  }

  // Flakes: pre-rendered sprite (white core + soft grey halo), one drawImage each
  if (sprite) {
    for (const f of flakes) {
      const size = f.r * SPRITE_SCALE
      ctx.globalAlpha = f.r > 2 ? 1 : 0.8
      ctx.drawImage(sprite, f.x - size / 2, f.y - size / 2, size, size)
    }
  }
  ctx.globalAlpha = 1

  rafId = requestAnimationFrame(frame)
}

const start = () => {
  if (running) return
  running = true
  lastTs = performance.now()
  rafId = requestAnimationFrame(frame)
}

const stop = () => {
  running = false
  cancelAnimationFrame(rafId)
}

const onVisibility = () => (document.hidden ? stop() : start())

onMounted(() => {
  if (!active.value) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = canvas.value?.getContext('2d', { alpha: true }) ?? null
  if (!ctx) return
  sprite = buildSprite()
  resize()
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  start()
})

onBeforeUnmount(() => {
  stop()
  clearTimeout(resizeTimer)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', onVisibility)
})
</script>

<template>
  <canvas v-if="active" ref="canvas" class="snowfall" aria-hidden="true" />
</template>

<style scoped>
.snowfall {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 90; /* below header (100) and dropdowns */
}

</style>
