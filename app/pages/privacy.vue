<script setup lang="ts">
// Privacy & cookie policy. Legal identity of the data controller lives here
// (not in i18n) because it is the same in every language.
import { SITE_URL } from '@/utils/business'

const { t } = useI18n()
const { openBanner } = useCookieConsent()

useSeoMeta({
  title:              () => t('privacy.seoTitle'),
  description:        () => t('privacy.seoDescription'),
  ogTitle:            () => t('privacy.seoTitle'),
  ogDescription:      () => t('privacy.seoDescription'),
  ogUrl:              `${SITE_URL}/privacy`,
  twitterTitle:       () => t('privacy.seoTitle'),
  twitterDescription: () => t('privacy.seoDescription'),
})
useHead({ link: [{ rel: 'canonical', href: `${SITE_URL}/privacy` }] })

const LAST_UPDATED = '09/12/2026'
const EMAIL = 'barromagna.cervia@gmail.com'

const cookieRows = computed(() => [
  { name: 'br_cookie_consent', type: t('privacy.typeTechnical'), purpose: t('privacy.consentPurpose'), duration: t('privacy.consentDuration') },
  { name: 'ph_*_posthog',      type: t('privacy.typeAnalytics'), purpose: t('privacy.posthogPurpose'), duration: t('privacy.posthogDuration') },
  { name: '_ga, _ga_*',        type: t('privacy.typeAnalytics'), purpose: t('privacy.gaPurpose'),      duration: t('privacy.gaDuration') },
])

const sections = ['data', 'purposes'] as const
const laterSections = ['recipients', 'retention'] as const
</script>

<template>
  <div class="pv">
    <article class="pv-card">
      <span class="pv-tag">{{ t('privacy.tag') }}</span>
      <h2 class="pv-title">{{ t('privacy.title') }}</h2>
      <p class="pv-p">{{ t('privacy.intro') }}</p>
      <p class="pv-updated">{{ t('privacy.updated') }}: {{ LAST_UPDATED }}</p>

      <section class="pv-section">
        <h3 class="pv-h3">{{ t('privacy.controllerTitle') }}</h3>
        <p class="pv-p">{{ t('privacy.controllerText') }}</p>
        <address class="pv-address">
          <strong>Romagna S.n.c. di Nucci M. e N.</strong><br>
          Via Salara Statale 35/M<br>
          48015 Castiglione di Cervia (RA), Italia<br>
          P.IVA 02278750399<br>
          <a :href="`mailto:${EMAIL}`" class="pv-link">{{ EMAIL }}</a>
        </address>
      </section>

      <section v-for="s in sections" :key="s" class="pv-section">
        <h3 class="pv-h3">{{ t(`privacy.${s}Title`) }}</h3>
        <p class="pv-p">{{ t(`privacy.${s}Text`) }}</p>
      </section>

      <section class="pv-section">
        <h3 class="pv-h3">{{ t('privacy.cookiesTitle') }}</h3>
        <div class="pv-table-wrap">
          <table class="pv-table">
            <thead>
              <tr>
                <th>{{ t('privacy.colName') }}</th>
                <th>{{ t('privacy.colType') }}</th>
                <th>{{ t('privacy.colPurpose') }}</th>
                <th>{{ t('privacy.colDuration') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in cookieRows" :key="row.name">
                <td><code>{{ row.name }}</code></td>
                <td>{{ row.type }}</td>
                <td>{{ row.purpose }}</td>
                <td>{{ row.duration }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="pv-p">{{ t('privacy.cookiesNote') }}</p>
      </section>

      <section v-for="s in laterSections" :key="s" class="pv-section">
        <h3 class="pv-h3">{{ t(`privacy.${s}Title`) }}</h3>
        <p class="pv-p">{{ t(`privacy.${s}Text`) }}</p>
      </section>

      <section class="pv-section">
        <h3 class="pv-h3">{{ t('privacy.rightsTitle') }}</h3>
        <p class="pv-p">{{ t('privacy.rightsText') }}</p>
      </section>

      <section class="pv-section">
        <h3 class="pv-h3">{{ t('privacy.choiceTitle') }}</h3>
        <p class="pv-p">{{ t('privacy.choiceText') }}</p>
        <Button :label="t('footer.cookieSettings')" severity="primary" outlined size="small" @click="openBanner" />
      </section>
    </article>
  </div>
</template>

<style scoped lang="scss">
// Same card language as HomeAbout. h2 font comes from theme.scss.
.pv {
  display: flex;
  justify-content: center;
}

.pv-card {
  width: 100%;
  max-width: 820px;
  background: var(--p-surface-0);
  border: 1px solid var(--p-surface-200);
  border-radius: 16px;
  padding: 2rem 1.75rem;

  @media (min-width: 768px) { padding: 3rem; }
}

.pv-tag {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--p-orange-500);
  margin-bottom: 0.5rem;
}

.pv-title {
  margin: 0 0 1.25rem;
  color: var(--p-primary-color);
  font-size: clamp(1.75rem, 4.5vw, 2.75rem);
  line-height: 1.05;
}

.pv-p {
  margin: 0 0 0.875rem;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--p-text-muted-color);
}

.pv-updated {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--p-text-muted-color);
}

.pv-section {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--p-surface-200);
}

.pv-h3 {
  margin: 0 0 0.75rem;
  font-size: 1.0625rem;
  font-weight: 700;
  color: var(--p-primary-color);
}

.pv-address {
  font-style: normal;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--p-text-color);
}

.pv-link {
  color: var(--p-primary-color);
  &:hover { color: var(--p-orange-500); }
}

.pv-table-wrap {
  overflow-x: auto;
  margin-bottom: 1rem;
  border: 1px solid var(--p-surface-200);
  border-radius: 8px;
}

.pv-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  line-height: 1.5;

  th, td {
    padding: 0.625rem 0.75rem;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid var(--p-surface-200);
  }

  th {
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--p-text-muted-color);
    background: var(--p-surface-50);
  }

  td { color: var(--p-text-color); }
  tr:last-child td { border-bottom: none; }

  code {
    font-size: 0.8125rem;
    white-space: nowrap;
  }
}
</style>
