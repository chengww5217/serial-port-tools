import { useCallback, useEffect, useRef, useState } from 'react';
import { CommandList } from './components/CommandList';
import { InputArea } from './components/InputArea';
import { LogPanel, type LogEntry } from './components/LogPanel';
import { SidePanel } from './components/SidePanel';
import { TemplatePanel } from './components/TemplatePanel';
import type { Theme } from './components/ThemeToggle';
import { TopBar } from './components/TopBar';
import type { Command } from './data/commands';
import { useIsMobile } from './hooks/useIsMobile';
import { useMockSerial } from './hooks/useMockSerial';
import { usePersistedState } from './hooks/usePersistedState';
import { useSerial, type SerialConfig } from './hooks/useSerial';
import { detectMode, switchMode, type AppMode } from './utils/route';
import styles from './App.module.css';

const DEFAULT_CONFIG: SerialConfig = {
  baudRate: 115200,
  dataBits: 8,
  stopBits: 1,
  parity: 'none',
  flowControl: 'none',
};

const CONFIG_KEY = 'spt.config';
const HISTORY_KEY = 'spt.history';
const OPTIONS_KEY = 'spt.options';
const LAYOUT_KEY = 'spt.layout.v2';
const THEME_KEY = 'spt.theme';
const POLL_KEY = 'spt.poll';
const MAX_LOG = 2000;
const MAX_HISTORY = 50;

type Layout = {
  sideWidth: number;
  sideCollapsed: boolean;
};

const DEFAULT_LAYOUT: Layout = {
  sideWidth: 320,
  sideCollapsed: false,
};

type PollConfig = {
  interval: number;
  command: string;
};

const DEFAULT_POLL: PollConfig = {
  interval: 3000,
  command: 'get_down',
};

type Options = {
  showTimestamp: boolean;
  showHex: boolean;
  autoScroll: boolean;
  showHidden: boolean;
  translate: boolean;
  collapsePoll: boolean;
  appendCR: boolean;
  appendLF: boolean;
  autoComplete: boolean;
};

const DEFAULT_OPTIONS: Options = {
  showTimestamp: true,
  showHex: false,
  autoScroll: true,
  showHidden: false,
  translate: false,
  collapsePoll: true,
  appendCR: true,
  appendLF: false,
  autoComplete: true,
};

