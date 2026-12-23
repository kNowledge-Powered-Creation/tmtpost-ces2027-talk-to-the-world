/**
 * 文案 parity 校验：中文（`/`）与英文（`/en/`）两套文案必须逐条对齐。
 *
 * 检查三件事：
 *  1. 键结构完全一致（递归比较，含嵌套对象与数组长度）；
 *  2. 除链接字段外，两套都不允许出现空字符串（链接为空代表该单位无官网，是数据事实）；
 *  3. 英文字面量里不得出现中文（英文页面无中文残留的源头保证，模板残留另由
 *     `scripts/smoke.mjs` 的 SSR 扫描兜住）。
 *
 * 直接解析 `shared/i18n/*.ts` 导出的对象：脚本用 Node 的类型剥离能力加载模块，
 * 校验的是真实运行期数据，而不是源码文本。
 */
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'

// Node 版本闸门：脚本直接加载 .ts 源码（依赖 Node 22 的类型剥离能力）。
const [major] = process.versions.node.split('.').map(Number)
if (major < 22) {
  console.error(
    `本自检脚本需要 Node.js 22 及以上（当前 ${process.versions.node}）。` +
      'Nuxt 4 本身也要求 Node 20.19+/22.12+，请切换 Node 版本后重试。',
  )
  process.exit(2)
}

const root = new URL('..', import.meta.url).pathname

const load = async (name) => {
  const file = join(root, 'shared', 'i18n', `${name}.ts`)
  const mod = await import(pathToFileURL(file).href)
  return mod[name]
}

/** 把嵌套结构摊平成 `path → 值类型/长度`，数组只比较长度与逐项。 */
function flatten(value, prefix = '', out = new Map()) {
  if (Array.isArray(value)) {
    out.set(prefix, `array(${value.length})`)
    value.forEach((item, index) => flatten(item, `${prefix}[${index}]`, out))
    return out
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) flatten(item, prefix ? `${prefix}.${key}` : key, out)
    return out
  }
  out.set(prefix, typeof value)
  return out
}

function collectStrings(value, prefix = '', out = []) {
  if (typeof value === 'string') {
    out.push([prefix, value])
    return out
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectStrings(item, `${prefix}[${index}]`, out))
    return out
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) collectStrings(item, prefix ? `${prefix}.${key}` : key, out)
  }
  return out
}

const zh = await load('zh')
const en = await load('en')

const zhKeys = flatten(zh)
const enKeys = flatten(en)

const missingInEn = [...zhKeys.keys()].filter((key) => !enKeys.has(key))
const extraInEn = [...enKeys.keys()].filter((key) => !zhKeys.has(key))
const typeMismatch = [...zhKeys.entries()]
  .filter(([key, type]) => enKeys.has(key) && enKeys.get(key) !== type)
  .map(([key, type]) => `${key}: zh=${type} en=${enKeys.get(key)}`)

/**
 * 空字符串只允许出现在链接类字段（`url` / `href`）：那是「该单位没有官网」这类
 * 真实数据事实，不是缺译文。其余字段空值一律视为漏翻。
 */
const isOptionalLink = (key) => /\.(url|href)$/.test(key)
const emptyValues = [...collectStrings(zh).map(([k, v]) => [`zh.${k}`, v]), ...collectStrings(en).map(([k, v]) => [`en.${k}`, v])]
  .filter(([key, value]) => value.trim().length === 0 && !isOptionalLink(key))
  .map(([key]) => key)

const CJK = /[\u4e00-\u9fff]/
const cjkInEn = collectStrings(en)
  .filter(([, value]) => CJK.test(value))
  .map(([key]) => key)
const missingInZh = [...enKeys.keys()].filter((key) => !zhKeys.has(key))

const report = {
  zhKeys: zhKeys.size,
  enKeys: enKeys.size,
  missingInEn,
  extraInEn,
  missingInZh,
  typeMismatch,
  emptyValues,
  cjkInEn,
}
report.ok =
  missingInEn.length === 0 &&
  extraInEn.length === 0 &&
  missingInZh.length === 0 &&
  typeMismatch.length === 0 &&
  emptyValues.length === 0 &&
  cjkInEn.length === 0

console.log(JSON.stringify(report, null, 2))
process.exit(report.ok ? 0 : 1)