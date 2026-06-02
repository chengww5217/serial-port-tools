export type AppMode = 'real' | 'mock';

const PLAYGROUND_PATH = '/playground';

/**
 * path 路由（依赖 Cloudflare Workers 的 SPA fallback）：
 * - 任意未命中静态资源的路径都会回退到 index.html，刷新 /playground 不会 404
 * - 用 History API 切换，只改地址栏不触发整页导航，避免白屏 loading
 */
export function detectMode(): AppMode {
  if (typeof window === 'undefined') return 'real';
  return window.location.pathname === PLAYGROUND_PATH ? 'mock' : 'real';
}

/**
 * 切换模式：用 pushState 只改地址栏，不刷新页面。
 * pushState 本身不会触发 popstate，因此主动派发一次，
 * 由 App 层的 popstate 监听统一 detectMode，
 * 让两边的 hook 与状态机都干净重置，避免跨模式残留连接。
 */
export function switchMode(target: AppMode) {
  if (typeof window === 'undefined') return;
  const path = target === 'mock' ? PLAYGROUND_PATH : '/';
  if (window.location.pathname === path) return;
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
