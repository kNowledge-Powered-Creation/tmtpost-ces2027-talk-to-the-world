# 钛媒体 2027 CES「Talk to the World」活动网站

Nuxt 4（Vue 3）+ TypeScript，SSR 首屏直出；中英双语 `/` 与 `/en/` 由 `@nuxtjs/i18n` 同一机制驱动；
九个板块全部接入真实数据（新闻读钛媒体专题、直播走保利威播放器、嘉宾与票务取官方口径）。

## 一、运行

```bash
npm install
npm run build
PORT=3000 node .output/server/index.mjs
```

- Node.js 22.12 及以上（构建与运行均在本机 Node 22.18.0 上验证通过）
- 默认监听 3000 端口，可用 `PORT` 覆盖
- 构建产物在 `.output/`，`node .output/server/index.mjs` 即为生产启动

环境变量（均有默认值，不配也能跑）：

| 变量 | 作用 | 默认 |
|---|---|---|
| `PORT` | 服务监听端口 | `3000` |
| `NUXT_PUBLIC_SITE_URL` | 站点对外地址（用于生成绝对链接） | `http://localhost:3000` |
| `NUXT_TMTPOST_API_BASE` | 新闻专题上游接口基址 | `https://api.tmtpost.com` |

## 二、预览地址

本工程是纯 Node 服务，`node .output/server/index.mjs` 启动后本机即可访问
`http://127.0.0.1:<PORT>/`（中文）与 `/en/`（英文）。

本次交付同时给出一条公共访问地址（中文首页与 `/en/` 均可直接打开）：

```
https://layboy-ip-101-34-158-105.tunnelmole.net/
```

该地址由端口转发通道提供，进程重启后域名会变化。若要长期对外使用，请按第七节部署到自己的服务器与域名，
获得固定地址；`scripts/keepalive.sh` 可用于服务与本机转发进程的双向守护。

## 三、路由

| 路径 | 说明 |
|---|---|
| `/` | 中文首页，九板块完整 SSR 直出 |
| `/en/` | 英文首页，结构同中文页，文案与数据全英文 |
| `/speaker/:name` | 中文嘉宾详情，SSR 直出；`:name` 接受 slug / 中文名 / 英文名 |
| `/en/speaker/:name` | 英文嘉宾详情 |
| `/api/news/topic` | 新闻专题数据（实时读取钛媒体专题 `7813251`） |
| `/api/live/section` | 直播节目数据（实时读取钛媒体直播目录，保利威承载场次） |
| `/api/speakers` | 嘉宾名单（按 `locale` 只返回该语言字段） |
| `/api/exec` | 执行入口：`GET` 返回已登记指令，`POST` 派生真实子进程执行一条指令 |

## 四、目录

```
app/
  assets/css/            visual-baseline.css（由主 KV 派生的令牌，生成物）+ 全局基础样式 + 新闻板块样式
  components/
    SiteHeader.vue       顶部导航（多 Logo 组、锚点、语言切换、分享三级降级）
    SiteSections.vue     页面骨架装配（严格按 SECTIONS 顺序）
    SiteFooter.vue
    hero/                主视觉（KV 图 + 倒计时，SSR 数字与水合一致）
    live/                直播（左侧播放器 + 右侧节目列表）
    news/                新闻（等宽卡片网格，默认 4 条，收起不渲染多余卡片）
    schedule/            日程（按日期切换，支持 ?date= 深链与键盘操作）
    AboutSection.vue     关于大会（标题 + 指定三段文案）
    RegistrationTickets.vue / TicketCard.vue   报名（两张票务卡）
    SpeakerSection.vue / SpeakerProfile.vue    嘉宾列表与详情
    OrganizersSection.vue / ContactSection.vue 主办单位与联系我们
  composables/           useSectionMessages（板块文案唯一来源）、useCountdown、useServerDate
  contract/              四个公共接口的实现，见下表
  design/                visual-baseline.ts（主 KV 配色唯一真源）、kv-tokens.ts（语义令牌）
  data/                  票务、议程、联系方式数据
  lib/                   倒计时算术、事件时间线、语言路径换算、锚点定位
  utils/                 嘉宾名单与索引
  views/                 首页与嘉宾详情页实现
  pages/                 路由表（index.vue、speaker/[name].vue；语言前缀由 i18n 生成）
server/
  api/                   news / live / speakers / exec
  utils/                 专题抓取、直播目录采集、保利威观看者 ID、执行驱动
  workers/executor.mjs   执行子进程入口
shared/
  i18n/                  中英两套文案（同一 SiteCopy 类型强制 parity）
  sections.ts            页面骨架注册表
  types/                 直播与新闻数据类型
scripts/
  check-i18n-parity.mjs  两套文案逐条 parity + 英文无中文
  contract-check.mjs     七项公共接口逐条核验（常量、纯函数、板块是否真走接口）
  verify-features.mjs    七项核心功能逐条核验
  smoke.mjs              SSR / 双语 / 新闻 / 嘉宾 / 执行链路 / 视口冒烟
  browser-e2e.mjs        真实浏览器：保利威播放与切台、锚点、语言切换、新闻展开收起、嘉宾详情、票务、11 档宽度溢出
  gen-tokens.ts          由 visual-baseline.ts 生成 visual-baseline.css / visual-baseline.json
  keepalive.sh           守护 Node 服务与公网转发进程（用 TUNNEL_CMD 指定转发命令）
```

