/**
 * 票务早鸟价判定用的「今天」（YYYY-MM-DD）。
 *
 * 服务端取一次写进 `useState`，客户端水合直接复用它：
 * 若两端各取一次本机时间，跨时区访客会看到与首屏 HTML 不同的价格。
 */
export function useServerDate() {
  return useState('site:server-today', () => new Date().toISOString().slice(0, 10))
}
