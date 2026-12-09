<script setup lang="ts">
// Custom error page (404 and everything else). Wrapped in the default layout
// so header, footer and cookie banner stay available. The layout stretches the
// content (app-main--fill) so header + body + footer fill at least the viewport.
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const { t } = useI18n()

const isNotFound = computed(() => props.error?.statusCode === 404)
const code = computed(() => props.error?.statusCode || 500)

useSeoMeta({
  title: () => (isNotFound.value ? t('errorPage.notFoundTitle') : t('errorPage.genericTitle')) + ' — Bar Romagna Cervia',
  robots: 'noindex, follow',
})

const goTo = (path: string) => clearError({ redirect: path })
</script>

<template>
  <NuxtLayout>
    <div class="er">
      <img src="/mascotte/mascotte-main.svg" alt="" aria-hidden="true" class="er-mascotte" />
      <div class="er-text">
        <div class="er-code" aria-hidden="true">{{ code }}</div>
        <h2 class="er-title">{{ isNotFound ? t('errorPage.notFoundTitle') : t('errorPage.genericTitle') }}</h2>
        <p class="er-p">{{ isNotFound ? t('errorPage.notFoundText') : t('errorPage.genericText') }}</p>
        <div class="er-actions">
          <Button :label="t('errorPage.home')" icon="pi pi-home" severity="primary" @click="goTo('/')" />
          <Button v-if="isNotFound" :label="t('errorPage.menu')" icon="pi pi-book" severity="primary" outlined @click="goTo('/menu')" />
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped lang="scss">
// No card: sits on the layout's beige background. Brand blue + orange only.
.er {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 2rem 0;
  text-align: center;

  @media (min-width: 768px) {
    flex-direction: row;
    gap: 4rem;
    text-align: left;
  }
}

.er-mascotte {
  width: 180px;
  height: auto;
  flex-shrink: 0;

  @media (min-width: 768px) { width: 300px; }
}

.er-text {
  max-width: 520px;
}

.er-code {
  font-family: 'BigChunko', system-ui, sans-serif !important; // theme.scss forces Roboto with !important
  font-size: clamp(6rem, 22vw, 11rem);
  line-height: 0.9;
  color: var(--p-orange-500);
  margin-bottom: 0.5rem;
}

.er-title {
  margin: 0 0 1rem;
  color: var(--p-primary-color);
  font-size: clamp(1.75rem, 4.5vw, 2.75rem);
  line-height: 1.05;
}

.er-p {
  margin: 0 0 1.5rem;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--p-text-muted-color);
}

.er-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;

  @media (min-width: 768px) { justify-content: flex-start; }
}
</style>
