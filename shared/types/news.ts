export type NewsKind = 'article' | 'video' | 'flash'

export interface NewsItem {
  id: string
  title: string
  summary: string
  cover: string | null
  url: string
  source: string
  kind: NewsKind
  /** 已按 Asia/Shanghai 格式化的展示时间，保证 SSR 与客户端渲染一致 */
  publishedLabel: string
  /** 阅读量原始数值，按语言格式化展示；0 表示上游未提供 */
  readsCount: number
  durationSeconds: number | null
}

export interface TopicMeta {
  id: string
  title: string
  description: string
  url: string
}

export interface TopicFeed {
  topic: TopicMeta
  items: NewsItem[]
  fetchedAt: string
}

export interface UpstreamImage {
  url: string
}

export type ImageGroup = Record<string, UpstreamImage[]>

/** 上游 /v1/lists/tag 返回的条目（只声明用到的字段） */
export interface UpstreamItem {
  guid: string
  item_type: string
  title?: string
  main?: string
  summary?: string
  detail?: string
  duration?: string
  author_name?: string
  authors?: { username?: string }[]
  time_published?: string
  human_time_published?: string
  number_of_reads?: string | number
  thumb_image?: ImageGroup
  word_cover_image?: ImageGroup
  banner?: ImageGroup
}