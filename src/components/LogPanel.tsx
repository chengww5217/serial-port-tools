import { useEffect, useRef } from 'react';
import { translateLine } from '../utils/translate';
import {
  ArrowDownIcon,
  ArrowRightLongIcon,
  ArrowUpIcon,
  InboxIcon,
  InfoIcon,
  XIcon,
} from './Icons';
import styles from './LogPanel.module.css';

export type LogDir = 'tx' | 'rx' | 'info' | 'error';

export type LogEntry = {
  id: number;
  ts: number;
  dir: LogDir;
  text: string;
  raw?: Uint8Array;
};

type Props = {
  entries: LogEntry[];
  showTimestamp: boolean;
  showHex: boolean;
  autoScroll: boolean;
  showHidden: boolean;
  translate: boolean;
  txCount: number;
  rxCount: number;
  onToggle: (
    key: 'showTimestamp' | 'showHex' | 'autoScroll' | 'showHidden' | 'translate',
    val: boolean,
  ) => void;
  onClear: () => void;
  onSave: () => void;
};

export function LogPanel({
  entries,
  showTimestamp,
  showHex,
  autoScroll,
  showHidden,
  translate,
  txCount,
  rxCount,
  onToggle,
  onClear,
  onSave,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, autoScroll]);

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <label className={styles.chk}>
          <input
            type="checkbox"
            checked={showTimestamp}
            onChange={(e) => onToggle('showTimestamp', e.target.checked)}
          />
          时间戳
        </label>
        <label className={styles.chk}>
          <input
            type="checkbox"
            checked={showHex}
            onChange={(e) => onToggle('showHex', e.target.checked)}
          />
          HEX
        </label>
        <label className={styles.chk}>
          <input
            type="checkbox"
            checked={showHidden}
            onChange={(e) => onToggle('showHidden', e.target.checked)}
          />
          显示控制字符
        </label>
        <label className={styles.chk} title="在每行末尾以自然语言解读指令">
          <input
            type="checkbox"
            checked={translate}
            onChange={(e) => onToggle('translate', e.target.checked)}
          />
          翻译
        </label>
        <label className={styles.chk}>
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={(e) => onToggle('autoScroll', e.target.checked)}
          />
          自动滚动
        </label>
        <span className={styles.spacer} />
        <span className={styles.stat}>
          TX <b>{txCount}</b>
        </span>
        <span className={styles.stat}>
          RX <b>{rxCount}</b>
        </span>
        <button className={styles.btn} onClick={onClear}>
          清空
        </button>
        <button className={styles.btn} onClick={onSave}>
          导出
        </button>
      </div>

      <div ref={scrollRef} className={styles.log}>
        {entries.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <InboxIcon size={40} strokeWidth={1.25} />
            </div>
            <div>暂无日志</div>
            <div className={styles.emptyHint}>点击左上角"连接串口"开始</div>
          </div>
        ) : (
          entries.map((e) => {
            const trans = translate && !showHex ? translateLine(e.text, e.dir) : null;
            return (
              <div key={e.id} className={`${styles.line} ${styles[e.dir]}`}>
                {showTimestamp && <span className={styles.ts}>{formatTs(e.ts)}</span>}
                <span className={styles.arrow}>
                  <DirIcon dir={e.dir} />
                </span>
                <span className={styles.text}>
                  {showHex ? formatHex(e.raw, e.text) : formatText(e.text, showHidden)}
                </span>
                {trans && (
                  <>
                    <span className={styles.transSep}>
                      <ArrowRightLongIcon size={12} />
                    </span>
                    <span className={styles.trans}>{trans}</span>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function DirIcon({ dir }: { dir: LogDir }) {
  if (dir === 'tx') return <ArrowUpIcon size={12} strokeWidth={2} />;
  if (dir === 'rx') return <ArrowDownIcon size={12} strokeWidth={2} />;
  if (dir === 'error') return <XIcon size={12} strokeWidth={2} />;
  return <InfoIcon size={12} strokeWidth={1.75} />;
}

function formatTs(ts: number) {
  const d = new Date(ts);
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(
    d.getMilliseconds(),
    3,
  )}`;
}

function formatText(text: string, showHidden: boolean) {
  if (!showHidden) return text;
  return text
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
    .replace(/\0/g, '\\0');
}

function formatHex(raw: Uint8Array | undefined, fallback: string) {
  const bytes = raw ?? new TextEncoder().encode(fallback);
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i++) {
    parts.push(bytes[i].toString(16).padStart(2, '0').toUpperCase());
  }
  return parts.join(' ');
}
