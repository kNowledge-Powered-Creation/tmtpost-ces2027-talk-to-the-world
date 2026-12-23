import type { LiveProgram, LiveSectionPayload } from '~~/shared/types/live'
import { localizePrograms } from '~~/shared/i18n/live'
import { COPIES, type LocaleCode } from '~~/shared/i18n'
import { attachViewerUids, fetchTmtLiveList, sortPrograms, toProgram, type TmtLiveItem } from '~~/server/utils/tmt-live'

/**
 * GET /api/live/section?locale=zh|en
 *
 * 直播板块数据：默认播放节目 + 右侧「更多直播节目」列表。
 *
 * 数据来源为钛媒体官方直播目录（`api.tmtpost.com/v1/liveStream/list`），列出由保利威
 * 承载的场次；每个节目附带该频道的保利威匿名观看者 ID，浏览器端据此初始化保利威
 * H5 播放器。没有任何本地占位节目：上游取不到的场次不出现在列表里。
 */

const CACHE_TTL_MS = 60_000
const DEFAULT_LIMIT = 50

const cache = new Map<LocaleCode, { at: number; payload: LiveSectionPayload }>()
let inflight: Promise<LiveSectionPayload> | null = null

async function buildPayload(items: TmtLiveItem[]): Promise<LiveSectionPayload> {
  const mapped = items
    .map((item) => toProgram(item))
    .filter((program): program is LiveProgram => program !== null)
  const programs = await attachViewerUids(sortPrograms(mapped))
  const channels = [...new Set(programs.map((program) => program.channelId))].map((channelId) => {
    const liveProgram = programs.find(
      (program) => program.channelId === channelId && program.status === 'live',
    )
    return {
      channelId,
      title: liveProgram?.title ?? programs.find((program) => program.channelId === channelId)?.title ?? null,
      live: Boolean(liveProgram),
      liveProgram: liveProgram ?? null,
      replayCount: programs.filter(
        (program) => program.channelId === channelId && program.status === 'replay',
      ).length,
    }
  })
  return {
    generatedAt: new Date().toISOString(),
    current: programs[0] ?? null,
    programs,
    channels,
    failedChannels: [],
  }
}

/** 英文页把中文标题替换为由真实元数据派生的英文标签。 */
function localize(payload: LiveSectionPayload, locale: LocaleCode): LiveSectionPayload {
  if (locale === 'zh') return payload
  const programs: LiveProgram[] = localizePrograms(payload.programs, locale, COPIES[locale].live.sessionLabel)
  const channels = payload.channels.map((channel) => ({
    ...channel,
    title: channel.title && /[\u4e00-\u9fff]/.test(channel.title) ? null : channel.title,
    liveProgram: programs.find((program) => program.id === channel.liveProgram?.id) ?? null,
  }))
  const current = payload.current ? (programs.find((item) => item.id === payload.current?.id) ?? null) : null
  return { ...payload, programs, channels, current }
}

async function collect(): Promise<LiveSectionPayload> {
  const items = await fetchTmtLiveList(DEFAULT_LIMIT)
  return buildPayload(items)
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const locale: LocaleCode = query.locale === 'en' ? 'en' : 'zh'
  const force = query.force === '1'
  const cached = cache.get(locale)
  if (!force && cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.payload
  if (!force && inflight) return localize(await inflight, locale)
  const task = collect()
  inflight = task
  try {
    const payload = await task
    const localized = localize(payload, locale)
    cache.set(locale, { at: Date.now(), payload: localized })
    setResponseHeader(event, 'cache-control', 'public, max-age=30')
    return localized
  } finally {
    inflight = null
  }
})