import type { LogDir } from '../components/LogPanel';

/**
 * 把一行 TX/RX 文本翻译成自然语言。无法识别时返回 null。
 */
export function translateLine(text: string, dir: LogDir): string | null {
  if (dir !== 'tx' && dir !== 'rx') return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  const tokens = tokenize(trimmed);
  if (tokens.length === 0) return null;
  const head = tokens[0];
  const rest = tokens.slice(1);

  // Pure responses
  if (head === 'ok' && rest.length === 0) return '成功';
  if (head === 'down') {
    return translateDown(rest[0] ?? '', rest.slice(1));
  }

  // Single-token RX replies
  if (dir === 'rx' && rest.length === 0) {
    // Network state (响应 `net` / MIIO_net_change)
    const state = NET_STATE[head];
    if (state) return state;
    // POSIX 时间戳（响应 `time posix`）
    const ts = asTimestamp(head);
    if (ts) return ts;
  }

  // Command-level translation (mostly TX, sometimes RX for single-token replies)
  const up = translateUp(head, rest);
  if (up) return up;

  return null;
}

const NET_STATE: Record<string, string> = {
  offline: '连接中（或掉线）',
  local: '连上路由器但未连上小米云服务器',
  cloud: '连上小米云服务器，可以正常通讯',
  updating: 'OTA 升级中',
  uap: '等待米家 App 连接',
  unprov: '关闭 Wi-Fi（半小时未快连）',
};

function translateDown(method: string, args: string[]): string | null {
  switch (method) {
    case '':
      return null;
    case 'none':
      return '无下行指令';
    case 'set_properties':
      return groupN('云端设置属性', args, ['siid', 'piid', 'value']);
    case 'get_properties':
      return groupN('云端查询属性', args, ['siid', 'piid']);
    case 'action':
      return groupN('云端触发方法', args, ['siid', 'aiid', 'piid', 'value']);
    case 'MIIO_net_change': {
      const s = args[0];
      if (!s) return '网络状态变化';
      const zh = NET_STATE[s];
      return zh ? `网络状态变为 ${zh} (${s})` : `网络状态变为 ${s}`;
    }
    case 'update_fw':
      return '云端通知 OTA 升级';
    default:
      return `云端下发: ${method}${args.length ? ' ' + args.join(' ') : ''}`;
  }
}

function translateUp(cmd: string, args: string[]): string | null {
  switch (cmd) {
    case 'model':
      return args.length === 0 ? '查询当前 model' : `设置 model = ${args.join(' ')}`;
    case 'ble_config':
      if (args[0] === 'dump') return '查询 PID / BLE 版本';
      if (args[0] === 'set')
        return `设置 PID=${args[1] ?? '?'} BLE 版本=${args[2] ?? '?'}`;
      return null;
    case 'mcu_version':
      return `设置 MCU 固件版本 = ${args[0] ?? '?'}`;
    case 'set_log_level': {
      const lv = args[0];
      const map: Record<string, string> = {
        '0': 'debug',
        '1': 'info',
        '2': 'warning',
        '3': 'error',
        '4': 'fatal',
        '5': 'off',
      };
      return lv ? `设置日志级别 = ${map[lv] ?? lv}` : '设置日志级别';
    }
    case 'get_down':
      return '请求下行指令';
    case 'result':
      return args.length ? `回复下行结果: ${args.join(' ')}` : '回复下行结果';
    case 'error':
      return args.length ? `回复错误: ${args.join(' ')}` : '回复错误';
    case 'properties_changed':
      return groupN('上报属性变化', args, ['siid', 'piid', 'value']);
    case 'event_occured':
      return groupN('上报事件', args, ['siid', 'eiid', 'piid', 'value']);
    case 'inc_installing':
      return `OTA 安装进度 = ${args[0] ?? '?'}%`;
    case 'echo':
      if (args[0] === 'on') return '打开串口回显';
      if (args[0] === 'off') return '关闭串口回显';
      return '切换串口回显';
    case 'reboot':
      return '重启模组';
    case 'restore':
      return '恢复出厂设置并重启';
    case 'reset_wifi':
      return '重置 Wi-Fi 配置（保留蓝牙配对）';
    case 'factory':
      return '进入产测模式';
    case 'net':
      return '查询网络状态';
    case 'time':
      return args[0] === 'posix' ? '查询时间（POSIX 时间戳）' : '查询日期时间';
    case 'mac':
      return '查询 MAC 地址';
    case 'version':
      return '查询模组固件版本';
    case 'help':
      return '查询支持的指令';
    default:
      return null;
  }
}

/**
 * 把字符串当 POSIX 时间戳解析（秒或毫秒），返回本地时间字符串。
 * 格式限定 10 或 13 位数字且落在 2001-01-01 ~ 2100-01-01，排除其它 10 位数字误判。
 */
function asTimestamp(s: string): string | null {
  if (!/^\d{10}$|^\d{13}$/.test(s)) return null;
  const n = Number(s);
  const ms = s.length === 10 ? n * 1000 : n;
  if (ms < 978307200000 || ms > 4102444800000) return null;
  return formatDate(new Date(ms));
}

function formatDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}

/**
 * 将 args 按 labels 长度分组，每组拼成 `label1=v1 label2=v2`；多组用 `| ` 分隔。
 */
function groupN(prefix: string, args: string[], labels: string[]): string {
  if (args.length === 0) return prefix;
  const step = labels.length;
  const groups: string[] = [];
  for (let i = 0; i < args.length; i += step) {
    const slice = args.slice(i, i + step);
    const parts = labels
      .map((l, j) => (slice[j] !== undefined ? `${l}=${slice[j]}` : null))
      .filter((x): x is string => x !== null);
    if (parts.length) groups.push(parts.join(' '));
  }
  return `${prefix}: ${groups.join(' | ')}`;
}

/**
 * 简易 tokenizer，保留双引号内的空格。
 */
function tokenize(text: string): string[] {
  const out: string[] = [];
  let buf = '';
  let inQuote = false;
  for (const ch of text) {
    if (ch === '"') {
      buf += ch;
      inQuote = !inQuote;
      continue;
    }
    if (!inQuote && /\s/.test(ch)) {
      if (buf) {
        out.push(buf);
        buf = '';
      }
      continue;
    }
    buf += ch;
  }
  if (buf) out.push(buf);
  return out;
}
