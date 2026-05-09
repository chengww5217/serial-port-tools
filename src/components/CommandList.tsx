import { useMemo, useState } from 'react';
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
        <div>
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

      <div className={styles.list}>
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
                      {cmd.name}
                      {cmd.disabled && <span className={styles.lock}>只读</span>}
                    </div>
                    <div className={styles.itemDesc}>{cmd.desc}</div>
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
