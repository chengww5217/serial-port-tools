import { useEffect, useMemo, useRef, useState } from 'react';
import { COMMANDS } from '../data/commands';
import { ClockIcon } from './Icons';
import styles from './InputArea.module.css';

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  appendCR: boolean;
  appendLF: boolean;
  autoComplete: boolean;
  onToggle: (key: 'appendCR' | 'appendLF' | 'autoComplete', v: boolean) => void;
  disabled: boolean;
  history: string[];
};

const MAX_SUGGESTIONS = 8;

export function InputArea({
  value,
  onChange,
  onSend,
  appendCR,
  appendLF,
  autoComplete,
  onToggle,
  disabled,
  history,
}: Props) {
  const [hIdx, setHIdx] = useState<number>(-1);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sugIdx, setSugIdx] = useState<number>(0);
  const [sugDismissed, setSugDismissed] = useState(false);
  const savedRef = useRef<string>('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setShowHistory(false);
        setShowSettings(false);
        setSugDismissed(true);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    if (!autoComplete || !value) return [];
    const q = value.toLowerCase();
    const pool = COMMANDS.filter((c) => !c.disabled && !c.hiddenInSuggest);
    const starts = pool.filter((c) => c.name.toLowerCase().startsWith(q));
    // Only allow "contains" fuzziness for a single-word query;
    // once the user types a space, we only keep strict prefix matches so that
    // multi-word names like `time posix` can be narrowed down and single-word
    // commands stop appearing as suggestions while the user types arguments.
    if (/\s/.test(value)) {
      return starts.slice(0, MAX_SUGGESTIONS);
    }
    const contains = pool.filter(
      (c) => !c.name.toLowerCase().startsWith(q) && c.name.toLowerCase().includes(q),
    );
    return [...starts, ...contains].slice(0, MAX_SUGGESTIONS);
  }, [value, autoComplete]);

  const showSug =
    autoComplete &&
    !showHistory &&
    !showSettings &&
    !sugDismissed &&
    suggestions.length > 0;

  // value 变化时重置候选索引与关闭态：在渲染阶段同步，避免 effect 级联渲染
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setSugIdx(0);
    setSugDismissed(false);
  }

  const applySuggestion = (name: string) => {
    onChange(`${name} `);
    setSugDismissed(true);
    setSugIdx(0);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (showSug) {
        e.preventDefault();
        setSugDismissed(true);
        return;
      }
    }

    if (e.key === 'Tab' && showSug) {
      e.preventDefault();
      const pick = suggestions[sugIdx] ?? suggestions[0];
      if (pick) applySuggestion(pick.name);
      return;
    }

    if (e.key === 'Enter') {
      if (showSug && suggestions[sugIdx]) {
        const typed = value.toLowerCase();
        const exact = suggestions[sugIdx].name.toLowerCase() === typed;
        if (!exact) {
          e.preventDefault();
          applySuggestion(suggestions[sugIdx].name);
          return;
        }
      }
      e.preventDefault();
      onSend();
      setHIdx(-1);
      setSugDismissed(true);
      return;
    }

    if (e.key === 'ArrowUp') {
      if (showSug) {
        e.preventDefault();
        setSugIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
        return;
      }
      if (history.length === 0) return;
      e.preventDefault();
      if (hIdx === -1) savedRef.current = value;
      const next = hIdx === -1 ? history.length - 1 : Math.max(0, hIdx - 1);
      setHIdx(next);
      onChange(history[next]);
      setSugDismissed(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      if (showSug) {
        e.preventDefault();
        setSugIdx((i) => (i >= suggestions.length - 1 ? 0 : i + 1));
        return;
      }
      if (hIdx === -1) return;
      e.preventDefault();
      const next = hIdx + 1;
      if (next >= history.length) {
        setHIdx(-1);
        onChange(savedRef.current);
      } else {
        setHIdx(next);
        onChange(history[next]);
      }
    }
  };

  const pickHistory = (item: string) => {
    onChange(item);
    setShowHistory(false);
    setHIdx(-1);
    setSugDismissed(true);
  };

  const modeLabel =
    appendCR || appendLF
      ? `\\${appendCR ? 'r' : ''}${appendLF ? 'n' : ''}`
      : '—';

  return (
    <div ref={wrapRef} className={styles.wrap}>
      <div className={styles.row}>
        <div className={styles.commandBox}>
          <span className={styles.prompt} aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={
              disabled
                ? '请先连接串口...'
                : autoComplete
                  ? '输入指令 · Tab 补全 · Enter 发送'
                  : '输入指令 · Enter 发送'
            }
            disabled={disabled}
            spellCheck={false}
            autoComplete="off"
            aria-label="输入串口指令"
          />
        </div>

        <button
          type="button"
          className={`${styles.btnIcon} ${styles.btnHistory}`}
          onClick={() => {
            setShowSettings(false);
            setShowHistory((v) => !v);
          }}
          disabled={history.length === 0}
          title="历史指令"
          aria-label="历史指令"
        >
          <ClockIcon size={15} />
          <span className={styles.mobileOnly}>历史</span>
        </button>

        <button
          type="button"
          className={`${styles.btnIcon} ${styles.btnMode} ${
            showSettings ? styles.btnIconActive : ''
          }`}
          onClick={() => {
            setShowHistory(false);
            setShowSettings((v) => !v);
          }}
          title={`结束符：${modeLabel}`}
          aria-label={`结束符：${modeLabel}`}
        >
          <span className={styles.mobileOnly}>结束符</span>
          <span className={styles.mode}>{modeLabel}</span>
        </button>

        <button
          type="button"
          className={styles.btnSend}
          onClick={() => {
            onSend();
            setHIdx(-1);
          }}
          disabled={disabled}
        >
          发送
        </button>
      </div>

      {showSug && (
        <div className={styles.suggest}>
          <div className={styles.suggestHeader}>
            <span>自动补全</span>
            <span className={styles.suggestHint}>Tab 接受 · ↑↓ 选择 · Esc 关闭</span>
          </div>
          <div className={styles.suggestList}>
            {suggestions.map((cmd, i) => {
              const match = cmd.name.toLowerCase().startsWith(value.toLowerCase())
                ? value.length
                : 0;
              const showSyntax = cmd.syntax && cmd.syntax !== cmd.name;
              return (
                <button
                  key={cmd.id}
                  className={`${styles.suggestItem} ${
                    i === sugIdx ? styles.suggestItemActive : ''
                  }`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySuggestion(cmd.name);
                  }}
                  onMouseEnter={() => setSugIdx(i)}
                >
                  <div className={styles.suggestTop}>
                    <span className={styles.suggestName}>
                      {match > 0 ? (
                        <>
                          <b>{cmd.name.slice(0, match)}</b>
                          {cmd.name.slice(match)}
                        </>
                      ) : (
                        cmd.name
                      )}
                    </span>
                    <span className={styles.suggestCat}>{cmd.category}</span>
                    <span className={styles.suggestDesc}>{cmd.desc}</span>
                  </div>
                  {showSyntax && (
                    <div className={styles.suggestSyntax}>{cmd.syntax}</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showHistory && history.length > 0 && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>历史指令（最近 {history.length} 条）</div>
          <div className={styles.dropdownList}>
            {[...history].reverse().map((item, i) => (
              <button
                key={`${i}-${item}`}
                className={styles.dropdownItem}
                onClick={() => pickHistory(item)}
                title={item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {showSettings && (
        <div className={styles.popover}>
          <div className={styles.popSection}>
            <div className={styles.popTitle}>发送结束符</div>
            <label className={styles.chk}>
              <input
                type="checkbox"
                checked={appendCR}
                onChange={(e) => onToggle('appendCR', e.target.checked)}
              />
              追加 \r (0x0D)
            </label>
            <label className={styles.chk}>
              <input
                type="checkbox"
                checked={appendLF}
                onChange={(e) => onToggle('appendLF', e.target.checked)}
              />
              追加 \n (0x0A)
            </label>
          </div>

          <div className={styles.popDivider} />

          <div className={styles.popSection}>
            <div className={styles.popTitle}>输入辅助</div>
            <label className={styles.chk}>
              <input
                type="checkbox"
                checked={autoComplete}
                onChange={(e) => onToggle('autoComplete', e.target.checked)}
              />
              指令自动补全
            </label>
            <div className={styles.popHint}>
              输入时浮出候选，Tab 接受 · ↑↓ 切换 · Esc 关闭
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
