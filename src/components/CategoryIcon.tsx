import type { CATEGORIES } from '../data/commands';

type Category = (typeof CATEGORIES)[number];

type Props = {
  category: Category;
  size?: number;
};

const common = {
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export function CategoryIcon({ category, size = 14 }: Props) {
  const attrs = { ...common, width: size, height: size };
  switch (category) {
    case '基础设置':
      // gear
      return (
        <svg {...attrs}>
          <circle cx="8" cy="8" r="2.2" />
          <path d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.6 3.6l1.3 1.3M11.1 11.1l1.3 1.3M3.6 12.4l1.3-1.3M11.1 4.9l1.3-1.3" />
        </svg>
      );
    case '调试指令':
      // bug
      return (
        <svg {...attrs}>
          <rect x="4.5" y="5.5" width="7" height="7" rx="3.5" />
          <path d="M5.5 3.5L4.5 2.5M10.5 3.5L11.5 2.5M2.5 8H4.5M11.5 8H13.5M3 12l1.8-.8M13 12l-1.8-.8M6 5.5V4a2 2 0 014 0v1.5" />
        </svg>
      );
    case '通讯指令':
      // swap / exchange
      return (
        <svg {...attrs}>
          <path d="M3 5.5h9M9 3l3 2.5L9 8M13 10.5H4M7 13l-3-2.5L7 8" />
        </svg>
      );
    case '通讯上行':
      // arrow up
      return (
        <svg {...attrs}>
          <path d="M8 13.5V2.5M3.5 7l4.5-4.5L12.5 7" />
        </svg>
      );
    case '通讯下行':
      // arrow down
      return (
        <svg {...attrs}>
          <path d="M8 2.5v11M12.5 9L8 13.5 3.5 9" />
        </svg>
      );
    case '状态通知':
      // bell
      return (
        <svg {...attrs}>
          <path d="M3.5 11.5h9C11 11 10.5 9.5 10.5 7.5v-.8A2.5 2.5 0 008 4.2a2.5 2.5 0 00-2.5 2.5v.8c0 2-.5 3.5-2 4z" />
          <path d="M6.5 13a1.5 1.5 0 003 0" />
        </svg>
      );
    case '模组控制':
      // power button
      return (
        <svg {...attrs}>
          <path d="M8 2.5v5" />
          <path d="M4.2 5a5 5 0 107.6 0" />
        </svg>
      );
    case '模组查询':
      // magnifier
      return (
        <svg {...attrs}>
          <circle cx="7" cy="7" r="4" />
          <path d="M10 10l3.5 3.5" />
        </svg>
      );
    default:
      return null;
  }
}
