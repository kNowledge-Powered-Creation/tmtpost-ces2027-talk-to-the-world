/**
 * 联系我们板块的联系方式数据。
 *
 * 每条都是 `{ zh, en }` 对：英文页取 `en`，中文页取 `zh`，因此英文页面不会出现中文地址或中文称谓。
 * 邮箱与电话为钛媒体官方对外渠道，取自主办方公开联系页。
 */
export interface ContactEntry {
  id: 'address' | 'phone' | 'business' | 'press' | 'careers' | 'wechat'
  value: { zh: string; en: string }
  /** 可点击目标（mailto / tel / 空串表示不可点击） */
  href: string
}

export const CONTACT_ENTRIES: readonly ContactEntry[] = [
  {
    id: 'address',
    value: {
      zh: '北京市大兴区广茂大街 20 号 钛媒体创新园',
      en: 'TMTPOST Innovation Park, 20 Guangmao Street, Daxing District, Beijing, China',
    },
    href: '',
  },
  {
    id: 'phone',
    value: { zh: '+86 010-53519786', en: '+86 10 5351 9786' },
    href: 'tel:+861053519786',
  },
  {
    id: 'business',
    value: { zh: 'bd@tmtpost.com', en: 'bd@tmtpost.com' },
    href: 'mailto:bd@tmtpost.com',
  },
  {
    id: 'press',
    value: { zh: 'tougao@tmtpost.com', en: 'tougao@tmtpost.com' },
    href: 'mailto:tougao@tmtpost.com',
  },
  {
    id: 'careers',
    value: { zh: 'jobs@tmtpost.com', en: 'jobs@tmtpost.com' },
    href: 'mailto:jobs@tmtpost.com',
  },
  {
    id: 'wechat',
    value: { zh: '钛媒体（taimeiti）', en: 'WeChat: taimeiti' },
    href: '',
  },
]