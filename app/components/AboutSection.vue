<script setup lang="ts">
import type { SiteCopy } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'

/**
 * 关于大会板块：纯文本介绍，标题 Talk to the World + 指定三段文案。
 * 文案取自全站文案包（`SiteCopy.about`），中英两套由类型强制同构；
 * 服务端渲染直出全部正文，不依赖任何数据请求。
 */
const props = defineProps<{
  about: SiteCopy['about']
  /** 当前语言，决定正文 lang 标注与对齐策略（中文两端对齐，英文左对齐）。 */
  locale: LocaleCode
}>()
</script>

<template>
  <section
    id="about"
    class="section about"
    :lang="props.locale === 'en' ? 'en' : 'zh-CN'"
    aria-labelledby="about-title"
  >
    <div class="about__inner">
      <p v-if="props.about.eyebrow" class="about__eyebrow">{{ props.about.eyebrow }}</p>
      <h2 id="about-title" class="about__title">{{ props.about.title }}</h2>
      <div class="about__body">
        <p
          v-for="(para, index) in props.about.paragraphs"
          :key="`para-${index}`"
          class="about__para"
        >{{ para }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about {
  --about-ink: var(--site-text);
  --about-ink-dim: var(--site-text-muted);
  --about-eyebrow: var(--site-text-faint);
  position: relative;
  isolation: isolate;
  padding-block: clamp(56px, 8vw, 120px);
  background:
    radial-gradient(70% 90% at 12% 0%, var(--site-link-soft), transparent 68%),
    linear-gradient(180deg, var(--site-bg) 0%, var(--site-bg-elevated) 48%, var(--site-bg) 100%);
  overflow: hidden;
}

.about__inner {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  width: 100%;
  max-width: 1120px;
  margin-inline: auto;
  padding-inline: clamp(16px, 4vw, 40px);
}

.about__eyebrow {
  margin: 0 0 clamp(10px, 1.4vw, 16px);
  font-size: clamp(11px, 0.9vw, 13px);
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--about-eyebrow);
}

.about__title {
  margin: 0;
  font-size: clamp(28px, 5.4vw, 64px);
  line-height: 1.08;
  font-weight: 700;
  letter-spacing: -0.015em;
  color: var(--about-ink);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.about__body {
  display: grid;
  gap: clamp(14px, 1.8vw, 24px);
  margin-top: clamp(20px, 3vw, 38px);
  max-width: 68ch;
}

.about__para {
  margin: 0;
  font-size: clamp(14px, 1.15vw, 18px);
  line-height: 1.9;
  color: var(--about-ink-dim);
  overflow-wrap: anywhere;
}

/* 宽屏中文正文两端对齐更整齐；窄屏回退左对齐避免字距撕裂。
   英文不参与两端对齐，否则词间距被拉开。 */
@media (min-width: 900px) {
  .about:lang(zh) .about__para {
    text-align: justify;
    text-justify: inter-ideograph;
  }
}

@media (max-width: 480px) {
  .about__body {
    max-width: 100%;
  }

  .about__para {
    line-height: 1.85;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .about::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    top: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--site-link-edge), transparent);
    transform-origin: left center;
    animation: about-line 1.1s ease-out both;
  }

  @keyframes about-line {
    from {
      transform: scaleX(0.2);
      opacity: 0;
    }

    to {
      transform: none;
      opacity: 1;
    }
  }
}
</style>