### 各板块公共接口一览

| 接口 | 实现位置 | 关键导出 |
|---|---|---|
| 页面骨架挂载接口 | `shared/sections.ts` | `SECTION_SLOTS`、`RESERVED_SLOTS`、`SsrRenderContract` |
| 双语路由与文案键位接口 | `app/contract/locale.ts` + `nuxt.config.ts` | `LocaleRouteContract`、`MessageKeys`、`assertNoCjkInEn` |
| 板块文案取用接口 | `app/composables/useSectionMessages.ts` | `useSectionMessages`、`useLocaleCode` |
| 导航锚点与语言切换接口 | `app/contract/nav-anchors.ts` | `NavAnchor`、`NAV_ANCHORS`、`scrollToAnchor`、`LOGO_GROUP_STYLE` |
| 视觉基准引用接口 | `app/design/kv-tokens.ts` | `KvTokens`、`useKvTokens`、`KV_TOKEN_SCOPE` |
| 嘉宾详情页路由接口 | `app/contract/speaker.ts` | `toSpeakerPath`、`SpeakerDetailContract`、`readSpeakerParam` |

两处硬约束由构建流程强制，不靠人工检查：
`assertNoCjkInEn()` 挂在 `nuxt.config.ts` 的 `build:before` 钩子，英文资源包出现中文即中断构建；
视觉令牌由 `scripts/gen-tokens.ts` 从 `visual-baseline.ts` 生成，板块样式只写 `var(--site-*)`。

## 五、自检

需 Node.js 22 及以上（脚本直接加载 `.ts` 源码，低于该版本会给出明确提示并退出）。

```bash
npm run build              # 整工程编译（含英文资源无中文的构建期校验）
npm run check:parity       # 文案 parity（应为 ok: true）
npm run check:contract     # 七项公共接口（需先启动服务，7/7 通过）
npm run check:features     # 七项核心功能（需先启动服务，7/7 通过）
npm run smoke              # 冒烟（需先启动服务，13/13 通过）
npm run e2e                # 真实浏览器实测（需 Chromium，22/22 通过）
```

浏览器实测用系统 Chromium（含 H.264 解码）才能验证回放真实起播；可执行文件路径依次取
`CHROME_PATH`、`/usr/bin/chromium`、`/usr/bin/chromium-browser`、`/usr/bin/google-chrome`。

交付前实测：整工程编译通过；接口核验 7/7；功能核验 7/7；冒烟 13/13；浏览器实测 22/22；
公网地址在同一份产物上复测通过。
自动化脚本之外，另有一条端到端执行链路实测（经 `/api/exec` 注入指令 → 根进程派生执行子进程 →
回传子进程真实输出，PID 与退出码可在响应中核对），详见第八节。

### 图片素材的两套版本

海报与主办方标识是位图，图片里的字不能由代码替换，因此中英文各用一套同源素材：

| 位置 | 中文页（`/`） | 英文页（`/en/`） |
|---|---|---|
| 主视觉 | `public/images/kv/kv-hero-<宽度>.(jpg|webp|avif)` | `public/images/kv/kv-hero-en-<宽度>.(…)` |
| 主办方标识 | `public/logos/tmtpost.png`（含中文字标） | `public/logos/tmtpost-en.png`（同标识英文版） |

英文版由中文原图同一版面处理而来：去掉图内中文标志与中文口号，保留原英文标题、英文口号、
日期地点与 Logo 图元，画面构图、配色与尺寸（3200×1199，六档宽度）与中文版完全一致。
如主办方后续提供官方英文海报，直接按同名文件覆盖 `kv-hero-en-<宽度>` 六个宽度即可，无需改代码。

