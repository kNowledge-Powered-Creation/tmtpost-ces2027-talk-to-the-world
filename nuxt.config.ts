import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { assertNoCjkInEn } from './app/contract/locale'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-16',
  ssr: true,
  devtools: { enabled: false },

  srcDir: 'app/',
  serverDir: 'server/',
  sharedDir: 'shared/',

  modules: ['@nuxtjs/i18n'],

  i18n: {
    // `/` = 中文（默认语言，无前缀）；`/en/` = 英文（前缀策略 prefix_except_default）
    defaultLocale: 'zh',
    strategy: 'prefix_except_default',
    // 关闭浏览器语言自动跳转：保证 `/` 恒为中文、`/en/` 恒为英文，SSR 输出可逐字校验
    detectBrowserLanguage: false,
    // 语言包由 `shared/i18n/*.ts` 直接提供（同一 SiteCopy 类型强制 parity），
    // 模块自带的消息文件只用于驱动路由与 locale 上下文，不承载站点文案。
    locales: [
      { code: 'zh', language: 'zh-CN', name: '中文', dir: 'ltr' },
      { code: 'en', language: 'en', name: 'English', dir: 'ltr' }
    ]
  },

  typescript: { strict: true, typeCheck: false },

  // 视觉基准在 main.css 之前加载：板块样式只消费 --site-* / --kv-* 令牌。
  css: ['~/assets/css/visual-baseline.css', '~/assets/css/main.css', '~/assets/css/news.css'],

  hooks: {
    'build:before'() {
      // 英文资源包不得含中文：违规即中断构建，而不是留到页面上再发现。
      const offenders = assertNoCjkInEn()
      if (offenders.length === 0) return
      const detail = offenders.map((item) => `  ${item.key} → ${item.sample}`).join('\n')
      throw new Error(`英文文案资源含中文字符，构建中止（assertNoCjkInEn）：\n${detail}`)
    },
    'nitro:build:public-assets'(nitro) {
      // 执行入口的子进程脚本不属于打包图，必须随产物落盘：
      // 部署时只带 `.output/` 的机器也要能真实派生执行子进程。
      const target = join(nitro.options.output.serverDir, 'workers')
      mkdirSync(target, { recursive: true })
      copyFileSync(join('server', 'workers', 'executor.mjs'), join(target, 'executor.mjs'))
    }
  },

  nitro: {
    preset: 'node-server',
    compressPublicAssets: { gzip: true, brotli: true }
  },

  app: {
    head: {
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover'
    }
  },

  runtimeConfig: {
    // 上游专题接口；缺少 app_version 头会被上游以 406 拒绝
    tmtpostApiBase: 'https://api.tmtpost.com',
    tmtpostAppVersion: '1.0',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      newsTopicId: '7813251',
      // CES 2027 官方档期（America/Los_Angeles）
      eventStartAt: '2027-01-06T10:00:00-08:00',
      eventEndAt: '2027-01-09T18:00:00-08:00'
    }
  },

  routeRules: {
    '/': { ssr: true },
    '/en': { ssr: true },
    '/speaker/**': { ssr: true },
    '/en/speaker/**': { ssr: true },
    '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } }
  }
})