<script setup lang="ts">
import type { SiteCopy } from '#shared/i18n/types'

/**
 * 页脚：版权、备案号、主办说明与返回顶部。
 * 文案取自全站文案包（`SiteCopy.footer`），中英各自成文。
 */
const props = defineProps<{ copy: SiteCopy['footer'] }>()

function backToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="site-footer">
    <div class="shell site-footer__inner">
      <p class="site-footer__note">{{ copy.note }}</p>
      <p class="site-footer__legal">
        <span>{{ copy.copyright }}</span>
        <span class="site-footer__sep" aria-hidden="true">·</span>
        <span>{{ copy.icp }}</span>
      </p>
      <button type="button" class="site-footer__top" @click="backToTop">{{ copy.backToTop }}</button>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  padding: 32px 0 40px;
  border-top: 1px solid var(--line-dark);
  background: var(--ink-2);
  color: var(--on-dark-3);
}

.site-footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 24px;
  font-size: 12.5px;
}

.site-footer__note {
  margin: 0;
  color: var(--on-dark-2);
}

.site-footer__legal {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
}

.site-footer__sep {
  opacity: 0.6;
}

.site-footer__top {
  margin-left: auto;
  padding: 6px 16px;
  font: 500 12px/1.6 inherit;
  border: 1px solid var(--line-dark);
  border-radius: 999px;
  background: transparent;
  color: var(--on-dark-2);
  cursor: pointer;
}

.site-footer__top:hover {
  border-color: var(--acid);
  color: var(--acid);
}

@media (max-width: 640px) {
  .site-footer__top {
    margin-left: 0;
  }
}
</style>