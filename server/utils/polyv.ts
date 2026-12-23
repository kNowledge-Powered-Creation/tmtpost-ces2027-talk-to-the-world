/**
 * 保利威（POLYV）观看者身份采集。
 *
 * 保利威播放器初始化除频道号（`vid`）外还需要一个匿名观看者 ID（`uid`），
 * 它由保利威按频道下发的免鉴权观看接口给出：
 *   https://livejson.polyv.net/service/v3/restrict_0_<channelId>.json  → { userId }
 * 缺少 uid 时播放器直接报 `LIVE-#001`，因此服务端先取 uid 再下发页面。
 *
 * uid 按频道缓存 30 分钟：同一频道的 uid 稳定，不必每次请求都打上游。
 */

const RESTRICT_URL = 'https://livejson.polyv.net/service/v3/restrict_0_'
const REQUEST_TIMEOUT_MS = 6000
const UID_TTL_MS = 30 * 60_000

const uidCache = new Map<string, { uid: string; at: number }>()

interface RestrictPayload {
  userId?: string
  canWatch?: boolean
  errorCode?: string
}

/** 取某频道的匿名观看者 ID；上游不可用时返回 null（页面退化为不挂播放器）。 */
export async function resolveViewerUid(channelId: string): Promise<string | null> {
  if (!/^\d+$/.test(channelId)) return null
  const cached = uidCache.get(channelId)
  if (cached && Date.now() - cached.at < UID_TTL_MS) return cached.uid

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(`${RESTRICT_URL}${channelId}.json`, {
      headers: {
        accept: 'application/json',
        referer: 'https://player.polyv.net/',
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
      },
      signal: controller.signal,
    })
    if (!response.ok) return null
    const payload = (await response.json()) as RestrictPayload
    const uid = payload.userId?.trim()
    if (!uid) return null
    uidCache.set(channelId, { uid, at: Date.now() })
    return uid
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * 批量取 uid：按频道去重后并发解析，单频道失败不影响其余频道。
 * 返回 `频道号 → uid`（取不到的频道不入表）。
 */
export async function resolveViewerUids(channelIds: readonly string[]): Promise<Record<string, string>> {
  const unique = [...new Set(channelIds.filter((id) => /^\d+$/.test(id)))]
  const entries = await Promise.all(
    unique.map(async (channelId) => [channelId, await resolveViewerUid(channelId)] as const),
  )
  const resolved: Record<string, string> = {}
  for (const [channelId, uid] of entries) {
    if (uid) resolved[channelId] = uid
  }
  return resolved
}