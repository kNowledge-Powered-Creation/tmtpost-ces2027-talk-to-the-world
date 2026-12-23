import type { ImageGroup, NewsItem, NewsKind, UpstreamItem } from '../types/news'

const KIND_BY_ITEM_TYPE: Record<string, NewsKind> = {
  post: 'article',
  atlas: 'article',
  'tag-special': 'article',
  video_article: 'video',
  fm_audios: 'video',
  word: 'flash'
}

const PREFERRED_IMAGE_SIZES = ['512_288', '448_252', '800_450', 'original']

/** 上游标题/摘要含标签与实体，统一归一化为纯文本，maxLength=0 表示不截断。 */
function normalizeText(raw: string | undefined, maxLength: number): string {
  if (!raw) return ''
  const text = raw
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
  return maxLength > 0 && text.length > maxLength ? `${text.slice(0, maxLength)}…` : text
}

/** 三种条目类型的图片位（缩略图 / 快报封面 / 视频横幅）按清晰度优先取第一张。 */
function pickCover(item: UpstreamItem): string | null {
  const groups: (ImageGroup | undefined)[] = [item.thumb_image, item.word_cover_image, item.banner]
  for (const group of groups) {
    if (!group) continue
    for (const size of PREFERRED_IMAGE_SIZES) {
      const first = group[size]?.[0]
      if (first) return first.url
    }
    for (const entry of Object.values(group)) {
      if (entry[0]) return entry[0].url
    }
  }
  return null
}

const zhDateTime = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
})

/** 上游给 epoch 秒或 "2026.1.23 19:27"，统一为 "2026.01.23 19:27"。 */
function formatPublished(epochSeconds: string | undefined, fallback: string | undefined): string {
  const epoch = Number(epochSeconds)
  if (Number.isFinite(epoch) && epoch > 0) {
    return zhDateTime.format(new Date(epoch * 1000)).replace(/\//g, '.')
  }
  return fallback ?? ''
}

export function mapUpstreamItem(item: UpstreamItem): NewsItem | null {
  const title = normalizeText(item.title ?? item.main, 0)
  const kind = KIND_BY_ITEM_TYPE[item.item_type]
  if (!title || !kind) return null

  // 文章用 summary，快报只有 detail；视频无摘要时留空，由版面固定高度兜住。
  const summarySource = kind === 'article' ? item.summary ?? item.detail : item.detail
  const duration = Number(item.duration)
  const path =
    kind === 'video'
      ? `/video/${item.guid}.html`
      : kind === 'flash'
        ? `/nictation/${item.guid}.html`
        : `/${item.guid}.html`

  return {
    id: item.guid,
    title,
    summary: normalizeText(summarySource, 84),
    cover: pickCover(item),
    url: `https://www.tmtpost.com${path}`,
    source: item.author_name ?? item.authors?.[0]?.username ?? '钛媒体',
    kind,
    publishedLabel: formatPublished(item.time_published, item.human_time_published),
    readsCount: Number(item.number_of_reads) > 0 ? Number(item.number_of_reads) : 0,
    durationSeconds: kind === 'video' && Number.isFinite(duration) && duration > 0 ? duration : null
  }
}

/** 上游多 subtype 混排可能重复推送同一条，按 guid 去重并丢弃无法映射的条目。 */
export function mapUpstreamList(items: UpstreamItem[]): NewsItem[] {
  const seen = new Set<string>()
  const out: NewsItem[] = []
  for (const item of items) {
    const mapped = mapUpstreamItem(item)
    if (!mapped || seen.has(mapped.id)) continue
    seen.add(mapped.id)
    out.push(mapped)
  }
  return out
}