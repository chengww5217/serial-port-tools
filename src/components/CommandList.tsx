import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  CATEGORIES,
  CATEGORY_META,
  CODE_STATUS,
  COMMANDS,
  type Command,
} from '../data/commands';
import { CategoryIcon } from './CategoryIcon';
import { Chevron } from './Chevron';
import { SearchIcon } from './Icons';
import styles from './CommandList.module.css';

type Props = {
  selectedId: string | null;
  onSelect: (cmd: Command) => void;
};

export function CommandList({ selectedId, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [showCodeStatus, setShowCodeStatus] = useState(false);
  const [descTextWidth, setDescTextWidth] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const catalogTotal = useMemo(
    () => COMMANDS.filter((c) => !c.hiddenInCatalog).length,
    [],
  );

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const visible = COMMANDS.filter((c) => !c.hiddenInCatalog);
    const filtered = q
      ? visible.filter((c) => {
          const syntax = Array.isArray(c.syntax) ? c.syntax.join(' ') : c.syntax;
          return (
            c.name.toLowerCase().includes(q) ||
            c.desc.toLowerCase().includes(q) ||
            syntax.toLowerCase().includes(q)
          );
        })
      : visible;
    const map = new Map<string, Command[]>();
    for (const cat of CATEGORIES) map.set(cat, []);
    for (const c of filtered) {
      const list = map.get(c.category);
      if (list) list.push(c);
    }
    return map;
  }, [query]);

  const visibleTotal = useMemo(
    () => Array.from(grouped.values()).reduce((sum, items) => sum + items.length, 0),
    [grouped],
  );
  const isSearching = query.trim().length > 0;
  const searchTerm = query.trim();

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(0, Math.round(el.clientWidth - 48));
      setDescTextWidth((prev) => (prev === next ? prev : next));
    };

    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const estimateTextWidth = (text: string) => {
    let width = 0;
    for (const char of text) {
      if (/[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f\uff00-\uffef]/.test(char)) {
        width += 12;
      } else if (/[A-Z]/.test(char)) {
        width += 7.4;
      } else if (/[a-z0-9_]/.test(char)) {
        width += 6.6;
      } else if (char === ' ') {
        width += 3.4;
      } else {
        width += 5.6;
      }
    }
    return width;
  };

  const getSearchSnippet = (text: string) => {
    if (!searchTerm) return text;

    const lowerText = text.toLowerCase();
    const lowerTerm = searchTerm.toLowerCase();
    const matchIndex = lowerText.indexOf(lowerTerm);
    if (matchIndex === -1) return text;

    const availableWidth = Math.max(120, descTextWidth || 180);
    const matchEnd = matchIndex + searchTerm.length;
    const compose = (start: number, end: number) =>
      `${start > 0 ? '...' : ''}${text.slice(start, end)}${end < text.length ? '...' : ''}`;

    if (estimateTextWidth(text) <= availableWidth) return text;

    let start = matchIndex;
    let end = matchEnd;

    while (start > 0 || end < text.length) {
      const leftCandidate = start > 0 ? { start: start - 1, end } : null;
      const rightCandidate = end < text.length ? { start, end: end + 1 } : null;
      const leftFits =
        leftCandidate !== null &&
        estimateTextWidth(compose(leftCandidate.start, leftCandidate.end)) <= availableWidth;
      const rightFits =
        rightCandidate !== null &&
        estimateTextWidth(compose(rightCandidate.start, rightCandidate.end)) <= availableWidth;

      if (!leftFits && !rightFits) break;

      if (leftFits && rightFits) {
        const leftContext = estimateTextWidth(text.slice(start, matchIndex));
        const rightContext = estimateTextWidth(text.slice(matchEnd, end));
        if (leftContext <= rightContext) {
          start -= 1;
        } else {
          end += 1;
        }
      } else if (leftFits) {
        start -= 1;
      } else {
        end += 1;
      }
    }

    return compose(start, end);
  };

  const renderHighlighted = (text: string): ReactNode => {
    if (!searchTerm) return text;

    const lowerText = text.toLowerCase();
    const lowerTerm = searchTerm.toLowerCase();
    const parts: ReactNode[] = [];
    let cursor = 0;
    let matchIndex = lowerText.indexOf(lowerTerm);

    while (matchIndex !== -1) {
      if (matchIndex > cursor) {
        parts.push(text.slice(cursor, matchIndex));
      }
      const matchEnd = matchIndex + searchTerm.length;
      parts.push(
        <mark key={`match-${matchIndex}`} className={styles.matchMark}>
          {text.slice(matchIndex, matchEnd)}
        </mark>,
      );
      cursor = matchEnd;
      matchIndex = lowerText.indexOf(lowerTerm, cursor);
    }

    if (cursor < text.length) {
      parts.push(text.slice(cursor));
    }
    return parts;
  };

  const toggle = (cat: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.catalogHeader}>
        <div className={styles.catalogHeading}>
          <div className={styles.kicker}>COMMANDS</div>
          <div className={styles.catalogTitle}>指令目录</div>
        </div>
        <div
          className={`${styles.catalogCount} ${
            isSearching ? styles.catalogCountSearching : ''
          }`}
          aria-label={
            isSearching
              ? `匹配 ${visibleTotal} 条指令，共 ${catalogTotal} 条`
              : `共 ${catalogTotal} 条指令`
          }
          title={
            isSearching
              ? `当前搜索匹配 ${visibleTotal} 条，共 ${catalogTotal} 条`
              : `目录共 ${catalogTotal} 条指令`
          }
        >
          {isSearching ? (
            <>
              <span className={styles.catalogCountLabel}>匹配</span>
              {visibleTotal}
              <span>/ {catalogTotal}</span>
            </>
          ) : (
            <>
              <span className={styles.catalogCountLabel}>共</span>
              {catalogTotal}
              <span>条</span>
            </>
          )}
        </div>
      </div>

      <div className={styles.search}>
        <span className={styles.searchIcon}>
          <SearchIcon size={14} />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索名称 / 语法 / 说明"
          aria-label="搜索指令"
        />
      </div>

      <div ref={listRef} className={styles.list}>
        {CATEGORIES.map((cat) => {
          const items = grouped.get(cat) ?? [];
          if (items.length === 0) return null;
          const isCollapsed = collapsed.has(cat);
          const meta = CATEGORY_META[cat];
          return (
            <div key={cat} className={styles.group}>
              <button
                className={styles.groupHeader}
                onClick={() => toggle(cat)}
                style={{ ['--cat-color' as string]: meta.color }}
              >
                <span className={styles.icon}>
                  <CategoryIcon category={cat} />
                </span>
                <span className={styles.groupName}>{cat}</span>
                <span className={styles.count}>{items.length}</span>
                <span className={styles.chev}>
                  <Chevron dir={isCollapsed ? 'right' : 'down'} size={12} />
                </span>
              </button>
              {!isCollapsed &&
                items.map((cmd) => (
                  <button
                    key={cmd.id}
                    className={`${styles.item} ${
                      selectedId === cmd.id ? styles.itemActive : ''
                    } ${cmd.disabled ? styles.itemDisabled : ''}`}
                    onClick={() => onSelect(cmd)}
                    title={cmd.disabled ? `${cmd.desc}（只读，不可发送）` : cmd.desc}
                  >
                    <div className={styles.itemName}>
                      {renderHighlighted(cmd.name)}
                      {cmd.disabled && <span className={styles.lock}>只读</span>}
                    </div>
                    <div className={styles.itemDesc}>
                      {renderHighlighted(getSearchSnippet(cmd.desc))}
                    </div>
                  </button>
                ))}
            </div>
          );
        })}
      </div>

      <div className={`${styles.codeBox} ${showCodeStatus ? styles.codeBoxOpen : ''}`}>
        <button
          type="button"
          className={styles.codeSummary}
          aria-expanded={showCodeStatus}
          aria-controls="code-status-table"
          onClick={() => setShowCodeStatus((v) => !v)}
        >
          <span className={styles.codeChevron}>
            <Chevron dir="right" size={12} />
          </span>
          <span>code 状态码</span>
        </button>
        <div
          id="code-status-table"
          className={styles.codeContent}
          aria-hidden={!showCodeStatus}
        >
          <div className={styles.codeContentInner}>
            <table className={styles.codeTable}>
              <tbody>
                {CODE_STATUS.map((row) => (
                  <tr key={row.code}>
                    <td>{row.code}</td>
                    <td>{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </aside>
  );
}
