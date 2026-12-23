/**
 * 直播板块数据类型（前后端共用）。
 * 数据全部来自保利威（POLYV）线上接口与观看页，不含任何本地占位数据。
 */

/** 直播/回放节目。 */
export interface LiveProgram {
  /** 稳定标识：直播为 `live-<channelId>`，回放为 `<channelId>-<videoPoolId>`。 */
  id: string
  channelId: string
  title: string
  status: 'live' | 'replay'
  /** 节目时长（秒），直播中为 null。 */
  durationSeconds: number | null
  /** 开播时间，ISO 8601（UTC），未知为 null。 */
  startedAt: string | null
  /** 封面图，保利威未给出可访问封面时为 null。 */
  coverUrl: string | null
  /** 可直接播放的媒体地址（HLS/m3u8 或 mp4），来自保利威回放列表；直播或未提供时为 null。 */
  mediaUrl: string | null
  /** 该场次官方观看页（钛媒体直播页，新窗口打开）。 */
  watchUrl: string
  /** 保利威匿名观看者 ID（该频道专用）；取不到时为 null，此时不挂播放器。 */
  viewerUid: string | null
}

/** 频道元数据。 */
export interface LiveChannel {
  channelId: string
  title: string | null
  live: boolean
  /** 该频道当前正在直播的节目（若在播）。 */
  liveProgram: LiveProgram | null
  /** 该频道回放节目数。 */
  replayCount: number
}

/** 直播板块接口响应。 */
export interface LiveSectionPayload {
  /** 服务端生成该响应的时刻，ISO 8601。 */
  generatedAt: string
  /** 默认选中播放的节目。 */
  current: LiveProgram | null
  /** 右侧「更多直播节目」列表（直播中在前，其余按开播时间倒序）。 */
  programs: LiveProgram[]
  channels: LiveChannel[]
  /** 采集失败的频道，便于运维定位；为空表示全部成功。 */
  failedChannels: { channelId: string; reason: string }[]
}