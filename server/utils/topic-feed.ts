import type { TopicFeed, UpstreamItem } from '#shared/types/news'
import { mapUpstreamList } from '#shared/utils/news'

/**
 * 服务端专题取数：分页拉全专题条目并映射为卡片数据。
 * 上游约定：必须带 app_version 头（否则 406），guid 与 tag_guid 必须同时给（否则 400）。
 */

interface FetchOptions {
  apiBase: string
  appVersion: string
  topicId: string
  limit?: number
}

interface UpstreamPage {
  data?: UpstreamItem[]
  cursor?: { total?: number | string }
}

const SUBTYPES = 'post;atlas;video_article;fm_audios;tag-special;word'
const IMAGE_QUERY = '["448_252","512_288","800_450"]'
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

export async function fetchTopicFeed({
  apiBase,
  appVersion,
  topicId,
  limit = 240
}: FetchOptions): Promise<TopicFeed> {
  const collected: UpstreamItem[] = []
  let offset = 0
  let total = 0

  while (collected.length < limit) {
    const params = new URLSearchParams({
      guid: topicId,
      tag_guid: topicId,
      limit: String(Math.min(24, limit - collected.length)),
      offset: String(offset),
      subtype: SUBTYPES,
      thumb_image_size: IMAGE_QUERY,
      atlas_cover_image_size: IMAGE_QUERY,
      atlas_image_size: IMAGE_QUERY,
      word_image_size: IMAGE_QUERY,
      post_fields:
        'access;authors;number_of_reads;is_pro_post;is_paid_special_column_post;available;',
      word_fields: 'word_cover_image;number_of_comments;',
      video_article_fields: 'main;authors;number_of_reads;number_of_comment'
    })

    const listResponse = await fetch(`${apiBase}/v1/lists/tag?${params}`, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json, text/plain, */*',
        Referer: `https://www.tmtpost.com/tag/topic/${topicId}`,
        app_version: appVersion
      }
    })
    if (!listResponse.ok) {
      throw new Error(`专题列表接口返回 ${listResponse.status}：${await listResponse.text()}`)
    }

    const page = (await listResponse.json()) as UpstreamPage
    const rows = page.data ?? []
    if (page.cursor?.total != null) total = Number(page.cursor.total)
    if (rows.length === 0) break
    collected.push(...rows)
    offset += rows.length
    if (total > 0 && offset >= total) break
  }

  const metaResponse = await fetch(`${apiBase}/v1/tags/special_report/${topicId}`, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/json, text/plain, */*',
      app_version: appVersion
    }
  })
  if (!metaResponse.ok) {
    throw new Error(`专题信息接口返回 ${metaResponse.status}：${await metaResponse.text()}`)
  }
  const meta = (await metaResponse.json()) as {
    data?: { guid: string; tag: string; description: string }
  }

  return {
    topic: {
      id: meta.data?.guid ?? topicId,
      title: meta.data?.tag ?? '',
      description: meta.data?.description ?? '',
      url: `https://www.tmtpost.com/tag/topic/${topicId}`
    },
    items: mapUpstreamList(collected),
    fetchedAt: new Date().toISOString()
  }
}