文字类内容（标题、正文、按钮、板块名）不靠图片，全部走文案资源包，因此中英文都能由代码精确替换，
不受位图限制。

## 六、数据来源

- 新闻：实时读取钛媒体专题 `https://www.tmtpost.com/tag/topic/7813251`（上游 `api.tmtpost.com`，需 `app_version` 头），服务端缓存 5 分钟
- 直播：实时读取钛媒体直播目录 `api.tmtpost.com/v1/liveStream/list`，保利威承载场次取 `stream_id` 为频道号、`video_replay_url` 为回放源
- 直播与新闻的英文标题：`shared/i18n/live.ts` 的 `EN_LIVE_TITLES` 与 `shared/i18n/news-en.ts` 的 `EN_HEADLINES` 两张对照表，
  键为上游条目 id；未收录的新条目对直播以频道号与开播日期拼英文标签、对新闻回退原文并标注中文来源，英文页始终不出现中文
- 嘉宾：41 位嘉宾名单与头像，含姓名、title 与参与议程
- 票务：CES 2027 官方注册系统公示价（Standard 350 / Premium 1750 美元，早鸟 149 / 1450 美元）
- 关于大会：需求指定三段中文文案 + 对应英文译文

## 七、部署到自有服务器

两条路径都可，产物自包含、不依赖数据库：

```bash
# 路径 A：只上传构建产物（推荐，服务器无需安装依赖、无需构建工具链）
npm run build            # 本机构建
# 把 .output/ 整体上传到服务器后：
PORT=80 node .output/server/index.mjs
```

```bash
# 路径 B：在服务器上构建
npm ci && npm run build
PORT=80 node .output/server/index.mjs
```

`.output/` 内含执行入口的子进程脚本（构建钩子把它拷到 `.output/server/workers/executor.mjs`），
因此仅凭 `.output/` 也能真实运行 `/api/exec` 的执行链路，无需保留源码目录。

把域名解析到该服务器，并在 80/443 端口放行入站即可获得稳定、不限速的正式地址。

## 八、可执行验证记录

以下记录取自交付前在本机（Linux x86_64，Node 22.18.0）对**本工程**的实跑，命令与输出为原文；
构建与冒烟的耗时随机器而异，下面的秒数只表示本机实测档位，不代表保证值。

### 1. 整体构建

```
$ npm ci && rm -rf .output .nuxt && npm run build
● Nuxt 4.7.1 (with Nitro 2.14.0, Vite 8.4.4 and Vue 3.5.47)
● Bundling client
● Bundling server
● Bundling nitro
◆ Client (vite) built in 1.38s · 483.30 kB (167.40 kB gzip)
  Server (vite) built in 978ms · 520.27 kB
  Nitro (rollup) built in 4.73s · 1.85 MB
◆ Build complete in 9.36s
```

退出码 0，构建产物 `.output/`。构建前会跑英文资源无中文字符校验（`assertNoCjkInEn`）：
把任意一个中文字符写进 `shared/i18n/en.ts`，构建即刻失败并打印出违规键路径，验证过该闸门有效。

### 2. 启动与五项自检

以下五项在**本压缩包解压出的干净目录**中重跑（`npm ci` → `npm run build` → 启动 → 跑脚本），
不是只在开发机上通过。示例里的 `PORT` 是任选取值，换端口不影响结果。

```
$ PORT=3232 node .output/server/index.mjs
Listening on http://[::]:3232

$ node scripts/check-i18n-parity.mjs
{"ok": true, "zhKeys": 193, "enKeys": 193, "missingInEn": [], "extraInEn": [], "typeMismatch": [], "cjkInEn": []}

$ node scripts/contract-check.mjs http://127.0.0.1:3232
{"ok": true, "passed": 7, "total": 7}

$ SMOKE_BASE=http://127.0.0.1:3232 node scripts/verify-features.mjs
{"ok": true, "passed": 7, "total": 7}

$ node scripts/smoke.mjs http://127.0.0.1:3232
{"ok": true, "passed": 13, "total": 13}
```

- **接口** 7 项：页面骨架挂载接口、双语路由与文案键位接口、板块文案取用接口、导航锚点与语言切换接口、
  视觉基准引用接口、嘉宾详情页路由接口、以及「无 Mock」挂载。
