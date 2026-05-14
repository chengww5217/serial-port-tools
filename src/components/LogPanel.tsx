import { Fragment, memo, useEffect, useMemo, useRef, useState } from 'react';
import { translateLine } from '../utils/translate';
import { Chevron } from './Chevron';
import {
  ArrowDownIcon,
  ArrowRightLongIcon,
  ArrowUpIcon,
  DownloadIcon,
  InfoIcon,
  RepeatIcon,
  SerialLogIcon,
  TrashIcon,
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
  collapsePoll: boolean;
  txCount: number;
  rxCount: number;
  onToggle: (
    key:
      | 'showTimestamp'
      | 'showHex'
      | 'autoScroll'
      | 'showHidden'
      | 'translate'
      | 'collapsePoll',
    val: boolean,
  ) => void;
  onClear: () => void;
  onSave: () => void;
  polling: boolean;
  onPollingToggle: (v: boolean) => void;
  pollInterval: number;
  pollCommand: string;
  onPollConfigChange: (patch: Partial<{ interval: number; command: string }>) => void;
  pollDisabled: boolean;
};

function isPollEntry(e: LogEntry): boolean {
  if (e.dir === 'tx' && e.text.trim() === 'get_down') return true;
  if (e.dir === 'rx' && e.text.trim() === 'down none') return true;
  return false;
}

type RenderBlock =
  | { kind: 'entry'; entry: LogEntry }
  | { kind: 'poll'; firstId: number; entries: LogEntry[]; lastTs: number };

