/**
 * 直播板块的纯函数工具：节目标题本地化、频道标签、时长与时间格式化。
 *
 * 文案正文不在这里：全部界面文案由全站文案包 `SiteCopy.live` 提供，
 * 本文件只负责与语言相关的数据派生，保证英文页面不夹带中文标题。
 */
export type Locale = 'zh' | 'en'

const CJK = /[\u4e00-\u9fff]/

/**
 * 节目展示标题：中文页用上游原标题；英文页先查译文表（EN_LIVE_TITLES），
 * 未收录的场次用真实元数据（频道号 + 开播日期）拼出英文标签，
 * 两种路径都不产生中文，也不虚构上游没有的标题。
 * 服务端在 /api/live/section?locale=en 时调用，使下发的数据本身即为英文。
 */
export function localizePrograms<T extends { id: string; title: string; channelId: string; startedAt: string | null }>(
  programs: T[],
  locale: Locale,
  sessionLabel = 'Session',
): T[] {
  if (locale === 'zh') return programs
  return programs.map((program) => ({
    ...program,
    // 中文标题不出现在英文页：先查译文表，未收录时用真实元数据拼英文标签。
    title: CJK.test(program.title)
      ? englishProgramTitle(program.id, program.channelId, program.startedAt, sessionLabel)
      : program.title,
  }))
}

/** 秒 → `mm:ss` / `hh:mm:ss`。 */
export function formatDuration(seconds: number | null, unknown: string): string {
  if (seconds == null || !Number.isFinite(seconds)) return unknown
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = seconds % 60
  const pad = (value: number) => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${pad(minutes)}:${pad(rest)}`
}

/** ISO 时间 → 页面本地化展示；两端固定时区，保证 SSR 与客户端一致。 */
export function formatStartTime(iso: string | null, locale: Locale, unknown: string): string {
  if (!iso) return unknown
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return unknown
  const formatter = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Los_Angeles',
    hour12: false,
  })
  return formatter.format(date)
}
/**
 * 英文页节目标题对照表。
 *
 * 键为上游节目 id（钛媒体直播目录条目 id），值为该场次的英文标题。
 * 未收录的新场次回退为「Session · Channel <频道号> · <开播日期>」的形式，
 * 保证英文页不出现中文，同时不虚构上游没有的英文名。
 */
export const EN_LIVE_TITLES: Record<string, string> = {
  BjrFPO: 'AWS re:Invent 2026 highlights',
  bQeMHS: 'T-EDGE Conference 2026 · Beijing, 8 Dec afternoon',
  LZpayc: 'T-EDGE Conference 2026 · Beijing, 8 Dec morning',
  FUaibm: 'T-EDGE Conference 2026 · Beijing, 7 Dec afternoon',
  gZMWNY: 'T-EDGE Conference 2026 · Beijing, 7 Dec morning',
  WAoPrZ: 'T-EDGE Conference 2026 · Silicon Valley: AI revolution, scientific breakthroughs and global markets',
  dhVZoe: 'Alibaba Cloud AI Coding Carnival',
  mEpJDo: 'Baidu World 2026',
  hwkOHj: 'From digitalisation to AI: the path, practice and challenges of enterprise intelligence',
  MOIusk: 'ICAIS 2026 · Tracing AI back to its roots, expanding scientific frontiers (afternoon)',
  FUtLsE: 'ICAIS 2026 · Tracing AI back to its roots, expanding scientific frontiers (morning)',
  KRrpFx: 'Marketplace Seller Conference',
  fEOiIM: 'Starship flight 14: first orbital attempt',
  Jdlxur: 'Agentic Cloud: the new infrastructure of the intelligent world',
  LBiqWr: 'NetEase Future Conference 2026 (afternoon)',
  rwXyNB: 'Qoder: AI coding for the super individual',
  RXsNqU: 'NetEase Future Conference 2026 (morning)',
  arRHeT: 'Professional decisions, intelligent execution: the next step in finance value',
  VKbJRf: 'ITValue Summit 2026 (afternoon)',
  LdGHqC: 'ITValue Summit 2026 (morning)',
  mXTUSZ: 'TMTPost watches the Apple autumn event: the first foldable iPhone?',
  nsLJfq: 'Forward-deployed engineers: hype or the real answer? | ITValue Summit 2026 preview',
  EUkFMK: 'How far has smart living come? | TMTPost at IFA 2026',
  UgAtWa: 'What does AI mean for large enterprises? | ITValue Summit 2026 preview',
  PDlHUt: 'From B2B to B2C: the soft factors in taking agents overseas',
  dshcQo: 'From tokens to torque: the hard logic of AI globalisation',
  sQipFN: 'How Belle burns 30 billion tokens a week | ITValue Summit 2026 preview',
  inNYjp: 'From digitalisation to AI: path, practice and challenges | ITValue Summit 2026 preview',
  CspTUn: 'What are robotics companies showing off this year? | World Robot Conference 2026',
  HGjvXK: 'Memory awakening, intelligence reborn: Hongxiong AI 2026 product launch',
  oFsZxy: 'Starship flight 13: first Starlink V3 deployment attempt',
  kgARXd: 'Computing and power coordination: ideal or reality?',
  sGMxwR: 'Three halls, one question: how AI enters the real world',
  FDNvHL: 'When agents move from small talk to work: the key questions in deployment',
  XVEvUW: 'How the token economy rewrites the computing industry',
  QHsTbw: 'Humans and AGI Summit 2026: when robots enter human civilisation (part 2)',
  HkdsBb: 'Humans and AGI Summit 2026: when robots enter human civilisation (part 1)',
  OszZIS: 'AI, sport and the brain: an interdisciplinary forum on movement and mental health',
  xkhbYP: 'From digitalisation to AI: the path, practice and challenges of enterprise intelligence',
  OyIblJ: 'TMTPost watches WWDC26: can Apple turn its AI story around?',
  plRtCg: "TMTPost watches NVIDIA GTC Taipei 2026: Jensen Huang's keynote",
  lDsmcg: 'Future Mobility Innovators Summit 2026 · π Future Innovation Summit (29 May, morning)',
  urzEis: 'TMTPost watches Starship flight 12: V3 debut',
  GvbJay: 'TikTok Shop Southeast Asia Cross-border E-commerce Annual Summit 2026',
  dMqWNr: 'The physical internet enters policy: logistics reshaped within three to five years',
  RENifC: 'TMTPost watches Google I/O 2026 keynote',
}

/**
 * 节目英文标题：命中对照表用译文；未收录时用真实元数据拼出英文标签。
 * 两种情况都不产生中文，也不虚构上游没有的标题。
 */
export function englishProgramTitle(id: string, channelId: string, startedAt: string | null, sessionLabel = 'Session'): string {
  const translated = EN_LIVE_TITLES[id]
  if (translated) return translated
  return [sessionLabel, `Channel ${channelId}`, startedAt ? startedAt.slice(0, 10) : null]
    .filter(Boolean)
    .join(' · ')
}
