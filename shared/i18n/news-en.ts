import type { NewsItem } from '../types/news'

/**
 * 英文页卡片文案资源：上游专题为中文内容，英文页需按站内双语规范提供英文标题与栏目名。
 *
 * - 键为上游条目 guid，值为英文标题；唯一键 = 保持与上游条目一一对应，未收录的新条目自动回退原文标题。
 * - 栏目名为上游作者/栏目署名，英文页统一映射为英文栏目名。
 * - 原文始终可通过卡片链接访问，摘要不在英文页展示（上游摘要无对应英文版本）。
 */

export const EN_HEADLINES: Record<string, string> = {
  '8114810': 'Roborock posts RMB 10.084B H1 2026 revenue, net profit up 45.60% YoY',
  '7853378':
    'From rural encirclement to localised win-win: inside the playbook of Going Global 2.0 | CES 2026',
  '7853366': 'What gets smart hardware through the make-or-break stage overseas? | CES 2026',
  '7852259':
    'In the AI era, what disruptive shifts await emerging tech brands going overseas? | CES 2026',
  '7846124':
    'From lab to living room: how embodied AI breaks through commercially and builds an ecosystem | CES 2026',
  '7845338':
    'Physical AI troops dance at CES, yet going global still faces three challenges | Global AI Booming',
  '7844176': 'Decoding CES 2026: the seven superlatives of China hardcore innovation corps',
  '7842921':
    'Noah Herschman, Partner at BlueConnect Partners: overseas channels back vendors that bring incremental sales',
  '7842919':
    'Ruan Fei of Richu Capital: assuming users always pay for good products is the classic overseas mistake',
  '7842917':
    'Aaron Zhou, CPO of Changyao Innovation: differentiation means finding the deep blue ocean',
  '7842915':
    'Lu Jiayu of BlueFocus Yidong: winning North American users means plugging into local trends and culture',
  '7840889':
    'Dreame swagger, Insta360 shine, AI boom: China brands write a new overseas story at CES | Going Global',
  '7838581':
    'Cool heads in the physical AI frenzy: beware the Huaqiangbei approach | CES 2026',
  '7838486':
    'CES 2026 hit-makers gather at TMTPost so the world hears China new creation',
  '7837988':
    'The last mile of AI plus hardware: how to break through from technology to scenarios | CES 2026',
  '7838284': 'Reading GWM at CES: one concentrated release of systemic capability',
  '7837707': 'RoboSense offers a new answer to humanoid hand-eye coordination | CES 2026',
  '7838301':
    'Huang Li of iSoftStone: Globalisation 2.0 needs both collective strength and local roots',
  '7837633':
    'As AI-native devices land, how is on-device intelligence being rebuilt? | CES 2026',
  '7838021':
    'Dr. Allen Yang of UC Berkeley: the watershed moment for physical AI has not arrived | CES 2026',
  '7837444':
    'Shentingji answers how physical AI lands: the best outdoor companion on the market',
  '7838085': 'CES 2026: Lenovo full-stack AI explains what Smarter AI for All means',
  '7837962':
    'UC Berkeley AI racing team chair: physical AI is still waiting for its watershed',
  '7837893':
    'A generational lead in RGB-Mini LED puts Chinese vendors on the high ground in displays',
  '7837922': 'CES 2026 tech gala: five standout black technologies | CES 2026',
  '7837728':
    'Walking CES: the AC Future smart electric ADU that expands one to one | CES 2026',
  '7837725': 'TMTPost tours CES 2026: experiencing the Hypershell exoskeleton | CES 2026',
  '7837722':
    'Jenny Zhang of Fusion Fund: robotics faces a data drought and lacks high-quality training data | CES 2026',
  '7837252':
    'AI lands at CES 2026: consumer hardware becomes the giants must-win doorway',
  '7836134':
    'CES turns into a Chinese tech show: dancing robots, an award-winning panda, talking glasses',
  '7837438':
    'Li Wei of Hisense Visual Technology: RGB-Mini LED evo defines a new premium display standard',
  '7837076':
    'AI at CES 2026: how JD.com became the first stop for global tech launches in China',
  '7837098': 'Lenovo A Mu: fusing personal and enterprise AI rebuilds the AI ecosystem',
  '7837368': 'Touring CES 2026: the technology inside the DeRUCCI AI mattress',
  '7837197': 'As BMW truly puts AI on the road, the wind at CES starts to shift',
  '7837202': 'CiDi and RoboSense enter strategic partnership',
  '7837199':
    'CES 2026 frontline vlog: how AI glasses became my essential reporting gear',
  '7837114': 'CES 2026: the trade-offs GWM made in taking intelligence global',
  '6424013':
    'USD 900M: Intel Mobileye buys a humanoid robotics company to double down on physical AI',
  '7837046':
    'Fu Sheng three-stage overseas thesis: from apps to services to robots | CES 2026',
  '7837038': 'Jenny Zhang on the next AI bottleneck: the entry point decides the winner | CES 2026',
  '7837035':
    'Jenny Zhang predicts a new AI revolution: language models are only a two-dimensional start, 3D modelling rebuilds every field | CES 2026',
  '7836883':
    'Lenovo opens a new era of hybrid AI at its largest Tech World to date',
  '7836877':
    'Wang Tao, CEO of Shentingji: humans and robots are partners that grow together',
  '7836776':
    'Yan Qun of SID China: the display industry moved from CES backstage to the global front',
  '7836770':
    'Zhou Chen, CEO of DexRobot: without dexterous hands, humanoids stay dancing toys',
  '7836764':
    'Zhao You of Neolix: robots should do what people avoid, not take their jobs',
  '7836759':
    'Dai Zhao En, CEO of Weiguang Technology: AI glasses should be the silent steward of personal data',
  '7836745':
    'Yang Yuxin of Black Sesame: AI chipmakers shift from selling shovels to building stages',
  '7836677':
    'BAAI top ten AI trends for 2026: embodied AI faces a shakeout, world models become the AGI consensus | CES 2026',
  '7836607':
    'Xiao Song of Siemens China: industrial AI is hard, multi-variable and short of high-quality data | CES 2026',
  '7836595':
    'Xiao Song of Siemens China: AI lifts digital twins to a higher level | CES 2026',
  '7832445':
    'As AI moves from concept to deployment, TMTPost unveils its 2026 CES Innovation List',
  '7835685':
    'Lenovo A Mu explains the AI device strategy: three device classes',
  '7835092':
    'Su Ning, CEO of BOE Varitronix: innovation pushes the industry toward high-value competition',
  '7834136':
    'As coffee robots sweep CES: a consumer revolution in commercial embodied AI',
  '7834649':
    'Talking with Xiao Song of Siemens China: AI real value will be unleashed in industry | CES 2026',
  '7834411':
    'Swancor Qiyuan small humanoid reportedly wins overseas intent leads | CES 2026',
  '7834270':
    'CES focus: Timekettle W4 uses listening plus translation to set a new AI interpreting benchmark',
  '7834118':
    'Live from CES 2026: Stareep takes on pseudo-intelligence with AI sleep technology',
  '7834128':
    'At CES 2026 RoboSense shows a hand-eye embodied AI approach for long-horizon dexterity',
  '7834154':
    'CTA names three technology trends for 2026 as US consumer tech revenue heads to USD 565B',
  '7833635': 'Why NVIDIA is open-sourcing its autonomous driving goldmine',
  '7834041':
    'Xiao Song of Siemens: industrial AI is hard yet hugely valuable, and China can lead adoption',
  '7833488':
    'As the AI bubble recedes and deployment rules, chip giants form camps at CES 2026',
  '7833696':
    'CES 2026: Qingsong Health brings its AI health ecosystem to the show floor',
  '7833659': 'Jensen Huang: NVIDIA next-generation Vera Rubin is in full production',
  '7833658':
    'AMD Lisa Su: global compute is far from enough and must grow one hundred times in five years',
  '7833636': 'AgiBot releases open-source simulation platform Genie Sim 3.0',
  '7833379':
    'NVIDIA and Lenovo launch an AI cloud superfactory built on Vera Rubin',
  '7833193':
    'Jensen Huang sets the CES 2026 keyword as TMTPost opens the physical AI era',
  '7833221':
    'NVIDIA ramps H200 output as Jensen Huang says at CES that it is going back to China',
  '7833210': 'TCL launches Q10M series TVs to popularise SQD-Mini LED | CES 2026',
  '7833184':
    'HP unveils Eliteboard G1a, the first keyboard-form AI PC | CES 2026',
  '7833177': 'ASUS ROG debuts the first 240Hz AR gaming glasses | CES 2026',
  '7833162':
    'LG unveils CLOiD home robot that handles household chores on its own | CES 2026',
  '7833154':
    'XGIMI enters wearables with standalone AI glasses brand MemoMind | CES 2026',
  '7832602':
    'Red Hat and NVIDIA deepen collaboration on enterprise open source and rack-scale AI',
  '7832526':
    'With OpenAI and Fei-Fei Li on stage, Lisa Su takes on Jensen Huang at CES',
  '7832362':
    'AMD next-generation lineup could lift AI chip performance a thousand times in four years',
  '7832352': 'AMD launches Ryzen AI 400 series for Copilot plus PCs',
  '7832289': 'AMD launches Instinct MI440X graphics processors for enterprises',
  '7832270': 'AMD CEO Lisa Su: AI compute needs to grow one hundred times in coming years',
  '7832235':
    'Hisense unveils next-generation RGB-Mini LED with in-house Linglong RGB chips | CES 2026',
  '7832067':
    'Jensen Huang: Rubin ships early and the ChatGPT moment for physical AI has arrived',
  '7832007':
    'Boston Dynamics next-generation Atlas to enter Hyundai factories in 2028 | CES 2026',
  '7831999': 'NVIDIA to test L4 autonomous taxis in 2027',
  '7831994': 'NVIDIA launches BlueField-4 data processor with up to five times the efficiency',
  '7831989': 'Intel launches Core Ultra Series 3 Panther Lake processors | CES 2026',
  '7831981':
    'NVIDIA ships Vera Rubin AI platform early with five times the performance of Blackwell | CES 2026',
  '7831980': 'Boston Dynamics and Google DeepMind form an AI partnership',
  '7831972':
    'NVIDIA releases open Alpamayo AI models and tools to speed up safe autonomous driving',
  '7831947': 'OpenAI household robot priced at USD 20,000',
  '7831929': 'SK hynix to debut next-generation HBM at CES',
  '7831784':
    'Qualcomm unveils a full robotics suite powering physical AI from home robots to full-size humanoids',
  '7830821':
    'Hisense at CES 2026: the latest RGB-Mini LED line leads again as World Cup editions gear up',
  '7830290':
    'RayNeo closes over RMB 1B in funding and expects overseas revenue to top China this year',
  '7830211':
    'CES 2026 preview: Chinese automakers lead as AI and new energy reshape mobility',
  '7830143':
    'Changba enters embodied AI with a robot dog that fits in a shoulder bag',
  '7829757':
    'At CES, China Innovation Night is where China core global network gathers',
  '7829270':
    'CES 2026 preview: Jensen Huang works every stage while Chinese players chase tomorrow AI devices',
  '7829621':
    'Yang Yuanqing and Jensen Huang to announce new collaboration at CES 2026',
  '7822014':
    'Lenovo may launch an AI super agent at CES to rival the Doubao phone assistant',
  '7813250':
    'TMTPost takes centre stage at CES 2026 with a global showcase of Chinese innovation'
}

