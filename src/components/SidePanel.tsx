import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Chevron } from './Chevron';
import { PanelLeftCloseIcon, PanelRightCloseIcon } from './Icons';
import styles from './SidePanel.module.css';

type Props = {
  side: 'left' | 'right';
  width: number;
  setWidth: (w: number) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  title: string;
  minWidth?: number;
  maxWidth?: number;
  /** 移动端模式：抽屉式叠加，不占据 flex 空间 */
  mobile?: boolean;
  /** 桌面端收起时是否保留侧边 rail；外部有展开入口时可关闭 */
  collapsedRail?: boolean;
  children: ReactNode;
};

const RAIL_WIDTH = 32;

export function SidePanel({
  side,
  width,
  setWidth,
  collapsed,
  setCollapsed,
  title,
  minWidth = 200,
  maxWidth = 560,
  mobile = false,
  collapsedRail = true,
  children,
}: Props) {
  const startRef = useRef<{ x: number; w: number } | null>(null);
  const [resizing, setResizing] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const s = startRef.current;
      if (!s) return;
      const dx = e.clientX - s.x;
      const next = side === 'left' ? s.w + dx : s.w - dx;
      setWidth(Math.min(maxWidth, Math.max(minWidth, next)));
    };
    const onUp = () => {
      if (!startRef.current) return;
      startRef.current = null;
      setResizing(false);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [side, setWidth, minWidth, maxWidth]);

  const onResizerDown = (e: React.MouseEvent) => {
    startRef.current = { x: e.clientX, w: width };
    setResizing(true);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
  };

  // 单一外壳 slot 控制宽度过渡；rail 与 panelInner 叠放并以 opacity 交叉淡入淡出，
  // children 始终挂载以保留内部状态（query / 分组展开 / 滚动位置）。
  // 移动端 (mobile=true) 时切换为「抽屉」模式：slot 不占据 flex 空间，面板浮在内容之上，
  // 收起时整体退出可见区域；rail/resizer 在移动端均不渲染。
  const slotClass = [
    styles.slot,
    side === 'left' ? styles.slotLeft : styles.slotRight,
    !mobile && collapsed && collapsedRail ? styles.slotCollapsed : '',
    !mobile && collapsed && !collapsedRail ? styles.slotCollapsedEmpty : '',
    mobile ? styles.slotMobile : '',
    mobile && collapsed ? styles.slotMobileClosed : '',
    resizing ? styles.noTransition : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (mobile) {
    return (
      <>
        <div
          className={`${styles.backdrop} ${collapsed ? styles.backdropHidden : ''}`}
          onClick={() => setCollapsed(true)}
          aria-hidden="true"
        />
        <div
          className={slotClass}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          aria-hidden={collapsed}
        >
          <div className={styles.panelInner}>
            <button
              type="button"
              className={`${styles.collapseBtn} ${side === 'left' ? styles.collapseBtnLeft : styles.collapseBtnRight}`}
              onClick={() => setCollapsed(true)}
              title={`收起${title}`}
            >
              {side === 'left' ? (
                <PanelLeftCloseIcon size={14} />
              ) : (
                <PanelRightCloseIcon size={14} />
              )}
            </button>
            {children}
          </div>
        </div>
      </>
    );
  }

  return (
    <div
      className={slotClass}
      style={{ width: collapsed ? (collapsedRail ? RAIL_WIDTH : 0) : width }}
    >
      {(!collapsed || !collapsedRail) && (
        <button
          type="button"
          className={[
            styles.edgeToggle,
            side === 'left' ? styles.edgeToggleLeft : styles.edgeToggleRight,
            collapsed ? styles.edgeToggleCollapsed : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={() => setCollapsed(!collapsed)}
          title={`${collapsed ? '展开' : '收起'}${title}`}
          aria-label={`${collapsed ? '展开' : '收起'}${title}`}
        >
          <Chevron
            dir={
              side === 'left'
                ? collapsed
                  ? 'right'
                  : 'left'
                : collapsed
                  ? 'left'
                  : 'right'
            }
            size={12}
          />
        </button>
      )}
      {collapsedRail && (
        <div
          className={styles.rail}
          onClick={() => collapsed && setCollapsed(false)}
          onKeyDown={(e) => {
            if (!collapsed) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setCollapsed(false);
            }
          }}
          role="button"
          tabIndex={collapsed ? 0 : -1}
          aria-label={`展开${title}`}
          title={`展开${title}`}
          style={{
            opacity: collapsed ? 1 : 0,
            pointerEvents: collapsed ? 'auto' : 'none',
          }}
        >
          <span className={styles.chev}>
            <Chevron dir={side === 'left' ? 'right' : 'left'} size={12} />
          </span>
          <span className={styles.railTitle}>{title}</span>
        </div>
      )}
      <div
        className={styles.panelInner}
        style={{
          opacity: collapsed ? 0 : 1,
          pointerEvents: collapsed ? 'none' : 'auto',
        }}
      >
        {children}
      </div>
      {!collapsed && (
        <div
          className={`${styles.resizer} ${side === 'left' ? styles.resizerRight : styles.resizerLeft}`}
          onMouseDown={onResizerDown}
        />
      )}
    </div>
  );
}
