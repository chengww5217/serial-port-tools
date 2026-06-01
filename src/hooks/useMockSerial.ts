import { useCallback, useEffect, useRef, useState } from 'react';
import type { SerialConfig, SerialStatus } from './useSerial';

type OnLineHandler = (line: string, raw: Uint8Array) => void;
type OnErrorHandler = (err: Error) => void;

type DeviceState = {
  model: string;
  mcuVersion: string;
  bleConfig: { pid: number; version: string };
  echo: boolean;
  logLevel: number;
  net: 'offline' | 'local' | 'cloud' | 'updating' | 'uap' | 'unprov';
  mac: string;
  fwVersion: string;
  // siid -> piid -> value (string|number)
  properties: Record<number, Record<number, string | number>>;
};

const INITIAL_STATE: DeviceState = {
  model: 'xiaomi.demo.v1',
  mcuVersion: '0001',
  bleConfig: { pid: 156, version: '1.3.0_0001' },
  echo: false,
  logLevel: 1,
  net: 'cloud',
  mac: '34ce008900de',
  fwVersion: '2.0.0',
  properties: {
    1: { 1: 1, 2: 'demo' },
    2: { 1: 24, 2: 50 },
  },
};

// 偶发下发，演示完整通讯链路
const DOWN_SCRIPT: string[] = [
  'down set_properties 1 1 0',
  'down set_properties 1 1 1',
  'down get_properties 2 1 2 2',
  'down action 2 1',
  'down MIIO_net_change cloud',
];

