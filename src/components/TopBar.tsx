import { useEffect, useState } from 'react';
import type { SerialConfig, SerialStatus } from '../hooks/useSerial';
import type { AppMode } from '../utils/route';
import { Chevron } from './Chevron';
import { LoaderIcon, MenuIcon, PlugIcon, XIcon } from './Icons';
import { Logo } from './Logo';
import { ThemeToggle, type Theme } from './ThemeToggle';
import styles from './TopBar.module.css';

type Styles = typeof styles;

type Props = {
  config: SerialConfig;
  setConfig: (c: SerialConfig) => void;
  status: SerialStatus;
  portInfo: string;
  isSupported: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  theme: Theme;
  onThemeChange: (t: Theme) => void;
  mode: AppMode;
  onSwitchMode: (target: AppMode) => void;
  mobile?: boolean;
  onOpenMenu?: () => void;
};

export function TopBar({
  config,
  setConfig,
  status,
  portInfo,
  isSupported,
  onConnect,
  onDisconnect,
  theme,
  onThemeChange,
  mode,
  onSwitchMode,
  mobile = false,
  onOpenMenu,
}: Props) {
  const isPlayground = mode === 'mock';
  const connected = status === 'connected';
  // 移动端默认收起配置，避免占据宝贵的纵向空间；用户点击 chip 时仍可展开
  const [expanded, setExpanded] = useState(!connected && !mobile);
  const showConfig = mobile ? expanded : expanded || !connected;

  const configSummary = `${config.baudRate} · ${config.dataBits}${config.parity[0].toUpperCase()}${config.stopBits} · ${config.flowControl === 'none' ? 'N' : 'H'}`;

  return (
    <header className={`${styles.topbar} ${mobile ? styles.topbarMobile : ''}`}>
      <div className={styles.brand}>
        {mobile && onOpenMenu && (
          <button
            type="button"
            className={styles.menuBtn}
            onClick={onOpenMenu}
            title="打开指令目录"
            aria-label="打开指令目录"
          >
            <MenuIcon size={17} />
          </button>
        )}
        <Logo size={mobile ? 26 : 30} />
        <div className={styles.brandText}>
          <div className={styles.titleRow}>
            <span className={styles.title}>
              {mobile ? '串口指令工具' : 'MIoT 串口指令工具'}
            </span>
            {isPlayground && (
              <span className={styles.modeBadge} title="当前为 Playground 模式，连接与通讯均为 mock，不需要真实模组">
                Playground
              </span>
            )}
          </div>
          <div className={styles.subtitleRow}>
            <a
              className={styles.subtitle}
              href="https://iot.mi.com/v2/new/doc/embedded-dev/module-dev/function-dev/serial-communication"
              target="_blank"
              rel="noreferrer"
              title="查看 MIoT 串口通讯官方文档"
            >
              {isPlayground ? '体验模式 · 指令文档' : '在线 Web Serial · 指令文档'}
            </a>
            {!isPlayground && (
              <>
                <span className={styles.subtitleSep} aria-hidden>·</span>
                <button
                  type="button"
                  className={styles.modeLink}
                  onClick={() => onSwitchMode('mock')}
                  title="没有模组？点击进入 Playground，连接和通讯全部使用 mock"
                >
                  试用 Playground →
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 桌面端：在顶栏直接展开/收起；移动端：顶栏永远是 chip，详细配置走 BottomSheet */}
      {!mobile && showConfig ? (
        <div className={styles.config}>
          {renderFields(config, setConfig, connected, styles)}
          {connected && (
            <button
              className={styles.btnGhost}
              onClick={() => setExpanded(false)}
              title="收起配置"
            >
              收起
            </button>
          )}
        </div>
      ) : (
        <button
          className={styles.configChip}
          onClick={() => setExpanded(true)}
          title="展开配置"
        >
          <span>{configSummary}</span>
          <span className={styles.chevDown}>
            <Chevron dir="down" size={11} />
          </span>
        </button>
      )}

      {mobile && (
        <ConfigSheet
          open={expanded}
          onClose={() => setExpanded(false)}
          config={config}
          setConfig={setConfig}
          connected={connected}
        />
      )}

      <div className={styles.actions}>
        <div className={styles.themeSlot}>
          <ThemeToggle theme={theme} onChange={onThemeChange} />
        </div>

        {status === 'connected' ? (
          <button
            className={`${styles.connect} ${styles.connectOn}`}
            onClick={onDisconnect}
            title="点击断开连接"
          >
            <span className={styles.pulseDot} />
            <span className={styles.connectLabel}>{portInfo || '已连接'}</span>
            <span className={styles.disconnectIcon}>
              <XIcon size={12} strokeWidth={2} />
            </span>
          </button>
        ) : status === 'connecting' ? (
          <button className={`${styles.connect} ${styles.connectBusy}`} disabled>
            <LoaderIcon size={14} />
            <span className={styles.connectLabel}>连接中…</span>
          </button>
        ) : (
          <button
            className={`${styles.connect} ${styles.connectOff}`}
            onClick={onConnect}
            disabled={!isSupported}
            title={
              isPlayground
                ? '点击开始体验（mock 模组）'
                : isSupported
                  ? '点击选择串口并连接'
                  : '当前浏览器不支持 Web Serial API'
            }
          >
            <PlugIcon size={14} />
            <span className={styles.connectLabel}>
              {isPlayground ? '开始体验' : '连接串口'}
            </span>
          </button>
        )}
      </div>
    </header>
  );
}

function renderFields(
  config: SerialConfig,
  setConfig: (c: SerialConfig) => void,
  connected: boolean,
  s: Styles,
) {
  return (
    <>
      <label className={s.field}>
        <span>波特率</span>
        <input
          type="number"
          inputMode="numeric"
          value={config.baudRate}
          disabled={connected}
          onChange={(e) =>
            setConfig({ ...config, baudRate: Number(e.target.value) || 115200 })
          }
        />
      </label>
      <label className={s.field}>
        <span>数据位</span>
        <select
          value={config.dataBits}
          disabled={connected}
          onChange={(e) =>
            setConfig({ ...config, dataBits: Number(e.target.value) as 7 | 8 })
          }
        >
          <option value={8}>8</option>
          <option value={7}>7</option>
        </select>
      </label>
      <label className={s.field}>
        <span>停止位</span>
        <select
          value={config.stopBits}
          disabled={connected}
          onChange={(e) =>
            setConfig({ ...config, stopBits: Number(e.target.value) as 1 | 2 })
          }
        >
          <option value={1}>1</option>
          <option value={2}>2</option>
        </select>
      </label>
      <label className={s.field}>
        <span>校验位</span>
        <select
          value={config.parity}
          disabled={connected}
          onChange={(e) =>
            setConfig({ ...config, parity: e.target.value as SerialConfig['parity'] })
          }
        >
          <option value="none">None</option>
          <option value="even">Even</option>
          <option value="odd">Odd</option>
        </select>
      </label>
      <label className={s.field}>
        <span>流控</span>
        <select
          value={config.flowControl}
          disabled={connected}
          onChange={(e) =>
            setConfig({
              ...config,
              flowControl: e.target.value as SerialConfig['flowControl'],
            })
          }
        >
          <option value="none">None</option>
          <option value="hardware">Hardware</option>
        </select>
      </label>
    </>
  );
}

type SheetProps = {
  open: boolean;
  onClose: () => void;
  config: SerialConfig;
  setConfig: (c: SerialConfig) => void;
  connected: boolean;
};

// 移动端串口配置抽屉。从底部滑入，点击背景或拖拽 handle 关闭；
// 已连接状态下输入框是只读的，sheet 仅用作「查看当前配置」。
function ConfigSheet({ open, onClose, config, setConfig, connected }: SheetProps) {
  // 打开时锁住 body 滚动，避免背后日志被滑动；按 Esc 关闭键盘可达性
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <>
      <div
        className={`${styles.sheetBackdrop} ${open ? '' : styles.sheetHidden}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`${styles.sheet} ${open ? '' : styles.sheetHidden}`}
        role="dialog"
        aria-modal="true"
        aria-label="串口配置"
        aria-hidden={!open}
      >
        <div className={styles.sheetHandle} onClick={onClose} aria-hidden="true">
          <span />
        </div>
        <div className={styles.sheetHeader}>
          <span className={styles.sheetTitle}>串口配置</span>
          {connected && (
            <span className={styles.sheetHint}>已连接，断开后可修改</span>
          )}
          <button
            type="button"
            className={styles.sheetClose}
            onClick={onClose}
            aria-label="关闭"
          >
            <XIcon size={14} strokeWidth={2} />
          </button>
        </div>
        <div className={styles.sheetBody}>
          {renderFields(config, setConfig, connected, styles)}
        </div>
        <div className={styles.sheetFooter}>
          <button
            type="button"
            className={styles.sheetDone}
            onClick={onClose}
          >
            完成
          </button>
        </div>
      </div>
    </>
  );
}
