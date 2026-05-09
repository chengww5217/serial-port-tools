export type AppMode = 'real' | 'mock';

const PLAYGROUND_HASH = '#/playground';

/**
 * 全用 hash 路由：
 * - 静态托管（CF Pages 等）无需 SPA fallback 配置即可工作
 * - 生产包与本地开发环境使用同一套路由规则
 */
export function detectMode(): AppMode {
  if (typeof window === 'undefined') return 'real';
  return window.location.hash === PLAYGROUND_HASH ? 'mock' : 'real';
}

/**
 * 切换模式：只动 hash。
 * hash 变化会触发 hashchange 事件，由 App 层统一 reload，
 * 让两边的 hook 与状态机都干净重置，避免跨模式残留连接。
 */
export function switchMode(target: AppMode) {
  if (typeof window === 'undefined') return;
  window.location.hash = target === 'mock' ? PLAYGROUND_HASH : '';
}
