export type AppMode = 'real' | 'mock';

const PLAYGROUND_HASH = '#/playground';

/**
 * 全用 hash 路由：
 * - 静态托管（CF Pages 等）无需 SPA fallback 配置即可工作
 * - 离线单文件 HTML 通过 file:// 打开时也能识别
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
