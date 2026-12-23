import type { Ticket } from '~/types/tickets'

/** CES 2027 官方注册系统入口：两张票务卡共用同一报名通道。 */
const REGISTER_URL = 'https://registration.experientevent.com/showCES271/Wizard/Landing'

/** 票务卡数据。文案（标题/引导语/脚注）在全站文案包，这里只放数据。 */
export const ticketsEn: Ticket[] = [
    {
      id: 'standard',
      name: 'Standard Pass',
      tagline: 'Show floor and keynotes',
      description:
        'Built for attendees who mainly want the show floor and the keynote stage. One pass covers every CES exhibit hall, the opening keynotes and the Great Minds conversations, plus selected conference sessions on a first-come, first-served basis.',
      price: {
        amount: 350,
        currency: 'USD',
        earlyBirdAmount: 149,
        earlyBirdUntil: '2026-11-30',
        standardFrom: '2026-12-01'
      },
      pricingNote: 'USD 149 through 30 November 2026, USD 350 from 1 December',
      features: [
        'Access to every exhibit hall',
        'Opening keynotes',
        'Great Minds conversations',
        'Selected conference sessions (first come, first served)'
      ],
      ctaLabel: 'Register now',
      ctaHref: REGISTER_URL,
      featured: false
    },
    {
      id: 'premium',
      name: 'Premium Pass',
      tagline: 'Full four-day conference',
      description:
        'For industry decision makers who want the complete four-day programme. Everything in the Standard Pass plus all 350+ conference sessions and tracks, the pre-show planning webinar and partner programming.',
      price: {
        amount: 1750,
        currency: 'USD',
        earlyBirdAmount: 1450,
        earlyBirdUntil: '2026-11-30',
        standardFrom: '2026-12-01'
      },
      pricingNote: 'USD 1,450 through 30 November 2026, USD 1,750 from 1 December',
      features: [
        'Everything in the Standard Pass',
        'All 350+ conference sessions',
        'All conference tracks',
        'Pre-show planning webinar',
        'Partner programming'
      ],
      ctaLabel: 'Register now',
      ctaHref: REGISTER_URL,
      featured: true,
      badge: 'Recommended'
    }
]
