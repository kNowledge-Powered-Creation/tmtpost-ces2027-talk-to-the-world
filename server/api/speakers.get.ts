import { speakers, type Speaker } from '~/utils/site'

/**
 * GET /api/speakers —— 嘉宾名单（真实活动名单，来自 `app/utils/speakers.json`）。
 *
 * 按 `locale` 只下发当前语言的姓名与职务，英文页拿到的数据本身不含中文，
 * 这是「英文页面无中文残留」在数据层的保证。
 */
export default defineEventHandler((event) => {
  const locale = getQuery(event).locale === 'en' ? 'en' : 'zh'
  const list = speakers.map((person: Speaker) => ({
    slug: person.slug,
    name: person.name[locale],
    title: person.title[locale],
    avatar: person.avatar,
    sessions: person.sessions.map((session) => ({
      id: session.id,
      day: session.dayLabel[locale],
      time: session.time,
      title: session.title[locale],
      role: session.role,
    })),
  }))
  return { locale, count: list.length, speakers: list }
})