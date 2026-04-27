import { useEffect, useRef, type ReactNode } from 'react';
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
  children: ReactNode;
};

export function SidePanel({
  side,
  width,
  setWidth,
  collapsed,
  setCollapsed,
  title,
  minWidth = 200,
  maxWidth = 560,
  children,
}: Props) {
  const startRef = useRef<{ x: number; w: number } | null>(null);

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
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
  };

  // 同时挂载折叠态（rail）与展开态（panel），通过 display 切换，
  // 这样 children 不会 unmount，内部状态（query / 分组展开 / 滚动位置）得以保留。
  return (
    <>
      <div
        className={`${styles.rail} ${side === 'left' ? styles.railLeft : styles.railRight}`}
        onClick={() => setCollapsed(false)}
        title={`展开${title}`}
        style={{ display: collapsed ? 'flex' : 'none' }}
      >
        <span className={styles.chev}>
          <Chevron dir={side === 'left' ? 'right' : 'left'} size={12} />
        </span>
        <span className={styles.railTitle}>{title}</span>
      </div>
      <div
        className={`${styles.panel} ${side === 'left' ? styles.panelLeft : styles.panelRight}`}
        style={{ width, display: collapsed ? 'none' : 'flex' }}
      >
        <button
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
        <div
          className={`${styles.resizer} ${side === 'left' ? styles.resizerRight : styles.resizerLeft}`}
          onMouseDown={onResizerDown}
        />
      </div>
    </>
  );
}