/** 专题英文名（专题 ID → 英文标题），标题直接取上游专题名以保证与所渲染新闻一致。 */
export const EN_TOPIC_TITLES: Record<string, string> = {
  '7813251': 'Live from CES 2026'
}

/** 上游中文栏目/作者署名 → 英文栏目名；未收录的署名回退为 TMTPost。 */
export const EN_SOURCES: Record<string, string> = {
  钛媒体: 'TMTPost',
  视讯速递: 'Video Dispatch',
  志读科技: 'Tech Read',
  科技潜线: 'Tech Undercurrent',
  出海参考: 'Going Global',
  广角观察: 'Wide Lens',
  一线车讯: 'Auto Frontline',
  小钛的朋友圈: 'TMTPost Circle',
  飞向TAI空: 'Fly to TAI',
  敏行: 'Minxing',
  智客ZhiKer: 'ZhiKer',
  引擎视角: 'Engine Angle',
  锌刻度: 'Zinc Scale',
  霞光社: 'Xiaguang Studio',
  科技指北: 'Tech Compass',
  Leo张ToB杂谈: 'Leo Zhang on ToB',
  科技异端: 'Tech Heretic'
}

export interface LocalizedNewsItem extends NewsItem {
  /** 标题实际语言，用于逐卡标注 lang */
  titleLang: 'zh-CN' | 'en'
}

/**
 * 英文页卡片文案本地化：标题走对照表，摘要不展示（上游无英文摘要），
 * 未收录条目的标题回退原文并保持中文标注。
 */
export function localizeNewsItems(items: NewsItem[], locale: 'zh' | 'en'): LocalizedNewsItem[] {
  if (locale === 'zh') return items.map((item) => ({ ...item, titleLang: 'zh-CN' }))
  return items.map((item) => {
    const translated = EN_HEADLINES[item.id]
    return {
      ...item,
      title: translated ?? item.title,
      summary: '',
      source: EN_SOURCES[item.source] ?? 'TMTPost',
      titleLang: translated ? 'en' : 'zh-CN'
    }
  })
}