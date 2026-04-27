import { useEffect, useMemo, useState } from 'react';
import type { Command } from '../data/commands';
import { ArrowLeftIcon } from './Icons';
import styles from './TemplatePanel.module.css';

type Props = {
  command: Command | null;
  onFill: (cmd: string) => void;
  onSend: (cmd: string) => void;
  onBack?: () => void;
};

export function TemplatePanel({ command, onFill, onSend, onBack }: Props) {
  const [values, setValues] = useState<string[]>([]);
  const [extra, setExtra] = useState('');

  useEffect(() => {
    if (!command) {
      setValues([]);
      setExtra('');
      return;
    }
    const next = (command.params ?? []).map((p) => p.placeholder ?? '');
    setValues(next);
    setExtra('');
  }, [command]);

  const preview = useMemo(() => {
    if (!command) return '';
    const parts: string[] = [command.name];
    const params = command.params ?? [];
    params.forEach((p, i) => {
      const v = values[i]?.trim();
      if (v) parts.push(v);
      else if (!p.optional) parts.push(`<${p.name}>`);
    });
    const ext = extra.trim();
    if (ext) parts.push(ext);
    return parts.join(' ');
  }, [command, values, extra]);

  if (!command) {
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
        <div className={styles.desc}>{command.desc}</div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>语法</div>
          <code className={styles.syntax}>{command.syntax}</code>
        </div>

        {command.params && command.params.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>参数</div>
            {command.params.map((p, i) => (
              <div key={`${command.id}-${i}`} className={styles.paramRow}>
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
                      <option value="">--</option>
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
            ))}
          </div>
        )}

        {command.variadic && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>
              扩展参数 <span className={styles.optional}>（可选）</span>
            </div>
            {command.variadicHint && (
              <div className={styles.paramDesc}>{command.variadicHint}</div>
            )}
            <textarea
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              placeholder="直接追加在指令末尾，用空格分隔"
              rows={2}
            />
          </div>
        )}

        {command.returns && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>返回</div>
            <div className={styles.returns}>{command.returns}</div>
          </div>
        )}

        {command.examples && command.examples.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>示例</div>
            <pre className={styles.examples}>{command.examples.join('\n')}</pre>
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
        {command.disabled && (
          <div className={styles.disabledBanner}>
            此指令由云端经模组下发给 INC，设备不发送，此处仅作格式参考
          </div>
        )}
        <div className={styles.actions}>
          <button
            className={styles.btnGhost}
            onClick={() => onFill(preview)}
            disabled={command.disabled}
            title={command.disabled ? '下行指令不可发送' : ''}
          >
            填入输入框
          </button>
          <button
            className={styles.btnPrimary}
            onClick={() => onSend(preview)}
            disabled={command.disabled}
            title={command.disabled ? '下行指令不可发送' : ''}
          >
            直接发送
          </button>
        </div>
      </div>
    </aside>
  );
}
