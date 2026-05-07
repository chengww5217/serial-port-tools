import { useState } from 'react';
import type { SerialConfig, SerialStatus } from '../hooks/useSerial';
import type { AppMode } from '../utils/route';
import { Chevron } from './Chevron';
import { LoaderIcon, PlugIcon, XIcon } from './Icons';
import { Logo } from './Logo';
import { ThemeToggle, type Theme } from './ThemeToggle';
import styles from './TopBar.module.css';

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
}: Props) {
  const isPlayground = mode === 'mock';
  const connected = status === 'connected';
  const [expanded, setExpanded] = useState(!connected);
  const showConfig = expanded || !connected;

  const configSummary = `${config.baudRate} · ${config.dataBits}${config.parity[0].toUpperCase()}${config.stopBits} · ${config.flowControl === 'none' ? 'N' : 'H'}`;

  return (
    <header className={styles.topbar}>
      <div className={styles.brand}>
        <Logo size={30} />
        <div className={styles.brandText}>
          <div className={styles.titleRow}>
            <span className={styles.title}>MIoT 串口指令工具</span>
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
            <span className={styles.subtitleSep} aria-hidden>·</span>
            <button
              type="button"
              className={styles.modeLink}
              onClick={() => onSwitchMode(isPlayground ? 'real' : 'mock')}
              title={
                isPlayground
                  ? '切回真实串口（需要 Chromium 内核浏览器与硬件模组）'
                  : '没有模组？点击进入 Playground，连接和通讯全部使用 mock'
              }
            >
              {isPlayground ? '返回真实串口' : '试用 Playground →'}
            </button>
          </div>
        </div>
      </div>

      {showConfig ? (
        <div className={styles.config}>
          <label className={styles.field}>
            <span>波特率</span>
            <input
              type="number"
              value={config.baudRate}
              disabled={connected}
              onChange={(e) => setConfig({ ...config, baudRate: Number(e.target.value) || 115200 })}
            />
          </label>
          <label className={styles.field}>
            <span>数据位</span>
            <select
              value={config.dataBits}
              disabled={connected}
              onChange={(e) => setConfig({ ...config, dataBits: Number(e.target.value) as 7 | 8 })}
            >
              <option value={8}>8</option>
              <option value={7}>7</option>
            </select>
          </label>
          <label className={styles.field}>
            <span>停止位</span>
            <select
              value={config.stopBits}
              disabled={connected}
              onChange={(e) => setConfig({ ...config, stopBits: Number(e.target.value) as 1 | 2 })}
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
            </select>
          </label>
          <label className={styles.field}>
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
          <label className={styles.field}>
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

      <div className={styles.actions}>
        <ThemeToggle theme={theme} onChange={onThemeChange} />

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
