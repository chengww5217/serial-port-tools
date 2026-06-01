// Web Serial 是 secure-context-only API：在非安全上下文里，Chromium 根本不会暴露
// navigator.serial，于是「浏览器真不支持」和「上下文不安全」在 'serial' in navigator
// 这一个检测上长得完全一样。这里把它拆成带原因的诊断，避免把 HTTP 访问误报成换浏览器。

export type SerialUnsupportedReason =
  | 'supported'
  // 非 HTTPS / 非 localhost 等非安全上下文 —— API 被浏览器隐藏
  | 'insecure-context'
  // 安全上下文且在 iframe 内，但 API 缺失 —— 多半被 Permissions-Policy 拦截（推测）
  | 'permission-policy'
  // 安全上下文、顶层窗口仍无 API —— 浏览器确实没实现（Firefox / Safari 等）
  | 'unsupported';

export type SerialSupportInfo = {
  supported: boolean;
  reason: SerialUnsupportedReason;
  message: string;
};

function isInsideIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    // 跨域 iframe 访问 window.top 会抛 SecurityError，说明确实嵌在别的源里
    return true;
  }
}

export function detectSerialSupport(): SerialSupportInfo {
  if (typeof navigator !== 'undefined' && 'serial' in navigator) {
    return { supported: true, reason: 'supported', message: '' };
  }

  const secure = typeof window !== 'undefined' && window.isSecureContext;

  if (!secure) {
    return {
      supported: false,
      reason: 'insecure-context',
      message:
        '当前页面不是安全上下文，浏览器禁用了 Web Serial API。请通过 HTTPS 或 localhost / 127.0.0.1 访问（局域网 IP + HTTP 不可用）。',
    };
  }

  if (isInsideIframe()) {
    return {
      supported: false,
      reason: 'permission-policy',
      message:
        '页面嵌在 iframe 中且 Web Serial API 不可用，可能被 Permissions-Policy 拦截。请在外层 iframe 上添加 allow="serial"，或在新标签页中直接打开本工具。',
    };
  }

  return {
    supported: false,
    reason: 'unsupported',
    message: '当前浏览器不支持 Web Serial API，请使用 Chrome / Edge / Opera 等 Chromium 内核浏览器。',
  };
}