export default function App() {
  const [mode, setMode] = useState<AppMode>(() => detectMode());
  const [config, setConfig] = usePersistedState<SerialConfig>(CONFIG_KEY, DEFAULT_CONFIG);
  const [options, setOptions] = usePersistedState<Options>(OPTIONS_KEY, DEFAULT_OPTIONS);
  const [layout, setLayout] = usePersistedState<Layout>(LAYOUT_KEY, DEFAULT_LAYOUT);
  const [history, setHistory] = usePersistedState<string[]>(HISTORY_KEY, []);
  const [pollConfig, setPollConfig] = usePersistedState<PollConfig>(POLL_KEY, DEFAULT_POLL);
  const [theme, setTheme] = useState<Theme>(() => loadTheme());
  const [log, setLog] = useState<LogEntry[]>([]);
  const [txCount, setTxCount] = useState(0);
  const [rxCount, setRxCount] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [selected, setSelected] = useState<Command | null>(null);
  const [toast, setToast] = useState<string>('');
  const [polling, setPolling] = useState(false);
  const isMobile = useIsMobile();
  // 移动端用独立 state 控制抽屉，桌面端继续走持久化的 layout.sideCollapsed
  const [drawerOpen, setDrawerOpen] = useState(false);
  const idRef = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const appendLog = useCallback((entry: Omit<LogEntry, 'id' | 'ts'>) => {
    setLog((prev) => {
      const next: LogEntry = { id: ++idRef.current, ts: Date.now(), ...entry };
      const arr = [...prev, next];
      if (arr.length > MAX_LOG) arr.splice(0, arr.length - MAX_LOG);
      return arr;
    });
  }, []);

  const onLine = useCallback(
    (line: string, raw: Uint8Array) => {
      appendLog({ dir: 'rx', text: line, raw });
      setRxCount((n) => n + 1);
    },
    [appendLog],
  );

  const onSerialError = useCallback(
    (err: Error) => {
      appendLog({ dir: 'error', text: `串口错误: ${err.message}` });
    },
    [appendLog],
  );

  // 始终调用两个 hook 以满足 hooks 调用顺序要求；mode 决定走哪一份。
  // 各自的 useEffect / ref 在另一模式下都是空闲的，没有副作用。
  const realApi = useSerial(onLine, onSerialError);
  const mockApi = useMockSerial(onLine, onSerialError);
  const { status, portInfo, isSupported, connect, disconnect, writeText } =
    mode === 'mock' ? mockApi : realApi;

  // hash 路由切换：两端 hook 始终常驻，直接用 setMode 切换显示哪边即可，
  // 避免整页 reload 带来的白屏闪烁。切换时把旧模式的连接断掉、清空日志，
  // 等价于过去 reload 后的"干净起点"。
  const realDisconnect = realApi.disconnect;
  const mockDisconnect = mockApi.disconnect;
  useEffect(() => {
    const onHashChange = () => setMode(detectMode());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const prevModeRef = useRef(mode);
  useEffect(() => {
    if (prevModeRef.current === mode) return;
    const prev = prevModeRef.current;
    prevModeRef.current = mode;
    if (prev === 'mock') mockDisconnect().catch(() => void 0);
    else realDisconnect().catch(() => void 0);
    setLog([]);
    setTxCount(0);
    setRxCount(0);
    setInputValue('');
    setSelected(null);
  }, [mode, mockDisconnect, realDisconnect]);

  // tab 标题前缀，让多 tab 切换时也能区分 playground 与真实模式
  useEffect(() => {
    const base = document.title.replace(/^\[Playground\]\s*/, '');
    document.title = mode === 'mock' ? `[Playground] ${base}` : base;
  }, [mode]);

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = (pref: Theme) => {
      const resolved: 'light' | 'dark' =
        pref === 'auto' ? (mq.matches ? 'dark' : 'light') : pref;
      const prev = root.getAttribute('data-theme');
      const setAttrs = () => {
        root.setAttribute('data-theme', resolved);
        root.setAttribute('data-theme-pref', pref);
      };
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      };
      if (prev !== resolved && typeof doc.startViewTransition === 'function') {
        doc.startViewTransition(setAttrs);
      } else {
        setAttrs();
      }
    };
    apply(theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
    if (theme !== 'auto') return;
    const onChange = () => apply('auto');
    // 新接口 (Chrome 61+/Safari 14+) 优先；旧 Safari / WebView 回落到 addListener
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    const legacy = mq as MediaQueryList & {
      addListener?: (cb: (e: MediaQueryListEvent) => void) => void;
      removeListener?: (cb: (e: MediaQueryListEvent) => void) => void;
    };
    legacy.addListener?.(onChange);
    return () => legacy.removeListener?.(onChange);
  }, [theme]);

  const patchLayout = (p: Partial<Layout>) => setLayout((prev) => ({ ...prev, ...p }));

  // 连续触发 toast 时，清掉上一轮的定时器避免提前把新 toast 擦掉
  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleConnect = async () => {
    try {
      await connect(config);
      appendLog({
        dir: 'info',
        text: `已连接: ${config.baudRate},${config.dataBits},${config.stopBits},${config.parity[0].toUpperCase()},${config.flowControl === 'none' ? 'N' : 'H'}`,
      });
    } catch (e) {
      const err = e as Error;
      if (err.name === 'NotFoundError') {
        return;
      }
      appendLog({ dir: 'error', text: `连接失败: ${err.message}` });
      showToast(err.message);
    }
  };

  const handleDisconnect = async () => {
    await disconnect();
    appendLog({ dir: 'info', text: '已断开连接' });
  };

  const pushHistory = useCallback(
    (cmd: string) => {
      const trimmed = cmd.trim();
      if (!trimmed) return;
      setHistory((prev) => {
        const filtered = prev.filter((x) => x !== trimmed);
        filtered.push(trimmed);
        if (filtered.length > MAX_HISTORY) filtered.splice(0, filtered.length - MAX_HISTORY);
        return filtered;
      });
    },
    [setHistory],
  );

  const sendCommand = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      if (status !== 'connected') {
        showToast('请先连接串口');
        return;
      }
      let payload = text;
      if (options.appendCR) payload += '\r';
      if (options.appendLF) payload += '\n';
      try {
        await writeText(payload);
        appendLog({ dir: 'tx', text, raw: new TextEncoder().encode(payload) });
        setTxCount((n) => n + 1);
        pushHistory(text);
      } catch (e) {
        const err = e as Error;
        appendLog({ dir: 'error', text: `发送失败: ${err.message}` });
      }
    },
    [appendLog, options.appendCR, options.appendLF, pushHistory, status, writeText],
  );

  // 自动轮询：连接断开时自动停止
  const pollCmdRef = useRef(pollConfig.command);
  useEffect(() => {
    pollCmdRef.current = pollConfig.command;
  }, [pollConfig.command]);

  // 断开连接时停止轮询：在渲染阶段基于 status 变化同步状态，避免 effect 级联渲染
  const [prevStatus, setPrevStatus] = useState(status);
  if (status !== prevStatus) {
    setPrevStatus(status);
    if (polling && status !== 'connected') setPolling(false);
  }

  // 顺序式轮询：等本次 sendCommand 完成再计时下一次，避免写入变慢时请求堆积
  useEffect(() => {
    if (!polling || status !== 'connected') return;
    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const tick = async () => {
      if (cancelled) return;
      try {
        await sendCommand(pollCmdRef.current);
      } catch {
        /* sendCommand 内部已经记录错误，这里只是保底 */
      }
      if (cancelled) return;
      timerId = setTimeout(tick, pollConfig.interval);
    };
    timerId = setTimeout(tick, pollConfig.interval);
    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [polling, pollConfig.interval, sendCommand, status]);

  const handleSendFromInput = () => {
    // 输入为空时默认发送 get_down，方便开发者连按回车轮询下行指令
    const text = inputValue.trim() || 'get_down';
    sendCommand(text);
    setInputValue('');
  };

  const handleTemplateFill = (cmd: string) => {
    setInputValue(cmd);
    showToast('已填入输入框');
  };

  const handleTemplateSend = (cmd: string) => {
    sendCommand(cmd);
  };

  const toggleLogOpt = (
    key:
      | 'showTimestamp'
      | 'showHex'
      | 'autoScroll'
      | 'showHidden'
      | 'translate'
      | 'collapsePoll',
    val: boolean,
  ) => {
    setOptions((prev) => ({ ...prev, [key]: val }));
  };

  const toggleInputOpt = (key: 'appendCR' | 'appendLF' | 'autoComplete', val: boolean) => {
    setOptions((prev) => ({ ...prev, [key]: val }));
  };

  const handleClearLog = () => {
    setLog([]);
    setTxCount(0);
    setRxCount(0);
  };

  const handleSaveLog = () => {
    if (log.length === 0) {
      showToast('日志为空，无可导出内容');
      return;
    }
    let url: string | null = null;
    try {
      const text = log
        .map((e) => {
          const ts = new Date(e.ts).toISOString();
          const prefix = e.dir === 'tx' ? '↑' : e.dir === 'rx' ? '↓' : e.dir === 'error' ? '✕' : 'ℹ';
          return `[${ts}] ${prefix} ${e.text}`;
        })
        .join('\n');
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `serial-log-${new Date().toISOString().replace(/[:.]/g, '-')}.txt`;
      a.click();
    } catch (e) {
      const err = e as Error;
      appendLog({ dir: 'error', text: `导出失败: ${err.message}` });
      showToast(`导出失败: ${err.message}`);
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  };

  return (
    <div className={`${styles.app} ${isMobile ? styles.appMobile : ''}`}>
      <TopBar
        config={config}
        setConfig={setConfig}
        status={status}
        portInfo={portInfo}
        isSupported={isSupported}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        theme={theme}
        onThemeChange={setTheme}
        mode={mode}
        onSwitchMode={switchMode}
        mobile={isMobile}
        onOpenMenu={() => setDrawerOpen(true)}
      />

      {mode === 'mock' && (
        <div className={styles.playgroundBanner} role="status">
          <span className={styles.playgroundIcon} aria-hidden>
            P
          </span>
          <span className={styles.playgroundText}>
            <strong>Playground 演示模式</strong>
            <span className={styles.playgroundDot} aria-hidden>·</span>
            <span className={styles.playgroundHint}>
              未连接真实模组，连接与通讯由 mock 生成
            </span>
          </span>
          <button
            type="button"
            className={styles.playgroundExit}
            onClick={() => switchMode('real')}
            title="切换到真实串口模式（需要 Chromium 内核浏览器与硬件模组）"
          >
            切换到真实串口 →
          </button>
        </div>
      )}

      {mode === 'real' && !isSupported && (
        <div className={styles.warn}>
          当前浏览器不支持 Web Serial API，请使用 Chrome / Edge / Opera 等 Chromium 内核浏览器
        </div>
      )}

      <div className={styles.layout}>
        <SidePanel
          side="left"
          title={selected ? '参数模板' : '指令目录'}
          width={layout.sideWidth}
          setWidth={(w) => patchLayout({ sideWidth: w })}
          collapsed={isMobile ? !drawerOpen : layout.sideCollapsed}
          setCollapsed={(v) => {
            if (isMobile) setDrawerOpen(!v);
            else patchLayout({ sideCollapsed: v });
          }}
          minWidth={240}
          maxWidth={520}
          mobile={isMobile}
          collapsedRail={false}
        >
          <div
            className={styles.listLayer}
            style={{ display: selected ? 'none' : 'flex' }}
          >
            <CommandList selectedId={null} onSelect={setSelected} />
          </div>
          {selected && (
            <TemplatePanel
              command={selected}
              onFill={handleTemplateFill}
              onSend={handleTemplateSend}
              onBack={() => setSelected(null)}
            />
          )}
        </SidePanel>

        <div
          className={`${styles.center} ${
            !isMobile && layout.sideCollapsed ? styles.centerWithPanelToggle : ''
          }`}
        >
          <LogPanel
            entries={log}
            showTimestamp={options.showTimestamp}
            showHex={options.showHex}
            autoScroll={options.autoScroll}
            showHidden={options.showHidden}
            translate={options.translate}
            collapsePoll={options.collapsePoll}
            txCount={txCount}
            rxCount={rxCount}
            onToggle={toggleLogOpt}
            onClear={handleClearLog}
            onSave={handleSaveLog}
            polling={polling}
            onPollingToggle={setPolling}
            pollInterval={pollConfig.interval}
            pollCommand={pollConfig.command}
            onPollConfigChange={(patch: Partial<PollConfig>) => setPollConfig((prev) => ({ ...prev, ...patch }))}
            pollDisabled={status !== 'connected'}
          />
          <InputArea
            value={inputValue}
            onChange={setInputValue}
            onSend={handleSendFromInput}
            appendCR={options.appendCR}
            appendLF={options.appendLF}
            autoComplete={options.autoComplete}
            onToggle={toggleInputOpt}
            disabled={status !== 'connected'}
            history={history}
          />
        </div>
      </div>

      {toast && <div className={styles.toast}>{toast}</div>}
    </div>
  );
}

function loadTheme(): Theme {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'auto') return raw;
  } catch {
    /* ignore */
  }
  return 'auto';
}
