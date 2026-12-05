<script setup lang="ts">
// Seasonal Christmas greeting — rendered only during the snow season (see useSnowSeason).
// Same card as HomeAbout (white, thin border), compact, with a string of glowing Christmas lights.
import { ref } from 'vue'
import type { MediaItem } from '@/utils/events'
import { christmasYear } from '@/utils/snowSeason'

const { t } = useI18n()

// Christmas year from the server clock (SSR), shared with the client like the snow season
const year = useState('xmas-year', () => christmasYear(new Date()))

const photos = computed<MediaItem[]>(() => [
  { type: 'image', src: '/owners-photos/natale-2026.jpg', alt: t('home.christmas.alt') },
])

const lightboxOpen = ref(false)
const activeIndex = ref(0)

// Bulbs along a sagging wire. On phones only the even ones are shown (see CSS),
// so they keep a comfortable spacing instead of bunching up.
const lights = Array.from({ length: 14 }, (_, i) => ({
  x: 3.5 + i * 7.1,
  y: 8 + Math.sin((i / 13) * Math.PI) * 16,
  rot: i % 2 ? 12 : -12,
  alt: i % 2 === 1,
}))
// Brand colours in a fixed 3-cycle: neighbours never repeat, neither on desktop (every bulb)
// nor on phones (every other bulb: 0,2,1,0,2,1…)
const BULB_COLORS = ['var(--p-orange-500)', 'var(--p-primary-color)', '#ffffff']
const bulbColor = (i: number) => BULB_COLORS[i % 3]
</script>

<template>
  <div class="xm">
    <!-- String of lights hanging from the top edge -->
    <div class="dc-lights" aria-hidden="true">
      <svg class="dc-lights-wire" viewBox="0 0 1000 40" preserveAspectRatio="none">
        <path d="M0 8 Q500 56 1000 8" vector-effect="non-scaling-stroke" />
      </svg>
      <span
        v-for="(b, i) in lights"
        :key="i"
        class="dc-bulb"
        :class="{ 'dc-bulb--alt': b.alt }"
        :style="{ left: `${b.x}%`, top: `${b.y}px`, transform: `translateX(-50%) rotate(${b.rot}deg)`, '--bulb': bulbColor(i), '--delay': `${(i * 0.37) % 2.2}s` }"
      >
        <svg viewBox="0 0 14 22" width="18" height="28">
          <rect x="4" y="0" width="6" height="5" rx="1" class="dc-socket" />
          <path d="M7 5 C1 9 1 15 3.5 19 Q7 23 10.5 19 C13 15 13 9 7 5 Z" class="dc-glass" />
        </svg>
      </span>
    </div>

    <div class="xm-text">
      <div class="xm-head">
        <img src="/mascotte/mascotte-natale.svg" alt="" class="xm-mascotte" aria-hidden="true" />
        <span class="xm-tag">{{ t('home.christmas.tag', { year }) }}</span>
      </div>
      <h2 class="xm-title">{{ t('home.christmas.title').split('\n')[0] }}<br>{{ t('home.christmas.title').split('\n')[1] }}</h2>
      <p class="xm-p">{{ t('home.christmas.text') }}</p>
    </div>

    <div class="xm-photo-wrap">
      <button type="button" class="xm-photo-card" :aria-label="photos[0]!.alt" @click="lightboxOpen = true">
        <img :src="photos[0]!.src" :alt="photos[0]!.alt" class="xm-photo" loading="lazy" />
      </button>
    </div>

    <CommonLightbox v-model:visible="lightboxOpen" v-model:index="activeIndex" :items="photos" />
  </div>

</template>

<style scoped lang="scss">
// h2 — BigChunko from theme.scss. Same card as HomeAbout (white, thin border), but compact.
$r:    16px;
$r-sm: 8px;

.xm {
  position: relative;
  overflow: hidden;
  background: var(--p-surface-0);
  border: 1px solid var(--p-surface-200);
  border-radius: $r;
  padding: 4.5rem 1.5rem 1.5rem; // top room for the lights
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;

  @media (min-width: 768px) {
    grid-template-columns: 1fr 320px;
    align-items: center;
    padding: 4.75rem 2.25rem 1.75rem;
    gap: 2.5rem;
  }
}

.xm-text { position: relative; z-index: 1; display: flex; flex-direction: column; }

.xm-head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.xm-mascotte {
  display: block;
  width: 110px;
  height: 110px;
  object-fit: contain;
  flex-shrink: 0;
  @media (min-width: 768px) { width: 130px; height: 130px; }
}

.xm-tag {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--p-orange-500);
}

.xm-title {
  margin: 0 0 0.75rem;
  color: var(--p-primary-color);
  font-size: clamp(1.375rem, 3vw, 1.875rem);
  line-height: 1.1;
}

.xm-p {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--p-text-muted-color);
  max-width: 36rem;
}

.xm-photo-wrap {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 340px; // on phones don't let it get huge
  justify-self: center;
}

.xm-photo-card {
  border: none;
  padding: 0;
  margin: 0;
  background: none;
  cursor: pointer;
  border-radius: $r-sm;
  overflow: hidden;
  display: block;
  width: 100%;
}

.xm-photo {
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1; // square photo
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;

  .xm-photo-card:hover & { transform: scale(1.04); }
}

// ── Lights ──
.dc-lights { position: absolute; inset: 0 0 auto 0; height: 70px; pointer-events: none; }
.dc-lights-wire { position: absolute; inset: 0 0 auto 0; width: 100%; height: 40px; overflow: visible; }
.dc-lights-wire path { fill: none; stroke: var(--p-primary-color); stroke-width: 2; }
.dc-bulb { position: absolute; display: block; line-height: 0; transform-origin: top center; }
.dc-bulb--alt { @media (max-width: 767px) { display: none; } }
.dc-socket { fill: var(--p-primary-color); }
.dc-glass { fill: var(--bulb); stroke: var(--p-primary-color); stroke-width: 1.3; stroke-linejoin: round; }
.dc-bulb svg { overflow: visible; }

// Lit-up effect: a soft halo behind each bulb + a gentle, staggered twinkle.
// Only opacity/transform are animated (GPU-cheap). White bulbs get a warm halo so they read on white.
.dc-bulb::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 17px;
  width: 40px;
  height: 40px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle, var(--halo, var(--bulb)) 0%, transparent 68%);
  z-index: -1; // behind the bulb (span's transform makes it a stacking context)
  opacity: 0.55;
  animation: xm-twinkle 2.2s ease-in-out infinite;
  animation-delay: var(--delay);
  pointer-events: none;
}
.dc-bulb { --halo: var(--bulb); }
.dc-bulb:nth-child(3n + 1) { --halo: #ffd27a; } // white bulbs (index 2, 5, 8…): warm glow
.dc-glass { animation: xm-bulb 2.2s ease-in-out infinite; animation-delay: var(--delay); }

@keyframes xm-twinkle {
  0%, 100% { opacity: 0.45; transform: translate(-50%, -50%) scale(0.85); }
  50%      { opacity: 1;    transform: translate(-50%, -50%) scale(1.2); }
}
@keyframes xm-bulb {
  0%, 100% { opacity: 0.85; }
  50%      { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .dc-bulb::before, .dc-glass { animation: none; }
}

</style>
