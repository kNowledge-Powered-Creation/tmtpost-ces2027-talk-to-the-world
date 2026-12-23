import type { SectionId } from '../sections'

/**
 * 全站双语文案类型。
 *
 * 中文（`/`）与英文（`/en/`）两套文案共用本类型：任何一侧缺键、多键或结构不一致
 * 都会在 `tsc` 阶段报错，因此「逐条 parity」由类型系统强制，而不是靠人工核对。
 * 文案包只描述界面语言，不承载业务数据（嘉宾、议程、票务数据各有独立数据源）。
 */

export interface NavItem {
  id: SectionId
  label: string
}

export interface BrandMark {
  /** 品牌名 */
  name: string
  /** 图像替代文本 */
  alt: string
  /** 图片路径；留空时用 `wordmark` 文字字标 */
  src: string
  wordmark: string
}

/** 直播板块文案（保利威播放器 + 右侧节目列表）。 */
export interface LiveLabels {
  sectionLabel: string
  heading: string
  lede: string
  playerLive: string
  playerReplay: string
  playerOpen: string
  playerEmpty: string
  playerLoading: string
  playerError: string
  listTitle: string
  listEmpty: string
  listCount: (count: number) => string
  statusLive: string
  statusReplay: string
  durationUnknown: string
  timeUnknown: string
  retry: string
  fetchFailed: string
  sessionLabel: string
  poweredBy: string
  /** 节目所属频道标识，双语分别呈现，英文页不出现中文字样 */
  channelLabel: (channelId: string) => string
}

/** 新闻板块文案（专题数据卡片网格）。 */
export interface NewsLabels {
  sectionKicker: string
  sectionTitle: string
  sectionIntro: string
  originalLanguageNote: string
  expand: string
  collapse: string
  countTemplate: string
  sourceTopic: string
  kindArticle: string
  kindVideo: string
  kindFlash: string
  emptyTitle: string
  emptyBody: string
  errorTitle: string
  errorRetry: string
  loading: string
  readsTemplate: string
}

/** 嘉宾板块文案。 */
export interface SpeakerLabels {
  eyebrow: string
  title: string
  lead: string
  countLabel: (count: number) => string
  orderNote: string
  cardAria: (name: string) => string
  empty: string
  detailBack: string
  detailRole: string
  detailAgenda: string
  detailNoAgenda: string
  detailCoPanelists: string
  detailMore: string
  notFoundTitle: string
  notFoundBody: string
}

/** 报名板块文案（票务数据本体在 app/data/tickets.*.ts）。 */
export interface TicketLabels {
  eyebrow: string
  title: string
  lead: string
  currencyPrefix: string
  priceUnit: string
  earlyBirdTag: string
  externalHint: string
  footnote: string
  anchor: string
}

export interface SiteCopy {
  meta: {
    title: string
    description: string
    ogLocale: string
    htmlLang: string
  }
  a11y: {
    skipToContent: string
    primaryNav: string
    languageSwitch: string
    share: string
    shareCopied: string
    shareFailed: string
    openMenu: string
    closeMenu: string
    logoGroup: string
    sectionNav: string
    home: string
  }
  nav: {
    items: NavItem[]
    brand: string
    labels: {
      home: string
      about: string
      live: string
      news: string
      register: string
      speakers: string
      schedule: string
      organizers: string
      contact: string
    }
    share: string
    language: string
    languageTarget: string
  }
  brands: BrandMark[]
  hero: {
    kicker: string
    title: string
    subtitle: string
    date: string
    venue: string
    countdownLabel: string
    countdownStarted: string
    countdownEnded: string
    unitDays: string
    unitHours: string
    unitMinutes: string
    unitSeconds: string
    cta: string
    scrollHint: string
    kvAlt: string
    countdownSentence: string
  }
  about: {
    eyebrow: string
    title: string
    paragraphs: [string, string, string]
  }
  live: LiveLabels
  newsSection: NewsLabels
  tickets: TicketLabels
  speakers: SpeakerLabels
  agenda: {
    kicker: string
    title: string
    lead: string
    timezoneNote: string
    speakersTba: string
    countLabel: (days: number) => string
    timeTba: string
  }
  organizers: {
    eyebrow: string
    title: string
    lede: string
    groups: { label: string; items: { name: string; role: string; desc: string; url: string; logo: string }[] }[]
  }
  contact: {
    eyebrow: string
    title: string
    lede: string
    copy: string
    copied: string
    labels: { address: string; phone: string; business: string; press: string; careers: string; wechat: string }
  }
  footer: {
    copyright: string
    icp: string
    note: string
    backToTop: string
  }
  common: {
    loading: string
    error: string
    retry: string
    close: string
    back: string
    learnMore: string
  }
}