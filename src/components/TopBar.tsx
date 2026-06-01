import { useEffect, useRef, useState } from 'react';
import type { SerialConfig, SerialStatus } from '../hooks/useSerial';
import type { AppMode } from '../utils/route';
import { Chevron } from './Chevron';
import { CogIcon, LoaderIcon, MenuIcon, PlugIcon, XIcon } from './Icons';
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
  unsupportedHint?: string;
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
  unsupportedHint,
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
  const [configOpen, setConfigOpen] = useState(false);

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
        <Logo size={mobile ? 28 : 32} />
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

      <div className={styles.actions}>
        <div className={styles.themeSlot}>
          <ThemeToggle theme={theme} onChange={onThemeChange} />
        </div>

        {/* 连接组：参数配置 chip 与连接按钮拼成一个整体，配置详情走浮层/抽屉 */}
        <div className={styles.connectGroup}>
          <ConfigControl
            config={config}
            setConfig={setConfig}
            connected={connected}
            open={configOpen}
            setOpen={setConfigOpen}
            mobile={mobile}
          />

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
                    : unsupportedHint || '当前浏览器不支持 Web Serial API'
              }
            >
              <PlugIcon size={14} />
              <span className={styles.connectLabel}>
                {isPlayground ? '开始体验' : '连接串口'}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

// 一个可选项有限的参数。桌面端渲染为原生 select；移动端渲染为内联
// 分段按钮组，避免在底部 sheet 之上再叠一层原生下拉（弹窗套弹窗）。
type FieldOption<V> = { value: V; label: string };

function SelectField<V extends string | number>({
  label,
  value,
  options,
  disabled,
  segmented,
  onSelect,
  s,
}: {
  label: string;
  value: V;
  options: FieldOption<V>[];
  disabled: boolean;
  segmented: boolean;
  onSelect: (v: V) => void;
  s: Styles;
}) {
  if (segmented) {
    const activeIndex = Math.max(
      0,
      options.findIndex((o) => o.value === value),
    );
    return (
      <div className={s.field} role="group" aria-label={label}>
        <span>{label}</span>
        <div className={s.segmented}>
          {/* 选中态滑块：在选项间平移，提供切换动画 */}
          <span
            className={s.segmentThumb}
            aria-hidden
            style={{
              width: `calc((100% - 8px) / ${options.length})`,
              transform: `translateX(${activeIndex * 100}%)`,
            }}
          />
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                className={`${s.segment} ${active ? s.segmentActive : ''}`}
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onSelect(opt.value)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <label className={s.field}>
      <span>{label}</span>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => {
          const raw = e.target.value;
          const match = options.find((o) => String(o.value) === raw);
          if (match) onSelect(match.value);
        }}
      >
        {options.map((opt) => (
          <option key={String(opt.value)} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function renderFields(
  config: SerialConfig,
  setConfig: (c: SerialConfig) => void,
  connected: boolean,
  s: Styles,
  segmented = false,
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
      <SelectField
        label="数据位"
        value={config.dataBits}
        options={[
          { value: 8, label: '8' },
          { value: 7, label: '7' },
        ]}
        disabled={connected}
        segmented={segmented}
        onSelect={(v) => setConfig({ ...config, dataBits: v as 7 | 8 })}
        s={s}
      />
      <SelectField
        label="停止位"
        value={config.stopBits}
        options={[
          { value: 1, label: '1' },
          { value: 2, label: '2' },
        ]}
        disabled={connected}
        segmented={segmented}
        onSelect={(v) => setConfig({ ...config, stopBits: v as 1 | 2 })}
        s={s}
      />
      <SelectField
        label="校验位"
        value={config.parity}
        options={[
          { value: 'none', label: 'None' },
          { value: 'even', label: 'Even' },
          { value: 'odd', label: 'Odd' },
        ]}
        disabled={connected}
        segmented={segmented}
        onSelect={(v) => setConfig({ ...config, parity: v as SerialConfig['parity'] })}
        s={s}
      />
      <SelectField
        label="流控"
        value={config.flowControl}
        options={[
          { value: 'none', label: 'None' },
          { value: 'hardware', label: 'Hardware' },
        ]}
        disabled={connected}
        segmented={segmented}
        onSelect={(v) =>
          setConfig({ ...config, flowControl: v as SerialConfig['flowControl'] })
        }
        s={s}
      />
    </>
  );
}

type ConfigControlProps = {
  config: SerialConfig;
  setConfig: (c: SerialConfig) => void;
  connected: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  mobile: boolean;
};

// 紧凑参数入口：顶栏只显示一个摘要 chip，详细配置在桌面端走 popover、
// 移动端走底部 sheet，不再占据视野中心。
function ConfigControl({
  config,
  setConfig,
  connected,
  open,
  setOpen,
  mobile,
}: ConfigControlProps) {
  const summary = `${config.baudRate} · ${config.dataBits}${config.parity[0].toUpperCase()}${config.stopBits} · ${config.flowControl === 'none' ? 'N' : 'H'}`;

  return (
    <div className={styles.configControl}>
      <button
        type="button"
        className={`${styles.configChip} ${open ? styles.configChipOpen : ''}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={connected ? '查看串口参数（断开后可修改）' : '设置串口参数'}
      >
        <span className={styles.configChipIcon} aria-hidden>
          <CogIcon size={14} />
        </span>
        <span className={styles.configChipText}>{summary}</span>
        <span className={styles.chevDown} aria-hidden>
          <Chevron dir={open ? 'up' : 'down'} size={11} />
        </span>
      </button>

      {!mobile && open && (
        <ConfigPopover
          onClose={() => setOpen(false)}
          config={config}
          setConfig={setConfig}
          connected={connected}
        />
      )}

      {mobile && (
        <ConfigSheet
          open={open}
          onClose={() => setOpen(false)}
          config={config}
          setConfig={setConfig}
          connected={connected}
        />
      )}
    </div>
  );
}

type PopoverProps = {
  onClose: () => void;
  config: SerialConfig;
  setConfig: (c: SerialConfig) => void;
  connected: boolean;
};

// 桌面端参数浮层：从 chip 下方展开，点击外部或按 Esc 关闭。
function ConfigPopover({ onClose, config, setConfig, connected }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointer = (e: MouseEvent) => {
      const el = ref.current;
      // 点击 chip 自身由按钮的 toggle 处理，这里只处理浮层外的点击
      if (el && !el.parentElement?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      className={styles.popover}
      role="dialog"
      aria-label="串口配置"
    >
      <div className={styles.popoverHeader}>
        <span className={styles.popoverTitle}>串口参数</span>
        {connected && <span className={styles.popoverHint}>已连接，断开后可改</span>}
      </div>
      <div className={styles.popoverBody}>
        {renderFields(config, setConfig, connected, styles)}
      </div>
    </div>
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
          {renderFields(config, setConfig, connected, styles, true)}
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
