<script setup lang="ts">
// Cookie consent banner. Accept and Reject have equal weight, and closing with
// the X counts as a refusal (Garante Privacy guidelines, 2021).
const { t } = useI18n()
const { bannerOpen, accept, reject } = useCookieConsent()
</script>

<template>
  <ClientOnly>
    <Transition name="cb">
      <div v-if="bannerOpen" class="cb" role="dialog" aria-live="polite" :aria-label="t('cookies.tag')">
        <button type="button" class="cb-close" :aria-label="t('cookies.close')" @click="reject">
          <i class="pi pi-times" />
        </button>
        <span class="cb-tag">{{ t('cookies.tag') }}</span>
        <p class="cb-p">
          {{ t('cookies.text') }}
          <NuxtLink to="/privacy" class="cb-link">{{ t('cookies.more') }}</NuxtLink>
        </p>
        <div class="cb-actions">
          <Button :label="t('cookies.reject')" severity="primary" outlined size="small" @click="reject" />
          <Button :label="t('cookies.accept')" severity="primary" size="small" @click="accept" />
        </div>
      </div>
    </Transition>
  </ClientOnly>
</template>

<style scoped lang="scss">
// Same card language as HomeAbout; shadow is the one the header lang dropdown uses.
.cb {
  position: fixed;
  left: 1rem;
  right: 1rem;
  bottom: 1rem;
  z-index: 150; // above header (100) and snowfall (90)
  max-width: 420px;
  background: var(--p-surface-0);
  border: 1px solid var(--p-surface-200);
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  padding: 1.25rem 1.25rem 1rem;

  @media (min-width: 768px) {
    left: 2rem;
    bottom: 2rem;
  }
}

.cb-close {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  border: none;
  background: transparent;
  color: var(--p-text-muted-color);
  cursor: pointer;
  padding: 0.375rem;
  border-radius: 6px;
  line-height: 1;
  &:hover { background: var(--p-surface-100); }
  i { font-size: 0.8rem; }
}

.cb-tag {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--p-orange-500);
  margin-bottom: 0.5rem;
}

.cb-p {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--p-text-muted-color);
}

.cb-link {
  color: var(--p-primary-color);
  white-space: nowrap;
  &:hover { color: var(--p-orange-500); }
}

.cb-actions {
  display: flex;
  gap: 0.5rem;
  > * { flex: 1; }
}

.cb-enter-active,
.cb-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.cb-enter-from,
.cb-leave-to { opacity: 0; transform: translateY(12px); }
</style>
