import type { ComponentType } from 'react';
import { AutoThemeIcon, MoonIcon, SunIcon } from './Icons';
import styles from './ThemeToggle.module.css';

export type Theme = 'light' | 'dark' | 'auto';

type Props = {
  theme: Theme;
  onChange: (t: Theme) => void;
};

const OPTIONS: { value: Theme; label: string; Icon: ComponentType<{ size?: number }> }[] = [
  { value: 'light', label: '浅色', Icon: SunIcon },
  { value: 'dark', label: '深色', Icon: MoonIcon },
  { value: 'auto', label: '跟随系统', Icon: AutoThemeIcon },
];

export function ThemeToggle({ theme, onChange }: Props) {
  return (
    <div className={styles.group} role="radiogroup" aria-label="主题">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          className={`${styles.btn} ${theme === value ? styles.btnActive : ''}`}
          onClick={() => onChange(value)}
          title={label}
        >
          <span className={styles.icon}>
            <Icon size={14} />
          </span>
        </button>
      ))}
    </div>
  );
}
