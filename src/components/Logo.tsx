type Props = {
  size?: number;
};

/**
 * 应用主图标：圆角方块 + 青蓝→靛紫渐变 + 终端 `>_` 提示符，科技感 + CLI 语义。
 */
export function Logo({ size = 28 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="sp-logo-bg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#06b6d4" />
          <stop offset="0.55" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id="sp-logo-shine" x1="0" y1="0" x2="0" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="7" fill="url(#sp-logo-bg)" />
      <rect width="32" height="32" rx="7" fill="url(#sp-logo-shine)" />
      <path
        d="M9 11 L14 16 L9 21"
        stroke="#ffffff"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="16" y="19.5" width="7" height="2.3" rx="1.15" fill="#ffffff" />
    </svg>
  );
}
