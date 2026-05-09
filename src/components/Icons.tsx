import type { ReactNode } from 'react';

type IconProps = {
  size?: number;
  strokeWidth?: number;
};

function Icon({
  size = 14,
  strokeWidth = 1.5,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      {children}
    </svg>
  );
}

export function SunIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="8" cy="8" r="2.6" />
      <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.7 3.7l1.1 1.1M11.2 11.2l1.1 1.1M3.7 12.3l1.1-1.1M11.2 4.8l1.1-1.1" />
    </Icon>
  );
}

export function MoonIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12.5 9.3A5.2 5.2 0 117 3.5a4 4 0 005.5 5.8z" />
    </Icon>
  );
}

export function AutoThemeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 2.5v11a5.5 5.5 0 000-11z" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function SearchIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="7" cy="7" r="4" />
      <path d="M10 10l3.5 3.5" />
    </Icon>
  );
}

export function ClockIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 4.5V8l2.5 1.5" />
    </Icon>
  );
}

export function ArrowUpIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M8 13.5V2.5M3.5 7l4.5-4.5L12.5 7" />
    </Icon>
  );
}

export function ArrowDownIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M8 2.5v11M12.5 9L8 13.5 3.5 9" />
    </Icon>
  );
}

export function ArrowLeftIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M13.5 8H2.5M7 3.5L2.5 8 7 12.5" />
    </Icon>
  );
}

export function XIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 4l8 8M12 4l-8 8" />
    </Icon>
  );
}

export function CheckIcon(p: IconProps) {
  return (
    <Icon {...p} strokeWidth={p.strokeWidth ?? 2.25}>
      <path d="M3.3 8.4l3.2 3.2 6.2-6.8" />
    </Icon>
  );
}

export function InfoIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 7.5v3" />
      <circle cx="8" cy="5.3" r="0.6" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function ArrowRightLongIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M2.5 8h11M10 5l3.5 3-3.5 3" />
    </Icon>
  );
}

export function InboxIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M2.5 5.5L4 2.5h8l1.5 3v5a2 2 0 01-2 2H4.5a2 2 0 01-2-2v-5z" />
      <path d="M2.5 8.5H5l.8 1.5h4.4l.8-1.5h2.5" />
    </Icon>
  );
}

/** 空日志态：终端窗口 + 串口数据链路，避免大尺寸缩放后发虚 */
export function SerialLogIcon({ size = 56, strokeWidth = 2 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <rect
        x="7.5"
        y="9.5"
        width="35"
        height="27"
        rx="6.5"
        fill="var(--empty-icon-panel)"
        stroke="var(--empty-icon-stroke)"
        strokeWidth={strokeWidth}
      />
      <path
        d="M15 18.5h19M15 32.5h18"
        stroke="var(--empty-icon-muted)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M15.5 25l4 3-4 3"
        stroke="var(--empty-icon-accent)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 28h9"
        stroke="var(--empty-icon-text)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M42.5 20.5h2a4 4 0 014 4v5a4 4 0 01-4 4h-3"
        stroke="var(--empty-icon-link)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <circle
        cx="40.5"
        cy="33.5"
        r="4.5"
        fill="var(--empty-icon-node-bg)"
        stroke="var(--empty-icon-node)"
        strokeWidth={strokeWidth}
      />
      <path
        d="M38.6 33.5h3.8M40.5 31.6v3.8"
        stroke="var(--empty-icon-node)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M19 43.5h18"
        stroke="var(--empty-icon-muted)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M25 36.5v7"
        stroke="var(--empty-icon-muted)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 左侧面板折叠按钮：panel 边框 + 分隔线 + 指向左的箭头 */
export function PanelLeftCloseIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="2" y="3" width="12" height="10" rx="1.5" />
      <path d="M6 3v10" />
      <path d="M11 6l-2 2 2 2" />
    </Icon>
  );
}

/** 右侧面板折叠按钮：panel 边框 + 分隔线 + 指向右的箭头 */
export function PanelRightCloseIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="2" y="3" width="12" height="10" rx="1.5" />
      <path d="M10 3v10" />
      <path d="M5 6l2 2-2 2" />
    </Icon>
  );
}

/** 插头图标：两支 prong + 方形主体，用于「连接串口」按钮 */
export function PlugIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M5.5 1.5v2.5M10.5 1.5v2.5" />
      <path d="M3.5 4h9v2.5a3 3 0 01-3 3h-3a3 3 0 01-3-3z" />
      <path d="M8 9.5v3.5" />
    </Icon>
  );
}

/** 垃圾桶图标：用于「清空」按钮 */
export function TrashIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M2.5 4.5h11" />
      <path d="M6 4.5V3a1 1 0 011-1h2a1 1 0 011 1v1.5" />
      <path d="M3.8 4.5l.7 8.2a1.5 1.5 0 001.5 1.3h4a1.5 1.5 0 001.5-1.3l.7-8.2" />
      <path d="M6.7 7.3v4.2M9.3 7.3v4.2" />
    </Icon>
  );
}

/** 下载图标：用于「导出」按钮 */
export function DownloadIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M8 2.5v7.5M4.5 7L8 10.5 11.5 7" />
      <path d="M2.5 12.5v1a1 1 0 001 1h9a1 1 0 001-1v-1" />
    </Icon>
  );
}

/** 三横线菜单：移动端唤起左侧抽屉 */
export function MenuIcon(p: IconProps) {
  return (
    <Icon {...p} strokeWidth={p.strokeWidth ?? 1.75}>
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
    </Icon>
  );
}

/** 循环图标：用于自动轮询 */
export function RepeatIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12.5 6.5A4.5 4.5 0 004 5.2M3.5 9.5a4.5 4.5 0 008.5 1.3" />
      <path d="M12.5 3.5v3h-3M3.5 12.5v-3h3" />
    </Icon>
  );
}

/** 齿轮图标：用于唤起额外选项 */
export function CogIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.5v1.7M8 12.8v1.7M3.7 3.7l1.2 1.2M11.1 11.1l1.2 1.2M1.5 8h1.7M12.8 8h1.7M3.7 12.3l1.2-1.2M11.1 4.9l1.2-1.2" />
    </Icon>
  );
}

/** 旋转加载圈，用于连接中状态 */
export function LoaderIcon({ size = 14, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'block', animation: 'spin 0.9s linear infinite' }}
    >
      <path d="M8 2a6 6 0 016 6" opacity="1" />
      <path d="M2 8a6 6 0 006 6" opacity="0.25" />
    </svg>
  );
}