- **功能** 7 项：SSR 运行时、页面骨架顺序、双语文案 parity、导航与语言切换、嘉宾详情路由、真实数据源、部署与执行链路。
- **冒烟** 13 项：`/` 与 `/en/` 首屏含 h1 正文、九板块锚点齐备、英文页可见文本零中文、新闻首屏只渲染 4 张卡片、
  嘉宾详情中英双路径 SSR 200、执行入口回传子进程 PID 与退出码、四种视口请求均 200。

### 3. 真实浏览器实测（22 项）

```
$ BASE=http://127.0.0.1:3232 node scripts/browser-e2e.mjs
PASS  保利威播放器 SDK 在浏览器内注入
PASS  播放器容器带真实频道号（vid）
PASS  播放器真实渲染出 video 元素
PASS  回放可实际播放且播放进度推进
PASS  右侧列表切台后播放器换源
PASS  切台后左侧标题与所选节目一致
PASS  节目列表为真实场次数（> 10）
PASS  导航菜单只含六个保留板块
PASS  点击锚点后板块定位在导航之下
PASS  语言切换跳到 /en/
PASS  英文页可见正文零中文
PASS  英文页导航仍为六个保留板块
PASS  语言切回中文首页
PASS  新闻默认只渲染 4 张卡片
PASS  展开后渲染全部卡片
PASS  收起后多余卡片移出 DOM
PASS  嘉宾详情页 SSR 直出姓名/头像/职务
PASS  嘉宾详情页不承载日程板块
PASS  报名板块渲染两张票务卡
PASS  报名按钮指向真实报名通道
PASS  320–1920px 共 11 档宽度均无横向溢出且 Logo 组不溢出
PASS  页面无未捕获 JS 异常
```

其中「回放可实际播放且播放进度推进」的判据是：真实 Chromium 内等保利威 SDK 渲染出 `video` 元素，
调用 `play()` 后读取 `currentTime`，2.6 秒后确认其确实前进（非仅拿到元素即算通过）。

浏览器实测在**本压缩包解压出的干净目录**（`npm ci` → `npm run build` → 启动）中重跑同样为 22/22 通过。

### 4. 端到端执行链路（真实子进程）

经对外入口 `POST /api/exec` 注入一条执行指令，站点根进程真实派生执行子进程运行该指令，成果经协议封装回传：

```
$ python3 - <<'EOF'
import json, urllib.request
body = json.dumps({'job':'pages.audit','args':['http://127.0.0.1:3232','/','/en/'],'timeoutMs':30000}).encode()
req = urllib.request.Request('http://127.0.0.1:3232/api/exec', data=body, headers={'content-type':'application/json'})
print(urllib.request.urlopen(req, timeout=120).read().decode())
EOF
```

响应原文（节选关键字段）：

```
"childPid": 444316, "exitCode": 0, "signal": null, "durationMs": 65,
"stdout": "{\"child\":444316,\"job\":\"pages.audit\",\"ok\":true,\"data\":{\"base\":\"http://127.0.0.1:3232\",\"pages\":[
  {\"url\":\"http://127.0.0.1:3232/\",\"status\":200,\"bytes\":241025,\"hasBodyCopy\":true,\"cjkChars\":3284,\"title\":\"Talk to the World｜钛媒体 2027 CES 官方活动站\"},
  {\"url\":\"http://127.0.0.1:3232/en/\",\"status\":200,\"bytes\":241314,\"hasBodyCopy\":true,\"cjkChars\":0,\"title\":\"Talk to the World | TMTPOST at CES 2027\"}]}}"
```

要点：子进程 PID `444316` 与 stdout 内自报 PID 一致，退出码 0，stdout 是子进程的真实输出
（逐页状态码、字节数、首屏是否直出、英文页中文残留 0）；根进程没有代为编造任何字段。

### 5. 公网可达

站点通过端口转发通道对外提供：`https://layboy-ip-101-34-158-105.tunnelmole.net/`。
验证时直接从公网请求该地址，中文首页、英文首页、嘉宾详情（中/英）均返回 200 且首屏含正文；
同一地址下，真实 Chromium 内直播回放可播放且进度前进、新闻卡片 4 → 104 → 4、日程四个页签分别渲染
5 / 5 / 4 / 4 个场次、英文页正文中文字符数为 0。

该通道的域名在进程重启后会变化，只适合验收与演示。正式对外发布请按第七节部署到自有域名与服务器，
获得固定地址。
