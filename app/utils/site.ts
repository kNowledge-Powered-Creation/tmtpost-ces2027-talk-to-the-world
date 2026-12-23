import raw from './speakers.json'

export type Locale = 'zh' | 'en'

export interface SpeakerSession {
  id: string
  dayLabel: { zh: string; en: string }
  time: string
  title: { zh: string; en: string }
  role: 'panel' | 'host' | 'keynote'
}

export interface Speaker {
  slug: string
  name: { zh: string; en: string }
  title: { zh: string; en: string }
  avatar: string
  sessions: SpeakerSession[]
}

export interface AgendaSession {
  id: string
  day: number
  dayLabel: { zh: string; en: string }
  time: string
  title: { zh: string; en: string }
  kind: 'session' | 'section'
  members: string[]
}

export const speakers: Speaker[] = raw.speakers
export const sessions: AgendaSession[] = raw.sessions

/** slug → speaker，详情页与议程嘉宾卡片共用同一份索引。 */
export const speakerIndex: Record<string, Speaker> = Object.fromEntries(
  speakers.map(s => [s.slug, s]),
)

/** 详情页 /speaker/:name 同时接受 slug、中文名、英文名。 */
export function resolveSpeaker(param: string): Speaker | undefined {
  const key = param.trim()
  const decoded = (() => {
    try {
      return decodeURIComponent(key)
    } catch {
      return key
    }
  })()
  return (
    speakerIndex[key] ??
    speakerIndex[decoded] ??
    speakers.find(s => s.name.zh === decoded) ??
    speakers.find(s => s.name.en.toLowerCase() === decoded.toLowerCase())
  )
}

/** 与某位嘉宾同场出现过的其他嘉宾（去重、排除本人）。 */
export function coPanelistsOf(person: Speaker): Speaker[] {
  const ids = new Set(person.sessions.map(s => s.id))
  const slugs = new Set<string>()
  for (const session of sessions) {
    if (!ids.has(session.id)) continue
    for (const member of session.members) {
      if (member !== person.slug) slugs.add(member)
    }
  }
  return [...slugs].map(slug => speakerIndex[slug]).filter((s): s is Speaker => Boolean(s))
}

export const roleLabel: Record<SpeakerSession['role'], { zh: string; en: string }> = {
  panel: { zh: '对话嘉宾', en: 'Panelist' },
  host: { zh: '主持嘉宾', en: 'Moderator' },
  keynote: { zh: '演讲嘉宾', en: 'Speaker' },
}
