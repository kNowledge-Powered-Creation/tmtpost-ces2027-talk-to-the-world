import type { LiveProgram } from '~~/shared/types/live'
import { resolveViewerUid } from './polyv'

/**
 * 钛媒体活动直播目录采集。
 *
 * 数据源：https://api.tmtpost.com/v1/liveStream/list（钛媒体官方直播列表接口，需 `app_version` 头）。
 * 条目 `stream_source` 为 `polyv` 表示该场直播由保利威承载，`stream_id` 即保利威频道号；
 * 已结束场次给出 `video_replay_url`（真实回放 mp4）。播放与观看页均指向保利威。
 */

const TMT_LIVE_API = 'https://api.tmtpost.com/v1/liveStream'
const TMT_WATCH_BASE = 'https://www.tmtpost.com/watch'
const REQUEST_TIMEOUT_MS = 8000

const FIELDS = [
  'status',
  'stream_source',
  'stream_id',
  'live_status',
  'is_replay',
  'video_replay_url',
  'video_replay_duration',
  'video_image',
  'replay_image',
  'time_start',
  'time_end',
  'share_link',
]

export interface TmtLiveItem {
  guid: string
  key: string
  title: string
  stream_id?: string
  stream_source?: string
  live_status?: string
  is_replay?: boolean
  video_replay_url?: string
  video_replay_duration?: string | null
  video_image?: { original?: { url?: string }[] }
  replay_image?: { original?: { url?: string }[] }
  time_start?: string
  time_end?: string
  share_link?: string
}

export async function fetchTmtLiveList(limit: number): Promise<TmtLiveItem[]> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(
      `${TMT_LIVE_API}/list?limit=${limit}&fields=${encodeURIComponent(FIELDS.join(';'))}`,
      {
        headers: {
          accept: 'application/json',
          // 缺少该头时接口返回 406「miss app_version header」。
          app_version: '1.0',
          'user-agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
        },
        signal: controller.signal,
      },
    )
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const payload = (await response.json()) as { data?: TmtLiveItem[] }
    if (!Array.isArray(payload.data)) throw new Error('响应缺少 data 数组')
    return payload.data
  } finally {
    clearTimeout(timer)
  }
}

function httpUrl(url?: string): string | null {
  if (!url) return null
  if (url.startsWith('http:') || url.startsWith('https:')) return url
  if (url.startsWith('//')) return `https:${url}`
  return null
}

/** 目录条目 → 播放节目；无回放地址且非直播的场次不纳入播放列表。 */
export function toProgram(item: TmtLiveItem): LiveProgram | null {
  const channelId = item.stream_id?.trim()
  if (!channelId || !item.title) return null
  const live = item.live_status === 'live_ing'
  const mediaUrl = live ? null : httpUrl(item.video_replay_url)
  if (!live && !mediaUrl) return null
  const duration = Number(item.video_replay_duration)
  return {
    id: item.key || `${channelId}-${item.time_start ?? 'na'}`,
    channelId,
    title: item.title.trim(),
    status: live ? 'live' : 'replay',
    durationSeconds: Number.isFinite(duration) && duration > 0 ? duration : null,
    startedAt: item.time_start && /^\d+$/.test(item.time_start)
      ? new Date(Number(item.time_start) * 1000).toISOString()
      : null,
    coverUrl: httpUrl(item.replay_image?.original?.[0]?.url) ?? httpUrl(item.video_image?.original?.[0]?.url),
    mediaUrl,
    watchUrl: item.share_link || `${TMT_WATCH_BASE}/${item.key}`,
    viewerUid: null,
  }
}

/** 给节目补上该频道的保利威观看者 ID（同频道只解析一次）。 */
export async function attachViewerUids(programs: LiveProgram[]): Promise<LiveProgram[]> {
  const channels = [...new Set(programs.map((program) => program.channelId))]
  const resolved = new Map<string, string | null>()
  await Promise.all(
    channels.map(async (channelId) => {
      resolved.set(channelId, await resolveViewerUid(channelId))
    }),
  )
  return programs.map((program) => ({ ...program, viewerUid: resolved.get(program.channelId) ?? null }))
}

/** 直播中优先，其余按开播时间倒序。 */
export function sortPrograms(programs: LiveProgram[]): LiveProgram[] {
  return [...programs].sort((left, right) => {
    if (left.status !== right.status) return left.status === 'live' ? -1 : 1
    const leftTime = left.startedAt ? Date.parse(left.startedAt) : Number.NEGATIVE_INFINITY
    const rightTime = right.startedAt ? Date.parse(right.startedAt) : Number.NEGATIVE_INFINITY
    return rightTime - leftTime
  })
}
