import { fetchTopicFeed } from '../../utils/topic-feed'

/**
 * GET /api/news/topic —— 专题新闻数据（真实上游，SSR 与客户端共用）。
 * 结果缓存 5 分钟，避免每个访客都打上游；上游失败返回 502，不做假数据兜底。
 */
export default defineCachedEventHandler(
  async () => {
    const config = useRuntimeConfig()
    return await fetchTopicFeed({
      apiBase: config.tmtpostApiBase,
      appVersion: config.tmtpostAppVersion,
      topicId: String(config.public.newsTopicId ?? '7813251'),
      limit: 240
    })
  },
  {
    maxAge: 300,
    swr: true,
    name: 'news-topic',
    getKey: () => 'news-topic-feed'
  }
)