export function useMockSerial(onLine: OnLineHandler, onError?: OnErrorHandler) {
  const [status, setStatus] = useState<SerialStatus>('disconnected');
  const [portInfo, setPortInfo] = useState('');
  const stateRef = useRef<DeviceState>({ ...INITIAL_STATE });
  const onLineRef = useRef(onLine);
  const onErrorRef = useRef(onError);
  const downQueueRef = useRef<string[]>([]);
  const downCounterRef = useRef(0);
  const timersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    onLineRef.current = onLine;
  }, [onLine]);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const isSupported = true;
  const support = { supported: true, reason: 'supported', message: '' } as const;

  const schedule = useCallback((line: string, delay: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      const raw = new TextEncoder().encode(line + '\r\n');
      onLineRef.current(line, raw);
    }, delay);
    timersRef.current.add(id);
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current.clear();
  }, []);

  const handleCommand = useCallback(
    (cmd: string) => {
      const dev = stateRef.current;
      const trimmed = cmd.trim();
      if (!trimmed) return;

      // 解析参数：保留双引号内的整体作为单个 token
      const tokens = tokenize(trimmed);
      const head = tokens[0];
      const args = tokens.slice(1);

      // 回显（mock 默认按 echo 状态决定）
      if (dev.echo) schedule(trimmed, 20);

      const respond = (line: string, delay = 80) => schedule(line, delay);

      switch (head) {
        case 'model': {
          if (args.length === 0) {
            respond(dev.model);
          } else {
            const name = args[0];
            if (name.length > 23) respond('error');
            else {
              dev.model = name;
              respond('ok');
            }
          }
          return;
        }
        case 'mcu_version': {
          if (args.length === 1 && /^\d{4}$/.test(args[0])) {
            dev.mcuVersion = args[0];
            respond('ok');
          } else {
            respond('error');
          }
          return;
        }
        case 'ble_config': {
          const sub = args[0];
          if (sub === 'set' && args.length === 3) {
            const pid = Number(args[1]);
            const ver = args[2];
            if (Number.isFinite(pid) && pid < 65536) {
              dev.bleConfig = { pid, version: ver };
              respond('ok');
            } else respond('error');
          } else if (sub === 'dump') {
            respond(`["product id":${dev.bleConfig.pid},"version":${dev.bleConfig.version}]`);
          } else {
            respond('error');
          }
          return;
        }
        case 'set_log_level': {
          const lvl = Number(args[0]);
          if (Number.isInteger(lvl) && lvl >= 0 && lvl <= 5) {
            dev.logLevel = lvl;
            respond('ok');
          } else respond('error');
          return;
        }
        case 'echo': {
          if (args[0] === 'on') {
            dev.echo = true;
            respond('ok');
          } else if (args[0] === 'off') {
            dev.echo = false;
            respond('ok');
          } else respond('error');
          return;
        }
        case 'reboot':
        case 'restore':
        case 'reset_wifi':
        case 'factory': {
          respond('ok');
          // 模拟重启后状态变化通知
          if (head === 'restore' || head === 'reset_wifi') {
            dev.net = 'unprov';
            schedule('down MIIO_net_change unprov', 600);
          } else if (head === 'factory') {
            dev.net = 'uap';
            schedule('down MIIO_net_change uap', 600);
          }
          return;
        }
        case 'net':
          respond(dev.net);
          return;
        case 'mac':
          respond(dev.mac);
          return;
        case 'version':
          respond(dev.fwVersion);
          return;
        case 'time': {
          if (args[0] === 'posix') {
            respond(String(Math.floor(Date.now() / 1000)));
          } else {
            respond(formatLocalTime(new Date()));
          }
          return;
        }
        case 'help': {
          respond('model mcu_version ble_config set_log_level echo');
          respond('reboot restore reset_wifi factory net mac version time');
          respond('get_down result error properties_changed event_occured inc_installing');
          return;
        }
        case 'get_down': {
          const queued = downQueueRef.current.shift();
          if (queued) {
            respond(queued);
            return;
          }
          // 每隔 ~5 次轮询自动塞一条下发，演示完整链路
          downCounterRef.current += 1;
          if (downCounterRef.current % 5 === 0) {
            const idx = (downCounterRef.current / 5 - 1) % DOWN_SCRIPT.length;
            respond(DOWN_SCRIPT[idx]);
          } else {
            respond('down none');
          }
          return;
        }
        case 'result':
        case 'error':
        case 'properties_changed':
        case 'event_occured': {
          // 同步 mock 设备的属性表，便于后续 get_properties 显示一致
          if (head === 'properties_changed') {
            for (let i = 0; i + 2 < args.length; i += 3) {
              const siid = Number(args[i]);
              const piid = Number(args[i + 1]);
              const val = parseValue(args[i + 2]);
              if (Number.isFinite(siid) && Number.isFinite(piid)) {
                if (!dev.properties[siid]) dev.properties[siid] = {};
                dev.properties[siid][piid] = val;
              }
            }
          }
          respond('ok');
          return;
        }
        case 'inc_installing': {
          respond('ok');
          return;
        }
        default:
          respond('error');
      }
    },
    [schedule],
  );

  const connect = useCallback(
    async (config: SerialConfig) => {
      setStatus('connecting');
      stateRef.current = { ...INITIAL_STATE, properties: cloneProps(INITIAL_STATE.properties) };
      downQueueRef.current = [];
      downCounterRef.current = 0;
      await delay(500);
      setPortInfo(`Mock 模组 · ${config.baudRate}`);
      setStatus('connected');
      // 上电后主动上报一些状态，演示真实模组的「主动上报」行为
      schedule(`down MIIO_net_change ${stateRef.current.net}`, 250);
    },
    [schedule],
  );

  const disconnect = useCallback(async () => {
    clearTimers();
    setStatus('disconnected');
    setPortInfo('');
  }, [clearTimers]);

  const write = useCallback(
    async (bytes: Uint8Array) => {
      const text = new TextDecoder().decode(bytes);
      // 按 \r 或 \n 拆行；忽略空行
      const lines = text.split(/\r\n|\r|\n/);
      for (const line of lines) {
        if (line.length === 0) continue;
        handleCommand(line);
      }
    },
    [handleCommand],
  );

  const writeText = useCallback(
    async (text: string) => {
      await write(new TextEncoder().encode(text));
    },
    [write],
  );

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  return {
    status,
    portInfo,
    isSupported,
    support,
    connect,
    disconnect,
    write,
    writeText,
  };
}

function tokenize(s: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i >= s.length) break;
    if (s[i] === '"') {
      const end = s.indexOf('"', i + 1);
      if (end === -1) {
        out.push(s.slice(i));
        break;
      }
      out.push(s.slice(i, end + 1));
      i = end + 1;
    } else {
      let j = i;
      while (j < s.length && !/\s/.test(s[j])) j++;
      out.push(s.slice(i, j));
      i = j;
    }
  }
  return out;
}

function parseValue(token: string): string | number {
  if (token.startsWith('"') && token.endsWith('"')) return token;
  const n = Number(token);
  return Number.isFinite(n) ? n : token;
}

function formatLocalTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function cloneProps(p: DeviceState['properties']): DeviceState['properties'] {
  const out: DeviceState['properties'] = {};
  for (const [k, v] of Object.entries(p)) out[Number(k)] = { ...v };
  return out;
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}