export function LogPanel({
  entries,
  showTimestamp,
  showHex,
  autoScroll,
  showHidden,
  translate,
  collapsePoll,
  txCount,
  rxCount,
  onToggle,
  onClear,
  onSave,
  polling,
  onPollingToggle,
  pollInterval,
  pollCommand,
  onPollConfigChange,
  pollDisabled,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expandedPolls, setExpandedPolls] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, autoScroll, expandedPolls]);

  // 日志被清空或取消折叠时，重置展开记录，避免 id 重用时状态错位
  // 在渲染阶段基于依赖变化同步，避免 effect 级联渲染
  const [prevEntriesLen, setPrevEntriesLen] = useState(entries.length);
  const [prevCollapsePoll, setPrevCollapsePoll] = useState(collapsePoll);
  if (entries.length !== prevEntriesLen || collapsePoll !== prevCollapsePoll) {
    setPrevEntriesLen(entries.length);
    setPrevCollapsePoll(collapsePoll);
    if ((entries.length === 0 || !collapsePoll) && expandedPolls.size > 0) {
      setExpandedPolls(new Set());
    }
  }

  const togglePoll = (firstId: number) => {
    setExpandedPolls((prev) => {
      const next = new Set(prev);
      if (next.has(firstId)) next.delete(firstId);
      else next.add(firstId);
      return next;
    });
  };

  const blocks = useMemo<RenderBlock[]>(() => {
    if (!collapsePoll) {
      return entries.map((e) => ({ kind: 'entry' as const, entry: e }));
    }
    const out: RenderBlock[] = [];
    for (const e of entries) {
      if (isPollEntry(e)) {
        const last = out[out.length - 1];
        if (last && last.kind === 'poll') {
          last.entries.push(e);
          last.lastTs = e.ts;
        } else {
          out.push({ kind: 'poll', firstId: e.id, entries: [e], lastTs: e.ts });
        }
      } else {
        out.push({ kind: 'entry', entry: e });
      }
    }
    return out;
  }, [entries, collapsePoll]);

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
        <label
          className={styles.chk}
          title="将连续的 get_down 与 down none 折叠成一行，显示次数"
        >
          <input
            type="checkbox"
            checked={collapsePoll}
            onChange={(e) => onToggle('collapsePoll', e.target.checked)}
          />
          折叠轮询
        </label>
        <label className={styles.chk}>
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={(e) => onToggle('autoScroll', e.target.checked)}
          />
          自动滚动
        </label>
        <PollControl
          polling={polling}
          onPollingToggle={onPollingToggle}
          pollInterval={pollInterval}
          pollCommand={pollCommand}
          onPollConfigChange={onPollConfigChange}
          disabled={pollDisabled}
        />
        <span className={styles.spacer} />
        <span className={styles.stat}>
          TX <b>{txCount}</b>
        </span>
        <span className={styles.stat}>
          RX <b>{rxCount}</b>
        </span>
        <div className={styles.btnGroup}>
          <button
            className={`${styles.btn} ${styles.btnDanger}`}
            onClick={onClear}
            title="清空当前日志"
          >
            <TrashIcon size={13} strokeWidth={1.75} />
            清空
          </button>
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={onSave}
            title="导出日志为文件"
          >
            <DownloadIcon size={13} strokeWidth={1.75} />
            导出
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className={`${styles.log} ${entries.length > 0 ? styles.logWithGrid : ''}`}
      >
        {entries.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <SerialLogIcon size={58} strokeWidth={2.1} />
            </div>
            <div>暂无日志</div>
            <div className={styles.emptyHint}>连接后开始记录通讯日志</div>
          </div>
        ) : (
          blocks.map((b) => {
            if (b.kind === 'poll') {
              const isOpen = expandedPolls.has(b.firstId);
              return (
                <PollRow
                  key={`poll-${b.firstId}`}
                  firstId={b.firstId}
                  count={b.entries.length}
                  lastTs={b.lastTs}
                  isOpen={isOpen}
                  showTimestamp={showTimestamp}
                  onToggle={togglePoll}
                >
                  {isOpen && (
                    <div className={styles.pollSub}>
                      {b.entries.map((e) => (
                        <LogRow
                          key={e.id}
                          entry={e}
                          showTimestamp={showTimestamp}
                          showHex={showHex}
                          showHidden={showHidden}
                          translate={translate}
                        />
                      ))}
                    </div>
                  )}
                </PollRow>
              );
            }
            return (
              <LogRow
                key={b.entry.id}
                entry={b.entry}
                showTimestamp={showTimestamp}
                showHex={showHex}
                showHidden={showHidden}
                translate={translate}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

type LogRowProps = {
  entry: LogEntry;
  showTimestamp: boolean;
  showHex: boolean;
  showHidden: boolean;
  translate: boolean;
};

// memo 避免新日志追加时对旧行重复调用 render 函数；离屏行的布局/绘制
// 由 .line 上的 content-visibility: auto 交给浏览器跳过。
const LogRow = memo(function LogRow({
  entry,
  showTimestamp,
  showHex,
  showHidden,
  translate,
}: LogRowProps) {
  const trans = translate && !showHex ? translateLine(entry.text, entry.dir) : null;
  return (
    <div className={`${styles.line} ${styles[entry.dir]}`}>
      {showTimestamp && <span className={styles.ts}>{formatTs(entry.ts)}</span>}
      <span className={styles.arrow}>
        <DirIcon dir={entry.dir} />
      </span>
      <span className={styles.text}>
        {showHex ? formatHex(entry.raw, entry.text) : formatText(entry.text, showHidden)}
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
});

type PollRowProps = {
  firstId: number;
  count: number;
  lastTs: number;
  isOpen: boolean;
  showTimestamp: boolean;
  onToggle: (firstId: number) => void;
  children?: React.ReactNode;
};

const PollRow = memo(function PollRow({
  firstId,
  count,
  lastTs,
  isOpen,
  showTimestamp,
  onToggle,
  children,
}: PollRowProps) {
  return (
    <Fragment>
      <button
        type="button"
        className={`${styles.pollLine} ${isOpen ? styles.pollLineOpen : ''}`}
        onClick={() => onToggle(firstId)}
        title={isOpen ? '点击收起' : '点击展开原始日志'}
      >
        {showTimestamp && <span className={styles.ts}>{formatTs(lastTs)}</span>}
        <span className={styles.pollChev}>
          <Chevron dir={isOpen ? 'down' : 'right'} size={12} />
        </span>
        <span className={styles.pollText}>
          轮询 <code>get_down</code> / <code>down none</code>
        </span>
        <span className={styles.pollBadge}>× {count}</span>
      </button>
      {children}
    </Fragment>
  );
});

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

type PollControlProps = {
  polling: boolean;
  onPollingToggle: (v: boolean) => void;
  pollInterval: number;
  pollCommand: string;
  onPollConfigChange: (patch: Partial<{ interval: number; command: string }>) => void;
  disabled: boolean;
};

function PollControl({
  polling,
  onPollingToggle,
  pollInterval,
  pollCommand,
  onPollConfigChange,
  disabled,
}: PollControlProps) {
  const [showPopover, setShowPopover] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setShowPopover(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={wrapRef} className={styles.pollWrap}>
      <button
        className={`${styles.pollBtn} ${polling ? styles.pollBtnActive : ''}`}
        onClick={() => {
          if (polling) {
            onPollingToggle(false);
          } else {
            setShowPopover((v) => !v);
          }
        }}
        disabled={disabled}
        title={polling ? `轮询中：每 ${pollInterval}ms 发送 ${pollCommand}（点击停止）` : '自动轮询'}
      >
        <RepeatIcon size={12} />
        <span>{polling ? '停止轮询' : '自动轮询'}</span>
      </button>

      {showPopover && !polling && (
        <div className={styles.pollPopover}>
          <div className={styles.pollSection}>
            <label className={styles.pollField}>
              <span>指令</span>
              <input
                type="text"
                value={pollCommand}
                onChange={(e) => onPollConfigChange({ command: e.target.value })}
                placeholder="get_down"
                spellCheck={false}
              />
            </label>
            <label className={styles.pollField}>
              <span>间隔</span>
              <div className={styles.pollIntervalRow}>
                <input
                  type="number"
                  value={pollInterval}
                  onChange={(e) => {
                    const ms = Math.max(100, Math.round(Number(e.target.value) || 3000));
                    onPollConfigChange({ interval: ms });
                  }}
                  min={100}
                  step={100}
                />
                <span className={styles.pollUnit}>ms</span>
              </div>
            </label>
          </div>
          <button
            className={styles.pollStart}
            onClick={() => {
              setShowPopover(false);
              onPollingToggle(true);
            }}
          >
            开始轮询
          </button>
        </div>
      )}
    </div>
  );
}
