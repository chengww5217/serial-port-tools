import { useState } from 'react';
import type { SerialConfig, SerialStatus } from '../hooks/useSerial';
import { Chevron } from './Chevron';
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
}: Props) {
  const connected = status === 'connected';
  const [expanded, setExpanded] = useState(!connected);
  const showConfig = expanded || !connected;

  const statusClass =
    status === 'connected'
      ? styles.statusOn
      : status === 'connecting'
        ? styles.statusBusy
        : styles.statusOff;
  const statusText =
    status === 'connected' ? `已连接 ${portInfo}` : status === 'connecting' ? '连接中...' : '未连接';
  const configSummary = `${config.baudRate} · ${config.dataBits}${config.parity[0].toUpperCase()}${config.stopBits} · ${config.flowControl === 'none' ? 'N' : 'H'}`;

  return (
    <header className={styles.topbar}>
      <div className={styles.brand}>
        <Logo size={30} />
        <div>
          <div className={styles.title}>MIoT 串口指令工具</div>
          <a
            className={styles.subtitle}
            href="https://iot.mi.com/v2/new/doc/embedded-dev/module-dev/function-dev/serial-communication"
            target="_blank"
            rel="noreferrer"
            title="查看 MIoT 串口通讯官方文档"
          >
            在线 Web Serial · 指令文档
          </a>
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

        <button
          className={connected ? styles.btnDanger : styles.btnPrimary}
          onClick={connected ? onDisconnect : onConnect}
          disabled={!isSupported || status === 'connecting'}
          title={isSupported ? '' : '当前浏览器不支持 Web Serial API'}
        >
          {connected ? '断开' : '连接串口'}
        </button>

        <span className={`${styles.status} ${statusClass}`}>
          <span className={styles.dot} />
          {statusText}
        </span>
      </div>
    </header>
  );
}
