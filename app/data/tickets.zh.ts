import type { Ticket } from '~/types/tickets'

/** CES 2027 官方注册系统入口：两张票务卡共用同一报名通道。 */
const REGISTER_URL = 'https://registration.experientevent.com/showCES271/Wizard/Landing'

/** 票务卡数据。文案（标题/引导语/脚注）在全站文案包，这里只放数据。 */
export const ticketsZh: Ticket[] = [
    {
      id: 'standard',
      name: '标准通票',
      tagline: 'Standard Pass',
      description:
        '适合以逛展和听主旨演讲为主的参会者。一次购票即可进入 CES 全部展馆，参加开幕主旨演讲与 Great Minds 系列对话，并按先到先得原则参与部分会议场次。',
      price: {
        amount: 350,
        currency: 'USD',
        earlyBirdAmount: 149,
        earlyBirdUntil: '2026-11-30',
        standardFrom: '2026-12-01'
      },
      pricingNote: '2026 年 11 月 30 日前 149 美元，12 月 1 日起 350 美元',
      features: [
        '全部展馆与展区通行',
        '开幕主旨演讲',
        'Great Minds 系列对话',
        '部分会议场次（先到先得）'
      ],
      ctaLabel: '立即报名',
      ctaHref: REGISTER_URL,
      featured: false
    },
    {
      id: 'premium',
      name: '尊享通票',
      tagline: 'Premium Pass',
      description:
        '面向希望完整参与四天会议议程的行业决策者。在标准通票全部权益之上，开放全部 350+ 场会议与主题分论坛，并含展前规划网络研讨会与合作伙伴专场。',
      price: {
        amount: 1750,
        currency: 'USD',
        earlyBirdAmount: 1450,
        earlyBirdUntil: '2026-11-30',
        standardFrom: '2026-12-01'
      },
      pricingNote: '2026 年 11 月 30 日前 1450 美元，12 月 1 日起 1750 美元',
      features: [
        '标准通票全部权益',
        '全部 350+ 场会议',
        '全部会议主题分论坛',
        '展前规划网络研讨会',
        '合作伙伴专场议程'
      ],
      ctaLabel: '立即报名',
      ctaHref: REGISTER_URL,
      featured: true,
      badge: '推荐'
    }
]
