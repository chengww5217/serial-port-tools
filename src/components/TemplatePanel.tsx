import { useMemo, useState } from 'react';
import type { Command } from '../data/commands';
import { COMMANDS } from '../data/commands';
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, CheckIcon } from './Icons';
import styles from './TemplatePanel.module.css';

type Props = {
  command: Command | null;
  onFill: (cmd: string) => void;
  onSend: (cmd: string) => void;
  onBack?: () => void;
};

function parseExampleLine(line: string): {
  dir: 'tx' | 'rx' | 'info';
  content: string;
} {
  const t = line.trim();
  if (t.startsWith('↑')) return { dir: 'tx', content: t.slice(1).trim() };
  if (t.startsWith('↓')) return { dir: 'rx', content: t.slice(1).trim() };
  return { dir: 'info', content: t };
}

export function TemplatePanel({ command, onFill, onSend, onBack }: Props) {
  const [values, setValues] = useState<string[]>([]);
  const [extra, setExtra] = useState('');
  const [activeSubId, setActiveSubId] = useState<string | null>(null);

  const subcommands = useMemo<Command[]>(() => {
    if (!command?.subcommands) return [];
    return command.subcommands
      .map((id) => COMMANDS.find((c) => c.id === id))
      .filter((c): c is Command => !!c);
  }, [command]);

  const hasSubcommands = subcommands.length > 0;

  // subcommands 变化时把选中项重置到第一个：在渲染阶段同步，避免 effect 级联渲染
  const [prevSubcommands, setPrevSubcommands] = useState(subcommands);
  if (subcommands !== prevSubcommands) {
    setPrevSubcommands(subcommands);
    setActiveSubId(subcommands[0]?.id ?? null);
  }

  const activeCommand: Command | null = useMemo(() => {
    if (!command) return null;
    if (!hasSubcommands) return command;
    return subcommands.find((c) => c.id === activeSubId) ?? subcommands[0];
  }, [command, subcommands, hasSubcommands, activeSubId]);

  // activeCommand 切换时重置参数输入：在渲染阶段同步，避免 effect 级联渲染
  const [prevActiveCmd, setPrevActiveCmd] = useState(activeCommand);
  if (activeCommand !== prevActiveCmd) {
    setPrevActiveCmd(activeCommand);
    if (!activeCommand) {
      setValues([]);
      setExtra('');
    } else {
      setValues((activeCommand.params ?? []).map((p) => p.placeholder ?? ''));
      setExtra('');
    }
  }

  const isParamVisible = (p: { showIf?: { param: string; in: string[] } }) => {
    if (!p.showIf || !activeCommand) return true;
    const params = activeCommand.params ?? [];
    const refIdx = params.findIndex((q) => q.name === p.showIf!.param);
    if (refIdx < 0) return true;
    return p.showIf.in.includes(values[refIdx] ?? '');
  };

  const preview = useMemo(() => {
    if (!activeCommand) return '';
    const parts: string[] = [activeCommand.name];
    const params = activeCommand.params ?? [];
    params.forEach((p, i) => {
      if (!isParamVisible(p)) return;
      const v = values[i]?.trim();
      if (v) parts.push(v);
      else if (!p.optional) parts.push(`<${p.name}>`);
    });
    const ext = extra.trim();
    if (ext) parts.push(ext);
    return parts.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCommand, values, extra]);

  if (!command || !activeCommand) {
    return null;
  }

  const handleSetValue = (i: number, v: string) => {
    setValues((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
  };

  return (
    <aside className={styles.panel}>
      <div className={styles.header}>
        {onBack && (
          <button className={styles.back} onClick={onBack} title="返回指令目录">
            <ArrowLeftIcon size={14} />
          </button>
        )}
        <span className={styles.title}>{command.name}</span>
        <span className={styles.category}>{command.category}</span>
        {command.disabled && <span className={styles.lock}>只读</span>}
      </div>

      <div className={styles.body}>
        {hasSubcommands ? (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>请选择用途</div>
            <div className={styles.variantList} role="radiogroup">
              {subcommands.map((sub) => {
                const checked = sub.id === activeCommand.id;
                return (
                  <label
                    key={sub.id}
                    className={`${styles.variantItem} ${
                      checked ? styles.variantItemActive : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name={`variant-${command.id}`}
                      checked={checked}
                      onChange={() => setActiveSubId(sub.id)}
                    />
                    <span className={styles.variantIndicator} aria-hidden="true">
                      {checked && <CheckIcon size={12} />}
                    </span>
                    <span className={styles.variantText}>{sub.desc}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : (
          <div className={styles.desc}>{command.desc}</div>
        )}

        <div className={styles.section}>
          <div className={styles.sectionTitle}>语法</div>
          <code className={styles.syntax}>
            {Array.isArray(activeCommand.syntax)
              ? activeCommand.syntax.map((line, i) => (
                  <div key={i} className={styles.syntaxLine}>
                    {line}
                  </div>
                ))
              : activeCommand.syntax}
          </code>
        </div>

        {activeCommand.params && activeCommand.params.some(isParamVisible) && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>参数</div>
            {activeCommand.params.map((p, i) => {
              if (!isParamVisible(p)) return null;
              return (
                <div key={`${activeCommand.id}-${i}`} className={styles.paramRow}>
                  <label className={styles.paramLabel}>
                    <span className={styles.paramName}>
                      {p.name}
                      {p.optional && <span className={styles.optional}>（可选）</span>}
                    </span>
                    {p.enum ? (
                      <select
                        value={values[i] ?? ''}
                        onChange={(e) => handleSetValue(i, e.target.value)}
                      >
                        {p.optional && <option value="">--</option>}
                        {p.enum.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={values[i] ?? ''}
                        placeholder={p.placeholder}
                        onChange={(e) => handleSetValue(i, e.target.value)}
                      />
                    )}
                  </label>
                  {p.desc && <div className={styles.paramDesc}>{p.desc}</div>}
                </div>
              );
            })}
          </div>
        )}

        {activeCommand.variadic && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>
              扩展参数 <span className={styles.optional}>（可选）</span>
            </div>
            {activeCommand.variadicHint && (
              <div className={styles.paramDesc}>{activeCommand.variadicHint}</div>
            )}
            <textarea
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              placeholder="直接追加在指令末尾，用空格分隔"
              rows={2}
            />
          </div>
        )}

        {activeCommand.returns && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>返回</div>
            <div className={styles.returns}>{activeCommand.returns}</div>
          </div>
        )}

        {activeCommand.examples && activeCommand.examples.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>示例</div>
            <div className={styles.examples}>
              {activeCommand.examples.map((raw, i) => {
                const { dir, content } = parseExampleLine(raw);
                const cls =
                  dir === 'tx'
                    ? styles.exTx
                    : dir === 'rx'
                      ? styles.exRx
                      : styles.exInfo;
                return (
                  <div key={i} className={`${styles.exampleLine} ${cls}`}>
                    <span className={styles.exampleArrow} aria-hidden="true">
                      {dir === 'tx' && <ArrowUpIcon size={12} strokeWidth={2} />}
                      {dir === 'rx' && <ArrowDownIcon size={12} strokeWidth={2} />}
                    </span>
                    <span className={styles.exampleText}>{content}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {command.notes && command.notes.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>说明</div>
            <ul className={styles.notes}>
              {command.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.previewLabel}>预览</div>
        <code className={styles.preview}>{preview}</code>
        {activeCommand.disabled && (
          <div className={styles.disabledBanner}>
            此指令由云端经模组下发给 MCU，设备不发送，此处仅作格式参考
          </div>
        )}
        <div className={styles.actions}>
          <button
            className={styles.btnGhost}
            onClick={() => onFill(preview)}
            disabled={activeCommand.disabled}
            title={activeCommand.disabled ? '下行指令不可发送' : ''}
          >
            填入输入框
          </button>
          <button
            className={styles.btnPrimary}
            onClick={() => onSend(preview)}
            disabled={activeCommand.disabled}
            title={activeCommand.disabled ? '下行指令不可发送' : ''}
          >
            直接发送
          </button>
        </div>
      </div>
    </aside>
  );
}
