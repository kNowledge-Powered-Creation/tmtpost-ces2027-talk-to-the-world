/**
 * 2027 CES "Talk to the World" agenda content.
 *
 * Content basis: the organiser's published CES 2027 run (Jan 6–9, PST, LVCC
 * Central Hall booth 27524), the three Media Stage forum days, the TMTPOST
 * Select roadshow on the afternoon of Jan 8, and China Innovation Night on the
 * evening of Jan 7. Session start clocks are published by the organiser closer to
 * the show, so sessions carry a slot bucket and `time: null` until then; only the
 * show-floor opening hours are fixed.
 */
import type { AgendaDay } from '~/components/schedule/types'

const VENUE_STAGE = { zh: 'LVCC Central Hall 27524 · Media Stage', en: 'LVCC Central Hall 27524 · Media Stage' }
const VENUE_FLOOR = { zh: 'Las Vegas Convention Center 全馆', en: 'Las Vegas Convention Center, all halls' }
const VENUE_SPHERE = { zh: 'Las Vegas · Sphere', en: 'Las Vegas · Sphere' }
const VENUE_TOP = { zh: 'Las Vegas · TOP of the World', en: 'Las Vegas · TOP of the World' }

export const agendaDays: AgendaDay[] = [
  {
    date: '2027-01-06',
    index: 'DAY 01',
    weekday: { zh: '周三', en: 'Wed' },
    dateLabel: { zh: '1月6日', en: 'Jan 6' },
    theme: { zh: '趋势定义日', en: 'Trend Definition Day' },
    sessions: [
      {
        id: 'd1-floor-open',
        slot: 'allday',
        time: '10:00',
        endTime: '18:00',
        kind: 'expo',
        title: { zh: 'CES 2027 开展 · 展馆开放', en: 'CES 2027 show floor opens' },
        summary: {
          zh: 'CES 迎来第 60 届，展馆 10:00 开放。钛媒体内容与视频团队自开展日起进行现场探展与直播。',
          en: 'CES marks its 60th edition. Halls open at 10:00; the TMTPost editorial and video teams run on-site tours and live coverage from day one.'
        },
        venue: VENUE_FLOOR,
        speakers: [],
        badge: null
      },
      {
        id: 'd1-opening',
        slot: 'morning',
        time: null,
        endTime: null,
        kind: 'keynote',
        title: {
          zh: '开幕论坛｜从 CES 60 周年到 AI 进厂方式',
          en: 'Opening Forum — From CES at 60 to AI on the Factory Floor'
        },
        summary: {
          zh: '回看 CES 六十年推动产业底层逻辑更替的路径，讨论 AI 如何从发布会走进产线、门店与家庭，重塑产业的组织方式与价值分配。',
          en: 'A look at how six decades of CES reset the foundations of industry, and how AI moves from launch stage into production lines, stores and homes — reshaping how industry organises work and distributes value.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd1-agent',
        slot: 'morning',
        time: null,
        endTime: null,
        kind: 'panel',
        title: {
          zh: '工业智能体进入生产场景：从「能演示」到「能交付」',
          en: 'Industrial Agents in Production: From Demo to Delivery'
        },
        summary: {
          zh: '工业智能体落地生产场景后的实际应用与边界，讨论数据、接口与责任如何在真实产线上对齐。',
          en: 'Where industrial agents actually land in production, and how data, interfaces and accountability line up on a live line.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd1-edge',
        slot: 'afternoon',
        time: null,
        endTime: null,
        kind: 'panel',
        title: {
          zh: '端侧 AI 与下一代智能终端的产品机会',
          en: 'On-Device AI and the Next Generation of Smart Terminals'
        },
        summary: {
          zh: '端侧算力、模型压缩与交互形态变化叠加后，新一代终端的产品定义、定价与出货节奏。',
          en: 'How shifting on-device compute, model compression and interaction models reshape product definition, pricing and shipment cadence for the next terminal generation.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd1-lenovo',
        slot: 'evening',
        time: null,
        endTime: null,
        kind: 'keynote',
        title: { zh: '联想 Tech World @ CES', en: 'Lenovo Tech World @ CES' },
        summary: {
          zh: '联想在 Sphere 举办 Tech World，混合式 AI 在个人设备与企业场景中的应用仍是核心议题。',
          en: 'Lenovo hosts Tech World at Sphere, with hybrid AI across personal devices and enterprise scenarios again at the centre of the agenda.'
        },
        venue: VENUE_SPHERE,
        speakers: [],
        badge: { zh: 'CES 官方主题演讲', en: 'Official CES keynote' }
      }
    ]
  },
  {
    date: '2027-01-07',
    index: 'DAY 02',
    weekday: { zh: '周四', en: 'Thu' },
    dateLabel: { zh: '1月7日', en: 'Jan 7' },
    theme: { zh: '未来产业日', en: 'Future Industry Day' },
    sessions: [
      {
        id: 'd2-tour',
        slot: 'morning',
        time: null,
        endTime: null,
        kind: 'live',
        title: { zh: '探展直播｜具身智能与物理 AI 现场样本', en: 'Live Floor Tour — Embodied Intelligence and Physical AI' },
        summary: {
          zh: '带着镜头走进展台，找可量产的机器人本体、关节模组与传感器方案，现场追问交付与成本。',
          en: 'A camera-led walk through the booths in search of shippable robot bodies, joint modules and sensor stacks — with delivery and cost questions asked on the spot.'
        },
        venue: VENUE_FLOOR,
        speakers: [],
        badge: { zh: '中英双语直播', en: 'Bilingual live stream' }
      },
      {
        id: 'd2-embodied',
        slot: 'morning',
        time: null,
        endTime: null,
        kind: 'panel',
        title: { zh: '具身智能量产之路：工业与家庭的两条商业化曲线', en: 'The Road to Volume: Two Commercial Curves for Embodied AI' },
        summary: {
          zh: '工业场景看重可靠性与节拍，家庭场景看重成本与安全。两种市场的量产节奏、供应链与商业模式差异。',
          en: 'Industry buys reliability and cycle time; households buy cost and safety. How the two markets differ in volume ramp, supply chain and business model.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd2-companion',
        slot: 'afternoon',
        time: null,
        endTime: null,
        kind: 'panel',
        title: { zh: 'AI 陪伴的千亿猜想：硬件、内容与订阅', en: 'The Companion Bet: Hardware, Content and Subscription' },
        summary: {
          zh: '陪伴类 AI 产品的用户留存、内容供给与付费结构，以及它在消费电子品类中的位置。',
          en: 'Retention, content supply and payment structure for AI companion products — and where the category sits among consumer electronics.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd2-physical',
        slot: 'afternoon',
        time: null,
        endTime: null,
        kind: 'panel',
        title: { zh: '物理 AI 从云端走向真实世界', en: 'Physical AI Moves from Cloud to the Real World' },
        summary: {
          zh: '仿真、世界模型与真实数据闭环如何收敛为可部署的物理 AI 系统，以及算力与安全边界。',
          en: 'How simulation, world models and real-world data loops converge into deployable physical AI systems — and where compute and safety boundaries sit.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd2-night',
        slot: 'evening',
        time: null,
        endTime: null,
        kind: 'reception',
        title: { zh: '中国创新之夜 · China Innovation Night', en: 'China Innovation Night' },
        summary: {
          zh: '在 TOP of the World 举办交流酒会，邀请科技企业高管、创业者、北美渠道伙伴、投资机构与内容创作者，围绕市场准入、品牌出海经验与产业合作交换判断。',
          en: 'An evening salon at TOP of the World for tech executives, founders, North American channel partners, investors and creators — on market access, brand globalisation and partnership.'
        },
        venue: VENUE_TOP,
        speakers: [],
        badge: { zh: '邀请制', en: 'Invitation only' }
      }
    ]
  },
  {
    date: '2027-01-08',
    index: 'DAY 03',
    weekday: { zh: '周五', en: 'Fri' },
    dateLabel: { zh: '1月8日', en: 'Jan 8' },
    theme: { zh: '出海实战日', en: 'Going-Global Playbook Day' },
    sessions: [
      {
        id: 'd3-brand',
        slot: 'morning',
        time: null,
        endTime: null,
        kind: 'panel',
        title: { zh: '全球化品牌建设：从产品参数到场景叙事', en: 'Building a Global Brand: From Spec Sheet to Scenario Story' },
        summary: {
          zh: '智能产品的价值不能靠参数清单自证。讨论面向海外受众的叙事结构、内容资产与本地表达。',
          en: 'Smart products cannot prove value on a spec sheet alone. On narrative structure, content assets and local expression for overseas audiences.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd3-compliance',
        slot: 'morning',
        time: null,
        endTime: null,
        kind: 'panel',
        title: { zh: '北美市场准入与合规：认证、清单与本地化运营', en: 'North America Market Access: Certification, Lists and Local Operations' },
        summary: {
          zh: '展示产品、寻找合作方与判断准入条件已不能分开考虑。围绕认证路径、清单限制与本地运营安排展开。',
          en: 'Showing a product, finding partners and reading market access can no longer be separated. On certification routes, listing constraints and local operations.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd3-select',
        slot: 'afternoon',
        time: null,
        endTime: null,
        kind: 'roadshow',
        title: { zh: 'TMTPOST Select 全球创新路演 · CES 站', en: 'TMTPOST Select Global Innovation Roadshow — CES Edition' },
        summary: {
          zh: '入选项目现场 Demo，产业评委与一线投资人当场点评，中英双语直播同步放送，并与海外内容创作者、渠道方交流反馈。',
          en: 'Selected projects demo on stage, reviewed live by industry judges and frontline investors, streamed bilingually and discussed with overseas creators and channel partners.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: { zh: '需报名', en: 'Registration required' }
      },
      {
        id: 'd3-gtm',
        slot: 'afternoon',
        time: null,
        endTime: null,
        kind: 'panel',
        title: { zh: '北美 GTM 与渠道落地实战', en: 'North America GTM and Channel Execution' },
        summary: {
          zh: '产品卖给谁、如何进入当地市场、业务能否持续。渠道结构、定价策略与售后体系的实操拆解。',
          en: 'Who buys it, how it enters the market, whether the business lasts. A practical breakdown of channel structure, pricing and after-sales.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      }
    ]
  },
  {
    date: '2027-01-09',
    index: 'DAY 04',
    weekday: { zh: '周六', en: 'Sat' },
    dateLabel: { zh: '1月9日', en: 'Jan 9' },
    theme: { zh: '收官复盘日', en: 'Closing Review Day' },
    sessions: [
      {
        id: 'd4-floor',
        slot: 'allday',
        time: '10:00',
        endTime: '18:00',
        kind: 'expo',
        title: { zh: 'CES 2027 展期最后一日 · 展馆开放', en: 'Final day of CES 2027 — show floor open' },
        summary: {
          zh: '展馆 10:00–18:00 开放，最后一天适合补看错过的展台与新品类。',
          en: 'Halls open 10:00–18:00. The last day is the window for booths and categories missed earlier in the week.'
        },
        venue: VENUE_FLOOR,
        speakers: [],
        badge: null
      },
      {
        id: 'd4-live',
        slot: 'morning',
        time: null,
        endTime: null,
        kind: 'live',
        title: { zh: '收官探展直播：值得带回的产品与趋势清单', en: 'Closing Live Tour: The Products and Trends Worth Taking Home' },
        summary: {
          zh: '把四天看到的样本收成一份清单：哪些技术进入真实使用场景，哪些还停在演示阶段。',
          en: 'Four days condensed into one list: which technologies reached real use, and which stayed in demo mode.'
        },
        venue: VENUE_FLOOR,
        speakers: [],
        badge: { zh: '中英双语直播', en: 'Bilingual live stream' }
      },
      {
        id: 'd4-interview',
        slot: 'afternoon',
        time: null,
        endTime: null,
        kind: 'live',
        title: { zh: '现场访谈：中国智能出海企业的年度答卷', en: 'On-Site Interviews: Chinese Smart-Globalisation Scorecards' },
        summary: {
          zh: '与参展企业复盘这一届 CES 的客户反馈、渠道进展与下一步的产品路线。',
          en: 'Exhibitors review the week: customer feedback, channel progress and the next product roadmap.'
        },
        venue: VENUE_STAGE,
        speakers: [],
        badge: null
      },
      {
        id: 'd4-delegation',
        slot: 'evening',
        time: null,
        endTime: null,
        kind: 'reception',
        title: { zh: 'CES 科技创新考察团 · 硅谷段启程', en: 'CES Innovation Delegation — Silicon Valley Leg' },
        summary: {
          zh: '考察团后半程离开拉斯维加斯，走访硅谷 AI 企业、斯坦福大学与创新创业团队。',
          en: 'The delegation leaves Las Vegas for the second half of its programme: AI companies, Stanford University and startup teams in Silicon Valley.'
        },
        venue: { zh: 'Las Vegas → 硅谷', en: 'Las Vegas → Silicon Valley' },
        speakers: [],
        badge: { zh: '考察团行程', en: 'Delegation programme' }
      }
    ]
  }
]
